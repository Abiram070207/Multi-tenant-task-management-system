package com.rmc.hospital.service;

import com.rmc.hospital.entity.*;
import com.rmc.hospital.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DoctorService {

    private final DoctorRecommendationRepository recommendationRepository;
    private final VisitRepository visitRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final MedicineRepository medicineRepository;
    private final LabTestRepository labTestRepository;
    private final LabTestDefinitionRepository labTestDefinitionRepository;
    private final PatientRepository patientRepository;
    private final MedicineService medicineService;

    public DoctorService(DoctorRecommendationRepository recommendationRepository,
                         VisitRepository visitRepository,
                         PrescriptionRepository prescriptionRepository,
                         MedicineRepository medicineRepository,
                         LabTestRepository labTestRepository,
                         LabTestDefinitionRepository labTestDefinitionRepository,
                         PatientRepository patientRepository,
                         MedicineService medicineService) {
        this.recommendationRepository = recommendationRepository;
        this.visitRepository = visitRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.medicineRepository = medicineRepository;
        this.labTestRepository = labTestRepository;
        this.labTestDefinitionRepository = labTestDefinitionRepository;
        this.patientRepository = patientRepository;
        this.medicineService = medicineService;
    }

    public List<Visit> getTodayVisits(String doctorName) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfDay = now.minusHours(12);
        LocalDateTime endOfDay = now.plusHours(12);
        
        List<Visit> visits = visitRepository.findByDoctorIgnoreCase(doctorName, startOfDay, endOfDay);
        
        if (visits.isEmpty() && doctorName != null && doctorName.contains(" ")) {
            String lastName = doctorName.substring(doctorName.lastIndexOf(" ") + 1);
            visits = visitRepository.findByDoctorIgnoreCase(lastName, startOfDay, endOfDay);
        }

        return visits.stream()
                .filter(v -> !"COMPLETED".equalsIgnoreCase(v.getStatus()))
                .collect(Collectors.toList());
    }

    public List<Patient> getAdmittedPatients() {
        List<Patient> admitted = patientRepository.findByAdmissionStatus("ADMITTED");
        System.out.println(">>> Fetched " + admitted.size() + " admitted patients from DB");
        return admitted;
    }

    @Transactional
    public void completeConsultation(Long visitId) {
        Visit visit = visitRepository.findById(visitId)
                .orElseThrow(() -> new RuntimeException("Visit not found"));
        visit.setStatus("COMPLETED");
        visitRepository.save(visit);
    }

    public List<LabTestDefinition> getAllLabTests() {
        return labTestDefinitionRepository.findAll();
    }

    public List<Visit> getPatientHistory(String uhid) {
        return visitRepository.findByPatientUhidOrderByVisitDateTimeDesc(uhid);
    }

    @Transactional
    public void saveConsultationNotes(Long visitId, String notes) {
        Visit visit = visitRepository.findById(visitId)
                .orElseThrow(() -> new RuntimeException("Visit not found"));
        visit.setNotes(notes);
        visitRepository.save(visit);
    }

    public List<Medicine> searchMedicines(String query) {
        List<Medicine> results = medicineRepository.findByNameContainingIgnoreCase(query);
        if (results.isEmpty() && medicineRepository.count() == 0) {
            Medicine m = new Medicine();
            m.setName("Paracetamol 500mg (Fallback)");
            m.setType("Tablet");
            m.setStockQuantity(100);
            m.setPrice(5.0);
            return List.of(m);
        }
        return results;
    }

    @Transactional
    public Prescription createPrescription(Prescription prescription, List<PrescriptionItem> items, boolean sendDirect) {
        prescription.setCreatedAt(LocalDateTime.now());
        prescription.setIssued(false); 
        
        for (PrescriptionItem item : items) {
            prescription.addItem(item);
            
            // 1. DEDUCT STOCK IMMEDIATELY ON CONSULTATION
            int qty = item.getQuantity() != null ? item.getQuantity() : 1;
            medicineService.deductStock(item.getMedicineName(), qty);

            // 2. ALWAYS save to doctor_recommendations for billing
            DoctorRecommendation rec = new DoctorRecommendation();
            rec.setUhid(prescription.getUhid());
            rec.setVisitId(prescription.getVisitId());
            rec.setDoctorName(prescription.getDoctorName()); 
            rec.setQuantity(qty);
            
            String medicineName = item.getMedicineName();
            String instructions = (item.getDosage() != null ? item.getDosage() : "") +
                          (item.getFrequency() != null ? " (" + item.getFrequency() + ")" : "") +
                          (item.getDuration() != null ? " for " + item.getDuration() : "") +
                          " [Qty: " + qty + "]";
            
            rec.setTestName("MED: " + medicineName + " | " + instructions);
            
            Double price = 0.0;
            List<Medicine> meds = medicineRepository.findByNameContainingIgnoreCase(item.getMedicineName());
            if (!meds.isEmpty()) {
                price = meds.get(0).getPrice();
            }
            rec.setPrice(price);
            rec.setRecommendedDate(LocalDateTime.now());
            rec.setBilled(false);
            recommendationRepository.save(rec);
        }
        return prescriptionRepository.save(prescription);
    }

    @Transactional
    public void addRecommendation(String uhid, String doctorName, Long visitId, List<Map<String, Object>> tests, boolean sendDirect) {
        List<DoctorRecommendation> recommendations = tests.stream().map(test -> {
            DoctorRecommendation rec = new DoctorRecommendation();
            rec.setUhid(uhid);
            rec.setVisitId(visitId);
            rec.setDoctorName(doctorName);
            rec.setTestName((String) test.get("name"));
            rec.setQuantity(1);
            Object priceObj = test.get("price");
            Double price = 0.0;
            if (priceObj instanceof Integer) price = ((Integer) priceObj).doubleValue();
            else if (priceObj instanceof Double) price = (Double) priceObj;
            rec.setPrice(price);
            rec.setRecommendedDate(LocalDateTime.now());
            rec.setBilled(false);

            if (sendDirect) {
                LabTest labTest = new LabTest();
                labTest.setUhid(uhid);
                labTest.setTestName(rec.getTestName());
                labTest.setDoctorName(doctorName);
                labTest.setStatus("PENDING");
                labTest.setBillingId("DIRECT-IP-" + System.currentTimeMillis());
                
                patientRepository.findByUhid(uhid).ifPresent(p -> {
                    labTest.setPatientName(p.getFullName());
                    labTest.setAge(p.getAge());
                    labTest.setGender(p.getGender());
                });
                
                labTestRepository.save(labTest);
            }

            return rec;
        }).collect(Collectors.toList());

        recommendationRepository.saveAll(recommendations);
    }

    public List<Prescription> getPatientPrescriptions(String uhid) {
        return prescriptionRepository.findByUhidOrderByCreatedAtDesc(uhid);
    }

    public List<PrescriptionItem> getVisitMedications(Long visitId) {
        List<Prescription> prescriptions = prescriptionRepository.findByVisitId(visitId);
        return prescriptions.stream()
                .flatMap(p -> p.getItems().stream())
                .collect(Collectors.toList());
    }

    public List<DoctorRecommendation> getRecommendations(String uhid) {
        return recommendationRepository.findByUhidOrderByRecommendedDateDesc(uhid);
    }

    public List<LabTest> getLabResults(String uhid) {
        return labTestRepository.findByUhid(uhid);
    }

    @Transactional
    public void markPatientForDischarge(String uhid, String doctorName, List<Map<String, Object>> expenses) {
        Patient patient = patientRepository.findByUhid(uhid)
                .orElseThrow(() -> new RuntimeException("Patient not found with UHID: " + uhid));
        
        patient.setAdmissionStatus("MARKED_FOR_DISCHARGE");
        patient.setDischargeDate(LocalDateTime.now());
        patientRepository.save(patient);

        if (expenses != null && !expenses.isEmpty()) {
            List<DoctorRecommendation> recommendations = expenses.stream().map(expense -> {
                DoctorRecommendation rec = new DoctorRecommendation();
                rec.setUhid(uhid);
                rec.setDoctorName(doctorName);
                rec.setTestName((String) expense.get("name"));
                rec.setQuantity(1);
                
                Object priceObj = expense.get("price");
                Double price = 0.0;
                if (priceObj instanceof Integer) price = ((Integer) priceObj).doubleValue();
                else if (priceObj instanceof Double) price = (Double) priceObj;
                else if (priceObj instanceof String) price = Double.parseDouble((String) priceObj);
                
                rec.setPrice(price);
                rec.setRecommendedDate(LocalDateTime.now());
                rec.setBilled(false);
                return rec;
            }).collect(Collectors.toList());

            recommendationRepository.saveAll(recommendations);
        }
    }
}

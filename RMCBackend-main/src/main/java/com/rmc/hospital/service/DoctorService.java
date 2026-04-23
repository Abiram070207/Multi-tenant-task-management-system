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

    public DoctorService(DoctorRecommendationRepository recommendationRepository,
                         VisitRepository visitRepository,
                         PrescriptionRepository prescriptionRepository,
                         MedicineRepository medicineRepository,
                         LabTestRepository labTestRepository) {
        this.recommendationRepository = recommendationRepository;
        this.visitRepository = visitRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.medicineRepository = medicineRepository;
        this.labTestRepository = labTestRepository;
    }

    public List<Visit> getTodayVisits(String doctorName) {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(23, 59, 59);
        
        System.out.println(">>> Service Query Range: " + startOfDay + " to " + endOfDay);
        
        // Normalize doctorName - if "Dr. John" comes in, search for "John"
        String nameToSearch = doctorName.replace("Dr. ", "");
        
        List<Visit> visits = visitRepository.findByDoctorFlexible(nameToSearch, startOfDay, endOfDay);
        
        // Filter out visits that already have notes (considered completed)
        List<Visit> pendingVisits = visits.stream()
                .filter(v -> v.getNotes() == null || v.getNotes().trim().isEmpty())
                .collect(Collectors.toList());

        System.out.println(">>> Service Result Count: " + visits.size() + " (Pending: " + pendingVisits.size() + ")");
        
        return pendingVisits;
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
        return medicineRepository.findByNameContainingIgnoreCase(query);
    }

    @Transactional
    public Prescription createPrescription(Prescription prescription, List<PrescriptionItem> items) {
        prescription.setCreatedAt(LocalDateTime.now());
        prescription.setIssued(false);
        for (PrescriptionItem item : items) {
            prescription.addItem(item);
            
            // Also save to doctor_recommendations for history and billing
            DoctorRecommendation rec = new DoctorRecommendation();
            rec.setUhid(prescription.getUhid());
            rec.setDoctorName(prescription.getDoctorName()); // Set doctor name
            String desc = "MED: " + item.getMedicineName() + 
                          (item.getDosage() != null ? " " + item.getDosage() : "") +
                          (item.getFrequency() != null ? " (" + item.getFrequency() + ")" : "") +
                          (item.getDuration() != null ? " for " + item.getDuration() : "");
            rec.setTestName(desc);
            rec.setPrice(0.0);
            rec.setRecommendedDate(LocalDateTime.now());
            rec.setBilled(false);
            recommendationRepository.save(rec);
        }
        return prescriptionRepository.save(prescription);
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

    public void addRecommendation(String uhid, String doctorName, List<Map<String, Object>> tests) {
        List<DoctorRecommendation> recommendations = tests.stream().map(test -> {
            DoctorRecommendation rec = new DoctorRecommendation();
            rec.setUhid(uhid);
            rec.setDoctorName(doctorName);
            rec.setTestName((String) test.get("name"));
            Object priceObj = test.get("price");
            Double price = 0.0;
            if (priceObj instanceof Integer) {
                price = ((Integer) priceObj).doubleValue();
            } else if (priceObj instanceof Double) {
                price = (Double) priceObj;
            }
            rec.setPrice(price);
            rec.setRecommendedDate(LocalDateTime.now());
            rec.setBilled(false);
            return rec;
        }).collect(Collectors.toList());

        recommendationRepository.saveAll(recommendations);
    }

    public List<DoctorRecommendation> getRecommendations(String uhid) {
        return recommendationRepository.findByUhidOrderByRecommendedDateDesc(uhid);
    }

    public List<LabTest> getLabResults(String uhid) {
        return labTestRepository.findByUhid(uhid);
    }
}

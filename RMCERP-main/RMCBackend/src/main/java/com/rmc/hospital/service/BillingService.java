package com.rmc.hospital.service;

import com.rmc.hospital.dto.BillRequest;
import com.rmc.hospital.entity.*;
import com.rmc.hospital.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class BillingService {

    private final BillRepository billRepository;
    private final DoctorRecommendationRepository recommendationRepository;
    private final MedicineService medicineService;
    private final LabTestRepository labTestRepository;
    private final VisitRepository visitRepository;
    private final PatientRepository patientRepository;

    public BillingService(BillRepository billRepository, 
                          DoctorRecommendationRepository recommendationRepository,
                          MedicineService medicineService,
                          LabTestRepository labTestRepository,
                          VisitRepository visitRepository,
                          PatientRepository patientRepository) {
        this.billRepository = billRepository;
        this.recommendationRepository = recommendationRepository;
        this.medicineService = medicineService;
        this.labTestRepository = labTestRepository;
        this.visitRepository = visitRepository;
        this.patientRepository = patientRepository;
    }

    // 1. Add Recommendation (Doctor)
    public DoctorRecommendation addRecommendation(String uhid, List<BillRequest.BillItemRequest> tests) {
        for (BillRequest.BillItemRequest test : tests) {
            DoctorRecommendation rec = new DoctorRecommendation();
            rec.setUhid(uhid);
            rec.setTestName(test.getTestName());
            rec.setPrice(test.getPrice());
            recommendationRepository.save(rec);
        }
        return null; 
    }

    // 2. Get Recommendations (Billing) - Supports Partial UHID or Phone
    public List<DoctorRecommendation> getRecommendations(String query) {
        // Use fuzzy search to find all matching patients
        List<Patient> patients = patientRepository.searchByUhidOrPhone(query);
        
        if (patients.isEmpty()) {
            // Try matching query as UHID directly just in case
            return recommendationRepository.findByUhidAndIsBilledFalse(query);
        }

        // Fetch unbilled recommendations for all matched patients
        return patients.stream()
                .flatMap(p -> recommendationRepository.findByUhidAndIsBilledFalse(p.getUhid()).stream())
                .collect(Collectors.toList());
    }

    public List<Patient> getPatientByQuery(String query) {
        Optional<Patient> p = patientRepository.findByUhid(query);
        if (p.isPresent()) return List.of(p.get());
        return patientRepository.findByPhone(query);
    }

    // 3. Create Bill (Billing)
    @Transactional
    public Bill createBill(BillRequest request) {
        Bill bill = new Bill();
        bill.setUhid(request.getUhid());
        bill.setPatientName(request.getPatientName());
        bill.setTotalAmount(request.getTotalAmount());
        bill.setStatus("PAID"); 
        
        // Generate Billing ID: BILL-TIMESTAMP-RANDOM
        String timestamp = String.valueOf(System.currentTimeMillis()).substring(8);
        String random = String.format("%04d", new Random().nextInt(10000));
        String billingId = "BILL-" + timestamp + "-" + random;
        bill.setBillingId(billingId);

        // Add Items
        if (request.getItems() != null) {
            for (BillRequest.BillItemRequest itemReq : request.getItems()) {
                BillItem item = new BillItem();
                item.setTestName(itemReq.getTestName());
                item.setPrice(itemReq.getPrice());
                bill.addItem(item);

                String testName = itemReq.getTestName();
                System.out.println(">>> Processing Bill Item: [" + testName + "], Qty: " + itemReq.getQuantity());
                
                // Deduct stock ONLY if it's a DIRECT pharmacy sale (Walk-in or added manually in billing)
                // Do NOT deduct for "MED:" as DoctorService already handled it at prescription time.
                if (testName.startsWith("PHARMACY:") || testName.startsWith("PHARMACY (WALK-IN):")) {
                    String medicineName = testName.replace("PHARMACY:", "").replace("PHARMACY (WALK-IN):", "").trim();
                    
                    // Handle the pipe format if exists
                    if (medicineName.contains("|")) {
                        medicineName = medicineName.split("\\|")[0].trim();
                    }
                    
                    int qty = itemReq.getQuantity() != null ? itemReq.getQuantity() : 1;
                    System.out.println(">>> Triggering direct billing deduction for: [" + medicineName + "], Qty: " + qty);
                    medicineService.deductStock(medicineName, qty);
                } else if (!testName.startsWith("MED:") && !testName.startsWith("Consultation") && !testName.toUpperCase().contains("OPD")) {
                    // It's likely a LAB TEST (Lab tests are created here upon billing)
                    LabTest labTest = new LabTest();
                    labTest.setUhid(request.getUhid());
                    labTest.setPatientName(request.getPatientName());
                    labTest.setTestName(testName);
                    labTest.setBillingId(billingId);
                    labTest.setStatus("PENDING");

                    // Fetch patient details for common fields
                    patientRepository.findByUhid(request.getUhid()).ifPresent(p -> {
                        labTest.setAge(p.getAge());
                        labTest.setGender(p.getGender());
                    });
                    
                    String docName = itemReq.getDoctorName();
                    if (docName == null || docName.isEmpty() || docName.equals("null")) {
                        List<DoctorRecommendation> recs = recommendationRepository.findByUhidAndIsBilledFalse(request.getUhid());
                        docName = recs.stream()
                            .filter(r -> r.getTestName().equalsIgnoreCase(testName))
                            .map(DoctorRecommendation::getDoctorName)
                            .findFirst()
                            .orElse(null);
                    }
                    
                    if ((docName == null || docName.isEmpty()) && request.getItemIds() != null && !request.getItemIds().isEmpty()) {
                        List<DoctorRecommendation> recs = recommendationRepository.findAllById(request.getItemIds());
                        docName = recs.stream()
                            .filter(r -> r.getTestName().equalsIgnoreCase(testName))
                            .map(DoctorRecommendation::getDoctorName)
                            .findFirst()
                            .orElse(null);
                    }
                    
                    if (docName == null || docName.isEmpty() || docName.equals("null")) {
                        List<Visit> visits = visitRepository.findByPatientUhidOrderByVisitDateTimeDesc(request.getUhid());
                        if (!visits.isEmpty()) {
                            docName = visits.get(0).getDoctor();
                        }
                    }

                    labTest.setDoctorName(docName);
                    labTestRepository.save(labTest);
                }
            }
        }
        
        // Mark recommendations as billed
        if (request.getItemIds() != null && !request.getItemIds().isEmpty()) {
            List<DoctorRecommendation> selectedRecs = recommendationRepository.findAllById(request.getItemIds());
            for (DoctorRecommendation rec : selectedRecs) {
                rec.setBilled(true);
                recommendationRepository.save(rec);
            }
        } else {
            List<DoctorRecommendation> recs = recommendationRepository.findByUhidAndIsBilledFalse(request.getUhid());
            for (DoctorRecommendation rec : recs) {
                rec.setBilled(true);
                recommendationRepository.save(rec);
            }
        }

        return billRepository.save(bill);
    }

    public Bill getBill(String billingId) {
        return billRepository.findByBillingId(billingId)
                .orElseThrow(() -> new RuntimeException("Bill not found: " + billingId));
    }

    public List<Bill> getBillsByUhid(String uhid) {
        return billRepository.findByUhid(uhid);
    }
}

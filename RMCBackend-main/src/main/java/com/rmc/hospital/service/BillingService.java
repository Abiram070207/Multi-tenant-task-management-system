package com.rmc.hospital.service;

import com.rmc.hospital.dto.BillRequest;
import com.rmc.hospital.entity.Bill;
import com.rmc.hospital.entity.BillItem;
import com.rmc.hospital.entity.DoctorRecommendation;
import com.rmc.hospital.entity.LabTest;
import com.rmc.hospital.repository.BillRepository;
import com.rmc.hospital.repository.DoctorRecommendationRepository;
import com.rmc.hospital.repository.LabTestRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Service
public class BillingService {

    private final BillRepository billRepository;
    private final DoctorRecommendationRepository recommendationRepository;
    private final MedicineService medicineService;
    private final LabTestRepository labTestRepository;
    private final com.rmc.hospital.repository.VisitRepository visitRepository;

    public BillingService(BillRepository billRepository, 
                          DoctorRecommendationRepository recommendationRepository,
                          MedicineService medicineService,
                          LabTestRepository labTestRepository,
                          com.rmc.hospital.repository.VisitRepository visitRepository) {
        this.billRepository = billRepository;
        this.recommendationRepository = recommendationRepository;
        this.medicineService = medicineService;
        this.labTestRepository = labTestRepository;
        this.visitRepository = visitRepository;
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

    // 2. Get Recommendations (Billing)
    public List<DoctorRecommendation> getRecommendations(String uhid) {
        return recommendationRepository.findByUhidAndIsBilledFalse(uhid);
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
                // Deduct stock if it's a pharmacy item
                if (testName.startsWith("PHARMACY:")) {
                    String medicineName = testName.substring("PHARMACY:".length()).trim();
                    int qty = itemReq.getQuantity() != null ? itemReq.getQuantity() : 1;
                    medicineService.deductStock(medicineName, qty);
                } else if (testName.startsWith("PHARMACY (WALK-IN):")) {
                    String medicineName = testName.substring("PHARMACY (WALK-IN):".length()).trim();
                    int qty = itemReq.getQuantity() != null ? itemReq.getQuantity() : 1;
                    medicineService.deductStock(medicineName, qty);
                } else if (!testName.startsWith("Consultation") && !testName.toUpperCase().contains("OPD")) {
                    // It's likely a LAB TEST
                    LabTest labTest = new LabTest();
                    labTest.setUhid(request.getUhid());
                    labTest.setPatientName(request.getPatientName());
                    labTest.setTestName(testName);
                    labTest.setBillingId(billingId);
                    labTest.setStatus("PENDING");
                    
                    // Set doctorName from request if available
                    String docName = itemReq.getDoctorName();
                    
                    // If not in request, try to find it in recommendations by test name and UHID
                    if (docName == null || docName.isEmpty() || docName.equals("null")) {
                        List<DoctorRecommendation> recs = recommendationRepository.findByUhidAndIsBilledFalse(request.getUhid());
                        docName = recs.stream()
                            .filter(r -> r.getTestName().equalsIgnoreCase(testName))
                            .map(DoctorRecommendation::getDoctorName)
                            .findFirst()
                            .orElse(null);
                    }
                    
                    // Final fallback to itemIds if still null
                    if ((docName == null || docName.isEmpty()) && request.getItemIds() != null && !request.getItemIds().isEmpty()) {
                        List<DoctorRecommendation> recs = recommendationRepository.findAllById(request.getItemIds());
                        docName = recs.stream()
                            .filter(r -> r.getTestName().equalsIgnoreCase(testName))
                            .map(DoctorRecommendation::getDoctorName)
                            .findFirst()
                            .orElse(null);
                    }
                    
                    // ULTIMATE FALLBACK: Fetch the doctor from the patient's latest today's visit
                    if (docName == null || docName.isEmpty() || docName.equals("null")) {
                        List<com.rmc.hospital.entity.Visit> visits = visitRepository.findByPatientUhidOrderByVisitDateTimeDesc(request.getUhid());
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
            // Fallback for safety or legacy: mark all current for this UHID as billed
            List<DoctorRecommendation> recs = recommendationRepository.findByUhidAndIsBilledFalse(request.getUhid());
            for (DoctorRecommendation rec : recs) {
                rec.setBilled(true);
                recommendationRepository.save(rec);
            }
        }

        return billRepository.save(bill);
    }

    // 4. Get Bill by ID (Lab)
    public Bill getBill(String billingId) {
        return billRepository.findByBillingId(billingId)
                .orElseThrow(() -> new RuntimeException("Bill not found: " + billingId));
    }
}

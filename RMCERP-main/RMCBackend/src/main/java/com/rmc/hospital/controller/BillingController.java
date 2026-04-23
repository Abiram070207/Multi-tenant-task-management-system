package com.rmc.hospital.controller;

import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.kernel.font.PdfFont;
import com.itextpdf.kernel.font.PdfFontFactory;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.VerticalAlignment;
import com.rmc.hospital.dto.BillRequest;
import com.rmc.hospital.entity.Bill;
import com.rmc.hospital.entity.DoctorRecommendation;
import com.rmc.hospital.service.BillingService;
import com.rmc.hospital.repository.PatientRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/billing")
@CrossOrigin(origins = "*")
public class BillingController {

    private final BillingService billingService;
    private final PatientRepository patientRepository;

    public BillingController(BillingService billingService, PatientRepository patientRepository) {
        this.billingService = billingService;
        this.patientRepository = patientRepository;
    }

    // Doctor: Add recommendations logic moved to DoctorController


    // Billing: Get recommendations
    @GetMapping("/recommendations/{query}")
    public ResponseEntity<List<Map<String, Object>>> getRecommendations(@PathVariable String query) {
        List<DoctorRecommendation> recs = billingService.getRecommendations(query);
        
        List<Map<String, Object>> response = recs.stream().map(r -> {
            Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", r.getId());
            map.put("uhid", r.getUhid());
            
            // Fetch name for this specific recommendation's UHID
            Optional<com.rmc.hospital.entity.Patient> p = patientRepository.findByUhid(r.getUhid());
            map.put("patientName", p.isPresent() ? p.get().getFullName() : "Unknown");
            
            map.put("testName", r.getTestName());
            map.put("doctorName", r.getDoctorName());
            map.put("price", r.getPrice());
            map.put("quantity", r.getQuantity() != null ? r.getQuantity() : 1);
            map.put("recommendedDate", r.getRecommendedDate().toString());
            map.put("isBilled", r.isBilled());
            return map;
        }).collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(response);
    }

    // Billing: Create Bill
    @PostMapping("/create")
    public ResponseEntity<Bill> createBill(@RequestBody BillRequest request) {
        return ResponseEntity.ok(billingService.createBill(request));
    }

    // Lab: Get Bill (Verify Payment)
    @GetMapping("/{billingId}")
    public ResponseEntity<Bill> getBill(@PathVariable String billingId) {
        return ResponseEntity.ok(billingService.getBill(billingId));
    }

    @GetMapping(value = "/summary/{uhid}/pdf", produces = "application/pdf")
    public ResponseEntity<byte[]> generateBillingSummary(@PathVariable String uhid) {
        try {
            com.rmc.hospital.entity.Patient patient = patientRepository.findByUhid(uhid)
                    .orElseThrow(() -> new RuntimeException("Patient not found"));

            List<Bill> bills = billingService.getBillsByUhid(uhid);

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);

            PdfFont bold = PdfFontFactory.createFont(com.itextpdf.io.font.constants.StandardFonts.HELVETICA_BOLD);
            PdfFont regular = PdfFontFactory.createFont(com.itextpdf.io.font.constants.StandardFonts.HELVETICA);

            // Header
            document.add(new Paragraph("RMC HOSPITAL")
                    .setFont(bold).setFontSize(24).setTextAlignment(TextAlignment.CENTER));
            document.add(new Paragraph("Billing Summary")
                    .setFont(bold).setFontSize(18).setTextAlignment(TextAlignment.CENTER));
            document.add(new Paragraph(" ").setMarginBottom(20));

            // Patient Info Table
            float[] patientTableWidths = {100, 400};
            Table patientTable = new Table(patientTableWidths);
            patientTable.setWidth(500);
            addTableRow(patientTable, "UHID", patient.getUhid(), bold, regular);
            addTableRow(patientTable, "Patient Name", patient.getFullName(), bold, regular);
            addTableRow(patientTable, "Age / Gender", patient.getAge() + " yrs / " + patient.getGender(), bold, regular);
            document.add(patientTable);
            document.add(new Paragraph(" ").setMarginBottom(20));

            // Billing Items Table
            float[] billingTableWidths = {100, 250, 75, 75};
            Table billingTable = new Table(billingTableWidths);
            billingTable.setWidth(500);
            
            billingTable.addHeaderCell(new Cell().add(new Paragraph("Bill ID").setFont(bold)));
            billingTable.addHeaderCell(new Cell().add(new Paragraph("Item Name").setFont(bold)));
            billingTable.addHeaderCell(new Cell().add(new Paragraph("Date").setFont(bold)));
            billingTable.addHeaderCell(new Cell().add(new Paragraph("Price").setFont(bold)));

            double grandTotal = 0;
            for (Bill bill : bills) {
                String billDate = bill.getBillDate().format(DateTimeFormatter.ofPattern("dd-MM-yyyy"));
                for (com.rmc.hospital.entity.BillItem item : bill.getItems()) {
                    billingTable.addCell(new Cell().add(new Paragraph(bill.getBillingId()).setFont(regular).setFontSize(10)));
                    billingTable.addCell(new Cell().add(new Paragraph(item.getTestName()).setFont(regular).setFontSize(10)));
                    billingTable.addCell(new Cell().add(new Paragraph(billDate).setFont(regular).setFontSize(10)));
                    billingTable.addCell(new Cell().add(new Paragraph("₹" + item.getPrice()).setFont(regular).setFontSize(10).setTextAlignment(TextAlignment.RIGHT)));
                    grandTotal += item.getPrice();
                }
            }

            // Total Row
            billingTable.addCell(new Cell(1, 3).add(new Paragraph("GRAND TOTAL").setFont(bold).setTextAlignment(TextAlignment.RIGHT)));
            billingTable.addCell(new Cell().add(new Paragraph("₹" + grandTotal).setFont(bold).setTextAlignment(TextAlignment.RIGHT)));

            document.add(billingTable);
            document.add(new Paragraph(" ").setMarginBottom(20));

            document.add(new Paragraph("Payment Status: PAID").setFont(bold).setFontSize(12).setTextAlignment(TextAlignment.RIGHT));
            document.add(new Paragraph("This is a computer generated summary.").setFont(regular).setFontSize(8).setTextAlignment(TextAlignment.CENTER));

            document.close();

            byte[] pdfBytes = baos.toByteArray();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDisposition(ContentDisposition.attachment().filename("Billing_Summary_" + uhid + ".pdf").build());

            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    private void addTableRow(Table table, String label, String value, PdfFont labelFont, PdfFont valueFont) {
        table.addCell(new Cell()
                .add(new Paragraph(label).setFont(labelFont).setFontSize(11))
                .setBackgroundColor(com.itextpdf.kernel.colors.ColorConstants.LIGHT_GRAY)
                .setVerticalAlignment(VerticalAlignment.MIDDLE));

        table.addCell(new Cell()
                .add(new Paragraph(value).setFont(valueFont).setFontSize(11))
                .setVerticalAlignment(VerticalAlignment.MIDDLE)
                .setPaddingLeft(10));
    }
}

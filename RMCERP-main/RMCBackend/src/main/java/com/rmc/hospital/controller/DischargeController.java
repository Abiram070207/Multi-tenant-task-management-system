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
import com.rmc.hospital.entity.Patient;
import com.rmc.hospital.entity.Visit;
import com.rmc.hospital.entity.Bed;
import com.rmc.hospital.entity.Ward;
import com.rmc.hospital.repository.PatientRepository;
import com.rmc.hospital.repository.VisitRepository;
import com.rmc.hospital.repository.BedRepository;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/discharge")
@CrossOrigin(origins = "*")
public class DischargeController {

    private final PatientRepository patientRepository;
    private final VisitRepository visitRepository;
    private final BedRepository bedRepository;

    public DischargeController(PatientRepository patientRepository, VisitRepository visitRepository, BedRepository bedRepository) {
        this.patientRepository = patientRepository;
        this.visitRepository = visitRepository;
        this.bedRepository = bedRepository;
    }

    @GetMapping("/admitted")
    public ResponseEntity<List<Map<String, Object>>> getAdmittedPatients(@RequestParam String query) {

        List<Map<String, Object>> results = patientRepository.findAll().stream()
                .filter(p -> "ADMITTED".equals(p.getAdmissionStatus()) || "READY_FOR_DISCHARGE".equals(p.getAdmissionStatus()))
                .filter(p ->
                        query.isEmpty()
                                || p.getUhid().toLowerCase().contains(query.toLowerCase())
                                || p.getFullName().toLowerCase().contains(query.toLowerCase())
                                || (p.getPhone() != null && p.getPhone().contains(query))
                                || (p.getIpNo() != null && p.getIpNo().toLowerCase().contains(query.toLowerCase()))
                )
                .map(p -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("uhid", p.getUhid());
                    map.put("fullName", p.getFullName());
                    map.put("phone", p.getPhone());
                    map.put("ipNo", p.getIpNo());
                    map.put("bedNumber", p.getBedNumber());
                    map.put("ward", p.getWard());
                    map.put("admissionDate", p.getAdmissionDate());
                    map.put("billPaid", p.isBillPaid());
                    map.put("age", p.getAge());
                    map.put("gender", p.getGender());
                    map.put("admissionStatus", p.getAdmissionStatus());
                    return map;
                })
                .toList();

        return ResponseEntity.ok(results);
    }

    @PostMapping("/mark")
    public ResponseEntity<String> dischargePatient(@RequestBody Map<String, String> body) {

        String uhid = body.get("uhid");

        Patient patient = patientRepository.findByUhid(uhid)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        // Free up the bed if assigned in the latest admission visit
        Optional<Visit> latestVisit = visitRepository.findAll().stream()
                .filter(v -> v.getPatient().getUhid().equals(uhid))
                .filter(v -> "Admission".equalsIgnoreCase(v.getVisitType()))
                .max(Comparator.comparing(Visit::getVisitDateTime));
        
        if (latestVisit.isPresent() && latestVisit.get().getBedId() != null) {
            bedRepository.findById(latestVisit.get().getBedId()).ifPresent(bed -> {
                bed.setAvailable(true);
                bedRepository.save(bed);
            });
        }

        patient.setAdmissionStatus("DISCHARGED");
        patient.setDischargeDate(LocalDateTime.now());
        patientRepository.save(patient);

        return ResponseEntity.ok("Patient discharged successfully");
    }


    // --------------------------
    //  PDF GENERATION
    // --------------------------
    @GetMapping(value = "/summary/{uhid}/pdf", produces = "application/pdf")
    public ResponseEntity<byte[]> generateDischargeSummary(@PathVariable String uhid) {
        try {
            Patient patient = patientRepository.findByUhid(uhid)
                    .orElseThrow(() -> new RuntimeException("Patient not found"));

            // Find the admission visit
            Optional<Visit> admissionVisit = visitRepository.findAll().stream()
                    .filter(v -> v.getPatient().getUhid().equals(uhid))
                    .filter(v -> "Admission".equalsIgnoreCase(v.getVisitType()))
                    .max(Comparator.comparing(Visit::getVisitDateTime));

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);

            PdfFont bold = PdfFontFactory.createFont(com.itextpdf.io.font.constants.StandardFonts.HELVETICA_BOLD);
            PdfFont regular = PdfFontFactory.createFont(com.itextpdf.io.font.constants.StandardFonts.HELVETICA);

            // Header
            document.add(new Paragraph("RMC HOSPITAL")
                    .setFont(bold).setFontSize(24).setTextAlignment(TextAlignment.CENTER));
            document.add(new Paragraph("Discharge Summary")
                    .setFont(bold).setFontSize(18).setTextAlignment(TextAlignment.CENTER));
            document.add(new Paragraph(" ").setMarginBottom(20));

            float[] columnWidths = {150, 350};
            Table table = new Table(columnWidths);
            table.setWidth(500);

            addTableRow(table, "UHID", patient.getUhid(), bold, regular);
            addTableRow(table, "Patient Name", patient.getFullName(), bold, regular);
            addTableRow(table, "Age / Gender", patient.getAge() + " yrs / " + patient.getGender(), bold, regular);
            addTableRow(table, "Phone", patient.getPhone() != null ? patient.getPhone() : "N/A", bold, regular);
            addTableRow(table, "IP Number", patient.getIpNo() != null ? patient.getIpNo() : "N/A", bold, regular);
            addTableRow(table, "Ward / Bed",
                    (patient.getWard() != null ? patient.getWard() : "N/A")
                            + " / "
                            + (patient.getBedNumber() != null ? patient.getBedNumber() : "N/A"),
                    bold, regular);

            String admissionDate = patient.getAdmissionDate() != null
                    ? patient.getAdmissionDate().format(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm"))
                    : "N/A";

            addTableRow(table, "Admission Date", admissionDate, bold, regular);

            String dischargeDate = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm"));
            addTableRow(table, "Discharge Date & Time", dischargeDate, bold, regular);

            document.add(table);
            document.add(new Paragraph(" ").setMarginBottom(20));


            // Clinical Details
            document.add(new Paragraph("Clinical Summary").setFont(bold).setFontSize(16));
            document.add(new Paragraph(" ").setMarginBottom(10));

            String complaint = admissionVisit.map(Visit::getComplaint).orElse("Not recorded");
            String diagnosis = admissionVisit.map(Visit::getNotes).orElse("Not recorded");

            document.add(new Paragraph("Chief Complaint: ").setFont(bold).add(new Paragraph(complaint).setFont(regular)));
            document.add(new Paragraph("Diagnosis / Findings: ").setFont(bold).add(new Paragraph(diagnosis).setFont(regular)));
            
            // Medications on Discharge
            document.add(new Paragraph("\nMedications Prescribed:").setFont(bold).setFontSize(14));
            document.add(new Paragraph("See attached prescription or pharmacy record.").setFont(regular).setItalic());
            
            document.add(new Paragraph(" ").setMarginBottom(20));

            document.add(new Paragraph("Instructions on Discharge:")
                    .setFont(bold).setFontSize(14));
            document.add(new Paragraph("• Take prescribed medications regularly\n"
                    + "• Follow-up in OPD after 7 days\n"
                    + "• Contact emergency in case of worsening symptoms")
                    .setFont(regular));

            document.add(new Paragraph(" ").setMarginTop(40));
            document.add(new Paragraph("Doctor: _________________________")
                    .setTextAlignment(TextAlignment.RIGHT));
            document.add(new Paragraph("Signature & Stamp")
                    .setTextAlignment(TextAlignment.RIGHT));

            document.close();

            byte[] pdfBytes = baos.toByteArray();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDisposition(
                    ContentDisposition.attachment().filename("Discharge_Summary_" + uhid + ".pdf").build()
            );

            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);

        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    private void addTableRow(Table table, String label, String value, PdfFont labelFont, PdfFont valueFont) {
        table.addCell(new Cell()
                .add(new Paragraph(label).setFont(labelFont).setFontSize(12))
                .setBackgroundColor(com.itextpdf.kernel.colors.ColorConstants.LIGHT_GRAY)
                .setVerticalAlignment(VerticalAlignment.MIDDLE));

        table.addCell(new Cell()
                .add(new Paragraph(value).setFont(valueFont).setFontSize(12))
                .setVerticalAlignment(VerticalAlignment.MIDDLE)
                .setPaddingLeft(10));
    }
}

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
import com.itextpdf.layout.properties.UnitValue;
import com.itextpdf.io.font.constants.StandardFonts;
import com.rmc.hospital.entity.Prescription;
import com.rmc.hospital.entity.PrescriptionItem;
import com.rmc.hospital.repository.PrescriptionRepository;
import com.rmc.hospital.repository.PatientRepository;
import com.rmc.hospital.service.DoctorService;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/prescriptions")
@CrossOrigin(origins = "*")
public class PrescriptionController {

    private final PrescriptionRepository prescriptionRepository;
    private final com.rmc.hospital.repository.DoctorRecommendationRepository resultRepository;
    private final PatientRepository patientRepository;
    private final com.rmc.hospital.repository.UserRepository userRepository;
    private final DoctorService doctorService;

    public PrescriptionController(PrescriptionRepository prescriptionRepository,
            com.rmc.hospital.repository.DoctorRecommendationRepository resultRepository,
            PatientRepository patientRepository,
            com.rmc.hospital.repository.UserRepository userRepository,
            DoctorService doctorService) {
        this.prescriptionRepository = prescriptionRepository;
        this.resultRepository = resultRepository;
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
        this.doctorService = doctorService;
    }

    @PostMapping
    public ResponseEntity<?> createPrescription(@RequestBody Map<String, Object> payload) {
        try {
            Prescription prescription = new Prescription();
            prescription.setUhid((String) payload.get("uhid"));
            prescription.setPatientName((String) payload.get("patientName"));
            prescription.setDoctorName((String) payload.get("doctorName"));
            prescription.setDepartment((String) payload.get("department"));
            
            if (payload.containsKey("visitId") && payload.get("visitId") != null) {
                prescription.setVisitId(Long.valueOf(payload.get("visitId").toString()));
            }

            Object medicationsObj = payload.get("medications");
            List<Map<String, Object>> itemsData;
            
            if (medicationsObj instanceof String) {
                ObjectMapper mapper = new ObjectMapper();
                itemsData = mapper.readValue((String) medicationsObj, new TypeReference<List<Map<String, Object>>>() {});
            } else {
                itemsData = (List<Map<String, Object>>) medicationsObj;
            }

            List<PrescriptionItem> items = itemsData.stream().map(data -> {
                PrescriptionItem item = new PrescriptionItem();
                item.setMedicineName((String) data.get("name"));
                item.setDosage((String) data.get("dosage"));
                item.setFrequency((String) data.get("frequency"));
                item.setDuration((String) data.get("duration"));
                
                Object q = data.get("quantity");
                if (q != null) item.setQuantity(Integer.valueOf(q.toString()));
                
                item.setFood((String) data.get("food"));
                item.setMorning(data.get("morning") != null ? (Boolean) data.get("morning") : false);
                item.setAfternoon(data.get("afternoon") != null ? (Boolean) data.get("afternoon") : false);
                item.setNight(data.get("night") != null ? (Boolean) data.get("night") : false);
                
                return item;
            }).collect(Collectors.toList());

            boolean sendDirect = payload.containsKey("sendDirect") && (boolean) payload.get("sendDirect");
            Prescription saved = doctorService.createPrescription(prescription, items, sendDirect);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error creating prescription: " + e.getMessage());
        }
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Map<String, Object>>> getPendingPrescriptions() {
        return ResponseEntity.ok(getPrescriptionsByIssuedStatus(false));
    }

    @GetMapping("/issued")
    public ResponseEntity<List<Map<String, Object>>> getIssuedPrescriptions() {
        return ResponseEntity.ok(getPrescriptionsByIssuedStatus(true));
    }

    private List<Map<String, Object>> getPrescriptionsByIssuedStatus(boolean issued) {
        List<Prescription> prescriptions = prescriptionRepository.findByIssued(issued);
        return prescriptions.stream().map(p -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", p.getId());
            map.put("uhid", p.getUhid());
            map.put("patientName", p.getPatientName());
            map.put("doctorName", p.getDoctorName());
            map.put("date", p.getCreatedAt());
            map.put("issued", p.getIssued());
            
            List<Map<String, Object>> items = p.getItems().stream().map(item -> {
                Map<String, Object> itemMap = new HashMap<>();
                itemMap.put("id", item.getId());
                itemMap.put("medicineName", item.getMedicineName());
                itemMap.put("dosage", item.getDosage());
                itemMap.put("frequency", item.getFrequency());
                itemMap.put("duration", item.getDuration());
                itemMap.put("quantity", item.getQuantity());
                itemMap.put("food", item.getFood());
                return itemMap;
            }).collect(Collectors.toList());
            
            map.put("medications", items);
            return map;
        }).collect(Collectors.toList());
    }

    @PostMapping("/issue/{id}")
    public ResponseEntity<?> issuePrescription(@PathVariable Long id) {
        return prescriptionRepository.findById(id)
                .map(p -> {
                    p.setIssued(true);
                    prescriptionRepository.save(p);
                    return ResponseEntity.ok().body(Map.of("message", "Prescription issued successfully"));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<?> generatePrescriptionPdf(@PathVariable Long id) {
        return prescriptionRepository.findById(id).map(rx -> {
            try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
                PdfWriter writer = new PdfWriter(baos);
                PdfDocument pdf = new PdfDocument(writer);
                Document document = new Document(pdf);

                PdfFont bold = PdfFontFactory.createFont(StandardFonts.HELVETICA_BOLD);

                // Header
                document.add(new Paragraph("RMC HOSPITAL - PRESCRIPTION")
                        .setFont(bold).setFontSize(18).setTextAlignment(TextAlignment.CENTER));
                document.add(new Paragraph("==================================================")
                        .setTextAlignment(TextAlignment.CENTER));

                // Patient Info Table
                Table infoTable = new Table(UnitValue.createPointArray(new float[]{100, 150, 100, 150}));
                infoTable.setWidth(UnitValue.createPercentValue(100));

                infoTable.addCell(new Cell().add(new Paragraph("Patient Name:").setFont(bold)));
                infoTable.addCell(new Cell().add(new Paragraph(rx.getPatientName() != null ? rx.getPatientName() : "N/A")));
                infoTable.addCell(new Cell().add(new Paragraph("UHID:").setFont(bold)));
                infoTable.addCell(new Cell().add(new Paragraph(rx.getUhid())));

                final String[] ageGen = {"N/A", "N/A"};
                patientRepository.findByUhid(rx.getUhid()).ifPresent(p -> {
                    ageGen[0] = String.valueOf(p.getAge());
                    ageGen[1] = p.getGender();
                });

                infoTable.addCell(new Cell().add(new Paragraph("Age/Sex:").setFont(bold)));
                infoTable.addCell(new Cell().add(new Paragraph(ageGen[0] + " / " + ageGen[1])));
                infoTable.addCell(new Cell().add(new Paragraph("Date:").setFont(bold)));
                infoTable.addCell(new Cell().add(new Paragraph(rx.getCreatedAt() != null ? rx.getCreatedAt().toLocalDate().toString() : LocalDate.now().toString())));

                infoTable.addCell(new Cell().add(new Paragraph("Doctor:").setFont(bold)));
                infoTable.addCell(new Cell().add(new Paragraph("Dr. " + rx.getDoctorName())));
                infoTable.addCell(new Cell().add(new Paragraph("Dept:").setFont(bold)));
                infoTable.addCell(new Cell().add(new Paragraph(rx.getDepartment() != null ? rx.getDepartment() : "General")));

                document.add(infoTable.setMarginBottom(20));

                // Medications Table
                document.add(new Paragraph("Rx (Medications):").setFont(bold).setFontSize(14).setMarginBottom(10));
                
                Table medTable = new Table(UnitValue.createPointArray(new float[]{150, 80, 80, 80, 110}));
                medTable.setWidth(UnitValue.createPercentValue(100));
                medTable.addHeaderCell(new Cell().add(new Paragraph("MEDICINE").setFont(bold)));
                medTable.addHeaderCell(new Cell().add(new Paragraph("DOSAGE").setFont(bold)));
                medTable.addHeaderCell(new Cell().add(new Paragraph("FREQ").setFont(bold)));
                medTable.addHeaderCell(new Cell().add(new Paragraph("DUR").setFont(bold)));
                medTable.addHeaderCell(new Cell().add(new Paragraph("NOTES").setFont(bold)));

                for (PrescriptionItem item : rx.getItems()) {
                    medTable.addCell(new Cell().add(new Paragraph(item.getMedicineName()).setFont(bold)));
                    medTable.addCell(new Cell().add(new Paragraph(item.getDosage() != null ? item.getDosage() : "")));
                    medTable.addCell(new Cell().add(new Paragraph(item.getFrequency() != null ? item.getFrequency() : "")));
                    medTable.addCell(new Cell().add(new Paragraph(item.getDuration() != null ? item.getDuration() : "")));
                    medTable.addCell(new Cell().add(new Paragraph(item.getFood() != null ? item.getFood() : "")));
                }
                document.add(medTable);

                document.add(new Paragraph("\n\n\n(Authorized Signatory)")
                        .setTextAlignment(TextAlignment.RIGHT).setFont(bold));

                document.close();

                ByteArrayResource resource = new ByteArrayResource(baos.toByteArray());
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=Prescription_" + rx.getUhid() + ".pdf")
                        .contentType(MediaType.APPLICATION_PDF)
                        .contentLength(resource.contentLength())
                        .body(resource);

            } catch (Exception e) {
                e.printStackTrace();
                return ResponseEntity.internalServerError().build();
            }
        }).orElse(ResponseEntity.notFound().build());
    }
}

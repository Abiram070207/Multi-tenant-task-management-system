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
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rmc.hospital.entity.LabTest;
import com.rmc.hospital.entity.LabTestDefinition;
import com.rmc.hospital.entity.DoctorRecommendation;
import com.rmc.hospital.repository.LabTestRepository;
import com.rmc.hospital.repository.LabTestDefinitionRepository;
import com.rmc.hospital.repository.DoctorRecommendationRepository;
import com.rmc.hospital.repository.PatientRepository;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/lab")
@CrossOrigin(origins = "*")
public class LabController {

    private final LabTestRepository labTestRepository;
    private final LabTestDefinitionRepository labTestDefinitionRepository;
    private final DoctorRecommendationRepository recommendationRepository;
    private final PatientRepository patientRepository;

    public LabController(LabTestRepository labTestRepository, 
                         LabTestDefinitionRepository labTestDefinitionRepository,
                         DoctorRecommendationRepository recommendationRepository,
                         PatientRepository patientRepository) {
        this.labTestRepository = labTestRepository;
        this.labTestDefinitionRepository = labTestDefinitionRepository;
        this.recommendationRepository = recommendationRepository;
        this.patientRepository = patientRepository;
    }

    private List<Map<String, Object>> mapTestsWithPatientInfo(List<LabTest> tests) {
        return tests.stream().map(t -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", t.getId());
            map.put("uhid", t.getUhid());
            map.put("patientName", t.getPatientName());
            map.put("testName", t.getTestName());
            map.put("billingId", t.getBillingId());
            map.put("doctorName", t.getDoctorName());
            map.put("status", t.getStatus());
            map.put("createdAt", t.getCreatedAt());
            map.put("completedAt", t.getCompletedAt());
            map.put("result", t.getResult());
            map.put("resultData", t.getResultData());
            map.put("sampleId", t.getSampleId());
            map.put("machineUsed", t.getMachineUsed());
            map.put("methodUsed", t.getMethodUsed());
            map.put("technicianName", t.getTechnicianName());
            
            patientRepository.findByUhid(t.getUhid()).ifPresent(p -> {
                map.put("age", p.getAge());
                map.put("gender", p.getGender());
            });
            
            return map;
        }).collect(Collectors.toList());
    }

    @GetMapping("/tests")
    public List<LabTestDefinition> getAllDefinitions() {
        return labTestDefinitionRepository.findAll();
    }

    @PostMapping("/tests")
    public LabTestDefinition createDefinition(@RequestBody LabTestDefinition definition) {
        return labTestDefinitionRepository.save(definition);
    }

    @PutMapping("/tests/{id}")
    public LabTestDefinition updateDefinition(@PathVariable Long id, @RequestBody LabTestDefinition details) {
        LabTestDefinition definition = labTestDefinitionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Test not found"));
        definition.setName(details.getName());
        definition.setPrice(details.getPrice());
        definition.setCategory(details.getCategory());
        return labTestDefinitionRepository.save(definition);
    }

    @DeleteMapping("/tests/{id}")
    public ResponseEntity<?> deleteDefinition(@PathVariable Long id) {
        labTestDefinitionRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/pending")
    public List<Map<String, Object>> getPendingTests() {
        return mapTestsWithPatientInfo(labTestRepository.findByStatusOrderByCreatedAtDesc("PENDING"));
    }

    @GetMapping("/in-progress")
    public List<Map<String, Object>> getInProgressTests() {
        return mapTestsWithPatientInfo(labTestRepository.findByStatusOrderByCreatedAtDesc("IN_PROGRESS"));
    }

    @GetMapping("/completed")
    public List<Map<String, Object>> getCompletedTests() {
        return mapTestsWithPatientInfo(labTestRepository.findByStatusOrderByCreatedAtDesc("COMPLETED"));
    }

    @GetMapping("/results/{uhid}")
    public ResponseEntity<List<LabTest>> getResultsByPatient(@PathVariable String uhid) {
        return ResponseEntity.ok(labTestRepository.findByUhid(uhid));
    }

    @GetMapping("/recommendations/{uhid}")
    public ResponseEntity<List<DoctorRecommendation>> getRecommendationsByPatient(@PathVariable String uhid) {
        return ResponseEntity.ok(recommendationRepository.findByUhidOrderByRecommendedDateDesc(uhid));
    }

    @PostMapping("/start/{id}")
    public ResponseEntity<?> startTest(@PathVariable Long id) {
        return labTestRepository.findById(id)
                .map(test -> {
                    test.setStatus("IN_PROGRESS");
                    labTestRepository.save(test);
                    return ResponseEntity.ok(Map.of("message", "Test started"));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/submit-result")
    public ResponseEntity<?> submitResult(@RequestBody Map<String, Object> payload) {
        Long id = Long.valueOf(payload.get("id").toString());
        String resultSummary = (String) payload.get("result");
        String resultData = (String) payload.get("resultData");

        return labTestRepository.findById(id)
                .map(test -> {
                    test.setResult(resultSummary);
                    test.setResultData(resultData);
                    
                    if (payload.containsKey("sampleId")) test.setSampleId((String) payload.get("sampleId"));
                    if (payload.containsKey("machineUsed")) test.setMachineUsed((String) payload.get("machineUsed"));
                    if (payload.containsKey("methodUsed")) test.setMethodUsed((String) payload.get("methodUsed"));
                    if (payload.containsKey("technicianName")) test.setTechnicianName((String) payload.get("technicianName"));

                    test.setStatus("COMPLETED");
                    test.setCompletedAt(LocalDateTime.now());
                    labTestRepository.save(test);
                    return ResponseEntity.ok(Map.of("message", "Result submitted successfully"));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/report/{id}/pdf")
    public ResponseEntity<?> generateReportPdf(@PathVariable Long id) {
        return labTestRepository.findById(id).map(test -> {
            try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
                PdfWriter writer = new PdfWriter(baos);
                PdfDocument pdf = new PdfDocument(writer);
                Document document = new Document(pdf);

                PdfFont bold = PdfFontFactory.createFont(StandardFonts.HELVETICA_BOLD);

                // Header
                document.add(new Paragraph("RMC HOSPITAL - LABORATORY REPORT")
                        .setFont(bold).setFontSize(18).setTextAlignment(TextAlignment.CENTER));
                document.add(new Paragraph("==================================================")
                        .setTextAlignment(TextAlignment.CENTER));

                // Patient Info Table
                Table infoTable = new Table(UnitValue.createPointArray(new float[]{100, 150, 100, 150}));
                infoTable.setWidth(UnitValue.createPercentValue(100));

                infoTable.addCell(new Cell().add(new Paragraph("Patient Name:").setFont(bold)));
                infoTable.addCell(new Cell().add(new Paragraph(test.getPatientName())));
                infoTable.addCell(new Cell().add(new Paragraph("UHID:").setFont(bold)));
                infoTable.addCell(new Cell().add(new Paragraph(test.getUhid())));

                final String[] ageGen = {"N/A", "N/A"};
                patientRepository.findByUhid(test.getUhid()).ifPresent(p -> {
                    ageGen[0] = String.valueOf(p.getAge());
                    ageGen[1] = p.getGender();
                });

                infoTable.addCell(new Cell().add(new Paragraph("Age/Sex:").setFont(bold)));
                infoTable.addCell(new Cell().add(new Paragraph(ageGen[0] + " / " + ageGen[1])));
                infoTable.addCell(new Cell().add(new Paragraph("Bill ID:").setFont(bold)));
                infoTable.addCell(new Cell().add(new Paragraph(test.getBillingId())));

                infoTable.addCell(new Cell().add(new Paragraph("Ref. Doctor:").setFont(bold)));
                infoTable.addCell(new Cell().add(new Paragraph("Dr. " + test.getDoctorName())));
                infoTable.addCell(new Cell().add(new Paragraph("Date:").setFont(bold)));
                infoTable.addCell(new Cell().add(new Paragraph(test.getCompletedAt() != null ? test.getCompletedAt().toLocalDate().toString() : LocalDateTime.now().toLocalDate().toString())));

                document.add(infoTable.setMarginBottom(20));

                // Test Title
                document.add(new Paragraph("TEST: " + test.getTestName())
                        .setFont(bold).setFontSize(14).setUnderline().setMarginBottom(10));

                // Results Table
                if (test.getResultData() != null) {
                    try {
                        ObjectMapper mapper = new ObjectMapper();
                        Map<String, Object> data = mapper.readValue(test.getResultData(), new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {});
                        
                        Table resultTable = new Table(UnitValue.createPointArray(new float[]{200, 200}));
                        resultTable.setWidth(UnitValue.createPercentValue(100));
                        resultTable.addHeaderCell(new Cell().add(new Paragraph("PARAMETER").setFont(bold)));
                        resultTable.addHeaderCell(new Cell().add(new Paragraph("VALUE").setFont(bold)));

                        for (Map.Entry<String, Object> entry : data.entrySet()) {
                            if (List.of("sampleId", "technicianName", "machineUsed", "methodUsed", "remarks", "abnormal_flag").contains(entry.getKey())) continue;
                            
                            resultTable.addCell(new Cell().add(new Paragraph(entry.getKey().replace("_", " ").toUpperCase())));
                            resultTable.addCell(new Cell().add(new Paragraph(String.valueOf(entry.getValue()))));
                        }
                        document.add(resultTable);
                    } catch (Exception e) {
                        document.add(new Paragraph("Result Summary: " + test.getResult()));
                    }
                } else {
                    document.add(new Paragraph("Result Summary: " + test.getResult()));
                }

                document.add(new Paragraph("\n"));
                document.add(new Paragraph("Technician: " + (test.getTechnicianName() != null ? test.getTechnicianName() : "N/A")).setFontSize(10));
                document.add(new Paragraph("Remarks: " + test.getResult()).setFontSize(10));

                document.add(new Paragraph("\n\n\n(Authorized Signatory)")
                        .setTextAlignment(TextAlignment.RIGHT).setFont(bold));

                document.close();

                ByteArrayResource resource = new ByteArrayResource(baos.toByteArray());
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=LabReport_" + test.getUhid() + ".pdf")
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

package com.rmc.hospital.controller;

import com.rmc.hospital.dto.VisitArchiveDto;
import com.rmc.hospital.service.VisitArchiveService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/archives")
public class VisitArchiveController {

    private final VisitArchiveService archiveService;

    public VisitArchiveController(VisitArchiveService archiveService) {
        this.archiveService = archiveService;
    }

    /**
     * GET /api/archives
     * Optional query params: startDate (yyyy-MM-dd), endDate (yyyy-MM-dd), type (OPD|Admission), q (search)
     */
    @GetMapping
    public List<VisitArchiveDto> searchArchives(
            @RequestParam(value = "startDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(value = "endDate", required = false)   @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(value = "type", required = false) String type,
            @RequestParam(value = "q", required = false) String q
    ) {
        return archiveService.search(startDate, endDate, type, q);
    }
}

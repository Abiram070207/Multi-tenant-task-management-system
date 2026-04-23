package com.rmc.hospital.controller;

import com.rmc.hospital.repository.*;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/debug")
@CrossOrigin(origins = "*")
public class SystemStatusController {

    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;
    private final LabTestDefinitionRepository labTestRepo;
    private final WardRepository wardRepository;
    private final BedRepository bedRepository;
    private final VisitRepository visitRepository;

    public SystemStatusController(UserRepository userRepository,
                                 MedicineRepository medicineRepository,
                                 LabTestDefinitionRepository labTestRepo,
                                 WardRepository wardRepository,
                                 BedRepository bedRepository,
                                 VisitRepository visitRepository) {
        this.userRepository = userRepository;
        this.medicineRepository = medicineRepository;
        this.labTestRepo = labTestRepo;
        this.wardRepository = wardRepository;
        this.bedRepository = bedRepository;
        this.visitRepository = visitRepository;
    }

    @GetMapping("/status")
    public Map<String, Object> getStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("totalUsers", userRepository.count());
        status.put("totalDoctors", userRepository.findByRoleAndActiveTrue("DOCTOR").size());
        status.put("totalMedicines", medicineRepository.count());
        status.put("totalLabTestDefinitions", labTestRepo.count());
        status.put("totalWards", wardRepository.count());
        status.put("totalBeds", bedRepository.count());
        status.put("totalVisits", visitRepository.count());
        status.put("serverTime", java.time.LocalDateTime.now().toString());
        return status;
    }
}

package com.rmc.hospital.controller;

import com.rmc.hospital.entity.Bed;
import com.rmc.hospital.entity.Ward;
import com.rmc.hospital.repository.BedRepository;
import com.rmc.hospital.repository.WardRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/wards")
@CrossOrigin(origins = "*")
public class WardController {

    private final WardRepository wardRepository;
    private final BedRepository bedRepository;

    public WardController(WardRepository wardRepository, BedRepository bedRepository) {
        this.wardRepository = wardRepository;
        this.bedRepository = bedRepository;
    }

    @GetMapping
    public List<Map<String, Object>> getAllWards() {
        return wardRepository.findAll().stream().map(w -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", w.getId());
            map.put("name", w.getName());
            map.put("category", w.getCategory());
            map.put("totalBeds", w.getBeds().size());
            map.put("availableBeds", w.getBeds().stream().filter(Bed::isAvailable).count());
            return map;
        }).collect(Collectors.toList());
    }

    @GetMapping("/{wardId}/beds/available")
    public List<Map<String, Object>> getAvailableBeds(@PathVariable Long wardId) {
        Ward ward = wardRepository.findById(wardId)
                .orElseThrow(() -> new RuntimeException("Ward not found"));
        
        return bedRepository.findByWardAndAvailableTrue(ward).stream().map(b -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", b.getId());
            map.put("bedNumber", b.getBedNumber());
            return map;
        }).collect(Collectors.toList());
    }

    @PostMapping
    public Ward createWard(@RequestBody Ward ward) {
        return wardRepository.save(ward);
    }

    @PutMapping("/{id}")
    public Ward updateWard(@PathVariable Long id, @RequestBody Ward wardDetails) {
        Ward ward = wardRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ward not found"));
        ward.setName(wardDetails.getName());
        ward.setCategory(wardDetails.getCategory());
        return wardRepository.save(ward);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteWard(@PathVariable Long id) {
        wardRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{wardId}/beds")
    public List<Bed> getAllBedsByWard(@PathVariable Long wardId) {
        Ward ward = wardRepository.findById(wardId)
                .orElseThrow(() -> new RuntimeException("Ward not found"));
        return ward.getBeds();
    }

    @PostMapping("/{wardId}/beds")
    public Bed addBedToWard(@PathVariable Long wardId, @RequestBody Bed bed) {
        Ward ward = wardRepository.findById(wardId)
                .orElseThrow(() -> new RuntimeException("Ward not found"));
        bed.setWard(ward);
        return bedRepository.save(bed);
    }

    @DeleteMapping("/beds/{bedId}")
    public ResponseEntity<?> deleteBed(@PathVariable Long bedId) {
        bedRepository.deleteById(bedId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/beds/toggle-availability")
    public ResponseEntity<?> toggleBedAvailability(@RequestBody Map<String, Object> payload) {
        Long bedId = Long.valueOf(payload.get("bedId").toString());
        boolean available = (boolean) payload.get("available");
        
        Bed bed = bedRepository.findById(bedId)
                .orElseThrow(() -> new RuntimeException("Bed not found"));
        
        bed.setAvailable(available);
        bedRepository.save(bed);
        return ResponseEntity.ok().build();
    }
}

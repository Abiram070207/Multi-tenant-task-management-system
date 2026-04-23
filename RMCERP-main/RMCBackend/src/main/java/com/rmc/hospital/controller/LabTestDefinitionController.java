package com.rmc.hospital.controller;

import com.rmc.hospital.entity.LabTestDefinition;
import com.rmc.hospital.repository.LabTestDefinitionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/lab-tests")
@CrossOrigin(origins = "*", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE})
public class LabTestDefinitionController {

    private final LabTestDefinitionRepository repository;

    public LabTestDefinitionController(LabTestDefinitionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<LabTestDefinition> getAll() {
        return repository.findAll();
    }

    @PostMapping
    public LabTestDefinition create(@RequestBody LabTestDefinition definition) {
        return repository.save(definition);
    }

    @PutMapping("/{id}")
    public LabTestDefinition update(@PathVariable Long id, @RequestBody LabTestDefinition details) {
        LabTestDefinition definition = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Test not found"));
        definition.setName(details.getName());
        definition.setPrice(details.getPrice());
        definition.setCategory(details.getCategory());
        return repository.save(definition);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}

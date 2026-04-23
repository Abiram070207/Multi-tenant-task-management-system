package com.rmc.hospital.service;

import com.rmc.hospital.entity.Medicine;
import com.rmc.hospital.repository.MedicineRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class MedicineService {

    private final MedicineRepository medicineRepository;

    public MedicineService(MedicineRepository medicineRepository) {
        this.medicineRepository = medicineRepository;
    }

    public List<Medicine> getAllMedicines() {
        return medicineRepository.findAll();
    }

    public List<Medicine> searchMedicines(String query) {
        return medicineRepository.findByNameContainingIgnoreCase(query);
    }

    public Medicine addMedicine(Medicine medicine) {
        return medicineRepository.save(medicine);
    }

    public Optional<Medicine> getMedicineById(Long id) {
        return medicineRepository.findById(id);
    }

    @Transactional
    public void deductStock(String medicineName, int quantity) {
        // Find medicine by name (assuming name is unique as per entity definition)
        List<Medicine> medicines = medicineRepository.findByNameContainingIgnoreCase(medicineName);
        
        // Try to find an exact match first
        Medicine target = medicines.stream()
                .filter(m -> m.getName().equalsIgnoreCase(medicineName))
                .findFirst()
                .orElse(medicines.isEmpty() ? null : medicines.get(0));

        if (target != null) {
            int currentStock = target.getStockQuantity() != null ? target.getStockQuantity() : 0;
            target.setStockQuantity(Math.max(0, currentStock - quantity));
            medicineRepository.save(target);
        }
    }

    @Transactional
    public Medicine updateMedicine(Long id, Medicine details) {
        return medicineRepository.findById(id)
                .map(medicine -> {
                    medicine.setName(details.getName());
                    medicine.setType(details.getType());
                    medicine.setStockQuantity(details.getStockQuantity());
                    medicine.setPrice(details.getPrice());
                    return medicineRepository.save(medicine);
                }).orElseThrow(() -> new RuntimeException("Medicine not found"));
    }

    @Transactional
    public void deleteMedicine(Long id) {
        medicineRepository.deleteById(id);
    }
}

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
        System.out.println(">>> STOCK DEDUCTION ATTEMPT: [" + medicineName + "], Qty: " + quantity);
        
        // Find medicine by name (assuming name is unique as per entity definition)
        List<Medicine> medicines = medicineRepository.findByNameContainingIgnoreCase(medicineName);
        System.out.println(">>> Matches found in DB: " + medicines.size());
        
        // Try to find an exact match first
        Medicine target = medicines.stream()
                .filter(m -> m.getName().equalsIgnoreCase(medicineName))
                .findFirst()
                .orElse(null);
        
        if (target == null && !medicines.isEmpty()) {
            target = medicines.get(0);
            System.out.println(">>> No exact match, using fuzzy first match: [" + target.getName() + "]");
        }

        if (target != null) {
            int currentStock = target.getStockQuantity() != null ? target.getStockQuantity() : 0;
            int newStock = Math.max(0, currentStock - quantity);
            System.out.println(">>> UPDATING STOCK for [" + target.getName() + "]: " + currentStock + " -> " + newStock);
            target.setStockQuantity(newStock);
            medicineRepository.save(target);
        } else {
            System.out.println(">>> CRITICAL: Medicine NOT FOUND in DB: [" + medicineName + "]");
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

package com.rmc.hospital.config;

import com.rmc.hospital.entity.*;
import com.rmc.hospital.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Base64;
import java.util.Optional;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(UserRepository userRepository, 
                                     WardRepository wardRepository, 
                                     BedRepository bedRepository,
                                     MedicineRepository medicineRepository,
                                     LabTestDefinitionRepository labTestRepo,
                                     TenantRepository tenantRepository) {
        return args -> {
            // 1. Create Tenants
            Tenant t1 = createTenantIfNotExist(tenantRepository, "Rajalakshmi Medical College", "rmc", "#2c3e50");
            Tenant t2 = createTenantIfNotExist(tenantRepository, "General Hospital", "general", "#16a085");

            Long rmcId = t1.getId();
            Long generalId = t2.getId();

            // 2. Create Admin Users
            createAdminIfNotExist(userRepository, "admin", "System Administrator", rmcId);
            createAdminIfNotExist(userRepository, "genadmin", "General Admin", generalId);

            // 3. Create Doctors for RMC
            createDoctorIfNotExist(userRepository, "drsmith", "John Smith", "Cardiology", "101", "A-Block", rmcId);
            createDoctorIfNotExist(userRepository, "drjones", "Sarah Jones", "Pediatrics", "202", "B-Block", rmcId);
            
            // 4. Create Doctors for General
            createDoctorIfNotExist(userRepository, "drbrown", "Michael Brown", "Neurology", "404", "D-Block", generalId);

            // 5. Ward & Bed Sample Data for RMC
            if (wardRepository.count() == 0) {
                createWardWithBeds(wardRepository, bedRepository, "General Ward A", "General", 5, rmcId);
                createWardWithBeds(wardRepository, bedRepository, "ICU", "Critical Care", 2, rmcId);
                
                // Ward for General
                createWardWithBeds(wardRepository, bedRepository, "Emergency", "Critical Care", 3, generalId);
            }

            // 6. Medicine Sample Data
            if (medicineRepository.count() == 0) {
                createMedicine(medicineRepository, "Paracetamol 500mg", "Tablet", 1000, 5.0, rmcId);
                createMedicine(medicineRepository, "Amoxicillin 250mg", "Capsule", 500, 15.0, rmcId);
                
                createMedicine(medicineRepository, "Ibuprofen 400mg", "Tablet", 300, 12.0, generalId);
            }

            // 7. Lab Test Sample Data
            if (labTestRepo.count() == 0) {
                createLabTest(labTestRepo, "Complete Blood Count (CBC)", 450.0, "Blood", rmcId);
                createLabTest(labTestRepo, "Blood Sugar", 120.0, "Blood", generalId);
            }
        };
    }

    private Tenant createTenantIfNotExist(TenantRepository repo, String name, String slug, String color) {
        return repo.findBySlug(slug).orElseGet(() -> {
            Tenant t = new Tenant();
            t.setName(name);
            t.setSlug(slug);
            t.setPrimaryColor(color);
            return repo.save(t);
        });
    }

    private void createAdminIfNotExist(UserRepository repo, String username, String name, Long tenantId) {
        if (repo.findByUsername(username).isEmpty()) {
            User admin = new User();
            admin.setUsername(username);
            admin.setPassword(Base64.getEncoder().encodeToString("admin".getBytes()));
            admin.setFullName(name);
            admin.setRole("ADMIN");
            admin.setTenantId(tenantId);
            repo.save(admin);
        }
    }

    private void createMedicine(MedicineRepository repo, String name, String type, int qty, double price, Long tenantId) {
        Medicine m = new Medicine();
        m.setName(name);
        m.setType(type);
        m.setStockQuantity(qty);
        m.setPrice(price);
        m.setTenantId(tenantId);
        repo.save(m);
    }

    private void createLabTest(LabTestDefinitionRepository repo, String name, double price, String cat, Long tenantId) {
        LabTestDefinition t = new LabTestDefinition();
        t.setName(name);
        t.setPrice(price);
        t.setCategory(cat);
        t.setTenantId(tenantId);
        repo.save(t);
    }

    private void createWardWithBeds(WardRepository wardRepo, BedRepository bedRepo, String name, String category, int bedCount, Long tenantId) {
        Ward ward = new Ward();
        ward.setName(name);
        ward.setCategory(category);
        ward.setTenantId(tenantId);
        final Ward savedWard = wardRepo.save(ward);

        for (int i = 1; i <= bedCount; i++) {
            Bed bed = new Bed();
            bed.setBedNumber(name.split(" ")[0].charAt(0) + "-" + String.format("%02d", i));
            bed.setAvailable(true);
            bed.setWard(savedWard);
            bed.setTenantId(tenantId);
            bedRepo.save(bed);
        }
    }

    private void createDoctorIfNotExist(UserRepository userRepository, String username, String fullName, String dept, String room, String block, Long tenantId) {
        if (userRepository.findByUsername(username).isEmpty()) {
            User doctor = new User();
            doctor.setUsername(username);
            doctor.setPassword(Base64.getEncoder().encodeToString("doc123".getBytes()));
            doctor.setFullName(fullName);
            doctor.setRole("DOCTOR");
            doctor.setDepartment(dept);
            doctor.setRoomNumber(room);
            doctor.setBlock(block);
            doctor.setTenantId(tenantId);
            userRepository.save(doctor);
        }
    }
}

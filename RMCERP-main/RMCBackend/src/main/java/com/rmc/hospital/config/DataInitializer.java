package com.rmc.hospital.config;

import com.rmc.hospital.entity.*;
import com.rmc.hospital.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Base64;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(UserRepository userRepository, 
                                     WardRepository wardRepository, 
                                     BedRepository bedRepository,
                                     MedicineRepository medicineRepository,
                                     LabTestDefinitionRepository labTestRepo) {
        return args -> {
            if (userRepository.findByUsername("admin").isEmpty()) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setPassword(Base64.getEncoder().encodeToString("admin123".getBytes()));
                admin.setFullName("Administrator");
                admin.setRole("ADMIN");
                userRepository.save(admin);
            }

            // Cleanup existing doctor names if they have Dr. prefix
            userRepository.findAll().stream()
                .filter(u -> "DOCTOR".equals(u.getRole()))
                .forEach(u -> {
                    String oldName = u.getFullName();
                    if (oldName.startsWith("Dr. ") || oldName.startsWith("Dr ")) {
                        u.setFullName(oldName.replace("Dr. ", "").replace("Dr ", ""));
                        userRepository.save(u);
                    }
                });

            createDoctorIfNotExist(userRepository, "drsmith", "John Smith", "Cardiology", "101", "A-Block");
            createDoctorIfNotExist(userRepository, "drjones", "Sarah Jones", "Pediatrics", "202", "B-Block");
            createDoctorIfNotExist(userRepository, "drwilliams", "Robert Williams", "Orthopedics", "303", "C-Block");
            createDoctorIfNotExist(userRepository, "drbrown", "Michael Brown", "Neurology", "404", "D-Block");
            createDoctorIfNotExist(userRepository, "drdavis", "Emily Davis", "Dermatology", "505", "B-Block");
            createDoctorIfNotExist(userRepository, "drmiller", "David Miller", "ENT", "102", "A-Block");
            createDoctorIfNotExist(userRepository, "drwilson", "Sarah Wilson", "Gynaecology", "205", "C-Block");

            // --- Ward & Bed Sample Data ---
            if (wardRepository.count() == 0) {
                createWardWithBeds(wardRepository, bedRepository, "General Ward A", "General", 10);
                createWardWithBeds(wardRepository, bedRepository, "General Ward B", "General", 10);
                createWardWithBeds(wardRepository, bedRepository, "Semi-Private Ward", "Semi-Private", 6);
                createWardWithBeds(wardRepository, bedRepository, "Private Room 101", "Private", 1);
                createWardWithBeds(wardRepository, bedRepository, "Private Room 102", "Private", 1);
                createWardWithBeds(wardRepository, bedRepository, "ICU", "Critical Care", 5);
                createWardWithBeds(wardRepository, bedRepository, "NICU", "Critical Care", 4);
                createWardWithBeds(wardRepository, bedRepository, "Post-OP Ward", "Specialty", 8);
                createWardWithBeds(wardRepository, bedRepository, "Emergency", "Critical Care", 8);
                createWardWithBeds(wardRepository, bedRepository, "Maternity Ward", "Specialty", 6);
            }

            // --- Medicine Sample Data ---
            if (medicineRepository.count() == 0) {
                createMedicine(medicineRepository, "Paracetamol 500mg", "Tablet", 1000, 5.0);
                createMedicine(medicineRepository, "Amoxicillin 250mg", "Capsule", 500, 15.0);
                createMedicine(medicineRepository, "Cough Syrup", "Syrup", 100, 45.0);
                createMedicine(medicineRepository, "Cetirizine 10mg", "Tablet", 800, 8.0);
                createMedicine(medicineRepository, "Ibuprofen 400mg", "Tablet", 600, 12.0);
                createMedicine(medicineRepository, "Metformin 500mg", "Tablet", 1200, 10.0);
                createMedicine(medicineRepository, "Amlodipine 5mg", "Tablet", 900, 18.0);
                createMedicine(medicineRepository, "Omeprazole 20mg", "Capsule", 750, 22.0);
                createMedicine(medicineRepository, "Azithromycin 500mg", "Tablet", 300, 65.0);
                createMedicine(medicineRepository, "Vitamin C 1000mg", "Effervescent", 400, 35.0);
                createMedicine(medicineRepository, "Pantoprazole 40mg", "Tablet", 1500, 12.0);
                createMedicine(medicineRepository, "Digoxin 0.25mg", "Tablet", 200, 25.0);
                createMedicine(medicineRepository, "Furosemide 40mg", "Tablet", 500, 7.0);
                createMedicine(medicineRepository, "Atorvastatin 10mg", "Tablet", 1000, 14.0);
                createMedicine(medicineRepository, "Metoprolol 25mg", "Tablet", 800, 9.0);
            }

            // --- Lab Test Sample Data ---
            if (labTestRepo.count() == 0) {
                createLabTest(labTestRepo, "Complete Blood Count (CBC)", 450.0, "Blood");
                createLabTest(labTestRepo, "Blood Sugar (Fasting)", 120.0, "Blood");
                createLabTest(labTestRepo, "Lipid Profile", 850.0, "Blood");
                createLabTest(labTestRepo, "Liver Function Test (LFT)", 750.0, "Blood");
                createLabTest(labTestRepo, "Kidney Function Test (KFT)", 800.0, "Blood");
                createLabTest(labTestRepo, "Thyroid Profile (T3, T4, TSH)", 950.0, "Blood");
                createLabTest(labTestRepo, "Urine Routine & Microscopy", 250.0, "Urine");
                createLabTest(labTestRepo, "X-Ray Chest PA View", 600.0, "Radiology");
                createLabTest(labTestRepo, "ECG", 350.0, "Cardiology");
                createLabTest(labTestRepo, "Ultrasound Abdomen", 1200.0, "Radiology");
                createLabTest(labTestRepo, "HBA1C", 550.0, "Blood");
                createLabTest(labTestRepo, "Vitamin D3", 1500.0, "Blood");
                createLabTest(labTestRepo, "Vitamin B12", 1200.0, "Blood");
                createLabTest(labTestRepo, "CRP", 400.0, "Blood");
                createLabTest(labTestRepo, "D-Dimer", 1800.0, "Blood");
            }
        };
    }

    private void createMedicine(MedicineRepository repo, String name, String type, int qty, double price) {
        Medicine m = new Medicine();
        m.setName(name);
        m.setType(type);
        m.setStockQuantity(qty);
        m.setPrice(price);
        repo.save(m);
    }

    private void createLabTest(LabTestDefinitionRepository repo, String name, double price, String cat) {
        LabTestDefinition t = new LabTestDefinition();
        t.setName(name);
        t.setPrice(price);
        t.setCategory(cat);
        repo.save(t);
    }

    private void createWardWithBeds(WardRepository wardRepo, BedRepository bedRepo, String name, String category, int bedCount) {
        Ward ward = new Ward();
        ward.setName(name);
        ward.setCategory(category);
        final Ward savedWard = wardRepo.save(ward);

        for (int i = 1; i <= bedCount; i++) {
            Bed bed = new Bed();
            bed.setBedNumber(name.split(" ")[0].charAt(0) + "-" + String.format("%02d", i));
            bed.setAvailable(true);
            bed.setWard(savedWard);
            bedRepo.save(bed);
        }
    }

    private void createDoctorIfNotExist(UserRepository userRepository, String username, String fullName, String dept, String room, String block) {
        if (userRepository.findByUsername(username).isEmpty()) {
            User doctor = new User();
            doctor.setUsername(username);
            doctor.setPassword(Base64.getEncoder().encodeToString("doc123".getBytes()));
            doctor.setFullName(fullName);
            doctor.setRole("DOCTOR");
            doctor.setDepartment(dept);
            doctor.setRoomNumber(room);
            doctor.setBlock(block);
            userRepository.save(doctor);
        }
    }
}

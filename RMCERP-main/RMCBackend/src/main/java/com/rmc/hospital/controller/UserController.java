package com.rmc.hospital.controller;

import com.rmc.hospital.entity.User;
import com.rmc.hospital.repository.UserRepository;
import com.rmc.hospital.repository.TenantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TenantRepository tenantRepository;

    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PostMapping
    public User createUser(@RequestBody User user) {
        String encoded = Base64.getEncoder().encodeToString(user.getPassword().getBytes());
        user.setPassword(encoded);
        return userRepository.save(user);
    }

    @PutMapping("/{id}")
    public User updateUser(@PathVariable Long id, @RequestBody User userDetails) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setUsername(userDetails.getUsername());
        user.setFullName(userDetails.getFullName());
        user.setRole(userDetails.getRole());
        user.setActive(userDetails.isActive());
        user.setDepartment(userDetails.getDepartment());
        user.setRoomNumber(userDetails.getRoomNumber());
        user.setBlock(userDetails.getBlock());

        if (userDetails.getPassword() != null && !userDetails.getPassword().isEmpty()) {
            String encoded = Base64.getEncoder().encodeToString(userDetails.getPassword().getBytes());
            user.setPassword(encoded);
        }

        return userRepository.save(user);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        return userRepository.findByUsername(username)
                .filter(User::isActive)
                .map(user -> {
                    String decodedPassword = new String(Base64.getDecoder().decode(user.getPassword()));
                    if (password.equals(decodedPassword)) {
                        Map<String, Object> response = new HashMap<>();
                        response.put("role", user.getRole());
                        response.put("name", user.getFullName());
                        response.put("username", user.getUsername());
                        response.put("tenantId", user.getTenantId());

                        // Fetch tenant branding info
                        tenantRepository.findById(user.getTenantId()).ifPresent(t -> {
                            response.put("tenantName", t.getName());
                            response.put("tenantLogo", t.getLogoUrl());
                            response.put("tenantColor", t.getPrimaryColor());
                        });

                        return ResponseEntity.ok(response);
                    }
                    return ResponseEntity.status(401)
                            .body(Map.of("error", "Invalid password"));
                })
                .orElse(ResponseEntity.status(401)
                        .body(Map.of("error", "Invalid username or account disabled")));
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<Map<String, Object>>> getDoctors() {
        List<User> doctors = userRepository.findByRoleAndActiveTrue("DOCTOR");

        List<Map<String, Object>> result = doctors.stream()
                .map(u -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", u.getId());
                    m.put("name", u.getFullName());
                    m.put("username", u.getUsername());
                    m.put("department", u.getDepartment());
                    m.put("roomNumber", u.getRoomNumber());
                    m.put("block", u.getBlock());
                    return m;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }
}
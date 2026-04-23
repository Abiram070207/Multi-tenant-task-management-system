package com.rmc.hospital.repository;

import com.rmc.hospital.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Used by login
    Optional<User> findByUsername(String username);

    Optional<User> findByFullName(String fullName);

    // -----------------------------------------------------------------
    // NEW: fetch only active doctors
    // -----------------------------------------------------------------
    List<User> findByRoleAndActiveTrue(String role);
}
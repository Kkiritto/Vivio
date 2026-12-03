package com.example.app.phobia;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PhobiaRepository extends JpaRepository<Phobia, Long> {
    List<Phobia> findByClientIdOrderByStepOrderAsc(Long clientId);
}
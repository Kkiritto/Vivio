package com.example.app.phobia;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PhobiaRepository extends JpaRepository<Phobia, Long> {

    List<Phobia> findByClientIdOrderByStepOrderAsc(Long clientId);

    @Query("""
            select p
            from Phobia p
            where p.id = :phobiaId
              and p.client.therapist.id = :therapistId
            """)
    Optional<Phobia> findOwnedById(
            @Param("phobiaId") Long phobiaId,
            @Param("therapistId") Long therapistId
    );
}
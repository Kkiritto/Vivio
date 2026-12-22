package com.example.app.session;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SessionRepository extends JpaRepository<Session, Long> {

    List<Session> findByClientIdOrderByStartTimeDesc(Long clientId);

    @Query("""
            select s
            from Session s
            where s.id = :sessionId
              and s.client.therapist.id = :therapistId
            """)
    Optional<Session> findOwnedById(
            @Param("sessionId") Long sessionId,
            @Param("therapistId") Long therapistId
    );
}
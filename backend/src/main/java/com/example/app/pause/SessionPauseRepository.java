package com.example.app.pause;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SessionPauseRepository extends JpaRepository<SessionPause, Long> {

    List<SessionPause> findBySessionIdOrderByStartTimeAsc(Long sessionId);

    @Query("""
            select p
            from SessionPause p
            where p.id = :pauseId
              and p.session.client.therapist.id = :therapistId
            """)
    Optional<SessionPause> findOwnedById(
            @Param("pauseId") Long pauseId,
            @Param("therapistId") Long therapistId
    );
}
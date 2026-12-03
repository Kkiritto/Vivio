package com.example.app.pause;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SessionPauseRepository extends JpaRepository<SessionPause, Long> {
    List<SessionPause> findBySessionIdOrderByStartTimeAsc(Long sessionId);
}
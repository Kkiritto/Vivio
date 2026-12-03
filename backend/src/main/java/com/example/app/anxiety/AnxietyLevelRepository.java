package com.example.app.anxiety;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnxietyLevelRepository extends JpaRepository<AnxietyLevel, Long> {
    List<AnxietyLevel> findBySessionIdOrderByTimeAsc(Long sessionId);
}
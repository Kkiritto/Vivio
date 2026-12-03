package com.example.app.setting;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SettingsRepository extends JpaRepository<Settings, Long> {
    List<Settings> findBySessionIdOrderByIdAsc(Long sessionId);
}
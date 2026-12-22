package com.example.app.anxiety;

import com.example.app.session.Session;
import com.example.app.setting.Settings;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "anxiety_level")
public class AnxietyLevel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private Session session;

    @Column(name = "anxiety_value", nullable = false)
    private Integer value;

    @Column(nullable = false)
    private LocalDateTime time = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "setting_id")
    private Settings setting;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SudType status;

    public Long getId() {
        return id;
    }

    public Session getSession() {
        return session;
    }

    public void setSession(Session session) {
        this.session = session;
    }

    public Integer getValue() {
        return value;
    }

    public void setValue(Integer value) {
        this.value = value;
    }

    public LocalDateTime getTime() {
        return time;
    }

    public void setTime(LocalDateTime time) {
        this.time = time;
    }

    public Settings getSetting() {
        return setting;
    }

    public void setSetting(Settings setting) {
        this.setting = setting;
    }

    public SudType getStatus() {
        return status;
    }

    public void setStatus(SudType status) {
        this.status = status;
    }
}
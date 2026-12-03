package com.example.app.pause;

import com.example.app.session.Session;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "session_pause")
public class SessionPause {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PauseType type;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private Session session;

    @Column(name = "start_time", nullable = false)
    private LocalDateTime startTime = LocalDateTime.now();

    @Column(name = "end_time")
    private LocalDateTime endTime;

    public Long getId() { return id; }
    public PauseType getType() { return type; }
    public void setType(PauseType type) { this.type = type; }
    public Session getSession() { return session; }
    public void setSession(Session session) { this.session = session; }
    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }
    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
}
package com.example.app.client;

import com.example.app.user.User;
import jakarta.persistence.*;

@Entity
@Table(name = "client")
public class Client {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "goal_of_therapy", columnDefinition = "TEXT")
    private String goalOfTherapy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ClientStatus status = ClientStatus.ACTIVE;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User therapist;

    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getGoalOfTherapy() { return goalOfTherapy; }
    public void setGoalOfTherapy(String goalOfTherapy) { this.goalOfTherapy = goalOfTherapy; }
    public ClientStatus getStatus() { return status; }
    public void setStatus(ClientStatus status) { this.status = status; }
    public User getTherapist() { return therapist; }
    public void setTherapist(User therapist) { this.therapist = therapist; }
}
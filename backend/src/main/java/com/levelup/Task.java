package com.levelup;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class Task {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String title;
    @Enumerated(EnumType.STRING)
    public Difficulty difficulty;
    public int xp;
    public boolean done;
    public Instant completedAt;
    @ManyToOne(fetch = FetchType.LAZY) @JsonIgnore
    public Phase phase;
}

package com.levelup;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class Redemption {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String rewardTitle;
    public int xpSpent;
    public Instant redeemedAt = Instant.now();
}

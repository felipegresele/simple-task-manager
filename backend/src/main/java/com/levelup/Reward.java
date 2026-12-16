package com.levelup;

import jakarta.persistence.*;

@Entity
public class Reward {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String title;
    public String icon;
    public int costXp;
    /** DAILY, WEEKLY ou BIG */
    public String category;
}

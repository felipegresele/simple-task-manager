package com.levelup;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Phase {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String title;
    public int position;
    @OneToMany(mappedBy = "phase", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    public List<Task> tasks = new ArrayList<>();
}

package com.levelup;

public enum Difficulty {
    EASY(15), MEDIUM(30), HARD(60), EPIC(120);
    public final int xp;
    Difficulty(int xp) { this.xp = xp; }
}

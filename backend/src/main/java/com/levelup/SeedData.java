package com.levelup;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SeedData {
    @Bean
    CommandLineRunner seed(PhaseRepository phases, RewardRepository rewards) {
        return args -> {
            if (phases.count() == 0) {
                String[][] plan = {
                    {"Ferramentas de base: Linux e Git", "Instalar e configurar o Git", "Comandos básicos do terminal", "Branches e merge"},
                    {"Banco de dados (SQL)", "SELECT, WHERE e ORDER BY", "JOINs", "Modelagem de tabelas"},
                    {"Fundamentos de arquitetura", "Camadas e responsabilidades", "REST na prática"}};
                Difficulty[] d = {Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD};
                for (int i = 0; i < plan.length; i++) {
                    Phase p = new Phase();
                    p.title = plan[i][0];
                    p.position = i;
                    for (int j = 1; j < plan[i].length; j++) {
                        Task t = new Task();
                        t.title = plan[i][j];
                        t.difficulty = d[(j - 1) % d.length];
                        t.xp = t.difficulty.xp;
                        t.phase = p;
                        p.tasks.add(t);
                    }
                    phases.save(p);
                }
            }
            if (rewards.count() == 0) {
                Object[][] rs = {
                    {"Um episódio de anime", "📺", 60, "DAILY"}, {"1h de videogame", "🎮", 120, "DAILY"},
                    {"Dormir até tarde no fim de semana", "🛏️", 240, "WEEKLY"}, {"Pedir delivery", "🍔", 480, "WEEKLY"},
                    {"Filme no cinema", "🎬", 600, "WEEKLY"},
                    {"Upgrade do setup: monitor, cadeira ou teclado", "🖥️", 12000, "BIG"}};
                for (Object[] x : rs) {
                    Reward r = new Reward();
                    r.title = (String) x[0]; r.icon = (String) x[1]; r.costXp = (Integer) x[2]; r.category = (String) x[3];
                    rewards.save(r);
                }
            }
        };
    }
}

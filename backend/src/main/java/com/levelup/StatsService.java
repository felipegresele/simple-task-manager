package com.levelup;

import java.time.*;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

record Level(String name, int minXp) {}

record Stats(long earned, long spent, long balance, String level, long levelMinXp,
             String nextLevel, Long nextLevelXp, long tasksDone, long tasksTotal,
             int streak, long earnedToday, int minXpToday, Map<String, Integer> activity) {}

@Service
public class StatsService {
    static final List<Level> LEVELS = List.of(
            new Level("Júnior", 0), new Level("Pleno", 3000), new Level("Sênior", 4000),
            new Level("Staff", 10000), new Level("Principal", 25000));

    private final TaskRepository tasks;
    private final RedemptionRepository redemptions;
    private final int minXpToday;
    private final ZoneId zone = ZoneId.systemDefault();

    StatsService(TaskRepository tasks, RedemptionRepository redemptions,
                 @Value("${app.min-xp-today}") int minXpToday) {
        this.tasks = tasks;
        this.redemptions = redemptions;
        this.minXpToday = minXpToday;
    }

    Stats compute() {
        long earned = tasks.earnedXp();
        long spent = redemptions.spentXp();
        long earnedToday = tasks.earnedSince(LocalDate.now(zone).atStartOfDay(zone).toInstant());

        int idx = 0;
        for (int i = 0; i < LEVELS.size(); i++) if (earned >= LEVELS.get(i).minXp()) idx = i;
        Level cur = LEVELS.get(idx);
        Level next = idx + 1 < LEVELS.size() ? LEVELS.get(idx + 1) : null;

        List<Task> done = tasks.findByDoneTrue();
        Map<String, Integer> activity = new TreeMap<>();
        for (Task t : done) {
            if (t.completedAt == null) continue;
            activity.merge(t.completedAt.atZone(zone).toLocalDate().toString(), t.xp, Integer::sum);
        }

        LocalDate day = LocalDate.now(zone);
        if (!activity.containsKey(day.toString())) day = day.minusDays(1);
        int streak = 0;
        while (activity.containsKey(day.toString())) { streak++; day = day.minusDays(1); }

        LocalDate from = LocalDate.now(zone).minusDays(27);
        Map<String, Integer> last28 = new LinkedHashMap<>();
        for (int i = 0; i < 28; i++) {
            String k = from.plusDays(i).toString();
            last28.put(k, activity.getOrDefault(k, 0));
        }

        return new Stats(earned, spent, earned - spent, cur.name(), cur.minXp(),
            next == null ? null : next.name(), next == null ? null : (long) next.minXp(),
            done.size(), tasks.count(), streak, earnedToday, minXpToday, last28);
    }
}

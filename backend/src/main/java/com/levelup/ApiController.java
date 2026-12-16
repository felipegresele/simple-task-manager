package com.levelup;

import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

record PhaseIn(String title) {}
record TaskIn(String title, Difficulty difficulty) {}
record RewardIn(String title, String icon, int costXp, String category) {}

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class ApiController {
    private final PhaseRepository phases;
    private final TaskRepository tasks;
    private final RewardRepository rewards;
    private final RedemptionRepository redemptions;
    private final StatsService stats;

    ApiController(PhaseRepository phases, TaskRepository tasks, RewardRepository rewards,
                  RedemptionRepository redemptions, StatsService stats) {
        this.phases = phases;
        this.tasks = tasks;
        this.rewards = rewards;
        this.redemptions = redemptions;
        this.stats = stats;
    }

    private static ResponseStatusException bad(String msg) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, msg);
    }

    @GetMapping("/stats")
    public Stats stats() { return stats.compute(); }

    // ---- plano ----
    @GetMapping("/phases")
    @Transactional(readOnly = true)
    public List<Phase> phases() { return phases.findAllByOrderByPositionAsc(); }

    @PostMapping("/phases")
    public Phase addPhase(@RequestBody PhaseIn in) {
        if (in.title() == null || in.title().isBlank()) throw bad("Dê um nome à fase.");
        Phase p = new Phase();
        p.title = in.title().trim();
        p.position = (int) phases.count();
        return phases.save(p);
    }

    @DeleteMapping("/phases/{id}")
    public void deletePhase(@PathVariable Long id) { phases.deleteById(id); }

    @PostMapping("/phases/{id}/tasks")
    @Transactional
    public Task addTask(@PathVariable Long id, @RequestBody TaskIn in) {
        if (in.title() == null || in.title().isBlank()) throw bad("Dê um nome à tarefa.");
        Phase p = phases.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        Task t = new Task();
        t.title = in.title().trim();
        t.difficulty = in.difficulty() == null ? Difficulty.MEDIUM : in.difficulty();
        t.xp = t.difficulty.xp;
        t.phase = p;
        return tasks.save(t);
    }

    @PatchMapping("/tasks/{id}/toggle")
    @Transactional
    public Task toggle(@PathVariable Long id) {
        Task t = tasks.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        t.done = !t.done;
        t.completedAt = t.done ? Instant.now() : null;
        return t;
    }

    @DeleteMapping("/tasks/{id}")
    public void deleteTask(@PathVariable Long id) { tasks.deleteById(id); }

    // ---- recompensas ----
    @GetMapping("/rewards")
    public List<Reward> rewards() { return rewards.findAllByOrderByCostXpAsc(); }

    @PostMapping("/rewards")
    public Reward addReward(@RequestBody RewardIn in) {
        if (in.title() == null || in.title().isBlank()) throw bad("Dê um nome à recompensa.");
        if (in.costXp() <= 0) throw bad("O preço em XP precisa ser maior que zero.");
        Reward r = new Reward();
        r.title = in.title().trim();
        r.icon = in.icon() == null || in.icon().isBlank() ? "🎁" : in.icon();
        r.costXp = in.costXp();
        r.category = in.category() == null ? "DAILY" : in.category();
        return rewards.save(r);
    }

    @DeleteMapping("/rewards/{id}")
    public void deleteReward(@PathVariable Long id) { rewards.deleteById(id); }

    @PostMapping("/rewards/{id}/redeem")
    @Transactional
    public Stats redeem(@PathVariable Long id) {
        Reward r = rewards.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        Stats s = stats.compute();
        if (s.earnedToday() < s.minXpToday())
            throw bad("Ganhe " + s.minXpToday() + " XP hoje antes de gastar.");
        if (s.balance() < r.costXp)
            throw bad("Faltam " + (r.costXp - s.balance()) + " XP.");
        Redemption red = new Redemption();
        red.rewardTitle = r.title;
        red.xpSpent = r.costXp;
        redemptions.save(red);
        return stats.compute();
    }

    @GetMapping("/redemptions")
    public List<Redemption> history() { return redemptions.findTop10ByOrderByRedeemedAtDesc(); }
}

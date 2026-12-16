package com.levelup;

import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface PhaseRepository extends JpaRepository<Phase, Long> {
    List<Phase> findAllByOrderByPositionAsc();
}

interface TaskRepository extends JpaRepository<Task, Long> {
    @Query("select coalesce(sum(t.xp), 0) from Task t where t.done = true")
    long earnedXp();

    @Query("select coalesce(sum(t.xp), 0) from Task t where t.done = true and t.completedAt >= :since")
    long earnedSince(Instant since);

    List<Task> findByDoneTrue();
}

interface RewardRepository extends JpaRepository<Reward, Long> {
    List<Reward> findAllByOrderByCostXpAsc();
}

interface RedemptionRepository extends JpaRepository<Redemption, Long> {
    @Query("select coalesce(sum(r.xpSpent), 0) from Redemption r")
    long spentXp();

    List<Redemption> findTop10ByOrderByRedeemedAtDesc();
}

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import type { Category, Difficulty, Phase, Reward, Stats } from "./types";

const DIFF: Record<Difficulty, { label: string; xp: number }> = {
  EASY: { label: "Fácil", xp: 15 },
  MEDIUM: { label: "Média", xp: 30 },
  HARD: { label: "Difícil", xp: 60 },
  EPIC: { label: "Épica", xp: 120 },
};
const GROUPS: { key: Category; title: string }[] = [
  { key: "BIG", title: "Metas grandes" },
  { key: "DAILY", title: "Para hoje" },
  { key: "WEEKLY", title: "Para a semana" },
];
const fmt = (n: number) => n.toLocaleString("pt-BR");

export default function App() {
  const [tab, setTab] = useState<"plan" | "rewards">("plan");
  const [stats, setStats] = useState<Stats | null>(null);
  const [phases, setPhases] = useState<Phase[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [s, p, r] = await Promise.all([api.stats(), api.phases(), api.rewards()]);
      setStats(s); setPhases(p); setRewards(r); setError("");
    } catch {
      setError("Não consegui falar com o servidor. Confira se o backend está rodando na porta 8080.");
    }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const run = async (fn: () => Promise<unknown>) => {
    try { await fn(); await refresh(); } catch (e) { setError((e as Error).message); }
  };

  if (!stats) return <main className="shell"><p className="muted">{error || "Carregando…"}</p></main>;

  const span = stats.nextLevelXp ? stats.nextLevelXp - stats.levelMinXp : 1;
  const levelPct = stats.nextLevelXp ? Math.min(100, ((stats.earned - stats.levelMinXp) / span) * 100) : 100;

  return (
    <main className="shell">
      <header className="hero">
        <div>
          <p className="level-name">{stats.level}</p>
          <p className="xp-total"><b>{fmt(stats.balance)}</b> XP para gastar</p>
          <div className="bar"><i style={{ width: `${levelPct}%` }} /></div>
          <p className="muted small">
            {stats.nextLevel
              ? `Faltam ${fmt(stats.nextLevelXp! - stats.earned)} XP para ${stats.nextLevel}. 1 XP = 1 minuto de aula.`
              : "Nível máximo atingido."}
          </p>
        </div>
        <dl className="numbers">
          <div><dt>tarefas</dt><dd>{stats.tasksDone}/{stats.tasksTotal}</dd></div>
          <div><dt>dias seguidos</dt><dd>{stats.streak}</dd></div>
          <div><dt>XP hoje</dt><dd>{stats.earnedToday}</dd></div>
        </dl>
        <Heatmap activity={stats.activity} />
      </header>

      <nav className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "plan"} onClick={() => setTab("plan")}>Plano</button>
        <button role="tab" aria-selected={tab === "rewards"} onClick={() => setTab("rewards")}>Recompensas</button>
      </nav>

      {error && <p className="error" role="alert" onClick={() => setError("")}>{error}</p>}

      {tab === "plan"
        ? <Plan phases={phases} run={run} />
        : <Rewards rewards={rewards} stats={stats} run={run} />}
    </main>
  );
}

function Heatmap({ activity }: { activity: Record<string, number> }) {
  return (
    <div className="heat" aria-label="Constância nos últimos 28 dias">
      {Object.entries(activity).map(([day, xp]) => (
        <span key={day} title={`${day}: ${xp} XP`} className={xp === 0 ? "" : xp < 60 ? "l1" : xp < 120 ? "l2" : "l3"} />
      ))}
    </div>
  );
}

function Plan({ phases, run }: { phases: Phase[]; run: (fn: () => Promise<unknown>) => Promise<void> }) {
  const firstOpen = phases.find((p) => p.tasks.some((t) => !t.done))?.id ?? phases[0]?.id ?? null;
  const [open, setOpen] = useState<number | null>(firstOpen);
  const [newPhase, setNewPhase] = useState("");

  return (
    <section className="stack">
      {phases.map((p, i) => {
        const done = p.tasks.filter((t) => t.done).length;
        const total = p.tasks.length;
        const xp = p.tasks.reduce((a, t) => a + t.xp, 0);
        const isOpen = open === p.id;
        return (
          <article key={p.id} className={`phase ${isOpen ? "open" : ""}`}>
            <button className="phase-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : p.id)}>
              <span className="badge">{i}</span>
              <span className="grow">
                <strong>{p.title}</strong>
                <span className="bar thin"><i style={{ width: total ? `${(done / total) * 100}%` : 0 }} /></span>
                <span className="muted small">{done}/{total} tarefas · {fmt(xp)} XP no total</span>
              </span>
              {total > 0 && done === total && <span className="tag ok">concluída</span>}
            </button>
            {isOpen && (
              <div className="phase-body">
                {p.tasks.length === 0 && <p className="muted">Nenhuma tarefa ainda. Adicione a primeira abaixo.</p>}
                {p.tasks.map((t) => (
                  <div key={t.id} className={`task ${t.done ? "done" : ""}`}>
                    <label>
                      <input type="checkbox" checked={t.done} onChange={() => run(() => api.toggleTask(t.id))} />
                      <span>{t.title}</span>
                    </label>
                    <span className="xp">+{t.xp} XP</span>
                    <button className="ghost" aria-label={`Remover ${t.title}`} onClick={() => run(() => api.deleteTask(t.id))}>×</button>
                  </div>
                ))}
                <TaskForm onAdd={(title, d) => run(() => api.addTask(p.id, title, d))} />
                <button className="link danger" onClick={() => confirm(`Remover a fase "${p.title}"?`) && run(() => api.deletePhase(p.id))}>
                  Remover fase
                </button>
              </div>
            )}
          </article>
        );
      })}
      <form className="inline" onSubmit={(e) => { e.preventDefault(); if (newPhase.trim()) { run(() => api.addPhase(newPhase)); setNewPhase(""); } }}>
        <input value={newPhase} onChange={(e) => setNewPhase(e.target.value)} placeholder="Nome da nova fase" />
        <button className="primary">Adicionar fase</button>
      </form>
    </section>
  );
}

function TaskForm({ onAdd }: { onAdd: (title: string, d: Difficulty) => void }) {
  const [title, setTitle] = useState("");
  const [d, setD] = useState<Difficulty>("MEDIUM");
  return (
    <form className="inline" onSubmit={(e) => { e.preventDefault(); if (title.trim()) { onAdd(title, d); setTitle(""); } }}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nova tarefa" />
      <select value={d} onChange={(e) => setD(e.target.value as Difficulty)} aria-label="Dificuldade">
        {Object.entries(DIFF).map(([k, v]) => <option key={k} value={k}>{v.label} · {v.xp} XP</option>)}
      </select>
      <button className="primary">Adicionar tarefa</button>
    </form>
  );
}

function Rewards({ rewards, stats, run }: { rewards: Reward[]; stats: Stats; run: (fn: () => Promise<unknown>) => Promise<void> }) {
  const [f, setF] = useState({ title: "", icon: "🎁", costXp: 100, category: "DAILY" as Category });
  const needStudy = stats.earnedToday < stats.minXpToday;

  return (
    <section className="stack">
      {needStudy && (
        <p className="notice">Ganhe {stats.minXpToday - stats.earnedToday} XP hoje para liberar os resgates.</p>
      )}
      {GROUPS.map((g) => {
        const list = rewards.filter((r) => r.category === g.key);
        if (!list.length) return null;
        return (
          <div key={g.key}>
            <h2>{g.title}</h2>
            <div className={g.key === "BIG" ? "stack" : "grid"}>
              {list.map((r) => {
                const missing = r.costXp - stats.balance;
                const can = missing <= 0 && !needStudy;
                return (
                  <article key={r.id} className={`reward ${g.key === "BIG" ? "big" : ""}`}>
                    <span className="icon" aria-hidden>{r.icon}</span>
                    <div className="grow">
                      <strong>{r.title}</strong>
                      <span className="muted small">≈ {fmt(r.costXp)} min de aula</span>
                      <span className="bar thin"><i style={{ width: `${Math.min(100, (stats.balance / r.costXp) * 100)}%` }} /></span>
                      <span className="muted small">{missing > 0 ? `Faltam ${fmt(missing)} XP` : needStudy ? "Estude antes de gastar" : "Pronto para resgatar"}</span>
                    </div>
                    <div className="buy">
                      <b>{fmt(r.costXp)} XP</b>
                      <button className="primary" disabled={!can} onClick={() => run(() => api.redeem(r.id))}>
                        {can ? "Resgatar" : "Bloqueado"}
                      </button>
                      <button className="link danger" onClick={() => run(() => api.deleteReward(r.id))}>Remover</button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        );
      })}
      <h2>Suas ideias</h2>
      <form className="inline" onSubmit={(e) => { e.preventDefault(); if (f.title.trim()) { run(() => api.addReward(f)); setF({ ...f, title: "" }); } }}>
        <input className="emoji" value={f.icon} maxLength={2} onChange={(e) => setF({ ...f, icon: e.target.value })} aria-label="Ícone" />
        <input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Nome da recompensa" />
        <input type="number" min={1} value={f.costXp} onChange={(e) => setF({ ...f, costXp: Number(e.target.value) })} aria-label="Preço em XP" />
        <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as Category })} aria-label="Tipo">
          <option value="DAILY">Para hoje</option>
          <option value="WEEKLY">Para a semana</option>
          <option value="BIG">Meta grande</option>
        </select>
        <button className="primary">Criar recompensa</button>
      </form>
    </section>
  );
}

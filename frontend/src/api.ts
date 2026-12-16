import type { Difficulty, Phase, Reward, Stats, Task } from "./types";

async function call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let msg = "Algo deu errado. Tente de novo.";
    try { msg = (await res.json()).message || msg; } catch { /* sem corpo */ }
    throw new Error(msg);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const api = {
  stats: () => call<Stats>("/stats"),
  phases: () => call<Phase[]>("/phases"),
  addPhase: (title: string) => call<Phase>("/phases", "POST", { title }),
  deletePhase: (id: number) => call<void>(`/phases/${id}`, "DELETE"),
  addTask: (phaseId: number, title: string, difficulty: Difficulty) =>
    call<Task>(`/phases/${phaseId}/tasks`, "POST", { title, difficulty }),
  toggleTask: (id: number) => call<Task>(`/tasks/${id}/toggle`, "PATCH"),
  deleteTask: (id: number) => call<void>(`/tasks/${id}`, "DELETE"),
  rewards: () => call<Reward[]>("/rewards"),
  addReward: (r: Omit<Reward, "id">) => call<Reward>("/rewards", "POST", r),
  deleteReward: (id: number) => call<void>(`/rewards/${id}`, "DELETE"),
  redeem: (id: number) => call<Stats>(`/rewards/${id}/redeem`, "POST"),
};

export type Difficulty = "EASY" | "MEDIUM" | "HARD" | "EPIC";
export type Category = "DAILY" | "WEEKLY" | "BIG";

export interface Task { id: number; title: string; difficulty: Difficulty; xp: number; done: boolean; completedAt: string | null }
export interface Phase { id: number; title: string; position: number; tasks: Task[] }
export interface Reward { id: number; title: string; icon: string; costXp: number; category: Category }
export interface Stats {
  earned: number; spent: number; balance: number;
  level: string; levelMinXp: number; nextLevel: string | null; nextLevelXp: number | null;
  tasksDone: number; tasksTotal: number; streak: number;
  earnedToday: number; minXpToday: number; activity: Record<string, number>;
}

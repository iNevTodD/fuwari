export type GoalType = "required" | "savings" | "wish" | "main" | "completed";
export type GoalMode = "whole" | "monthly";

export interface Goal {
  id: string;
  user_id?: string;
  name: string;
  type: GoalType;
  priority: number;
  target: number;
  saved: number;
  link?: string | null;
  month: string;
  start_month: string;
  end_month: string;
  mode: GoalMode;
}
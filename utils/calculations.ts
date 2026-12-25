import { Goal } from "@/types/Goal";
import { Settings } from "@/types/Settings";
import { Shift } from "@/types/Shift";
import { Distribution } from "@/types/Distribution";
import { getMonthsCount } from "@/utils/format";

export const WEEKS_PER_MONTH = 4.33;

export const getPlannedShifts = (settings: Settings) =>
  Math.round(settings.shifts_per_week * WEEKS_PER_MONTH);

export const getPercent = (current: number, total: number) =>
  total > 0 ? Math.min((current / total) * 100, 100) : 0;

export const getFullShiftValue = (settings: Settings) =>
  settings.shift_hours * settings.hourly_rate;

export const getShiftsLeft = (goal: Goal, settings: Settings) => {
  const left = goal.target - goal.saved;
  const shiftValue = getFullShiftValue(settings);
  if (left <= 0) return 0;
  if (shiftValue <= 0) return null;
  return Math.ceil(left / shiftValue);
};

export const getEarned = (shifts: Shift[]) =>
  shifts.reduce((sum, shift) => sum + shift.amount, 0);

export const getDistributed = (distributions: Distribution[]) =>
  distributions.reduce(
    (sum, d) => sum + d.items.reduce((s, item) => s + item.amount, 0),
    0,
  );
export const getWalletBalance = (
  shifts: Shift[],
  distributions: Distribution[],
) => getEarned(shifts) - getDistributed(distributions);

export function getMonthlyIncome(settings: Settings) {
  return Math.round(getFullShiftValue(settings) * getPlannedShifts(settings));
}

export const getSavedInMonth = (
  goalId: string,
  distributions: Distribution[],
  monthKey: string,
) =>
  distributions
    .filter((d) => d.date.startsWith(monthKey))
    .flatMap((d) => d.items)
    .filter((item) => item.goal_id === goalId)
    .reduce((sum, item) => sum + item.amount, 0);

export const getMonthTarget = (
  goal: Goal,
  distributions: Distribution[],
  monthKey: string,
) => {
  if (goal.start_month === goal.end_month) return goal.target;

  if (goal.mode === "whole") return 0;

  const savedThisMonth = getSavedInMonth(goal.id, distributions, monthKey);
  const savedBefore = goal.saved - savedThisMonth;
  const remaining = Math.max(goal.target - savedBefore, 0);
  const monthsLeft = getMonthsCount(monthKey, goal.end_month);

  return Math.ceil(remaining / monthsLeft);
};

export const getLeftThisMonth = (
  goal: Goal,
  distributions: Distribution[],
  monthKey: string,
) => {
  const monthTarget = getMonthTarget(goal, distributions, monthKey);
  const savedThisMonth = getSavedInMonth(goal.id, distributions, monthKey);
  return Math.max(monthTarget - savedThisMonth, 0);
};

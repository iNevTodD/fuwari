import { Goal } from "@/types/Goal";
import { Settings } from "@/types/Settings";
import { Shift } from "@/types/Shift";
import { Distribution } from "@/types/Distribution";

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

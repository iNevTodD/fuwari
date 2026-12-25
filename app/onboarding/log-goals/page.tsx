"use client";
import css from "./page.module.css";
import { GoalType, GoalMode, Goal } from "@/types/Goal";
import { addGoal, getGoals, updateGoal, deleteGoal } from "@/utils/api/goals";
import Card from "@/components/Card/Card";
import Input from "@/components/Input/Input";
import { getMonthKey, addMonthsToKey, getMonthsCount } from "@/utils/format";
import Button from "@/components/Button/Button";
import toast from "react-hot-toast";
import { Settings as SettingsType } from "@/types/Settings";
import { useEffect, useState } from "react";
import { getSettings } from "@/utils/api/settings";
import { getCurrencyLabel } from "@/utils/currency";
import ProgressBar from "@/components/ProgressBar/ProgressBar";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getFullShiftValue,
  getPlannedShifts,
  getMonthlyIncome,
  getMonthTarget,
} from "@/utils/calculations";
import { getDistributions } from "@/utils/api/distributions";
import { Distribution } from "@/types/Distribution";

const goalTypes: GoalType[] = ["wish", "required", "main", "savings"];
const periodOptions = [
  { value: 1, label: "1 month" },
  { value: 3, label: "3 months" },
  { value: 12, label: "Year" },
];

const modeOptions: { value: GoalMode; label: string }[] = [
  { value: "whole", label: "All at once" },
  { value: "monthly", label: "Monthly parts" },
];

export default function Goals() {
  const router = useRouter();

  const searchParams = useSearchParams();
  const fromApp = searchParams.get("from") === "app";

  const [goalName, setGoalName] = useState("");
  const [amount, setAmount] = useState("");
  const [goalType, setGoalType] = useState<GoalType>("wish");
  const [period, setPeriod] = useState(1);
  const [mode, setMode] = useState<GoalMode>("whole");
  const [inputNameError, setInputNameError] = useState("");
  const [inputAmountError, setInputAmountError] = useState("");
  const [settings, setSettings] = useState<SettingsType | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [distributions, setDistributions] = useState<Distribution[]>([]);

  const [goals, setGoals] = useState<Goal[]>([]);

  const monthKey = getMonthKey();

  const handleEdit = (goal: Goal) => {
    setAmount(String(goal.target));
    setGoalName(goal.name);
    setGoalType(goal.type);
    setEditingId(goal.id);
    setPeriod(getMonthsCount(goal.start_month, goal.end_month));
    setMode(goal.mode);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [settingsData, goalsData, distributionsData] = await Promise.all([
          getSettings(),
          getGoals(monthKey),
          getDistributions(),
        ]);
        setGoals(goalsData);
        setSettings(settingsData);
        setDistributions(distributionsData);
      } catch (error) {
        console.error(error);
        toast.error("Could not load your data");
      }
    };

    loadData();
  }, []);

  const shiftValue = settings ? getFullShiftValue(settings) : 0;
  const shiftPlanned = settings ? getPlannedShifts(settings) : 0;
  const salary = settings ? getMonthlyIncome(settings) : 0;

  const currency = getCurrencyLabel(settings?.currency ?? "");

  const isEditing = editingId !== null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setInputNameError("");
    setInputAmountError("");

    if (goalName.trim() === "") {
      setInputNameError("Enter goal name");
      return;
    }
    if (Number(amount) <= 0) {
      setInputAmountError("Enter an amount greater than 0");
      return;
    }
    const startMonth = getMonthKey();
    const endMonth = addMonthsToKey(startMonth, period - 1);
    const goalMode = period > 1 ? mode : "whole";

    try {
      if (editingId) {
        const changes = {
          name: goalName,
          type: goalType,
          target: Number(amount),
          start_month: startMonth,
          end_month: endMonth,
          mode: goalMode,
        };
        await updateGoal(editingId, changes);
        setGoals(
          goals.map((goal) =>
            goal.id === editingId ? { ...goal, ...changes } : goal,
          ),
        );
      } else {
        const newGoal = await addGoal({
          name: goalName,
          type: goalType,
          target: Number(amount),
          month: startMonth,
          start_month: startMonth,
          end_month: endMonth,
          mode: goalMode,
          priority: goals.length + 1,
          saved: 0,
          link: null,
        });
        setGoals([...goals, newGoal]);
      }
    } catch (error) {
      console.error(error);
      toast.error("Could not save the goal. Please try again");
      return;
    }
    toast.success(isEditing ? "Goal updated!" : "Goal added!");
    resetForm();
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteGoal(id);
    } catch (error) {
      console.error(error);
      toast.error("Could not delete the goal");
      return;
    }
    setGoals(goals.filter((goal) => goal.id !== id));
    if (editingId === id) {
      resetForm();
    }
    toast.success("Goal deleted");
  };

  const resetForm = () => {
    setGoalName("");
    setAmount("");
    setGoalType("wish");
    setEditingId(null);
    setInputNameError("");
    setInputAmountError("");
    setPeriod(1);
    setMode("whole");
  };

  const plannedAmount = goals.reduce(
    (sum, goal) => sum + getMonthTarget(goal, distributions, monthKey),
    0,
  );
  const plannedShifts =
    shiftValue > 0 ? Math.ceil(plannedAmount / shiftValue) : 0;

  const getGoalShiftsText = (goal: Goal) => {
    const monthTarget = getMonthTarget(goal, distributions, monthKey);
    if (monthTarget === 0) return "anytime";
    return `≈ ${Math.ceil(monthTarget / shiftValue)} shift(s)`;
  };

  return (
    <main className={css.page}>
      <div className={css.heading}>
        <h1>What are you working for this month?</h1>
        <p>
          Add what matters this month. You can change goals and their order
          anytime.
        </p>
      </div>
      <Card>
        <div className={css.stats}>
          <div className={css.stat}>
            <p className={css.statLabel}>One shift brings</p>
            <div className={css.valueRow}>
              <p className={css.statValue}>
                {shiftValue.toLocaleString("cs-CZ")}
              </p>
              <span className={css.statUnit}>{currency}</span>
            </div>
          </div>
          <div className={css.stat}>
            <p className={css.statLabel}>Shifts planned</p>
            <div className={css.valueRow}>
              <p className={css.statValue}>{shiftPlanned}</p>
              <span className={css.statUnit}>
                ≈{salary.toLocaleString("cs-CZ")} {currency}
              </span>
            </div>
          </div>
        </div>
      </Card>
      <section className={css.section}>
        <div className={css.sectionHeader}>
          <h2 className={css.sectionTitle}>Your goals</h2>
          {/* <p className={css.hint}>Drag to set priority</p> */}
        </div>

        {goals.length > 0 ? (
          <ul className={css.goals}>
            {goals.map((goal) => (
              <li key={goal.id}>
                <Card>
                  <div className={css.goalRow}>
                    <span className={`${css.priority} ${css[goal.type]}`}>
                      {goal.priority}
                    </span>
                    <div className={css.goalInfo}>
                      <p className={css.goalName}>{goal.name}</p>
                      <div className={css.goalMeta}>
                        <span className={`${css.goalType} ${css[goal.type]}`}>
                          {goal.type}
                        </span>
                        <p className={css.goalShifts}>
                          {getGoalShiftsText(goal)}
                        </p>
                      </div>
                    </div>
                    <p className={css.goalAmount}>
                      {goal.target.toLocaleString("cs-CZ")} {currency}
                    </p>
                    <button
                      className={css.editButton}
                      type="button"
                      onClick={() => handleEdit(goal)}
                    >
                      Edit
                    </button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <p className={css.empty}>No goals yet</p>
        )}
      </section>
      <Card>
        <form className={css.form} onSubmit={handleSubmit}>
          <h2>{isEditing ? "Edit goal" : "New goal"}</h2>
          <Input
            id="goalName"
            label="Name"
            value={goalName}
            onChange={(e) => setGoalName(e.target.value)}
            placeholder="e.g. New sneakers"
            error={inputNameError}
          />
          <div>
            <Input
              type="number"
              id="amount"
              label="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="1400"
              error={inputAmountError}
            />
            {/* here code for adding image for goal */}
          </div>
          <p className={css.label}>Type</p>
          <ul className={css.goalTypeList}>
            {goalTypes.map((type) => (
              <li key={type} className={css.type}>
                <Button
                  variant={goalType === type ? "primary" : "secondary"}
                  onClick={() => setGoalType(type)}
                >
                  {type}
                </Button>
              </li>
            ))}
          </ul>

          <p className={css.label}>Period</p>
          <ul className={css.goalTypeList}>
            {periodOptions.map((option) => (
              <li key={option.value} className={css.type}>
                <Button
                  variant={period === option.value ? "primary" : "secondary"}
                  onClick={() => setPeriod(option.value)}
                >
                  {option.label}
                </Button>
              </li>
            ))}
          </ul>

          {period > 1 && (
            <>
              <p className={css.label}>How to save</p>
              <ul className={css.goalTypeList}>
                {modeOptions.map((option) => (
                  <li key={option.value} className={css.type}>
                    <Button
                      variant={mode === option.value ? "primary" : "secondary"}
                      onClick={() => setMode(option.value)}
                    >
                      {option.label}
                    </Button>
                  </li>
                ))}
              </ul>
            </>
          )}

          {editingId && (
            <div className={css.editActions}>
              <Button type="button" variant="secondary" onClick={resetForm}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => handleDelete(editingId)}
              >
                Delete goal
              </Button>
            </div>
          )}
          <Button type="submit" variant={isEditing ? "primary" : "secondary"}>
            {isEditing ? "Save changes" : "+ Add goal"}
          </Button>
        </form>
      </Card>
      <section className="bottomBar">
        <div className={css.summaryRow}>
          <p className={css.summaryPlanned}>
            Planned{" "}
            <span className={css.summaryValue}>
              {plannedAmount.toLocaleString("cs-CZ")}
            </span>
            / {salary.toLocaleString("cs-CZ")} {currency}
          </p>
          <p className={css.summaryShifts}>≈ {plannedShifts} shifts</p>
        </div>

        <ProgressBar current={plannedAmount} total={salary} />

        <Button
          type="button"
          disabled={goals.length === 0}
          onClick={() => router.push(fromApp ? "/goals" : "/onboarding/ready")}
        >
          {fromApp ? "Save changes" : "Start my month →"}
        </Button>
      </section>
    </main>
  );
}

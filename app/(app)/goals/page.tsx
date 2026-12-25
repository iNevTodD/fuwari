"use client";
import css from "./page.module.css";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Button from "@/components/Button/Button";
import { getMonthKey, getMonthsCount } from "@/utils/format";
import { getGoals } from "@/utils/api/goals";
import { Goal } from "@/types/Goal";
import Card from "@/components/Card/Card";
import {
  getPercent,
  getShiftsLeft,
  getLeftThisMonth,
} from "@/utils/calculations";
import ProgressBar from "@/components/ProgressBar/ProgressBar";
import { getCurrencyLabel } from "@/utils/currency";
import { getSettings } from "@/utils/api/settings";
import { Settings } from "@/types/Settings";
import { Check } from "lucide-react";
import { getDistributions } from "@/utils/api/distributions";
import { Distribution } from "@/types/Distribution";

export default function Goals() {
  const date = new Date();
  const currentMonth = date.toLocaleString("en-US", { month: "long" });

  const [goals, setGoals] = useState<Goal[] | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [periodFilter, setPeriodFilter] = useState(0);

  const completedGoals = goals?.filter((goal) => goal.saved >= goal.target);
  const activeGoals = goals?.filter(
    (goal) =>
      goal.saved < goal.target &&
      (periodFilter === 0 ||
        getMonthsCount(goal.start_month, goal.end_month) === periodFilter),
  );
  const monthKey = getMonthKey();

  const currency = getCurrencyLabel(settings?.currency ?? "USD");
  const filterOptions = [
    { value: 0, label: "All" },
    { value: 1, label: currentMonth },
    { value: 3, label: "3 months" },
    { value: 12, label: "Year" },
  ];

  useEffect(() => {
    const loadData = async () => {
      try {
        const [distribData, goalsInfo, userSettings] = await Promise.all([
          getDistributions(),
          getGoals(getMonthKey()),
          getSettings(),
        ]);
        setGoals(goalsInfo);
        setSettings(userSettings);
        setDistributions(distribData);
      } catch (error) {
        console.error(error);
        toast.error("Could not load your data");
      }
    };
    loadData();
  }, []);

  return (
    <main className={css.page}>
      <div className={css.heading}>
        <h1 className={css.title}>Goals</h1>
        <Button variant="primary" href="/onboarding/log-goals?from=app">
          Add Goal
        </Button>
      </div>
      <div className={css.filter}>
        {filterOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`${css.filterButton} ${
              periodFilter === option.value ? css.filterActive : ""
            }`}
            onClick={() => setPeriodFilter(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className={css.goals}>
        {activeGoals?.map((goal) => (
          <Card key={goal.id}>
            <div className={css.goalWrapper}>
              <div className={`${css.goalImg} ${css[goal.type]}`}>
                {goal.name?.[0]?.toUpperCase() ?? "?"}
              </div>
              <div className={css.goalInfo}>
                <div className={css.goalHeading}>
                  <p className={css.goalName}>{goal.name}</p>
                  <span className={css.goalProgress}>
                    {Math.round(getPercent(goal.saved, goal.target))}%
                  </span>
                </div>
                <ProgressBar
                  current={goal.saved}
                  total={goal.target}
                  type={goal.type}
                />
                <div className={css.goalData}>
                  <p>
                    {goal.type} · {goal.saved.toLocaleString("cs-CZ")}/
                    {goal.target.toLocaleString("cs-CZ")} {currency}
                  </p>
                  {settings && (
                    <p className={css.countRemainingShifts}>
                      {getShiftsLeft(goal, settings) ?? "—"} shift(s) left
                    </p>
                  )}
                  {goal.mode === "monthly" && (
                    <p className={css.countRemainingShifts}>
                      This month:{" "}
                      {getLeftThisMonth(
                        goal,
                        distributions,
                        monthKey,
                      ).toLocaleString("cs-CZ")}{" "}
                      {currency} left
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className={css.completedGoals}>
        <h2 className={css.subtitle}>Completed</h2>
        {completedGoals?.map((goal) => (
          <Card key={goal.id}>
            <div className={css.completedGoalInfoWrapper}>
              <div className={css.completedGoalNameWrapper}>
                <Check color="green" size={20} strokeWidth={3} />
                <p className={css.completedGoalName}>{goal.name}</p>
              </div>
              <p className={css.completedGoalAmount}>
                {goal.saved.toLocaleString("cs-CZ")} {currency}
              </p>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}

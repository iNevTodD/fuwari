"use client";
import css from "./page.module.css";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Button from "@/components/Button/Button";
import { getMonthKey } from "@/utils/format";
import { getGoals } from "@/utils/api/goals";
import { Goal } from "@/types/Goal";
import Card from "@/components/Card/Card";
import { getPercent } from "@/utils/calculations";
import ProgressBar from "@/components/ProgressBar/ProgressBar";
import { getCurrencyLabel } from "@/utils/currency";
import { getSettings } from "@/utils/api/settings";
import { Settings } from "@/types/Settings";
import { getShiftsLeft } from "@/utils/calculations";
import { Check } from "lucide-react";

export default function Goals() {
  const date = new Date();

  const [goals, setGoals] = useState<Goal[] | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const completedGoals = goals?.filter((goal) => goal.saved >= goal.target);
  const activeGoals = goals?.filter((goal) => goal.saved < goal.target);

  const currency = getCurrencyLabel(settings?.currency ?? "USD");
  const monthKey = getMonthKey().split("-")[1];
  const currentMonth = new Date(
    date.getFullYear(),
    Number(monthKey) - 1,
  ).toLocaleString("en-US", { month: "long" });
  const time = [currentMonth, "3 months", "Year"];

  useEffect(() => {
    const loadData = async () => {
      try {
        const goalsInfo = await getGoals(getMonthKey());
        const userSettings = await getSettings();
        setGoals(goalsInfo);
        setSettings(userSettings);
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
      <div className={css.time}>
        {time.map((period) => (
          <Button key={period} variant="secondary">
            {period}
          </Button>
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
                <ProgressBar current={goal.saved} total={goal.target} type={goal.type}/>
                <div className={css.goalData}>
                  <p>
                    {goal.type} · {goal.saved.toLocaleString("cs-CZ")}/
                    {goal.target.toLocaleString("cs-CZ")} {currency}
                  </p>
                  <p>
                    {settings ? getShiftsLeft(goal, settings) : 0} shift(s) left
                  </p>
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
              <p className={css.completedGoalAmount}>{goal.saved.toLocaleString("cs-CZ")} {currency}</p>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}

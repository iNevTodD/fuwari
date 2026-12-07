"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import toast from "react-hot-toast";
import css from "./page.module.css";
import Button from "@/components/Button/Button";
import { getGoals } from "@/utils/api/goals";
import { getSettings } from "@/utils/api/settings";
import { getMonthKey } from "@/utils/format";
import { getCurrencyLabel } from "@/utils/currency";
import { Goal } from "@/types/Goal";
import { Settings as SettingsType } from "@/types/Settings";
import Card from "@/components/Card/Card";
import BackButton from "@/components/BackButton/BackButton";

export default function Ready() {
  const router = useRouter();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [settings, setSettings] = useState<SettingsType | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setGoals(await getGoals(getMonthKey()));
        setSettings(await getSettings());
      } catch (error) {
        console.error(error);
        toast.error("Could not load your data");
      }
    };

    loadData();
  }, []);

  const plannedAmount = goals.reduce((sum, goal) => sum + goal.target, 0);
  const shiftValue = settings ? settings.hourly_rate * settings.shift_hours : 0;
  const plannedShifts =
    shiftValue > 0 ? Math.ceil(plannedAmount / shiftValue) : 0;
  const currency = getCurrencyLabel(settings?.currency ?? "");
  const monthName = new Date().toLocaleString("en-US", { month: "long" });

  return (
    <main className={css.page}>
      <div className={css.backBtn}>
        <BackButton />
      </div>
      <div className={css.checkCircle}>
        <Check size={95} strokeWidth={2.5} color="var(--accent)" />
      </div>

      <h1 className={css.title}>Your {monthName} is ready</h1>
      <p className={css.summary}>
        {goals.length} goals · {plannedAmount.toLocaleString("cs-CZ")}{" "}
        {currency} · about {plannedShifts} shifts
      </p>

      <Card>
        <ul className={css.goalList}>
          {goals.map((goal) => (
            <li key={goal.id} className={css.goal}>
              <span className={`${css.dot} ${css[goal.type]}`} />
              <p className={css.goalName}>{goal.name}</p>
              <p className={css.goalAmount}>
                {goal.target.toLocaleString("cs-CZ")} {currency}
              </p>
            </li>
          ))}
        </ul>
      </Card>

      <p className={css.hint}>
        After each shift tap <span>Log shift</span>. Distribute the money
        whenever you want.
      </p>

      <div className={`bottomBar ${css.actions}`}>
        <Button type="button" onClick={() => router.push("/home")}>
          Go to my dashboard →
        </Button>
      </div>
    </main>
  );
}

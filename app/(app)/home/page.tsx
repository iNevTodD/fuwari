"use client";
import css from "./page.module.css";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import { getSettings } from "@/utils/api/settings";
import { Settings as SettingsType } from "@/types/Settings";
import toast from "react-hot-toast";
import { getShifts } from "@/utils/api/shifts";
import { Shift } from "@/types/Shift";
import { getCurrencyLabel } from "@/utils/currency";
import Button from "@/components/Button/Button";
import Card from "@/components/Card/Card";
import ProgressBar from "@/components/ProgressBar/ProgressBar";
import {
  getEarned,
  getWalletBalance,
  getMonthlyIncome,
  getPercent,
  getShiftsLeft,
  getPlannedShifts,
  getLeftThisMonth,
} from "@/utils/calculations";
import { Distribution } from "@/types/Distribution";
import { getDistributions } from "@/utils/api/distributions";
import { getGoals } from "@/utils/api/goals";
import { Goal } from "@/types/Goal";
import { getMonthKey } from "@/utils/format";

export default function Home() {
  const date = new Date();
  const [name, setName] = useState("");
  const [settings, setSettings] = useState<SettingsType | null>(null);
  const [shifts, setShifts] = useState<Shift[] | null>(null);
  const [allShifts, setAllShifts] = useState<Shift[]>([]);
  const [distribution, setDistribution] = useState<Distribution[] | null>(null);
  const [goals, setGoals] = useState<Goal[] | null>(null);

  const currentDate = date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const earned = getEarned(shifts ?? []);
  const walletBalance = getWalletBalance(allShifts ?? [], distribution ?? []);
  const currency = settings ? getCurrencyLabel(settings.currency) : "";
  const doneShifts = shifts?.length || 0;
  const shiftPlanned = settings ? getPlannedShifts(settings) : 0;
  const monthlyIncome = settings ? getMonthlyIncome(settings) : 0;
  const monthKey = getMonthKey();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [userSettings, shiftsData, distrib, goalsData] =
          await Promise.all([
            getSettings(),
            getShifts(),
            getDistributions(),
            getGoals(getMonthKey()),
          ]);

        setSettings(userSettings);
        setAllShifts(shiftsData);
        setShifts(
          shiftsData.filter((shift) => {
            const [year, month] = shift.date.split("-").map(Number);

            return year === date.getFullYear() && month === date.getMonth() + 1;
          }),
        );
        setDistribution(distrib);
        setGoals(goalsData);
      } catch {
        toast.error("Could not load settings");
        return;
      }

      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setName(data.user.user_metadata.name ?? "");
      }
    };
    loadData();
  }, []);

  return (
    <main className={css.page}>
      <div className={css.heading}>
        <p className={css.date}>{currentDate}</p>
        <div className={css.avatar}>
          {name ? name[0].toUpperCase() : "user"}
        </div>
      </div>
      <div className={css.wallet}>
        <div className={css.titleWrapper}>
          <h2 className={css.walletTitle}>Your Wallet</h2>
        </div>
        <p className={css.balance}>
          {walletBalance.toLocaleString("cs-CZ")} {currency}
        </p>
        <p className={css.shiftsCount}>{doneShifts} shifts worked</p>
        <Button variant="primary" type="button" href="/distribute">
          Distribute Money
        </Button>
      </div>
      <Card>
        <h2 className={css.overviewTitle}>This Month’s Overview</h2>
        <ul className={css.overviewList}>
          <li className={css.overviewItem}>
            <h3 className={css.value}>
              {doneShifts}
              <span className={css.allShifts}> / ≈{shiftPlanned}</span>
            </h3>
            <p className={css.item}>Shifts done</p>
            <ProgressBar current={doneShifts} total={shiftPlanned} />
          </li>
          <li className={css.overviewItem}>
            <h3 className={css.value}>{earned.toLocaleString("cs-CZ")}</h3>
            <p className={css.item}>Earned, {currency}</p>
          </li>
          <li className={css.overviewItem}>
            <h3 className={css.value}>
              {monthlyIncome.toLocaleString("cs-CZ")}
            </h3>
            <p className={css.item}>Planned, {currency}</p>
          </li>
        </ul>
      </Card>
      <div className={css.goals}>
        <h2 className={css.title}>Your Goals</h2>
        <ul className={css.goalsList}>
          {goals?.map((goal) => (
            <li key={goal.id} className={css.goal}>
              <Card>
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
                    <p className={css.saving}>
                      {goal.saved.toLocaleString("cs-CZ")} /{" "}
                      {goal.target.toLocaleString("cs-CZ")} {currency}
                    </p>
                    <ProgressBar
                      current={goal.saved}
                      total={goal.target}
                      type={goal.type}
                    />
                    {settings && (
                      <p className={css.countRemainingShifts}>
                        {getShiftsLeft(goal, settings)} shift(s) left
                      </p>
                    )}
                    {goal.mode === "monthly" && (
                      <p className={css.countRemainingShifts}>
                        This month:{" "}
                        {getLeftThisMonth(
                          goal,
                          distribution ?? [],
                          monthKey,
                        ).toLocaleString("cs-CZ")}{" "}
                        {currency} left
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

"use client";
import css from "./page.module.css";
import { useEffect, useState } from "react";
import BackButton from "@/components/BackButton/BackButton";
import {
  getWalletBalance,
  getShiftsLeft,
  getLeftThisMonth,
} from "@/utils/calculations";
import { getDistributions, addDistribution } from "@/utils/api/distributions";
import { Distribution, DistributionItem } from "@/types/Distribution";
import { getShifts } from "@/utils/api/shifts";
import { Shift } from "@/types/Shift";
import toast from "react-hot-toast";
import { Settings } from "@/types/Settings";
import { getSettings } from "@/utils/api/settings";
import { getCurrencyLabel } from "@/utils/currency";
import { getGoals } from "@/utils/api/goals";
import { Goal } from "@/types/Goal";
import { getMonthKey } from "@/utils/format";
import Card from "@/components/Card/Card";
import Button from "@/components/Button/Button";
import ProgressBar from "@/components/ProgressBar/ProgressBar";

export default function Distribute() {
  const [loading, setLoading] = useState(false);

  const [shifts, setShifts] = useState<Shift[] | null>(null);
  const [distribution, setDistribution] = useState<Distribution[] | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [goals, setGoals] = useState<Goal[] | null>(null);
  const [distributeItems, setDistributeItems] = useState<DistributionItem[]>(
    [],
  );

  const currency = getCurrencyLabel(settings?.currency ?? "USD");
  const monthKey = getMonthKey();

  const walletBalance = getWalletBalance(shifts ?? [], distribution ?? []);
  const distributing = distributeItems.reduce(
    (sum, item) => sum + item.amount,
    0,
  );
  const left = walletBalance - distributing;

  useEffect(() => {
    const loadData = async () => {
      try {
        const [shiftsData, distributionData, userSettings, goalsData] =
          await Promise.all([
            getShifts(),
            getDistributions(),
            getSettings(),
            getGoals(getMonthKey()),
          ]);
        setShifts(shiftsData);
        setDistribution(distributionData);
        setSettings(userSettings);
        setGoals(goalsData);
      } catch {
        toast.error("Could not load your data");
      }
    };
    loadData();
  }, []);

  const handleDistribute = (goalId: string, amount: number) => {
    setDistributeItems((prev) => {
      const withoutGoal = prev.filter((item) => item.goal_id !== goalId);

      if (amount === 0) {
        return withoutGoal;
      }

      return [...withoutGoal, { goal_id: goalId, amount }];
    });
  };

  const handleSavingDistributions = async () => {
    if (distributing <= 0) {
      toast.error("Enter amounts");
      return;
    }

    if (distributeItems.some((item) => item.amount < 0)) {
      toast.error("Amounts cannot be negative");
      return;
    }
    if (left < 0) {
      toast.error("Not enough money in your wallet");
      return;
    }
    setLoading(true);
    try {
      await addDistribution(distributeItems);
      const [updatedDistribution, updatedGoals] = await Promise.all([
        getDistributions(),
        getGoals(getMonthKey()),
      ]);
      setDistribution(updatedDistribution);
      setGoals(updatedGoals);
      setDistributeItems([]);
      toast.success("Money successfully distributed!");
    } catch (error) {
      toast.error("Something went wrong...");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={css.page}>
      <div className={css.heading}>
        <BackButton />
        <h1 className={css.title}>Distribute money</h1>
      </div>
      <div className={css.wallet}>
        <div className={css.balanceWrapper}>
          <h3>In your wallet</h3>
          <span>
            {walletBalance.toLocaleString("cs-CZ")} {currency}
          </span>
        </div>
        <div className={css.leftWrapper}>
          <h3>Left</h3>
          <span>
            {left.toLocaleString("cs-CZ")} {currency}
          </span>
        </div>
      </div>
      <div className={css.goals}>
        {goals?.map((goal) => (
          <Card key={goal.id}>
            <div className={css.goalInfo}>
              <p
                className={css.goalName}
                style={
                  {
                    "--goal-color": `var(--goal-${goal.type})`,
                  } as React.CSSProperties
                }
              >
                {goal.name}
              </p>
              <div className={css.amountInput}>
                <input
                  id={goal.id}
                  value={
                    distributeItems.find((d) => d.goal_id === goal.id)
                      ?.amount ?? ""
                  }
                  type="number"
                  onChange={(e) =>
                    handleDistribute(goal.id, Number(e.target.value))
                  }
                  style={{
                    border: `1px solid var(--goal-${goal.type})`,
                  }}
                />
                <label className={css.label} htmlFor={goal.id}>
                  {currency}
                </label>
              </div>
            </div>
            <div className={css.goalStats}>
              <p>
                {goal.saved.toLocaleString("cs-CZ")}/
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
                    distribution ?? [],
                    monthKey,
                  ).toLocaleString("cs-CZ")}{" "}
                  {currency} left
                </p>
              )}
            </div>
            <ProgressBar
              current={goal.saved}
              total={goal.target}
              type={goal.type}
            ></ProgressBar>
          </Card>
        ))}
      </div>
      <div className={`${css.distributeFooter} bottomBar`}>
        <div className={css.distrbuteInfo}>
          <p>Distributing</p>
          <span>
            {distributing} of {walletBalance.toLocaleString("cs-CZ")}
          </span>
        </div>
        <Button
          variant="primary"
          type="button"
          onClick={handleSavingDistributions}
          disabled={loading}
        >
          {loading ? "Saving..." : "Fill my goals"}
        </Button>
      </div>
    </main>
  );
}

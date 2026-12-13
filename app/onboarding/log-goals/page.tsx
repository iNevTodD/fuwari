"use client";
import css from "./page.module.css";
import { GoalType, Goal } from "@/types/Goal";
import { addGoal, getGoals, updateGoal, deleteGoal } from "@/utils/api/goals";
import Card from "@/components/Card/Card";
import Input from "@/components/Input/Input";
import { getMonthKey } from "@/utils/format";
import Button from "@/components/Button/Button";
import toast from "react-hot-toast";
import { Settings as SettingsType } from "@/types/Settings";
import { useEffect, useState } from "react";
import { getSettings } from "@/utils/api/settings";
import { getCurrencyLabel } from "@/utils/currency";
import ProgressBar from "@/components/ProgressBar/ProgressBar";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton/BackButton";
import { checkUser } from "@/utils/supabase/client";

const goalTypes: GoalType[] = ["wish", "required", "main", "savings"];

export default function Goals() {
  const router = useRouter();
  const [goalName, setGoalName] = useState("");
  const [amount, setAmount] = useState("");
  const [goalType, setGoalType] = useState<GoalType>("wish");
  const [inputNameError, setInputNameError] = useState("");
  const [inputAmountError, setInputAmountError] = useState("");
  const [settings, setSettings] = useState<SettingsType | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);

  const [goals, setGoals] = useState<Goal[]>([]);

  const handleEdit = (goal: Goal) => {
    setAmount(String(goal.target));
    setGoalName(goal.name);
    setGoalType(goal.type);
    setEditingId(goal.id);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const registered = await checkUser();
        setIsRegistered(registered);
        setGoals(await getGoals(getMonthKey()));
        const data = await getSettings();
        setSettings(data);
      } catch (error) {
        console.error(error);
        toast.error("Could not load your data");
      }
    };

    loadData();
  }, []);

  const shiftValue = settings ? settings.hourly_rate * settings.shift_hours : 0;
  const shiftPlanned = settings
    ? Math.round(settings.shifts_per_week * 4.33)
    : 0;
  const salary = shiftPlanned * shiftValue;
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
    try {
      
      if (editingId) {
        await updateGoal(editingId, {
          name: goalName,
          type: goalType,
          target: Number(amount),
        });
        setGoals(
          goals.map((goal) =>
            goal.id === editingId
              ? {
                  ...goal,
                  name: goalName,
                  type: goalType,
                  target: Number(amount),
                }
              : goal,
          ),
        );
      } else {
        const newGoal = await addGoal({
          name: goalName,
          type: goalType,
          target: Number(amount),
          month: getMonthKey(),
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
  };

  const plannedAmount = goals.reduce((sum, goal) => sum + goal.target, 0);
  const plannedShifts =
    shiftValue > 0 ? Math.ceil(plannedAmount / shiftValue) : 0;
  return (
    <main className={css.page}>
      <BackButton />
      <div className={css.heading}>
        <h1>What are you working in this month?</h1>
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
                          ≈
                          {shiftValue > 0
                            ? Math.ceil(goal.target / shiftValue)
                            : "—"}{" "}
                          shift(s)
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

          {editingId && (
            <div className={css.editActions}>
              {" "}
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
          onClick={() => router.push(!isRegistered ? "/onboarding/ready" : "/goals")}
        >
           {isRegistered ? "Save changes" : "Start my month →"}
        </Button>
      </section>
    </main>
  );
}

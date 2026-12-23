"use client";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Input from "@/components/Input/Input";
import Button from "@/components/Button/Button";
import Card from "@/components/Card/Card";
import css from "./page.module.css";
import { currencyOptions, getCurrencyLabel } from "@/utils/currency";
import { Currency } from "@/types/Settings";
import { useEffect, useState } from "react";
import { saveSettings, getSettings } from "@/utils/api/settings";
import { WEEKS_PER_MONTH } from "@/utils/calculations";

const hourOptions = ["6", "8", "10", "12"];
const shiftOptions = ["3", "4", "5", "6"];

export default function Work() {
  const router = useRouter();
  const [hourlyRate, setHourlyRate] = useState("");
  const [shiftHours, setShiftHours] = useState("8");
  const [shiftsCount, setShiftsCount] = useState("5");
  const [currency, setCurrency] = useState<Currency>("CZK");
  const [rateError, setRateError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const settings = await getSettings();
        if (settings) {
          setHourlyRate(String(settings.hourly_rate));
          setShiftHours(String(settings.shift_hours));
          setShiftsCount(String(settings.shifts_per_week));
          setCurrency(settings.currency);
          setIsEditing(true);
        }
      } catch {
        toast.error("Could not load your settings");
      } finally {
        setIsLoadingSettings(false);
      }
    };

    loadData();
  }, []);

  const currencyLabel = getCurrencyLabel(currency);

  const monthlyIncome = Math.round(
    Number(hourlyRate) * Number(shiftHours) * Number(shiftsCount) * WEEKS_PER_MONTH,
  );

  const handleContinue = async () => {
    if (Number(hourlyRate) <= 0) {
      setRateError("Enter how much you get for one hour");
      return;
    }
    if (Number(shiftHours) <= 0 || Number(shiftsCount) <= 0) {
      toast.error("Hours and shifts must be more than 0");
      return;
    }
    setRateError("");
    setLoading(true);

    try {
      await saveSettings({
        hourly_rate: Number(hourlyRate),
        shift_hours: Number(shiftHours),
        shifts_per_week: Number(shiftsCount),
        currency,
      });

      if (isEditing) {
        toast.success("Settings saved");
      }
      router.push(isEditing ? "/settings" : "/onboarding/log-goals");
    } catch {
      toast.error("Could not save. Please try again");
      return;
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={css.page}>
      <div className={css.heading}>
        <h1 className={css.title}>Tell us about your work</h1>
        <p className={css.text}>
          We use this to count how many shifts each goal needs.
        </p>
      </div>

      <Input
        id="hourlyRate"
        type="number"
        label="How much do you get for one hour?"
        placeholder="170"
        value={hourlyRate}
        onChange={(e) => setHourlyRate(e.target.value)}
        error={rateError}
      />

      <div className={css.field}>
        <Input
          id="shiftHours"
          type="number"
          label="Hours in one shift"
          placeholder="8"
          value={shiftHours}
          onChange={(e) => setShiftHours(e.target.value)}
        />
        <ul className={css.options}>
          {hourOptions.map((option) => (
            <li key={option} className={css.option}>
              <Button
                variant={shiftHours === option ? "primary" : "secondary"}
                onClick={() => setShiftHours(option)}
              >
                {option}
              </Button>
            </li>
          ))}
        </ul>
      </div>

      <div className={css.field}>
        <Input
          id="shiftsCount"
          type="number"
          label="Shifts per week"
          placeholder="5"
          value={shiftsCount}
          onChange={(e) => setShiftsCount(e.target.value)}
        />
        <ul className={css.options}>
          {shiftOptions.map((option) => (
            <li key={option} className={css.option}>
              <Button
                variant={shiftsCount === option ? "primary" : "secondary"}
                onClick={() => setShiftsCount(option)}
              >
                {option}
              </Button>
            </li>
          ))}
        </ul>
      </div>

      <div className={css.field}>
        <p className={css.label}>Currency</p>
        <ul className={css.options}>
          {currencyOptions.map((option) => (
            <li key={option.value} className={css.option}>
              <Button
                variant={currency === option.value ? "primary" : "secondary"}
                onClick={() => setCurrency(option.value)}
              >
                {option.label}
              </Button>
            </li>
          ))}
        </ul>
      </div>

      <Card>
        <div className={css.income}>
          <span className={css.incomeLabel}>A month like this brings</span>
          <span className={css.incomeValue}>
            ≈ {monthlyIncome.toLocaleString("cs-CZ")} {currencyLabel}
          </span>
        </div>
      </Card>

      <div className={`bottomBar ${css.actions}`}>
        <Button
          onClick={handleContinue}
          disabled={loading || isLoadingSettings}
        >
          {loading ? "Saving..." : isEditing ? "Save" : "Continue"}
        </Button>
      </div>
    </main>
  );
}

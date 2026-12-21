"use client";
import css from "./page.module.css";
import BackButton from "@/components/BackButton/BackButton";
import Button from "@/components/Button/Button";
import Card from "@/components/Card/Card";
import Input from "@/components/Input/Input";
import { useState, useEffect } from "react";
import { Settings as SettingsType } from "@/types/Settings";
import { getSettings } from "@/utils/api/settings";
import toast from "react-hot-toast";
import { getCurrencyLabel } from "@/utils/currency";
import { addShift, getShifts } from "@/utils/api/shifts";
import { getDistributions } from "@/utils/api/distributions";
import { getDateKey } from "@/utils/format";
import { useRouter } from "next/navigation";
import { getWalletBalance } from "@/utils/calculations";
import { Shift } from "@/types/Shift";
import { Distribution } from "@/types/Distribution";

export default function LogShift() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [settings, setSettings] = useState<SettingsType | null>(null);
  const [hours, setHours] = useState("");
  const [overtime, setOvertime] = useState("0");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(getDateKey());
  const [isPicking, setIsPicking] = useState(false);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [distributions, setDistributions] = useState<Distribution[]>([]);

  const walletBalance = getWalletBalance(shifts, distributions);
  const currency = getCurrencyLabel(settings?.currency || "");
  const rate = settings?.hourly_rate ?? 0;
  const earned = (Number(hours) + Number(overtime)) * rate;

  const d = new Date();
  d.setDate(d.getDate() - 1);
  const yesterday = getDateKey(d);
  const today = getDateKey();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [settingsData, shiftsData, distributionsData] = await Promise.all(
          [getSettings(), getShifts(), getDistributions()],
        );
        setSettings(settingsData);
        setShifts(shiftsData);
        setDistributions(distributionsData);
        if (settingsData) {
          setHours(String(settingsData.shift_hours));
        }
      } catch (error) {
        console.error(error);
        toast.error("Could not load your data");
      }
    };
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!settings) {
      toast.error("Settings not loaded");
      return;
    }
    if (Number(hours) <= 0) {
      toast.error("Please enter a valid number of hours");
      return;
    }
    if (Number(overtime) < 0) {
      toast.error("Please enter a valid number of overtime hours");
      return;
    }
    if (date === "") {
      toast.error("Please select a date");
      return;
    }
    setLoading(true);
    try {
      await addShift({
        date: date,
        hours: Number(hours) + Number(overtime),
        note: notes || null,
        amount: earned,
      });
      toast.success("Shift logged successfully");
      router.push("/home");
    } catch (error) {
      console.error(error);
      toast.error("Could not log shift");
      return;
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className={css.page}>
      <div className={css.heading}>
        <BackButton />
        <h1 className={css.title}>Log Shift</h1>
      </div>
      <form className={css.form} onSubmit={handleSubmit}>
        <ul className={css.dateList}>
          <li className={css.dateItem}>
            <Button
              variant={today === date ? "primary" : "secondary"}
              type="button"
              onClick={() => setDate(getDateKey())}
            >
              Today,
              {new Date().toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
              })}
            </Button>
          </li>
          <li className={css.dateItem}>
            <Button
              variant={yesterday === date ? "primary" : "secondary"}
              type="button"
              onClick={() => setDate(yesterday)}
            >
              Yesterday
            </Button>
          </li>
          <li className={css.dateItem}>
            <Button
              variant="secondary"
              type="button"
              onClick={() => setIsPicking(!isPicking)}
            >
              Pick date
            </Button>
          </li>
        </ul>
        {isPicking && (
          <Input
            id="pickedDate"
            label="Pick date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        )}
        <Card>
          <div className={css.earned}>
            <p className={css.earnedLabel}>You earned</p>
            <span className={css.earnedValue}>
              {earned.toLocaleString("cs-CZ")} {currency}
            </span>
            <p className={css.earnedHint}>Your usual shift · tap to change</p>
          </div>
        </Card>
        <div className={css.fields}>
          <Input
            id="hours"
            label="Hours"
            type="number"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
          />
          <Input
            id="overtime"
            label="Overtime"
            type="number"
            value={overtime}
            onChange={(e) => setOvertime(e.target.value)}
          />
        </div>
        <Input
          id="notes"
          label="Notes (optional)"
          placeholder="e.g. night shift"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <Card>
          <div className={css.wallet}>
            <p className={css.walletLabel}>Wallet after this shift</p>
            <span className={css.walletValue}>
              {(walletBalance + earned).toLocaleString("cs-CZ")} {currency}
            </span>
          </div>
        </Card>
        <div className="bottomBar">
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? "Saving..." : "Add to wallet"}
          </Button>
        </div>
      </form>
    </main>
  );
}

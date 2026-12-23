"use client";
import css from "./page.module.css";
import Card from "@/components/Card/Card";
import Button from "@/components/Button/Button";
import { getShifts } from "@/utils/api/shifts";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { Shift } from "@/types/Shift";
import { getSettings } from "@/utils/api/settings";
import { Settings } from "@/types/Settings";
import { getCurrencyLabel } from "@/utils/currency";
import { parseDateKey } from "@/utils/format";

export default function Calendar() {
  const date = new Date();
  const [shifts, setShifts] = useState<Shift[] | null>(null);
  const [allShifts, setAllShifts] = useState<Shift[] | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);

  const daysOfWeek = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const countOfDays = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
  ).getDate();
  const firstDayOfWeek = new Date(
    date.getFullYear(),
    date.getMonth(),
    1,
  ).getDay();
  const offset = (firstDayOfWeek + 6) % 7;
  const days = Array.from({ length: countOfDays }, (_, i) => i + 1);
  const calendarDays = [...Array(offset).fill(null), ...days];
  const currentDate = date.toLocaleDateString("en-US", {
    month: "long",
  });

  const shiftsDates = shifts?.map((shift) => parseDateKey(shift.date).getDate());
  const currency = settings ? getCurrencyLabel(settings.currency) : "";

  useEffect(() => {
    const loadData = async () => {
      try {
        const [userSettings, shiftsData] = await Promise.all([
          getSettings(),
          getShifts(),
        ]);
        setSettings(userSettings);
        setAllShifts(shiftsData);
        setShifts(
          shiftsData.filter((shift) => {
            const [year, month] = shift.date.split("-").map(Number);

            return year === date.getFullYear() && month === date.getMonth() + 1;
          }),
        );
      } catch {
        toast.error("Could not load shifts");
      }
    };

    loadData();
  }, []);

  return (
    <main className={css.page}>
      <div className={css.heading}>
        <h1 className={css.title}>{currentDate}</h1>
        <Button href="/log-shift" variant="primary">
          Log shift
        </Button>
      </div>
      <Card>
        <div className={css.calendar}>
          <div className={css.weekDays}>
            {daysOfWeek.map((day) => (
              <span key={day} className={css.weekDay}>
                {day}
              </span>
            ))}
          </div>
          <div className={css.daysGrid}>
            {calendarDays.map((day, index) => (
              <span
                key={index}
                className={`${css.weekDay} ${shiftsDates?.includes(day) ? css.shiftDay : ""}`}
              >
                {day}
              </span>
            ))}
          </div>
        </div>
      </Card>
      <div className={css.history}>
        <h2 className={css.historyTitle}>History</h2>
        <div className={css.shift}>
          {allShifts?.map((shift) => (
            <Card key={shift.id}>
              <p className={css.date}>
                {parseDateKey(shift.date).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                })}
              </p>
              <div className={css.shiftData}>
                <p className={css.hours}>{shift.hours} h</p>
                <span className={css.amount}>
                  + {shift.amount.toLocaleString("cs-CZ")} {currency}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}

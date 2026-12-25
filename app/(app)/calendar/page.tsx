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
  const currentDate = date.toLocaleDateString("en-GB", {
    month: "long",
  });

  const shiftsDates = shifts?.map((shift) =>
    parseDateKey(shift.date).getDate(),
  );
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

  const getDayClassName = (day: number, index: number) => {
    const isWeekend = index % 7 >= 5;
    const isToday = day === date.getDate();
    const hasShift = shiftsDates?.includes(day);

    return [
      css.day,
      isWeekend && css.weekend,
      hasShift && css.shiftDay,
      isToday && css.today,
    ]
      .filter(Boolean)
      .join(" ");
  };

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
            {calendarDays.map((day, index) =>
              day === null ? (
                <span key={index} />
              ) : (
                <span key={index} className={getDayClassName(day, index)}>
                  {day}
                </span>
              ),
            )}
          </div>
        </div>
      </Card>
      <div className={css.history}>
        <h2 className={css.historyTitle}>History</h2>
        <ul className={css.historyList}>
          {allShifts?.map((shift) => {
            const shiftDate = parseDateKey(shift.date);

            return (
              <li key={shift.id}>
                <Card>
                  <div className={css.shiftRow}>
                    <div className={css.dateBadge}>
                      <span className={css.badgeDay}>
                        {shiftDate.getDate()}
                      </span>
                      <span className={css.badgeMonth}>
                        {shiftDate.toLocaleDateString("en-GB", {
                          month: "short",
                        })}
                      </span>
                    </div>

                    <div className={css.shiftInfo}>
                      <p className={css.weekday}>
                        {shiftDate.toLocaleDateString("en-GB", {
                          weekday: "long",
                        })}
                      </p>
                      <p className={css.shiftMeta}>{shift.hours} h</p>
                    </div>

                    <span className={css.amount}>
                      + {shift.amount.toLocaleString("cs-CZ")} {currency}
                    </span>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}

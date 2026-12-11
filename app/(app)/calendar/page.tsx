"use client";
import css from "./page.module.css";
import Card from "@/components/Card/Card";
import Button from "@/components/Button/Button";
import { getShifts } from "@/utils/api/shifts";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { Shift } from "@/types/Shift";

export default function Calendar() {
  const date = new Date();
  const [shifts, setShifts] = useState<Shift[] | null>(null);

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

  const shiftsDates = shifts?.map((shift) => new Date(shift.date).getDate());
  useEffect(() => {
    const loadData = async () => {
      try {
        const shiftsData = await getShifts();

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
        <Button href="./log-shift" variant="primary">Log shift</Button>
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
    </main>
  );
}

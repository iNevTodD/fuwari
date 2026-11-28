"use client";
import { usePathname } from "next/navigation";
import css from "./layout.module.css";

interface OnBoardinglayoutProps {
  children: React.ReactNode;
}

const steps = ["/onboarding/work", "/onboarding/goals"];

export default function OnBoardingLayout({ children }: OnBoardinglayoutProps) {
  const pathname = usePathname();
  const currentStep = steps.indexOf(pathname);
  return (
    <div className={css.wrapper}>
      {currentStep !== -1 && (
        <div className={css.steps}>
          {steps.map((step, index) => (
            <div
              key={step}
              className={`${css.step} ${index <= currentStep ? css.done : ""}`}
            />
          ))}
        </div>
      )}
      {children}
    </div>
  );
}

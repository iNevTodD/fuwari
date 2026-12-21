"use client";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import css from "./layout.module.css";
import BackButton from "@/components/BackButton/BackButton";

interface OnBoardinglayoutProps {
  children: React.ReactNode;
}

const steps = ["/onboarding/work", "/onboarding/log-goals"];

export default function OnBoardingLayout({ children }: OnBoardinglayoutProps) {
  const pathname = usePathname();
  const currentStep = steps.indexOf(pathname);
  return (
    <div className={css.wrapper}>
      {currentStep !== -1 && (
        <>
          <div className={css.header}>
            <BackButton />
            <p className={css.stepText}>
              Step {currentStep + 1} of {steps.length}
            </p>
          </div>
          <div className={css.steps}>
            {steps.map((step, index) => (
              <div
                key={step}
                className={`${css.step} ${index <= currentStep ? css.done : ""}`}
              />
            ))}
          </div>
        </>
      )}
      <Suspense>{children}</Suspense>
    </div>
  );
}

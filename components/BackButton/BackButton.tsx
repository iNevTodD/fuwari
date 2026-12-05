"use client";
import css from "./BackButton.module.css";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();
  return (
    <button className={css.backButton} aria-label="Back" onClick={() => router.back()}>
      <ChevronLeft size={20} />
    </button>
  );
}

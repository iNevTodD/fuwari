"use client";
import css from "./page.module.css";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import { getSettings } from "@/utils/api/settings";
import { Settings as SettingsType } from "@/types/Settings";
import toast from "react-hot-toast";

export default function Home() {
  const date = new Date();
  const [name, setName] = useState("");
  const [settings, setSettings] = useState<SettingsType | null>(null);

  const currentDate = date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const userSettings = await getSettings();
        setSettings(userSettings);
      } catch {
        toast.error("Could not load settings");
        return;
      }

      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setName(data.user.user_metadata.name ?? "");
      }
    };
    loadData();
  }, []);

  return (
    <main className={css.page}>
      <div className={css.heading}>
        <p className={css.date}>{currentDate}</p>
        <div className={css.avatar}>
          {name ? name[0].toUpperCase() : "user"}
        </div>
      </div>
    </main>
  );
}

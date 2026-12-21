"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/Button/Button";
import Card from "@/components/Card/Card";
import { createClient } from "@/utils/supabase/client";
import css from "./page.module.css";
import { useEffect, useState } from "react";
import { getSettings } from "@/utils/api/settings";
import { Settings as SettingsType } from "@/types/Settings";

export default function Settings() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [settings, setSettings] = useState<SettingsType | null>(null);

  const workRows = [
    {
      label: "Pay per hour",
      value: settings ? `${settings.hourly_rate} ${settings.currency}` : "—",
    },
    {
      label: "Hours per shift",
      value: settings ? `${settings.shift_hours}` : "—",
    },
    {
      label: "Shifts per week",
      value: settings ? `${settings.shifts_per_week}` : "—",
    },
    { label: "Currency", value: settings?.currency ?? "—" },
  ];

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
        setEmail(data.user.email ?? "");
      }
    };

    loadData();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Could not log out. Please try again");
      return;
    }
    router.push("/");
  };

  return (
    <main className={css.page}>
    <h1 className={css.title}>Settings</h1>

    <Card>
      <div className={css.profile}>
        <div className={css.avatar}>{name ? name[0].toUpperCase() : "user"}</div>
        <div>
          <p className={css.name}>{name}</p>
          <p className={css.email}>{email}</p>
        </div>
      </div>
    </Card>
    <section className={css.section}>
      <h2 className={css.sectionTitle}>Work</h2>
      <Card>
        <ul className={css.list}>
          {workRows.map((row) => (
            <li key={row.label}>
              <Link href="/onboarding/work" className={css.row}>
                <span>{row.label}</span>
                <span className={css.value}>{row.value} ›</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </section>

    <section className={css.section}>
      <h2 className={css.sectionTitle}>Month</h2>
      <Card>
        <ul className={css.list}>
          <li>
            <Link href="/onboarding/log-goals?from=app" className={css.row}>
              <span>Plan next month</span>
              <span className={css.value}>›</span>
            </Link>
          </li>
        </ul>
      </Card>
    </section>

    <Button variant="secondary" onClick={handleLogout}>
      Log out
    </Button>
    </main>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import css from "./Footer.module.css";

const tabs = [
  { href: "/home", label: "Home" },
  { href: "/goals", label: "Goals" },
  { href: "/wallet", label: "Wallet" },
  { href: "/calendar", label: "Calendar" },
  { href: "/settings", label: "Settings" },
];

export default function Footer() {
  const pathname = usePathname();

  return (
    <nav className={css.nav}>
      <ul className={css.list}>
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link
              href={tab.href}
              className={`${css.link} ${pathname === tab.href ? css.active : ""}`}
            >
              <span className={css.square} aria-hidden="true" />
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
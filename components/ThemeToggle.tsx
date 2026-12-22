"use client";

import { useEffect, useState } from "react";
import type { Language } from "../content/portfolio";

export default function ThemeToggle({ language }: { language: Language }) {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  useEffect(() => {
    const root = document.documentElement;
    const preference = window.matchMedia("(prefers-color-scheme: light)");
    const update = () => {
      let saved: string | null = null;
      try { saved = localStorage.getItem("portfolio-theme"); } catch {}
      const current = saved === "light" || saved === "dark" ? saved : preference.matches ? "light" : "dark";
      root.dataset.theme = current;
      setTheme(current);
    };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  const label = language === "es"
    ? theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"
    : theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  return (
    <button className="theme-switch" aria-label={label} title={label} onClick={() => {
      const next = theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      setTheme(next);
      try { localStorage.setItem("portfolio-theme", next); } catch {}
    }}>
      {theme === "dark" ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5Z"/></svg>
      )}
    </button>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

type Theme = "light" | "dark";

function getTheme(): Theme {
  if (typeof window === "undefined") {
    return "dark";
  }
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  window.localStorage.setItem("theme", theme);
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => getTheme());

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={toggle}
      aria-label="Alternar tema"
      className="min-w-[88px]"
    >
      {theme === "dark" ? "Claro" : "Escuro"}
    </Button>
  );
}

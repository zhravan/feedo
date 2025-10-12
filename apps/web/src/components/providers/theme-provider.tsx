"use client";

import { useEffect } from "react";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    const theme = localStorage.getItem("theme") || "dark";
    root.setAttribute("data-theme", theme);
  }, []);

  return <>{children}</>;
}


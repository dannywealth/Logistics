"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

const root = () => document.documentElement;
const isDark = () => root().dataset.theme === "dark";

function watch(changed: () => void) {
  const observer = new MutationObserver(changed);
  observer.observe(root(), { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** Light is the default. The choice is remembered on this device; layout.tsx applies it before the first paint. */
export function ThemeSwitch({ label = false }: { label?: boolean }) {
  const dark = useSyncExternalStore(watch, isDark, () => false);

  function toggle() {
    if (dark) delete root().dataset.theme;
    else root().dataset.theme = "dark";
    try {
      localStorage.theme = dark ? "light" : "dark";
    } catch {
      // Private browsing can refuse storage. The switch still works for this visit.
    }
  }

  return (
    <button type="button" role="switch" aria-checked={dark} aria-label="Dark mode" className="theme-switch" onClick={toggle}>
      <span className="theme-track" aria-hidden="true">
        <Sun />
        <Moon />
        <i>
          <Sun />
          <Moon />
        </i>
      </span>
      {label && "Dark mode"}
    </button>
  );
}

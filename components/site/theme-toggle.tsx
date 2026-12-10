"use client";

import { Moon, Sun } from "lucide-react";
import { THEME_KEY } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Switches between light and dark mode and remembers the choice in this browser. */
export function ThemeToggle({ className }: { className?: string }) {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {
      // Private browsing can block storage; the switch still works for this page.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark mode"
      title="Light / dark mode"
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-muted hover:text-primary",
        className,
      )}
    >
      {/* Both icons are rendered and CSS picks one, so the button matches the theme before any script runs. */}
      <Moon className="size-[1.15rem] dark:hidden" aria-hidden />
      <Sun className="hidden size-[1.15rem] dark:block" aria-hidden />
    </button>
  );
}

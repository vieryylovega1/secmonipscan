import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      className="group relative inline-flex h-9 w-16 items-center rounded-full border border-border bg-secondary/60 backdrop-blur transition-all hover:border-primary/50 hover:shadow-glow"
    >
      <span
        className={`absolute top-1 left-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground shadow-card transition-transform duration-300 ease-out ${
          isDark ? "translate-x-7" : "translate-x-0"
        }`}
      >
        {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      </span>
      <Sun
        className={`pointer-events-none absolute left-2 h-3.5 w-3.5 text-muted-foreground transition-opacity ${
          isDark ? "opacity-40" : "opacity-0"
        }`}
      />
      <Moon
        className={`pointer-events-none absolute right-2 h-3.5 w-3.5 text-muted-foreground transition-opacity ${
          isDark ? "opacity-0" : "opacity-40"
        }`}
      />
    </button>
  );
}

import { ShieldHalf } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/50 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary shadow-glow">
            <ShieldHalf className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Security Monitoring · CISO
            </p>
            <h1 className="text-sm font-bold sm:text-base">
              <span className="text-gradient">Threat</span> Intelligence Console
            </h1>
          </div>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}

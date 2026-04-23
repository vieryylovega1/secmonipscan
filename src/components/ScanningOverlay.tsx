import { Radar } from "lucide-react";

export function ScanningOverlay({ count }: { count: number }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-primary/40 bg-gradient-card p-8 shadow-glow">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
      <div className="pointer-events-none absolute inset-0 animate-scan-line bg-gradient-to-b from-transparent via-primary/15 to-transparent" />
      <div className="relative flex items-center gap-4">
        <div className="relative">
          <Radar className="h-10 w-10 animate-spin text-primary" style={{ animationDuration: "3s" }} />
          <div className="absolute inset-0 animate-pulse-glow rounded-full" />
        </div>
        <div>
          <p className="text-sm font-semibold">Querying threat intelligence sources…</p>
          <p className="text-xs text-muted-foreground">
            AlienVault OTX · VirusTotal · AbuseIPDB · {count} IP{count > 1 ? "s" : ""}
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {["AlienVault OTX", "VirusTotal", "AbuseIPDB"].map((p, i) => (
          <div
            key={p}
            className="rounded-lg border border-border/60 bg-background/40 px-3 py-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-wide text-muted-foreground uppercase">
                {p}
              </span>
              <span
                className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary"
                style={{ animationDelay: `${i * 200}ms` }}
              />
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary">
              <div className="h-full w-1/2 shimmer rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

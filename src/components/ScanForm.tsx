import { useState } from "react";
import { Search, Loader2, Layers } from "lucide-react";

const IP_REGEX =
  /^((25[0-5]|2[0-4]\d|[01]?\d?\d)\.){3}(25[0-5]|2[0-4]\d|[01]?\d?\d)$/;

type Props = {
  onScan: (ips: string[]) => void;
  loading: boolean;
};

export function ScanForm({ onScan, loading }: Props) {
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [single, setSingle] = useState("");
  const [bulk, setBulk] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (mode === "single") {
      const ip = single.trim();
      if (!IP_REGEX.test(ip)) {
        setError("Format IPv4 tidak valid (contoh: 8.8.8.8)");
        return;
      }
      onScan([ip]);
    } else {
      const ips = Array.from(
        new Set(
          bulk
            .split(/[\s,;]+/)
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      );
      const valid = ips.filter((s) => IP_REGEX.test(s));
      if (valid.length === 0) {
        setError("Tidak ada IPv4 valid yang ditemukan");
        return;
      }
      if (valid.length > 25) {
        setError("Maksimum 25 IP per bulk scan");
        return;
      }
      onScan(valid);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-border/60 bg-gradient-card p-5 shadow-card backdrop-blur sm:p-6"
    >
      <div className="mb-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMode("single")}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
            mode === "single"
              ? "bg-primary text-primary-foreground shadow-glow"
              : "bg-secondary text-muted-foreground hover:text-foreground"
          }`}
        >
          <Search className="mr-1 inline h-3.5 w-3.5" /> Single IP
        </button>
        <button
          type="button"
          onClick={() => setMode("bulk")}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
            mode === "bulk"
              ? "bg-primary text-primary-foreground shadow-glow"
              : "bg-secondary text-muted-foreground hover:text-foreground"
          }`}
        >
          <Layers className="mr-1 inline h-3.5 w-3.5" /> Bulk (max 25)
        </button>
      </div>

      {mode === "single" ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              inputMode="numeric"
              placeholder="Masukkan IPv4, contoh: 8.8.8.8"
              value={single}
              onChange={(e) => setSingle(e.target.value)}
              className="h-12 w-full rounded-xl border border-input bg-background/60 pr-4 pl-10 font-mono text-sm tracking-wide outline-none transition-all focus:border-primary/70 focus:ring-2 focus:ring-primary/30"
              disabled={loading}
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-primary px-6 text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Scanning…
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Scan IP
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <textarea
            placeholder={"Pisahkan dengan baris baru, koma, atau spasi:\n8.8.8.8\n1.1.1.1\n45.137.21.9"}
            value={bulk}
            onChange={(e) => setBulk(e.target.value)}
            rows={5}
            disabled={loading}
            className="w-full resize-y rounded-xl border border-input bg-background/60 p-3 font-mono text-sm outline-none transition-all focus:border-primary/70 focus:ring-2 focus:ring-primary/30"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl bg-gradient-primary px-6 text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Scanning…
              </>
            ) : (
              <>
                <Layers className="h-4 w-4" />
                Run Bulk Scan
              </>
            )}
          </button>
        </div>
      )}

      {error && (
        <p className="mt-3 text-sm text-destructive animate-fade-in-up">{error}</p>
      )}
    </form>
  );
}

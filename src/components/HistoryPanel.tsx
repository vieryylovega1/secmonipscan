import { Clock, Download, FileJson, Trash2 } from "lucide-react";
import type { ScanResult } from "@/lib/scan.functions";
import { exportCSV, exportJSON } from "@/lib/history";

type Props = {
  history: ScanResult[];
  onSelect: (r: ScanResult) => void;
  onClear: () => void;
};

const verdictDot: Record<ScanResult["verdict"], string> = {
  clean: "bg-success",
  suspicious: "bg-warning",
  malicious: "bg-destructive",
};

export function HistoryPanel({ history, onSelect, onClear }: Props) {
  return (
    <aside className="rounded-2xl border border-border/60 bg-gradient-card p-5 shadow-card backdrop-blur">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide uppercase">
          <Clock className="h-4 w-4 text-primary" /> History
          <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
            {history.length}
          </span>
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => exportJSON(history)}
            disabled={history.length === 0}
            title="Export JSON"
            className="rounded-lg border border-border bg-secondary/60 p-1.5 text-muted-foreground transition-all hover:text-foreground disabled:opacity-40"
          >
            <FileJson className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exportCSV(history)}
            disabled={history.length === 0}
            title="Export CSV"
            className="rounded-lg border border-border bg-secondary/60 p-1.5 text-muted-foreground transition-all hover:text-foreground disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={history.length === 0}
            title="Clear"
            className="rounded-lg border border-border bg-secondary/60 p-1.5 text-muted-foreground transition-all hover:text-destructive disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {history.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border/60 px-3 py-6 text-center text-xs text-muted-foreground">
          Belum ada scan. Hasil akan tersimpan otomatis di perangkat ini.
        </p>
      ) : (
        <ul className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
          {history.map((r) => (
            <li key={`${r.ip}-${r.scannedAt}`}>
              <button
                type="button"
                onClick={() => onSelect(r)}
                className="group flex w-full items-center justify-between gap-2 rounded-lg border border-transparent bg-background/40 p-2.5 text-left transition-all hover:border-primary/40 hover:bg-background/70"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${verdictDot[r.verdict]}`} />
                  <div className="min-w-0">
                    <p className="truncate font-mono text-sm">{r.ip}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(r.scannedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-muted-foreground group-hover:text-primary">
                  {r.threatScore}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

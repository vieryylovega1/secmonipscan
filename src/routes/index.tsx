import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShieldCheck, Activity, AlertTriangle } from "lucide-react";
import { Header } from "@/components/Header";
import { ScanForm } from "@/components/ScanForm";
import { ResultCard } from "@/components/ResultCard";
import { HistoryPanel } from "@/components/HistoryPanel";
import { ScanningOverlay } from "@/components/ScanningOverlay";
import { scanIp, scanIpsBulk, type ScanResult } from "@/lib/scan.functions";
import { addToHistory, clearHistory, loadHistory } from "@/lib/history";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CISO Threat Intel — IP Reputation Console" },
      {
        name: "description",
        content:
          "Security Monitoring CISO dashboard untuk scan reputasi IP via AlienVault OTX, VirusTotal, dan AbuseIPDB dalam satu tampilan.",
      },
      { property: "og:title", content: "CISO Threat Intel — IP Reputation Console" },
      {
        property: "og:description",
        content:
          "Aggregated IP threat intelligence: AlienVault OTX, VirusTotal, AbuseIPDB.",
      },
    ],
  }),
  component: Index,
});

function Stat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof ShieldCheck;
  label: string;
  value: number;
  tone: "success" | "warning" | "danger" | "primary";
}) {
  const cls = {
    success: "text-success",
    warning: "text-warning",
    danger: "text-destructive",
    primary: "text-primary",
  }[tone];
  return (
    <div className="rounded-xl border border-border/60 bg-gradient-card p-4 shadow-card backdrop-blur">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
          {label}
        </span>
        <Icon className={`h-4 w-4 ${cls}`} />
      </div>
      <p className={`mt-2 font-mono text-2xl font-bold ${cls}`}>{value}</p>
    </div>
  );
}

function Index() {
  const [results, setResults] = useState<ScanResult[]>([]);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanCount, setScanCount] = useState(0);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  async function handleScan(ips: string[]) {
    setError(null);
    setLoading(true);
    setScanCount(ips.length);
    try {
      let scans: ScanResult[];
      if (ips.length === 1) {
        const r = await scanIp({ data: { ip: ips[0] } });
        scans = [r];
      } else {
        scans = await scanIpsBulk({ data: { ips } });
      }
      setResults(scans);
      let next = history;
      for (const r of scans) {
        next = addToHistory(r);
      }
      setHistory(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  }

  function handleSelectHistory(r: ScanResult) {
    setResults([r]);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleClear() {
    clearHistory();
    setHistory([]);
  }

  const stats = {
    clean: results.filter((r) => r.verdict === "clean").length,
    suspicious: results.filter((r) => r.verdict === "suspicious").length,
    malicious: results.filter((r) => r.verdict === "malicious").length,
  };

  return (
    <div className="min-h-screen">
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <section className="mb-10 animate-fade-in-up">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-border/60 bg-secondary/50 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
            Live Threat Intelligence
          </p>
          <h2 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
            Unified <span className="text-gradient">IP Reputation</span> dashboard <br />
            for the modern <span className="text-gradient">CISO</span>.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Satu konsol terpadu untuk memvalidasi reputasi alamat IP secara
            real-time. Sinyal ancaman dari{" "}
            <span className="font-medium text-foreground">AlienVault OTX</span>,{" "}
            <span className="font-medium text-foreground">VirusTotal</span>, dan{" "}
            <span className="font-medium text-foreground">AbuseIPDB</span> dikorelasikan
            menjadi satu skor risiko yang ringkas — mempercepat triase SOC,
            memperkuat keputusan respons, dan menyajikan postur keamanan dengan
            kejelasan tingkat eksekutif.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-[11px]">
            {[
              "Multi-source correlation",
              "Aggregated risk score",
              "Audit-ready export",
              "Zero server-side retention",
            ].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border/60 bg-card/60 px-3 py-1 text-muted-foreground backdrop-blur"
              >
                {tag}
              </span>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <ScanForm onScan={handleScan} loading={loading} />

            {error && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive animate-fade-in-up">
                {error}
              </div>
            )}

            {loading && <ScanningOverlay count={scanCount} />}

            {!loading && results.length > 0 && (
              <>
                {results.length > 1 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 animate-fade-in-up">
                    <Stat icon={Activity} label="Total" value={results.length} tone="primary" />
                    <Stat icon={ShieldCheck} label="Clean" value={stats.clean} tone="success" />
                    <Stat
                      icon={AlertTriangle}
                      label="Suspicious"
                      value={stats.suspicious}
                      tone="warning"
                    />
                    <Stat
                      icon={AlertTriangle}
                      label="Malicious"
                      value={stats.malicious}
                      tone="danger"
                    />
                  </div>
                )}
                <div className="space-y-4">
                  {results.map((r, i) => (
                    <ResultCard key={`${r.ip}-${r.scannedAt}`} result={r} index={i} />
                  ))}
                </div>
              </>
            )}

            {!loading && results.length === 0 && (
              <div className="rounded-2xl border border-dashed border-border/60 bg-card/30 p-10 text-center animate-fade-in-up">
                <p className="text-sm text-muted-foreground">
                  Masukkan IPv4 di atas untuk memulai investigasi reputasi.
                </p>
              </div>
            )}
          </div>

          <HistoryPanel
            history={history}
            onSelect={handleSelectHistory}
            onClear={handleClear}
          />
        </div>

        <footer className="mt-12 border-t border-border/50 pt-6 text-center text-xs text-muted-foreground">
          Security Monitoring CISO · Powered by AlienVault OTX, VirusTotal & AbuseIPDB
        </footer>
      </main>
    </div>
  );
}

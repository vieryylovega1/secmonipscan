import type { ScanResult } from "./scan.functions";

const KEY = "ciso-scan-history";
const MAX = 50;

export function loadHistory(): ScanResult[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ScanResult[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(items: ScanResult[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX)));
}

export function addToHistory(result: ScanResult): ScanResult[] {
  const current = loadHistory();
  const filtered = current.filter((r) => r.ip !== result.ip);
  const next = [result, ...filtered].slice(0, MAX);
  saveHistory(next);
  return next;
}

export function clearHistory() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}

export function exportJSON(items: ScanResult[]) {
  const blob = new Blob([JSON.stringify(items, null, 2)], {
    type: "application/json",
  });
  download(blob, `ciso-scan-${stamp()}.json`);
}

export function exportCSV(items: ScanResult[]) {
  const headers = [
    "ip",
    "scannedAt",
    "verdict",
    "threatScore",
    "recommended_action",
    "risk_level",
    "recommendation_headline",
    "abuse_confidence",
    "abuse_reports",
    "abuse_country",
    "abuse_isp",
    "vt_malicious",
    "vt_suspicious",
    "vt_harmless",
    "vt_total",
    "vt_as_owner",
    "otx_pulses",
    "otx_country",
    "otx_asn",
  ];
  const rows = items.map((r) => [
    r.ip,
    r.scannedAt,
    r.verdict,
    r.threatScore,
    r.recommendation.action,
    r.recommendation.level,
    r.recommendation.headline,
    r.abuseipdb.ok ? r.abuseipdb.data.abuseConfidenceScore : "",
    r.abuseipdb.ok ? r.abuseipdb.data.totalReports : "",
    r.abuseipdb.ok ? r.abuseipdb.data.countryCode ?? "" : "",
    r.abuseipdb.ok ? r.abuseipdb.data.isp ?? "" : "",
    r.virustotal.ok ? r.virustotal.data.malicious : "",
    r.virustotal.ok ? r.virustotal.data.suspicious : "",
    r.virustotal.ok ? r.virustotal.data.harmless : "",
    r.virustotal.ok ? r.virustotal.data.totalEngines : "",
    r.virustotal.ok ? r.virustotal.data.asOwner ?? "" : "",
    r.otx.ok ? r.otx.data.pulseCount : "",
    r.otx.ok ? r.otx.data.countryName ?? "" : "",
    r.otx.ok ? r.otx.data.asn ?? "" : "",
  ]);
  const csv = [headers, ...rows]
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? "");
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(","),
    )
    .join("\n");
  download(new Blob([csv], { type: "text/csv;charset=utf-8" }), `ciso-scan-${stamp()}.csv`);
}

function stamp() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

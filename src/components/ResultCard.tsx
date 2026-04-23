import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Globe,
  AlertTriangle,
  Activity,
  Server,
  ChevronDown,
  Ban,
  Eye,
  CheckCircle2,
  Search as SearchIcon,
  Lightbulb,
  ExternalLink,
} from "lucide-react";
import { useState } from "react";
import {
  ABUSE_CATEGORIES,
  type ScanResult,
  type Action,
  type RiskLevel,
} from "@/lib/scan.functions";

function VerdictBadge({
  verdict,
  score,
}: {
  verdict: ScanResult["verdict"];
  score: number;
}) {
  const map = {
    clean: {
      label: "Clean",
      Icon: ShieldCheck,
      cls: "bg-success/15 text-success border-success/30",
    },
    suspicious: {
      label: "Suspicious",
      Icon: ShieldAlert,
      cls: "bg-warning/15 text-warning border-warning/30",
    },
    malicious: {
      label: "Malicious",
      Icon: AlertTriangle,
      cls: "bg-destructive/15 text-destructive border-destructive/30",
    },
  } as const;
  const v = map[verdict];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${v.cls}`}
    >
      <v.Icon className="h-3.5 w-3.5" />
      {v.label} · {score}/100
    </span>
  );
}

function ScoreRing({
  score,
  verdict,
}: {
  score: number;
  verdict: ScanResult["verdict"];
}) {
  const radius = 28;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;
  const color =
    verdict === "malicious"
      ? "stroke-destructive"
      : verdict === "suspicious"
        ? "stroke-warning"
        : "stroke-success";
  return (
    <div className="relative h-16 w-16 shrink-0">
      <svg className="-rotate-90" viewBox="0 0 64 64" width="64" height="64">
        <circle
          cx="32"
          cy="32"
          r={radius}
          className="stroke-border"
          strokeWidth="6"
          fill="none"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          className={`${color} transition-all duration-700 ease-out`}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-mono text-sm font-bold">
        {score}
      </div>
    </div>
  );
}

const ACTION_META: Record<
  Action,
  { label: string; Icon: typeof Ban; cls: string; ring: string }
> = {
  block: {
    label: "BLOCK",
    Icon: Ban,
    cls: "bg-destructive/15 text-destructive border-destructive/40",
    ring: "ring-destructive/30",
  },
  monitor: {
    label: "MONITOR",
    Icon: Eye,
    cls: "bg-warning/15 text-warning border-warning/40",
    ring: "ring-warning/30",
  },
  investigate: {
    label: "INVESTIGATE",
    Icon: SearchIcon,
    cls: "bg-primary/15 text-primary border-primary/40",
    ring: "ring-primary/30",
  },
  allow: {
    label: "ALLOW",
    Icon: CheckCircle2,
    cls: "bg-success/15 text-success border-success/40",
    ring: "ring-success/30",
  },
};

const LEVEL_LABEL: Record<RiskLevel, string> = {
  critical: "Critical Risk",
  high: "High Risk",
  medium: "Medium Risk",
  low: "Low Risk",
  info: "Informational",
};

function RecommendationPanel({
  recommendation,
}: {
  recommendation: ScanResult["recommendation"];
}) {
  const meta = ACTION_META[recommendation.action];
  return (
    <section
      className={`rounded-xl border p-4 sm:p-5 ${meta.cls} ring-1 ${meta.ring}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-background/50">
            <meta.Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-80">
              Recommended action · {LEVEL_LABEL[recommendation.level]}
            </p>
            <h4 className="text-base font-bold">{recommendation.headline}</h4>
          </div>
        </div>
        <span
          className={`inline-flex h-8 items-center self-start rounded-lg border px-3 font-mono text-[11px] font-bold tracking-wider ${meta.cls}`}
        >
          {meta.label}
        </span>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase opacity-80">
            <Lightbulb className="h-3 w-3" /> Rationale
          </p>
          <ul className="space-y-1.5 text-xs leading-relaxed text-foreground/90">
            {recommendation.rationale.map((r, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-[10px] font-bold tracking-wider uppercase opacity-80">
            Suggested next steps
          </p>
          <ol className="space-y-1.5 text-xs leading-relaxed text-foreground/90">
            {recommendation.steps.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-mono text-[10px] opacity-70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function ProviderTile({
  name,
  ok,
  error,
  link,
  children,
}: {
  name: string;
  ok: boolean;
  error?: string;
  link?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-background/40 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {name}
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground transition-colors hover:text-primary"
              title={`Buka di ${name}`}
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </span>
        <span
          className={`h-2 w-2 rounded-full ${
            ok ? "bg-success animate-pulse-glow" : "bg-destructive"
          }`}
        />
      </div>
      {ok ? children : <p className="text-xs text-destructive">{error ?? "Unavailable"}</p>}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-2 py-0.5 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="max-w-[60%] truncate text-right font-mono font-medium text-foreground">
        {value}
      </span>
    </div>
  );
}

function Chip({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "danger" | "warning" }) {
  const cls =
    tone === "danger"
      ? "bg-destructive/15 text-destructive border-destructive/30"
      : tone === "warning"
        ? "bg-warning/15 text-warning border-warning/30"
        : "bg-secondary/70 text-foreground/80 border-border/60";
  return (
    <span className={`inline-block rounded-md border px-1.5 py-0.5 font-mono text-[10px] ${cls}`}>
      {children}
    </span>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-3 border-t border-border/40 pt-3">
      <p className="mb-1.5 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
        {title}
      </p>
      {children}
    </div>
  );
}

export function ResultCard({
  result,
  index = 0,
}: {
  result: ScanResult;
  index?: number;
}) {
  const [open, setOpen] = useState(true);

  const country =
    (result.abuseipdb.ok && result.abuseipdb.data.countryName) ||
    (result.virustotal.ok && result.virustotal.data.country) ||
    (result.otx.ok && result.otx.data.countryName) ||
    "Unknown";
  const isp =
    (result.abuseipdb.ok && result.abuseipdb.data.isp) ||
    (result.virustotal.ok && result.virustotal.data.asOwner) ||
    "—";

  return (
    <article
      className="overflow-hidden rounded-2xl border border-border/60 bg-gradient-card shadow-card backdrop-blur animate-fade-in-up"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <header className="flex flex-col gap-3 border-b border-border/50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <ScoreRing score={result.threatScore} verdict={result.verdict} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              <h3 className="font-mono text-lg font-bold tracking-tight">{result.ip}</h3>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Globe className="h-3 w-3" /> {country}
              </span>
              <span className="inline-flex max-w-[200px] items-center gap-1 truncate">
                <Server className="h-3 w-3" /> {isp}
              </span>
              <span className="inline-flex items-center gap-1">
                <Activity className="h-3 w-3" />
                {new Date(result.scannedAt).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <VerdictBadge verdict={result.verdict} score={result.threatScore} />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle details"
            className="rounded-lg border border-border bg-secondary/60 p-2 text-muted-foreground transition-all hover:text-foreground"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </header>

      <div
        className={`grid transition-all duration-300 ease-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-4 p-5">
            <RecommendationPanel recommendation={result.recommendation} />

            <div className="grid gap-3 lg:grid-cols-3">
              {/* AbuseIPDB */}
              <ProviderTile
                name="AbuseIPDB"
                ok={result.abuseipdb.ok}
                error={!result.abuseipdb.ok ? result.abuseipdb.error : undefined}
                link={`https://www.abuseipdb.com/check/${result.ip}`}
              >
                {result.abuseipdb.ok && (
                  <div>
                    <Stat
                      label="Confidence"
                      value={`${result.abuseipdb.data.abuseConfidenceScore}%`}
                    />
                    <Stat label="Reports" value={result.abuseipdb.data.totalReports} />
                    <Stat
                      label="Distinct users"
                      value={result.abuseipdb.data.numDistinctUsers}
                    />
                    <Stat label="Usage type" value={result.abuseipdb.data.usageType ?? "—"} />
                    <Stat label="Domain" value={result.abuseipdb.data.domain ?? "—"} />
                    <Stat label="ISP" value={result.abuseipdb.data.isp ?? "—"} />
                    <Stat
                      label="Country"
                      value={`${result.abuseipdb.data.countryName ?? "—"}${
                        result.abuseipdb.data.countryCode
                          ? ` (${result.abuseipdb.data.countryCode})`
                          : ""
                      }`}
                    />
                    <Stat label="Tor exit" value={result.abuseipdb.data.isTor ? "Yes" : "No"} />
                    <Stat
                      label="Whitelisted"
                      value={
                        result.abuseipdb.data.isWhitelisted === null
                          ? "—"
                          : result.abuseipdb.data.isWhitelisted
                            ? "Yes"
                            : "No"
                      }
                    />
                    <Stat
                      label="Last reported"
                      value={
                        result.abuseipdb.data.lastReportedAt
                          ? new Date(result.abuseipdb.data.lastReportedAt).toLocaleDateString()
                          : "—"
                      }
                    />

                    {result.abuseipdb.data.hostnames.length > 0 && (
                      <Section title="Hostnames">
                        <div className="flex flex-wrap gap-1">
                          {result.abuseipdb.data.hostnames.map((h, i) => (
                            <Chip key={i}>{h}</Chip>
                          ))}
                        </div>
                      </Section>
                    )}

                    {result.abuseipdb.data.reports.length > 0 && (
                      <Section title={`Recent reports (${result.abuseipdb.data.reports.length})`}>
                        <ul className="max-h-48 space-y-2 overflow-y-auto pr-1">
                          {result.abuseipdb.data.reports.map((r, i) => (
                            <li
                              key={i}
                              className="rounded-md bg-secondary/50 p-2 text-[11px] leading-snug"
                            >
                              <div className="mb-1 flex flex-wrap items-center gap-1">
                                {r.categories.map((c) => (
                                  <Chip key={c} tone="warning">
                                    {ABUSE_CATEGORIES[c] ?? `Cat ${c}`}
                                  </Chip>
                                ))}
                                <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                                  {r.reportedAt
                                    ? new Date(r.reportedAt).toLocaleDateString()
                                    : ""}
                                  {r.reporterCountryCode ? ` · ${r.reporterCountryCode}` : ""}
                                </span>
                              </div>
                              {r.comment && (
                                <p className="text-foreground/80">{r.comment}</p>
                              )}
                            </li>
                          ))}
                        </ul>
                      </Section>
                    )}
                  </div>
                )}
              </ProviderTile>

              {/* VirusTotal */}
              <ProviderTile
                name="VirusTotal"
                ok={result.virustotal.ok}
                error={!result.virustotal.ok ? result.virustotal.error : undefined}
                link={`https://www.virustotal.com/gui/ip-address/${result.ip}`}
              >
                {result.virustotal.ok && (
                  <div>
                    <Stat
                      label="Malicious"
                      value={
                        <span className="text-destructive">
                          {result.virustotal.data.malicious}
                        </span>
                      }
                    />
                    <Stat
                      label="Suspicious"
                      value={
                        <span className="text-warning">
                          {result.virustotal.data.suspicious}
                        </span>
                      }
                    />
                    <Stat
                      label="Harmless"
                      value={
                        <span className="text-success">
                          {result.virustotal.data.harmless}
                        </span>
                      }
                    />
                    <Stat label="Undetected" value={result.virustotal.data.undetected} />
                    <Stat label="Timeout" value={result.virustotal.data.timeout} />
                    <Stat label="Engines" value={result.virustotal.data.totalEngines} />
                    <Stat label="Reputation" value={result.virustotal.data.reputation} />
                    <Stat
                      label="Community votes"
                      value={`+${result.virustotal.data.totalVotesHarmless} / -${result.virustotal.data.totalVotesMalicious}`}
                    />
                    <Stat label="AS owner" value={result.virustotal.data.asOwner ?? "—"} />
                    <Stat
                      label="ASN"
                      value={result.virustotal.data.asn ?? "—"}
                    />
                    <Stat label="Network" value={result.virustotal.data.network ?? "—"} />
                    <Stat label="Country" value={result.virustotal.data.country ?? "—"} />
                    <Stat
                      label="Continent"
                      value={result.virustotal.data.continent ?? "—"}
                    />
                    <Stat
                      label="RIR"
                      value={result.virustotal.data.regionalInternetRegistry ?? "—"}
                    />
                    <Stat
                      label="Last analysis"
                      value={
                        result.virustotal.data.lastAnalysisDate
                          ? new Date(result.virustotal.data.lastAnalysisDate).toLocaleString()
                          : "—"
                      }
                    />

                    {result.virustotal.data.tags.length > 0 && (
                      <Section title="Tags">
                        <div className="flex flex-wrap gap-1">
                          {result.virustotal.data.tags.map((t, i) => (
                            <Chip key={i}>{t}</Chip>
                          ))}
                        </div>
                      </Section>
                    )}

                    {result.virustotal.data.detections.length > 0 && (
                      <Section
                        title={`Engine detections (${result.virustotal.data.detections.length})`}
                      >
                        <ul className="max-h-44 space-y-1 overflow-y-auto pr-1">
                          {result.virustotal.data.detections.map((d, i) => (
                            <li
                              key={i}
                              className="flex items-start justify-between gap-2 rounded-md bg-secondary/50 px-2 py-1 text-[11px]"
                            >
                              <span className="font-mono">{d.engine}</span>
                              <span
                                className={`text-right ${
                                  d.category === "malicious"
                                    ? "text-destructive"
                                    : "text-warning"
                                }`}
                              >
                                {d.result ?? d.category}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </Section>
                    )}

                    {result.virustotal.data.whois && (
                      <Section title="WHOIS (excerpt)">
                        <pre className="max-h-32 overflow-auto rounded-md bg-secondary/50 p-2 font-mono text-[10px] leading-relaxed whitespace-pre-wrap">
                          {result.virustotal.data.whois}
                        </pre>
                      </Section>
                    )}
                  </div>
                )}
              </ProviderTile>

              {/* AlienVault OTX */}
              <ProviderTile
                name="AlienVault OTX"
                ok={result.otx.ok}
                error={!result.otx.ok ? result.otx.error : undefined}
                link={`https://otx.alienvault.com/indicator/ip/${result.ip}`}
              >
                {result.otx.ok && (
                  <div>
                    <Stat label="Pulses" value={result.otx.data.pulseCount} />
                    <Stat label="Reputation" value={result.otx.data.reputation ?? "—"} />
                    <Stat label="ASN" value={result.otx.data.asn ?? "—"} />
                    <Stat
                      label="Country"
                      value={`${result.otx.data.countryName ?? "—"}${
                        result.otx.data.countryCode ? ` (${result.otx.data.countryCode})` : ""
                      }`}
                    />
                    <Stat label="Region" value={result.otx.data.region ?? "—"} />
                    <Stat label="City" value={result.otx.data.city ?? "—"} />
                    <Stat
                      label="Geo"
                      value={
                        result.otx.data.latitude !== null && result.otx.data.longitude !== null
                          ? `${result.otx.data.latitude.toFixed(2)}, ${result.otx.data.longitude.toFixed(2)}`
                          : "—"
                      }
                    />

                    {result.otx.data.malwareFamilies.length > 0 && (
                      <Section title="Malware families">
                        <div className="flex flex-wrap gap-1">
                          {result.otx.data.malwareFamilies.map((m, i) => (
                            <Chip key={i} tone="danger">
                              {m}
                            </Chip>
                          ))}
                        </div>
                      </Section>
                    )}

                    {result.otx.data.attackIds.length > 0 && (
                      <Section title="MITRE ATT&CK">
                        <div className="flex flex-wrap gap-1">
                          {result.otx.data.attackIds.map((a, i) => (
                            <Chip key={i} tone="warning">
                              {a}
                            </Chip>
                          ))}
                        </div>
                      </Section>
                    )}

                    {result.otx.data.industries.length > 0 && (
                      <Section title="Targeted industries">
                        <div className="flex flex-wrap gap-1">
                          {result.otx.data.industries.map((x, i) => (
                            <Chip key={i}>{x}</Chip>
                          ))}
                        </div>
                      </Section>
                    )}

                    {result.otx.data.targetedCountries.length > 0 && (
                      <Section title="Targeted countries">
                        <div className="flex flex-wrap gap-1">
                          {result.otx.data.targetedCountries.map((c, i) => (
                            <Chip key={i}>{c}</Chip>
                          ))}
                        </div>
                      </Section>
                    )}

                    {result.otx.data.relatedTags.length > 0 && (
                      <Section title="Related tags">
                        <div className="flex flex-wrap gap-1">
                          {result.otx.data.relatedTags.map((t, i) => (
                            <Chip key={i}>{t}</Chip>
                          ))}
                        </div>
                      </Section>
                    )}

                    {result.otx.data.pulses.length > 0 && (
                      <Section title={`Pulses (${result.otx.data.pulses.length})`}>
                        <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
                          {result.otx.data.pulses.map((p, i) => (
                            <li
                              key={i}
                              className="rounded-md bg-secondary/50 p-2 text-[11px] leading-snug"
                            >
                              <p className="font-semibold text-foreground">{p.name}</p>
                              <p className="mt-0.5 text-[10px] text-muted-foreground">
                                {p.author ? `${p.author} · ` : ""}
                                {p.created ? new Date(p.created).toLocaleDateString() : ""}
                              </p>
                              {p.description && (
                                <p className="mt-1 text-foreground/80">{p.description}</p>
                              )}
                              {p.tags.length > 0 && (
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {p.tags.map((t, j) => (
                                    <Chip key={j}>{t}</Chip>
                                  ))}
                                </div>
                              )}
                            </li>
                          ))}
                        </ul>
                      </Section>
                    )}

                    {result.otx.data.whois && (
                      <Section title="WHOIS (excerpt)">
                        <pre className="max-h-32 overflow-auto rounded-md bg-secondary/50 p-2 font-mono text-[10px] leading-relaxed whitespace-pre-wrap">
                          {result.otx.data.whois}
                        </pre>
                      </Section>
                    )}
                  </div>
                )}
              </ProviderTile>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

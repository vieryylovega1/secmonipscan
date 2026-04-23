import { createServerFn } from "@tanstack/react-start";

export type AbuseIPDBData = {
  abuseConfidenceScore: number;
  countryCode: string | null;
  countryName: string | null;
  isp: string | null;
  domain: string | null;
  usageType: string | null;
  totalReports: number;
  numDistinctUsers: number;
  lastReportedAt: string | null;
  isPublic: boolean;
  isWhitelisted: boolean | null;
  isTor: boolean;
  ipVersion: number | null;
  hostnames: string[];
  reports: Array<{
    reportedAt: string;
    comment: string;
    categories: number[];
    reporterCountryCode: string | null;
  }>;
};

export type VirusTotalEngineDetection = {
  engine: string;
  category: string;
  result: string | null;
  method: string | null;
};

export type VirusTotalData = {
  malicious: number;
  suspicious: number;
  harmless: number;
  undetected: number;
  timeout: number;
  reputation: number;
  asOwner: string | null;
  asn: number | null;
  country: string | null;
  network: string | null;
  continent: string | null;
  regionalInternetRegistry: string | null;
  totalEngines: number;
  totalVotesHarmless: number;
  totalVotesMalicious: number;
  whois: string | null;
  whoisDate: string | null;
  lastAnalysisDate: string | null;
  lastModificationDate: string | null;
  tags: string[];
  detections: VirusTotalEngineDetection[];
};

export type OTXPulse = {
  name: string;
  description: string | null;
  author: string | null;
  created: string | null;
  modified: string | null;
  tags: string[];
  malwareFamilies: string[];
  attackIds: string[];
  industries: string[];
  targetedCountries: string[];
  references: string[];
};

export type OTXData = {
  pulseCount: number;
  reputation: number | null;
  countryCode: string | null;
  countryName: string | null;
  city: string | null;
  region: string | null;
  continentCode: string | null;
  asn: string | null;
  latitude: number | null;
  longitude: number | null;
  whois: string | null;
  validation: Array<{ source: string; message: string | null }>;
  pulses: OTXPulse[];
  malwareFamilies: string[];
  attackIds: string[];
  industries: string[];
  targetedCountries: string[];
  relatedTags: string[];
};

export type ProviderResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type RiskLevel = "critical" | "high" | "medium" | "low" | "info";
export type Action = "block" | "monitor" | "investigate" | "allow";

export type Recommendation = {
  action: Action;
  level: RiskLevel;
  headline: string;
  rationale: string[];
  steps: string[];
};

export type ScanResult = {
  ip: string;
  scannedAt: string;
  threatScore: number; // 0-100 aggregated
  verdict: "clean" | "suspicious" | "malicious";
  recommendation: Recommendation;
  abuseipdb: ProviderResult<AbuseIPDBData>;
  virustotal: ProviderResult<VirusTotalData>;
  otx: ProviderResult<OTXData>;
};

const IP_REGEX =
  /^((25[0-5]|2[0-4]\d|[01]?\d?\d)\.){3}(25[0-5]|2[0-4]\d|[01]?\d?\d)$/;

async function fetchAbuseIPDB(ip: string): Promise<ProviderResult<AbuseIPDBData>> {
  const key = process.env.ABUSEIPDB_API_KEY;
  if (!key) return { ok: false, error: "ABUSEIPDB_API_KEY not configured" };
  try {
    const res = await fetch(
      `https://api.abuseipdb.com/api/v2/check?ipAddress=${encodeURIComponent(ip)}&maxAgeInDays=90&verbose`,
      { headers: { Key: key, Accept: "application/json" } },
    );
    if (!res.ok) return { ok: false, error: `AbuseIPDB ${res.status}` };
    const json = (await res.json()) as { data: any };
    const d = json.data;
    return {
      ok: true,
      data: {
        abuseConfidenceScore: d.abuseConfidenceScore ?? 0,
        countryCode: d.countryCode ?? null,
        countryName: d.countryName ?? null,
        isp: d.isp ?? null,
        domain: d.domain ?? null,
        usageType: d.usageType ?? null,
        totalReports: d.totalReports ?? 0,
        numDistinctUsers: d.numDistinctUsers ?? 0,
        lastReportedAt: d.lastReportedAt ?? null,
        isPublic: d.isPublic ?? true,
        isWhitelisted: d.isWhitelisted ?? null,
        isTor: d.isTor ?? false,
        ipVersion: d.ipVersion ?? null,
        hostnames: Array.isArray(d.hostnames) ? d.hostnames : [],
        reports: Array.isArray(d.reports)
          ? d.reports.slice(0, 8).map((r: any) => ({
              reportedAt: r.reportedAt ?? "",
              comment: String(r.comment ?? "").slice(0, 280),
              categories: Array.isArray(r.categories) ? r.categories : [],
              reporterCountryCode: r.reporterCountryCode ?? null,
            }))
          : [],
      },
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "AbuseIPDB error" };
  }
}

async function fetchVirusTotal(ip: string): Promise<ProviderResult<VirusTotalData>> {
  const key = process.env.VIRUSTOTAL_API_KEY;
  if (!key) return { ok: false, error: "VIRUSTOTAL_API_KEY not configured" };
  try {
    const res = await fetch(
      `https://www.virustotal.com/api/v3/ip_addresses/${encodeURIComponent(ip)}`,
      { headers: { "x-apikey": key, Accept: "application/json" } },
    );
    if (!res.ok) return { ok: false, error: `VirusTotal ${res.status}` };
    const json = (await res.json()) as { data: { attributes: any } };
    const a = json.data.attributes ?? {};
    const stats = a.last_analysis_stats || {};
    const total =
      (stats.harmless ?? 0) +
      (stats.malicious ?? 0) +
      (stats.suspicious ?? 0) +
      (stats.undetected ?? 0) +
      (stats.timeout ?? 0);
    const detectionsRaw = a.last_analysis_results ?? {};
    const detections: VirusTotalEngineDetection[] = Object.entries(detectionsRaw)
      .map(([engine, v]) => {
        const o = v as any;
        return {
          engine,
          category: String(o?.category ?? "undetected"),
          result: o?.result ?? null,
          method: o?.method ?? null,
        };
      })
      .filter((d) => d.category === "malicious" || d.category === "suspicious")
      .slice(0, 20);
    return {
      ok: true,
      data: {
        malicious: stats.malicious ?? 0,
        suspicious: stats.suspicious ?? 0,
        harmless: stats.harmless ?? 0,
        undetected: stats.undetected ?? 0,
        timeout: stats.timeout ?? 0,
        reputation: a.reputation ?? 0,
        asOwner: a.as_owner ?? null,
        asn: typeof a.asn === "number" ? a.asn : null,
        country: a.country ?? null,
        network: a.network ?? null,
        continent: a.continent ?? null,
        regionalInternetRegistry: a.regional_internet_registry ?? null,
        totalEngines: total,
        totalVotesHarmless: a.total_votes?.harmless ?? 0,
        totalVotesMalicious: a.total_votes?.malicious ?? 0,
        whois: typeof a.whois === "string" ? a.whois.slice(0, 1500) : null,
        whoisDate: a.whois_date ? new Date(a.whois_date * 1000).toISOString() : null,
        lastAnalysisDate: a.last_analysis_date
          ? new Date(a.last_analysis_date * 1000).toISOString()
          : null,
        lastModificationDate: a.last_modification_date
          ? new Date(a.last_modification_date * 1000).toISOString()
          : null,
        tags: Array.isArray(a.tags) ? a.tags : [],
        detections,
      },
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "VirusTotal error" };
  }
}

async function fetchOTX(ip: string): Promise<ProviderResult<OTXData>> {
  const key = process.env.ALIENVAULT_OTX_API_KEY;
  if (!key) return { ok: false, error: "ALIENVAULT_OTX_API_KEY not configured" };
  try {
    const [generalRes, reputationRes] = await Promise.all([
      fetch(
        `https://otx.alienvault.com/api/v1/indicators/IPv4/${encodeURIComponent(ip)}/general`,
        { headers: { "X-OTX-API-KEY": key, Accept: "application/json" } },
      ),
      fetch(
        `https://otx.alienvault.com/api/v1/indicators/IPv4/${encodeURIComponent(ip)}/reputation`,
        { headers: { "X-OTX-API-KEY": key, Accept: "application/json" } },
      ),
    ]);
    if (!generalRes.ok) return { ok: false, error: `OTX ${generalRes.status}` };
    const general = (await generalRes.json()) as any;
    let reputation: number | null = null;
    if (reputationRes.ok) {
      const r = (await reputationRes.json()) as any;
      reputation = r?.reputation?.threat_score ?? null;
    }
    const rawPulses: any[] = general?.pulse_info?.pulses ?? [];
    const pulses: OTXPulse[] = rawPulses.slice(0, 8).map((p) => ({
      name: String(p?.name ?? "Unnamed pulse"),
      description: typeof p?.description === "string" ? p.description.slice(0, 280) : null,
      author: p?.author?.username ?? null,
      created: p?.created ?? null,
      modified: p?.modified ?? null,
      tags: Array.isArray(p?.tags) ? p.tags.slice(0, 8) : [],
      malwareFamilies: Array.isArray(p?.malware_families)
        ? p.malware_families.map((m: any) => m?.display_name ?? m?.target ?? "").filter(Boolean)
        : [],
      attackIds: Array.isArray(p?.attack_ids)
        ? p.attack_ids.map((a: any) => a?.id ?? a?.display_name ?? "").filter(Boolean)
        : [],
      industries: Array.isArray(p?.industries) ? p.industries : [],
      targetedCountries: Array.isArray(p?.targeted_countries) ? p.targeted_countries : [],
      references: Array.isArray(p?.references) ? p.references.slice(0, 5) : [],
    }));
    const malwareFamilies = Array.from(
      new Set(pulses.flatMap((p) => p.malwareFamilies)),
    ).slice(0, 10);
    const attackIds = Array.from(new Set(pulses.flatMap((p) => p.attackIds))).slice(0, 10);
    const industries = Array.from(new Set(pulses.flatMap((p) => p.industries))).slice(0, 10);
    const targetedCountries = Array.from(
      new Set(pulses.flatMap((p) => p.targetedCountries)),
    ).slice(0, 10);
    const relatedTags = Array.from(new Set(pulses.flatMap((p) => p.tags))).slice(0, 12);
    return {
      ok: true,
      data: {
        pulseCount: general?.pulse_info?.count ?? rawPulses.length ?? 0,
        reputation,
        countryCode: general?.country_code ?? null,
        countryName: general?.country_name ?? null,
        city: general?.city ?? null,
        region: general?.region ?? null,
        continentCode: general?.continent_code ?? null,
        asn: general?.asn ?? null,
        latitude: typeof general?.latitude === "number" ? general.latitude : null,
        longitude: typeof general?.longitude === "number" ? general.longitude : null,
        whois: typeof general?.whois === "string" ? general.whois.slice(0, 1500) : null,
        validation: Array.isArray(general?.validation)
          ? general.validation.map((v: any) => ({
              source: String(v?.source ?? ""),
              message: v?.message ?? null,
            }))
          : [],
        pulses,
        malwareFamilies,
        attackIds,
        industries,
        targetedCountries,
        relatedTags,
      },
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "OTX error" };
  }
}

function computeAggregate(
  abuse: ProviderResult<AbuseIPDBData>,
  vt: ProviderResult<VirusTotalData>,
  otx: ProviderResult<OTXData>,
): { threatScore: number; verdict: "clean" | "suspicious" | "malicious" } {
  let score = 0;
  let weight = 0;
  if (abuse.ok) {
    score += abuse.data.abuseConfidenceScore;
    weight += 1;
  }
  if (vt.ok && vt.data.totalEngines > 0) {
    const vtScore =
      ((vt.data.malicious * 1 + vt.data.suspicious * 0.5) / vt.data.totalEngines) * 100;
    score += Math.min(100, vtScore * 2);
    weight += 1;
  }
  if (otx.ok) {
    const otxScore = Math.min(100, otx.data.pulseCount * 12);
    score += otxScore;
    weight += 1;
  }
  const threatScore = weight === 0 ? 0 : Math.round(score / weight);
  const verdict =
    threatScore >= 60 ? "malicious" : threatScore >= 25 ? "suspicious" : "clean";
  return { threatScore, verdict };
}

function buildRecommendation(
  threatScore: number,
  abuse: ProviderResult<AbuseIPDBData>,
  vt: ProviderResult<VirusTotalData>,
  otx: ProviderResult<OTXData>,
): Recommendation {
  const rationale: string[] = [];
  const steps: string[] = [];

  // Signals
  const abuseScore = abuse.ok ? abuse.data.abuseConfidenceScore : 0;
  const abuseReports = abuse.ok ? abuse.data.totalReports : 0;
  const isTor = abuse.ok && abuse.data.isTor;
  const isWhitelisted = abuse.ok && abuse.data.isWhitelisted === true;
  const usageType = abuse.ok ? abuse.data.usageType : null;
  const vtMalicious = vt.ok ? vt.data.malicious : 0;
  const vtSuspicious = vt.ok ? vt.data.suspicious : 0;
  const otxPulses = otx.ok ? otx.data.pulseCount : 0;
  const malwareFamilies = otx.ok ? otx.data.malwareFamilies : [];

  if (abuseScore > 0)
    rationale.push(
      `AbuseIPDB confidence ${abuseScore}% dengan ${abuseReports} laporan dalam 90 hari terakhir.`,
    );
  if (vtMalicious > 0 || vtSuspicious > 0)
    rationale.push(
      `VirusTotal: ${vtMalicious} mesin menandai malicious, ${vtSuspicious} suspicious.`,
    );
  if (otxPulses > 0)
    rationale.push(
      `AlienVault OTX terkait dengan ${otxPulses} pulse intelijen ancaman.`,
    );
  if (malwareFamilies.length > 0)
    rationale.push(`Asosiasi malware: ${malwareFamilies.slice(0, 4).join(", ")}.`);
  if (isTor) rationale.push("IP terdeteksi sebagai exit node Tor.");
  if (usageType) rationale.push(`Tipe penggunaan: ${usageType}.`);
  if (isWhitelisted) rationale.push("AbuseIPDB menandai IP ini sebagai whitelisted.");

  // Decision matrix
  let action: Action;
  let level: RiskLevel;
  let headline: string;

  if (threatScore >= 75 || vtMalicious >= 5 || abuseScore >= 85) {
    action = "block";
    level = "critical";
    headline = "Blokir segera di perimeter & endpoint";
    steps.push("Tambahkan ke blocklist firewall, WAF, dan SIEM deny-list.");
    steps.push("Drop koneksi yang sedang berjalan; isolasi host yang sudah berkomunikasi.");
    steps.push("Trigger threat hunt untuk indikator terkait (IOC) dan lateral movement.");
    steps.push("Eskalasi sebagai insiden ke tim IR; dokumentasikan untuk audit.");
  } else if (threatScore >= 50 || vtMalicious >= 2 || abuseScore >= 50 || otxPulses >= 5) {
    action = "block";
    level = "high";
    headline = "Direkomendasikan untuk diblokir";
    steps.push("Tambahkan ke blocklist sementara (TTL 30–90 hari) di firewall/WAF.");
    steps.push("Aktifkan alert prioritas tinggi pada SIEM untuk komunikasi terkait IP ini.");
    steps.push("Validasi log historis: cari koneksi sukses yang patut diinvestigasi.");
  } else if (threatScore >= 25 || vtSuspicious > 0 || abuseScore >= 20 || otxPulses >= 1 || isTor) {
    action = "monitor";
    level = "medium";
    headline = "Pantau ketat — belum perlu blokir penuh";
    steps.push("Tag di SIEM sebagai watchlist; eskalasi jika frekuensi koneksi meningkat.");
    steps.push("Terapkan rate-limit / MFA tambahan jika IP berinteraksi dengan layanan publik.");
    if (isTor)
      steps.push("Pertimbangkan kebijakan akses khusus untuk anonymizer (Tor/VPN).");
    steps.push("Re-scan dalam 7 hari untuk konfirmasi tren reputasi.");
  } else if (threatScore > 0) {
    action = "investigate";
    level = "low";
    headline = "Risiko rendah — verifikasi konteks";
    steps.push("Cek WHOIS, ASN, dan pemilik infrastruktur untuk memastikan legitimasi.");
    steps.push("Korelasikan dengan log internal: apakah IP ini partner sah / vendor?");
    steps.push("Dokumentasikan sebagai baseline; cukup pemantauan pasif.");
  } else {
    action = "allow";
    level = "info";
    headline = "Tidak ada indikasi ancaman — diizinkan";
    steps.push("Tidak diperlukan tindakan. Pertahankan kontrol baseline.");
    steps.push("Lakukan re-scan berkala (mis. 30 hari) jika IP berinteraksi dengan aset kritis.");
  }

  if (isWhitelisted && action !== "allow") {
    rationale.push(
      "Catatan: status whitelist AbuseIPDB dapat menurunkan tingkat keyakinan keputusan blokir.",
    );
  }

  if (rationale.length === 0) {
    rationale.push("Tidak ada sinyal negatif signifikan dari ketiga sumber intelijen.");
  }

  return { action, level, headline, rationale, steps };
}

export const scanIp = createServerFn({ method: "POST" })
  .inputValidator((input: { ip: string }) => {
    const ip = String(input?.ip ?? "").trim();
    if (!IP_REGEX.test(ip)) throw new Error("Invalid IPv4 address");
    return { ip };
  })
  .handler(async ({ data }): Promise<ScanResult> => {
    const [abuseipdb, virustotal, otx] = await Promise.all([
      fetchAbuseIPDB(data.ip),
      fetchVirusTotal(data.ip),
      fetchOTX(data.ip),
    ]);
    const { threatScore, verdict } = computeAggregate(abuseipdb, virustotal, otx);
    const recommendation = buildRecommendation(threatScore, abuseipdb, virustotal, otx);
    return {
      ip: data.ip,
      scannedAt: new Date().toISOString(),
      threatScore,
      verdict,
      recommendation,
      abuseipdb,
      virustotal,
      otx,
    };
  });

export const scanIpsBulk = createServerFn({ method: "POST" })
  .inputValidator((input: { ips: string[] }) => {
    const arr = Array.isArray(input?.ips) ? input.ips : [];
    const cleaned = Array.from(
      new Set(arr.map((s) => String(s).trim()).filter((s) => IP_REGEX.test(s))),
    ).slice(0, 25);
    if (cleaned.length === 0) throw new Error("No valid IPv4 addresses");
    return { ips: cleaned };
  })
  .handler(async ({ data }): Promise<ScanResult[]> => {
    const results: ScanResult[] = [];
    const concurrency = 3;
    for (let i = 0; i < data.ips.length; i += concurrency) {
      const slice = data.ips.slice(i, i + concurrency);
      const partial = await Promise.all(
        slice.map(async (ip) => {
          const [abuseipdb, virustotal, otx] = await Promise.all([
            fetchAbuseIPDB(ip),
            fetchVirusTotal(ip),
            fetchOTX(ip),
          ]);
          const { threatScore, verdict } = computeAggregate(abuseipdb, virustotal, otx);
          const recommendation = buildRecommendation(threatScore, abuseipdb, virustotal, otx);
          return {
            ip,
            scannedAt: new Date().toISOString(),
            threatScore,
            verdict,
            recommendation,
            abuseipdb,
            virustotal,
            otx,
          } satisfies ScanResult;
        }),
      );
      results.push(...partial);
    }
    return results;
  });

// AbuseIPDB report category codes -> human-readable
export const ABUSE_CATEGORIES: Record<number, string> = {
  1: "DNS Compromise",
  2: "DNS Poisoning",
  3: "Fraud Orders",
  4: "DDoS Attack",
  5: "FTP Brute-Force",
  6: "Ping of Death",
  7: "Phishing",
  8: "Fraud VoIP",
  9: "Open Proxy",
  10: "Web Spam",
  11: "Email Spam",
  12: "Blog Spam",
  13: "VPN IP",
  14: "Port Scan",
  15: "Hacking",
  16: "SQL Injection",
  17: "Spoofing",
  18: "Brute-Force",
  19: "Bad Web Bot",
  20: "Exploited Host",
  21: "Web App Attack",
  22: "SSH",
  23: "IoT Targeted",
};

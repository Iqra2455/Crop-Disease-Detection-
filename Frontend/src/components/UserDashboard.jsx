import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2, Layers, ShieldCheck, AlertTriangle, ClipboardList, Mail, Calendar, Shield } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Custom tooltip that matches the field-log visual language (mono label, dotted swatches)
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="fld-tooltip">
      {label && <div className="fld-tooltip-label fld-mono">{label}</div>}
      {payload.map((p) => (
        <div key={p.dataKey || p.name} className="fld-tooltip-row">
          <span className="fld-tooltip-dot" style={{ background: p.color || p.fill || p.stroke }} />
          <span className="fld-tooltip-name">{p.name}</span>
          <span className="fld-tooltip-value fld-mono">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function UserDashboard() {
  const { t, i18n } = useTranslation();
  const isUrdu = i18n.language === "ur";
  const dashboardT = (key, options) => t(isUrdu ? key : `specimen_ledger.${key}`, options);

  const [history, setHistory] = useState([]);
  const [user, setUser] = useState({ username: "Loading...", email: "...", created_at: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, healthy: 0, infected: 0 });

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        // 1. Fetch Scan Logs History
        const response = await fetch("http://127.0.0.1:8000/user/scans", {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        });

        if (response.ok) {
          const data = await response.json();
          setHistory(data);

          const total = data.length;
          const healthy = data.filter(item => item.disease_name?.toLowerCase().includes("healthy")).length;
          const infected = total - healthy;

          setStats({ total, healthy, infected });
        }

        // 2. Fetch User Profile Info
        const userResponse = await fetch("http://127.0.0.1:8000/user/me", {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        });

        if (userResponse.ok) {
          const userData = await userResponse.json();

          setUser({
            username: userData.username,
            email: userData.email,
            created_at: userData.created_at || dashboardT("recent_active_farmer")
          });
        }

      } catch (userError) {
        console.error("Failed to recover profile mapping from DB:", userError);
      }
      setIsLoading(false);
    };

    fetchDashboardData();
  }, [t]);

  // Format Date to clean string with language support
  const formatDate = (dateString) => {
    if (!dateString || dateString.includes("Farmer")) {
      return dashboardT("recent_member");
    }
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString(isUrdu ? 'ur-PK' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  // Severity Translator Helper
  const translateSeverity = (sev) => {
    const level = (sev || "Low").toLowerCase();
    if (!isUrdu) return level.toUpperCase();
    const map = {
      high: dashboardT("severity_high"),
      moderate: dashboardT("severity_moderate"),
      low: dashboardT("severity_low"),
      none: dashboardT("severity_none")
    };
    return map[level] || level;
  };

  // Crop Name Translator Helper
  const formatCropName = (cropName) => {
    if (!cropName) return "";
    if (!isUrdu) return cropName;
    const key = cropName.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    return t(`crops.${key}`, cropName);
  };

  // Disease Name Translator Helper
  const formatDiseaseName = (diseaseName) => {
    if (!diseaseName) return "";
    if (!isUrdu) return diseaseName;
    const key = diseaseName.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    return t(`diseases.${key}`, diseaseName);
  };

  const initial = (user.username && user.username !== "Loading..." ? user.username.charAt(0) : "?").toUpperCase();

  // ---- Chart data derivations ----

  // Health composition (healthy vs infected), driven off the same stats already computed above
  const compositionData = useMemo(() => ([
    { key: "healthy", label: dashboardT("healthy_records"), value: stats.healthy, color: "var(--lime)" },
    { key: "infected", label: dashboardT("infected_crops"), value: stats.infected, color: "var(--rust)" },
  ]), [stats, t]);

  const healthyPct = stats.total > 0 ? Math.round((stats.healthy / stats.total) * 100) : 0;

  // Severity breakdown across all scans
  const severityData = useMemo(() => {
    const counts = { none: 0, low: 0, moderate: 0, high: 0 };
    history.forEach((scan) => {
      const lvl = (scan.severity || "Low").toLowerCase();
      if (counts[lvl] !== undefined) counts[lvl] += 1;
      else counts.low += 1;
    });
    const total = history.length || 1;
    return [
      { key: "none", count: counts.none, pct: (counts.none / total) * 100, color: "var(--soil)" },
      { key: "low", count: counts.low, pct: (counts.low / total) * 100, color: "var(--lime)" },
      { key: "moderate", count: counts.moderate, pct: (counts.moderate / total) * 100, color: "var(--amber)" },
      { key: "high", count: counts.high, pct: (counts.high / total) * 100, color: "var(--rust)" },
    ];
  }, [history]);

  // Scan trend over time — only renders if scans carry a recognizable date field
  const trendData = useMemo(() => {
    const dateKeys = ["created_at", "scanned_at", "timestamp", "date", "scan_date"];
    const byDate = {};
    let foundDate = false;

    history.forEach((scan) => {
      let raw = null;
      for (const k of dateKeys) {
        if (scan[k]) { raw = scan[k]; break; }
      }
      if (!raw) return;
      const d = new Date(raw);
      if (isNaN(d.getTime())) return;
      foundDate = true;

      const key = d.toISOString().slice(0, 10);
      if (!byDate[key]) byDate[key] = { date: key, healthy: 0, infected: 0 };
      const isHealthy = scan.disease_name?.toLowerCase().includes("healthy");
      if (isHealthy) byDate[key].healthy += 1;
      else byDate[key].infected += 1;
    });

    if (!foundDate) return [];

    return Object.values(byDate)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14)
      .map((d) => ({
        ...d,
        label: new Date(d.date).toLocaleDateString(isUrdu ? "ur-PK" : "en-US", { month: "short", day: "numeric" }),
      }));
  }, [history, isUrdu]);

  if (isLoading) {
    return (
      <div className="fld-root fld-loading">
        <style>{FLD_STYLES}</style>
        <Loader2 className="fld-spin" />
        <p className="fld-mono fld-loading-text">
          {dashboardT("cataloging_specimen_records")}
        </p>
      </div>
    );
  }

  return (
    <div className="fld-root" dir={isUrdu ? "rtl" : "ltr"}>
      <style>{FLD_STYLES}</style>
      <div className="fld-wrap">

        {/* HEADER */}
        <div className="fld-header">
          <div className="fld-eyebrow fld-mono">
            {dashboardT("field_log_eyebrow")}
          </div>
          <h1 className="fld-display fld-title">
            {dashboardT("specimen_health_ledger")}
          </h1>
          <p className="fld-subtitle">
            {dashboardT("specimen_health_ledger_sub")}
          </p>
          <div className="fld-rule-double" />
        </div>

        <div className="fld-grid">

          {/* SPECIMEN RECORD CARD */}
          <aside className="fld-specimen-card">
            <svg className="fld-corner-flourish" viewBox="0 0 64 64" aria-hidden="true">
              <path d="M2 2 C 20 2, 30 8, 34 22 C 38 36, 46 44, 62 46" fill="none" stroke="var(--soil)" strokeWidth="1" opacity="0.5"/>
              <circle cx="34" cy="22" r="2" fill="var(--lime)" opacity="0.7"/>
              <circle cx="52" cy="41" r="1.6" fill="var(--gold)" opacity="0.6"/>
            </svg>

            <div className="fld-stamp-wrap">
              <div className="fld-stamp">
                <svg viewBox="0 0 100 100" className="fld-stamp-ring" aria-hidden="true">
                  <circle cx="50" cy="50" r="46" fill="none" stroke="var(--gold)" strokeWidth="1.2" strokeDasharray="2 4" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="var(--moss)" strokeWidth="1" opacity="0.6" />
                </svg>
                <span className="fld-display fld-stamp-letter">{initial}</span>
              </div>
              <h2 className="fld-username fld-display">{user.username}</h2>
              <span className="fld-role-badge fld-mono flex items-center justify-center gap-1">
                <Shield className="fld-icon-xs" /> {dashboardT("farmer_researcher")}
              </span>
            </div>

            <div className="fld-divider-dashed" />

            <div className="fld-meta-list">
              <div className="fld-meta-row">
                <Mail className="fld-icon-sm shrink-0" />
                <div>
                  <span className="fld-meta-label fld-mono">{dashboardT("email_address")}</span>
                  <span className="fld-meta-value">{user.email}</span>
                </div>
              </div>
              <div className="fld-meta-row">
                <Calendar className="fld-icon-sm shrink-0" />
                <div>
                  <span className="fld-meta-label fld-mono">{dashboardT("collected_since")}</span>
                  <span className="fld-meta-value">{formatDate(user.created_at)}</span>
                </div>
              </div>
            </div>

            <div className="fld-divider-dashed" />

            <div className="fld-note-box">
              {dashboardT("privacy_note")}
            </div>
          </aside>

          {/* METRICS + CHARTS + LEDGER */}
          <div className="fld-main">

            <div className="fld-stats-row">
              <div className="fld-stat-tile" data-tone="mix">
                <div className="fld-stat-top">
                  <span className="fld-stat-label fld-mono">{dashboardT("total_scans")}</span>
                  <Layers className="fld-icon-sm" />
                </div>
                <h3 className="fld-mono fld-stat-value">{String(stats.total).padStart(3, "0")}</h3>
              </div>

              <div className="fld-stat-tile" data-tone="healthy">
                <div className="fld-stat-top">
                  <span className="fld-stat-label fld-mono">{dashboardT("healthy_records")}</span>
                  <ShieldCheck className="fld-icon-sm" />
                </div>
                <h3 className="fld-mono fld-stat-value fld-tone-lime">{String(stats.healthy).padStart(3, "0")}</h3>
              </div>

              <div className="fld-stat-tile" data-tone="infected">
                <div className="fld-stat-top">
                  <span className="fld-stat-label fld-mono">{dashboardT("infected_crops")}</span>
                  <AlertTriangle className="fld-icon-sm" />
                </div>
                <h3 className="fld-mono fld-stat-value fld-tone-rust">{String(stats.infected).padStart(3, "0")}</h3>
              </div>
            </div>

            {/* CHARTS ROW */}
            <div className="fld-charts-row">

              {/* Trend chart */}
              <div className="fld-chart-card fld-chart-trend">
                <div className="fld-chart-head">
                  <h3 className="fld-display fld-chart-title">{dashboardT("chart_disease_trend")}</h3>
                  <p className="fld-chart-sub">{dashboardT("chart_disease_trend_sub")}</p>
                </div>

                {trendData.length === 0 ? (
                  <div className="fld-chart-empty">
                    <p>{dashboardT("chart_no_date_data")}</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={trendData} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                      <defs>
                        <linearGradient id="fldHealthyFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--lime)" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="var(--lime)" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="fldInfectedFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--rust)" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="var(--rust)" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 5" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: "var(--ink-faint)" }}
                        axisLine={{ stroke: "var(--hairline)" }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: "var(--ink-faint)" }}
                        axisLine={false}
                        tickLine={false}
                        width={26}
                      />
                      <Tooltip content={<ChartTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="healthy"
                        name={dashboardT("chart_healthy")}
                        stackId="a"
                        stroke="var(--lime)"
                        strokeWidth={2}
                        fill="url(#fldHealthyFill)"
                      />
                      <Area
                        type="monotone"
                        dataKey="infected"
                        name={dashboardT("chart_infected")}
                        stackId="a"
                        stroke="var(--rust)"
                        strokeWidth={2}
                        fill="url(#fldInfectedFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Composition + severity chart */}
              <div className="fld-chart-card fld-chart-composition">
                <div className="fld-chart-head">
                  <h3 className="fld-display fld-chart-title">{dashboardT("chart_health_composition")}</h3>
                  <p className="fld-chart-sub">{dashboardT("chart_health_composition_sub")}</p>
                </div>

                <div className="fld-donut-wrap">
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={compositionData}
                        dataKey="value"
                        nameKey="label"
                        innerRadius={54}
                        outerRadius={78}
                        startAngle={90}
                        endAngle={-270}
                        stroke="var(--bg-panel)"
                        strokeWidth={3}
                      >
                        {compositionData.map((entry) => (
                          <Cell key={entry.key} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="fld-donut-center">
                    <span className="fld-mono fld-donut-pct">{healthyPct}%</span>
                    <span className="fld-donut-caption">{dashboardT("healthy_records")}</span>
                  </div>
                </div>

                <div className="fld-legend-row">
                  <span className="fld-legend-chip"><i style={{ background: "var(--lime)" }} />{dashboardT("healthy_records")}</span>
                  <span className="fld-legend-chip"><i style={{ background: "var(--rust)" }} />{dashboardT("infected_crops")}</span>
                </div>

                <div className="fld-divider-dashed" />

                <div className="fld-severity-breakdown">
                  <span className="fld-meta-label fld-mono">{dashboardT("chart_severity_breakdown")}</span>
                  <div className="fld-segmented-bar">
                    {severityData.map((s) => (
                      s.count > 0 && (
                        <span
                          key={s.key}
                          className="fld-segment"
                          style={{ width: `${s.pct}%`, background: s.color }}
                        />
                      )
                    ))}
                  </div>
                  <div className="fld-segmented-legend">
                    {severityData.map((s) => (
                      <span key={s.key} className="fld-segment-item fld-mono">
                        <i style={{ background: s.color }} /> {dashboardT(`severity_${s.key}`)} · {s.count}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

            </div>

            <div className="fld-ledger">
              <div className="fld-ledger-head flex items-center justify-between">
                <h2 className="fld-display fld-ledger-title">{dashboardT("field_scan_ledger")}</h2>
                <ClipboardList className="fld-icon-sm" />
              </div>

              {history.length === 0 ? (
                <div className="fld-empty">
                  <p className="fld-display fld-empty-title">{dashboardT("ledger_empty_title")}</p>
                  <p className="fld-empty-sub">{dashboardT("ledger_empty_sub")}</p>
                </div>
              ) : (
                <div className="fld-table-scroll">
                  <table className="fld-table">
                    <thead>
                      <tr>
                        <th className="fld-mono">{dashboardT("id")}</th>
                        <th className="fld-mono">{dashboardT("crop_type")}</th>
                        <th className="fld-mono">{dashboardT("condition")}</th>
                        <th className="fld-mono">{dashboardT("confidence")}</th>
                        <th className="fld-mono">{dashboardT("severity")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((scan) => (
                        <tr key={scan.id}>
                          <td className="fld-mono fld-id-cell">#{String(scan.id).padStart(4, "0")}</td>
                          <td className="fld-crop-cell">{formatCropName(scan.crop_name)}</td>
                          <td className="fld-condition-cell">{formatDiseaseName(scan.disease_name)}</td>
                          <td className="fld-mono fld-confidence-cell">{scan.confidence}</td>
                          <td>
                            <span
                              className="fld-severity-tag"
                              data-severity={(scan.severity || "Low").toLowerCase()}
                            >
                              <i className="fld-severity-dot" />
                              {translateSeverity(scan.severity)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

const FLD_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500..900&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

.fld-root {
  --bg-deep:#F8F6EF;
  --bg-panel:#FFFFFF;
  --bg-panel-2:#F4F1E6;
  --ink:#181D17;
  --ink-dim:#545C4E;
  --ink-faint:#8B9285;
  --moss:#2E5535;
  --moss-2:#3E6B4C;
  --moss-soft: rgba(46,85,53,0.08);
  --lime:#4C8A3F;
  --lime-soft: rgba(76,138,63,0.10);
  --amber:#B9791E;
  --amber-soft: rgba(185,121,30,0.12);
  --rust:#A8432D;
  --rust-soft: rgba(168,67,45,0.11);
  --soil:#9C8763;
  --gold:#A9812F;
  --gold-deep:#8A6A22;
  --hairline: rgba(24,29,23,0.10);
  --shadow-1: 0 1px 2px rgba(24,29,23,0.05);
  --shadow-2: 0 14px 30px -12px rgba(24,29,23,0.16);
  --shadow-3: 0 24px 48px -18px rgba(24,29,23,0.20);
  --radius-lg: 20px;
  --radius-md: 16px;
}

  .dark .fld-root {
  --bg-deep: #04110A;
  --bg-panel: #0A1A12;
  --bg-panel-2: #10241A;
  --ink: #ECFDF5;
  --ink-dim: #A7F3D0;
  --ink-faint: #6EE7B7;
  --moss: #10B981;
  --moss-2: #34D399;
  --moss-soft: rgba(16, 185, 129, 0.15);
  --lime: #34D399;
  --lime-soft: rgba(52, 211, 153, 0.15);
  --amber: #FBBF24;
  --amber-soft: rgba(251, 191, 36, 0.15);
  --rust: #F87171;
  --rust-soft: rgba(248, 113, 113, 0.15);
  --soil: #A78BFA;
  --gold: #FCD34D;
  --gold-deep: #F59E0B;
  --hairline: rgba(16, 185, 129, 0.20);
  --shadow-1: 0 1px 2px rgba(0, 0, 0, 0.4);
  --shadow-2: 0 14px 30px -12px rgba(0, 0, 0, 0.6);
  --shadow-3: 0 24px 48px -18px rgba(0, 0, 0, 0.8);

  background: var(--bg-deep);
  background-image:
    radial-gradient(circle at 10% -4%, rgba(46,85,53,0.08), transparent 42%),
    radial-gradient(circle at 100% 12%, rgba(169,129,47,0.07), transparent 38%),
    radial-gradient(circle at 50% 100%, rgba(168,67,45,0.04), transparent 45%);
  color: var(--ink);
  font-family: 'IBM Plex Sans', sans-serif;
  min-height: 100vh;
  padding: 140px 32px 72px;
  box-sizing: border-box;
  animation: fld-fade-in 0.5s ease both;
}
.fld-root * { box-sizing: border-box; }

@keyframes fld-fade-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  .fld-root, .fld-stat-tile, .fld-chart-card, .fld-ledger { animation: none !important; transition: none !important; }
}
  

.fld-display { font-family: 'Fraunces', serif; }
.fld-mono { font-family: 'IBM Plex Mono', monospace; letter-spacing: 0.06em; }

.fld-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
}
.fld-spin {
  width: 28px; height: 28px;
  color: var(--moss);
  animation: fld-spin 0.9s linear infinite;
}
@keyframes fld-spin { to { transform: rotate(360deg); } }
.fld-loading-text {
  font-size: 13.5px;
  color: var(--ink-dim);
  letter-spacing: 0.2em;
}

.fld-wrap { max-width: 1200px; margin: 0 auto; }

.fld-header { margin-bottom: 38px; }
.fld-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--gold-deep);
  letter-spacing: 0.22em;
  margin-bottom: 14px;
  font-weight: 600;
  padding: 5px 12px 5px 6px;
  background: var(--bg-panel);
  border: 1px solid var(--hairline);
  border-radius: 999px;
  box-shadow: var(--shadow-1);
}
.fld-eyebrow::before {
  content: "";
  width: 7px; height: 7px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #6fbf5a, var(--moss));
  box-shadow: 0 0 0 3px rgba(46,85,53,0.12);
}
.fld-title {
  font-size: clamp(38px, 5.2vw, 54px);
  font-weight: 700;
  line-height: 1.08;
  margin: 0 0 14px;
  letter-spacing: -0.01em;
  background: linear-gradient(110deg, var(--ink) 0%, var(--moss-2) 55%, var(--gold-deep) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.fld-subtitle {
  font-size: 16.5px;
  color: var(--ink-dim);
  margin: 0 0 24px;
  max-width: 580px;
  line-height: 1.6;
}
.fld-rule-double {
  height: 1px;
  background: linear-gradient(to right, var(--moss) 0%, var(--gold) 35%, var(--hairline) 70%, transparent 100%);
  opacity: 0.55;
}

.fld-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 28px;
  align-items: start;
}
@media (min-width: 1024px) {
  .fld-grid { grid-template-columns: 292px 1fr; }
}

/* SPECIMEN CARD */
.fld-specimen-card {
  position: relative;
  background-color: var(--bg-panel);
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'%3E%3Cg fill='none' stroke='%232E5535' stroke-width='1' opacity='0.07'%3E%3Cpath d='M12 138 C34 106 22 74 54 54 C86 34 96 12 128 6'/%3E%3Cpath d='M54 54 C43 43 32 45 23 59'/%3E%3Cpath d='M54 54 C65 45 74 49 78 64'/%3E%3Cpath d='M92 27 C84 19 75 21 68 32'/%3E%3Cpath d='M92 27 C100 19 109 21 114 32'/%3E%3C/g%3E%3Ccircle cx='128' cy='6' r='2' fill='%23A9812F' opacity='0.12'/%3E%3Ccircle cx='23' cy='59' r='1.4' fill='%234C8A3F' opacity='0.10'/%3E%3C/svg%3E"),
    radial-gradient(circle at 85% 92%, rgba(169,129,47,0.05), transparent 55%);
  background-repeat: repeat, no-repeat;
  background-size: 150px 150px, auto;
  border: 1px solid var(--hairline);
  border-radius: var(--radius-lg);
  padding: 32px 24px 28px;
  overflow: hidden;
  box-shadow: var(--shadow-1), var(--shadow-2);
}
.fld-specimen-card::before {
  content: "";
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--moss) 0%, var(--gold) 55%, var(--rust) 100%);
  opacity: 0.9;
}
.fld-corner-flourish {
  position: absolute;
  top: 14px; right: 14px;
  width: 60px; height: 60px;
  opacity: 0.85;
}
.fld-stamp-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-bottom: 22px;
}
.fld-stamp {
  position: relative;
  width: 84px; height: 84px;
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 16px;
  filter: drop-shadow(0 6px 14px rgba(46,85,53,0.18));
}
.fld-stamp-ring { position: absolute; inset: 0; width: 100%; height: 100%; }
.fld-stamp-letter {
  font-size: 30px;
  font-weight: 700;
  background: linear-gradient(150deg, var(--moss-2), var(--gold-deep));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.fld-username {
  font-size: 20px;
  font-weight: 600;
  color: var(--ink);
  margin: 0 0 9px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.fld-role-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--moss-2);
  background: linear-gradient(180deg, var(--moss-soft), rgba(46,85,53,0.03));
  border: 1px solid rgba(46,85,53,0.22);
  padding: 6px 13px;
  border-radius: 999px;
}
.fld-icon-xs { width: 11px; height: 11px; }

.fld-icon-sm {
  width: 30px;
  height: 30px;
  padding: 7px;
  color: var(--moss-2);
  background: var(--bg-panel-2);
  border: 1px solid var(--hairline);
  border-radius: 10px;
  flex-shrink: 0;
  box-sizing: border-box;
}

.fld-divider-dashed {
  height: 1px;
  margin: 20px 0;
  background-image: repeating-linear-gradient(to right, var(--hairline) 0, var(--hairline) 5px, transparent 5px, transparent 10px);
}

.fld-meta-list { display: flex; flex-direction: column; gap: 18px; }
.fld-meta-row { display: flex; align-items: center; gap: 12px; }
.fld-meta-row > div { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.fld-meta-label {
  font-size: 10.5px;
  color: var(--ink-faint);
  letter-spacing: 0.13em;
  font-weight: 500;
}
.fld-meta-value {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--ink);
  word-break: break-all;
}

.fld-note-box {
  position: relative;
  background: var(--bg-panel-2);
  border: 1px solid var(--hairline);
  border-radius: 13px;
  padding: 14px 15px 14px 18px;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--ink-dim);
}
.fld-note-box::before {
  content: "";
  position: absolute;
  left: 0; top: 10px; bottom: 10px;
  width: 3px;
  border-radius: 3px;
  background: var(--gold);
  opacity: 0.65;
}

/* MAIN */
.fld-main { display: flex; flex-direction: column; gap: 28px; min-width: 0; }

.fld-stats-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
}
@media (min-width: 640px) {
  .fld-stats-row { grid-template-columns: repeat(3, 1fr); }
}
.fld-stat-tile {
  position: relative;
  background: var(--bg-panel);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-md);
  padding: 22px 22px 20px;
  box-shadow: var(--shadow-1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  overflow: hidden;
}
.fld-stat-tile::before {
  content: "";
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 3px;
  background: var(--soil);
}
.fld-stat-tile:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-2);
}
.fld-stat-tile[data-tone="healthy"]::before { background: linear-gradient(90deg, var(--lime), #7fc06c); }
.fld-stat-tile[data-tone="infected"]::before { background: linear-gradient(90deg, var(--rust), #d17858); }
.fld-stat-tile[data-tone="mix"]::before { background: linear-gradient(90deg, var(--soil), var(--gold)); }
.fld-stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.fld-stat-label {
  font-size: 11px;
  color: var(--ink-faint);
  letter-spacing: 0.13em;
  font-weight: 600;
}
.fld-stat-value {
  font-size: 38px;
  font-weight: 600;
  color: var(--ink);
  margin: 0;
  letter-spacing: -0.01em;
}
.fld-tone-lime { color: var(--lime); }
.fld-tone-rust { color: var(--rust); }

/* CHARTS */
.fld-charts-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
}
@media (min-width: 900px) {
  .fld-charts-row { grid-template-columns: 1.6fr 1fr; }
}
.fld-chart-card {
  position: relative;
  background: var(--bg-panel);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-md);
  padding: 24px 24px 22px;
  box-shadow: var(--shadow-1);
  transition: box-shadow 0.2s ease;
}
.fld-chart-card:hover { box-shadow: var(--shadow-2); }
.fld-chart-head { margin-bottom: 8px; }
.fld-chart-title {
  font-size: 17.5px;
  font-weight: 600;
  margin: 0 0 4px;
  color: var(--ink);
}
.fld-chart-sub {
  font-size: 12.5px;
  color: var(--ink-faint);
  margin: 0;
}
.fld-chart-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 180px;
  font-size: 13px;
  color: var(--ink-faint);
  text-align: center;
  border: 1px dashed var(--hairline);
  border-radius: 12px;
  margin-top: 12px;
  padding: 0 20px;
  background: repeating-linear-gradient(135deg, transparent 0 10px, rgba(24,29,23,0.015) 10px 20px);
}

.fld-tooltip {
  background: var(--bg-panel);
  border: 1px solid var(--hairline);
  border-radius: 11px;
  padding: 9px 12px;
  box-shadow: var(--shadow-3);
  font-size: 12px;
}
.fld-tooltip-label {
  color: var(--ink-faint);
  margin-bottom: 5px;
  letter-spacing: 0.06em;
}
.fld-tooltip-row { display: flex; align-items: center; gap: 7px; color: var(--ink-dim); }
.fld-tooltip-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; flex-shrink: 0; }
.fld-tooltip-name { flex: 1; white-space: nowrap; }
.fld-tooltip-value { font-weight: 600; color: var(--ink); }

.fld-donut-wrap { position: relative; margin-top: 6px; }
.fld-donut-center {
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
}
.fld-donut-pct {
  font-size: 23px;
  font-weight: 700;
  color: var(--ink);
  letter-spacing: 0;
}
.fld-donut-caption {
  font-size: 10px;
  color: var(--ink-faint);
  letter-spacing: 0.12em;
  margin-top: 2px;
  text-transform: uppercase;
}

.fld-legend-row {
  display: flex;
  gap: 18px;
  justify-content: center;
  margin-top: 6px;
}
.fld-legend-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 500;
  color: var(--ink-dim);
}
.fld-legend-chip i {
  width: 8px; height: 8px;
  border-radius: 50%;
  display: inline-block;
  box-shadow: 0 0 0 3px rgba(0,0,0,0.03);
}

.fld-severity-breakdown { margin-top: 6px; }
.fld-segmented-bar {
  display: flex;
  height: 9px;
  border-radius: 999px;
  overflow: hidden;
  margin: 11px 0;
  background: var(--bg-panel-2);
  box-shadow: inset 0 1px 2px rgba(24,29,23,0.06);
}
.fld-segment { height: 100%; }
.fld-segmented-legend { display: flex; flex-wrap: wrap; gap: 10px 16px; }
.fld-segment-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  font-weight: 500;
  color: var(--ink-dim);
}
.fld-segment-item i { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }

.fld-ledger {
  width: 100%;
  background: var(--bg-panel);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-1), var(--shadow-2);
}
.fld-ledger-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 26px;
  background: linear-gradient(180deg, var(--bg-panel-2), rgba(244,241,230,0.4));
  border-bottom: 1px solid var(--hairline);
}
.fld-ledger-title {
  font-size: 19.5px;
  font-weight: 600;
  margin: 0;
  color: var(--ink);
}

.fld-empty {
  padding: 68px 20px;
  text-align: center;
}
.fld-empty-title {
  font-size: 21px;
  color: var(--ink-dim);
  margin: 0 0 8px;
}
.fld-empty-sub {
  font-size: 14.5px;
  color: var(--ink-faint);
  margin: 0;
}

.fld-table-scroll { width: 100%; overflow-x: auto; }
.fld-table { width: 100%; min-width: 100%; table-layout: fixed; border-collapse: collapse; text-align: left; }
.fld-table th, .fld-table td { overflow: hidden; text-overflow: ellipsis; }
.fld-table thead th {
  font-size: 11.5px;
  color: var(--ink-faint);
  letter-spacing: 0.11em;
  font-weight: 600;
  padding: 15px 20px;
  background: var(--bg-panel-2);
  border-bottom: 1px solid var(--hairline);
  white-space: nowrap;
}
.fld-table tbody tr {
  border-bottom: 1px dashed var(--hairline);
  transition: background-color 0.15s ease;
}
.fld-table tbody tr:nth-child(even) { background: rgba(24,29,23,0.012); }
.fld-table tbody tr:hover { background: var(--moss-soft); }
.fld-table td {
  padding: 16px 20px;
  font-size: 14.5px;
  color: var(--ink-dim);
  vertical-align: middle;
}
.fld-id-cell { color: var(--ink-faint); }
.fld-crop-cell { color: var(--ink); font-weight: 600; }
.fld-confidence-cell { color: var(--lime); font-weight: 700; }

.fld-severity-tag {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.07em;
  padding: 6px 13px;
  border-radius: 999px;
  border: 1px solid var(--hairline);
  color: var(--ink-dim);
  background: var(--bg-panel-2);
}
.fld-severity-dot {
  width: 7px; height: 7px;
  border-radius: 50%;
  background: var(--soil);
  display: inline-block;
  box-shadow: 0 0 0 3px rgba(156,135,99,0.15);
}
.fld-severity-tag[data-severity="high"] { color: var(--rust); background: var(--rust-soft); border-color: rgba(168,67,45,0.3); }
.fld-severity-tag[data-severity="high"] .fld-severity-dot { background: var(--rust); box-shadow: 0 0 0 3px rgba(168,67,45,0.18); }
.fld-severity-tag[data-severity="medium"] { color: var(--amber); background: var(--amber-soft); border-color: rgba(185,121,30,0.3); }
.fld-severity-tag[data-severity="medium"] .fld-severity-dot { background: var(--amber); box-shadow: 0 0 0 3px rgba(185,121,30,0.18); }
.fld-severity-tag[data-severity="low"] { color: var(--lime); background: var(--lime-soft); border-color: rgba(76,138,63,0.3); }
.fld-severity-tag[data-severity="low"] .fld-severity-dot { background: var(--lime); box-shadow: 0 0 0 3px rgba(76,138,63,0.18); }
`;
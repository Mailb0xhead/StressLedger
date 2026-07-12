"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { SL_DATA, ZONES, calcStress, calcRecovery } from "@/lib/data";
import type { ScreenKey } from "./App";

interface Gap { calc: number; felt: number; delta: number }

const RADIUS_DAYS: Record<string, number> = { hrs: 0.25, "1d": 1, "2d": 2, "3d": 3, "1w": 7, "2w": 14 };

function bombDailyStress(severity: number, radius: string, loggedAt: string, dateStr: string): number {
  const diffDays = (new Date(dateStr).getTime() - new Date(loggedAt).getTime()) / 86400000;
  if (diffDays < 0) return 0;
  const radiusDays = RADIUS_DAYS[radius] || 1;
  const peak = severity / 10;
  if (diffDays < radiusDays) return peak;
  const daysAfter = Math.floor(diffDays - radiusDays);
  if (daysAfter < 3) return peak * (0.75 - 0.25 * daysAfter);
  return 0;
}

function Barometer({ zone, onSetZone, gap }: { zone: number; onSetZone: (z: number) => void; gap: Gap }) {
  return (
    <div className="barometer">
      <div className="baro-head">
        <div className="baro-title">EMOTIONAL BAROMETER</div>
        <div className="baro-state" style={{ color: ZONES[zone].color }}>► {ZONES[zone].key}</div>
      </div>
      <div className="baro-track">
        {ZONES.map((z, i) => (
          <div key={z.key}
               className={`baro-zone ${i === zone ? "active" : ""}`}
               onClick={() => onSetZone(i)}
               style={{ color: z.color }}>
            <div className="zone-fill" style={{ background: z.color }} />
            <div className="zone-mark">{i === zone ? "▼" : ""}</div>
            {i === zone ? z.key : ""}
          </div>
        ))}
      </div>
      <div className="baro-labels">
        {ZONES.map((z, i) => (
          <div key={z.key} className="baro-lbl" style={{ color: i === zone ? z.color : "var(--g300)" }}>{z.key}</div>
        ))}
      </div>
      <div className="baro-meta">
        <div>CALC LOAD <span className="v">{gap.calc}</span></div>
        <div>FELT <span className="v" style={{ color: ZONES[zone].color }}>{gap.felt}</span></div>
        <div>GAP <span className="v" style={{ color: Math.abs(gap.delta) > 15 ? "var(--amber)" : "var(--g700)" }}>{gap.delta > 0 ? "+" : ""}{gap.delta}</span></div>
      </div>
    </div>
  );
}

interface DayDatum {
  date: string;
  ongoing: number;
  projects: number;
  events: number;
  bombs: number;
  recovery: number;
}

const MONTH_NAMES = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

function AreaGraph() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [tipIdx, setTipIdx] = useState<number | null>(null);
  const [mouseX, setMouseX] = useState(0);

  const data: DayDatum[] = useMemo(() => {
    const now = new Date();
    const days: DayDatum[] = [];
    const ongoingDaily   = SL_DATA.ongoing.reduce((s, i) => s + calcStress(i)    / 30, 0);
    const ongoingRecDail = SL_DATA.ongoing.reduce((s, i) => s + calcRecovery(i)  / 30, 0);

    for (let d = 179; d >= 0; d--) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - d);
      const dateStr = date.toISOString().slice(0, 10);

      const projStress = SL_DATA.projects.reduce((s, p) =>
        dateStr >= p.start && dateStr <= p.end ? s + calcStress(p) / 30 : s, 0);
      const projRec = SL_DATA.projects.reduce((s, p) =>
        dateStr >= p.start && dateStr <= p.end ? s + calcRecovery(p) / 30 : s, 0);

      const eventStress = SL_DATA.events.reduce((s, e) => {
        const end = e.end || e.start;
        if (dateStr < e.start || dateStr > end) return s;
        const days = Math.max(1, (new Date(end).getTime() - new Date(e.start).getTime()) / 86400000 + 1);
        return s + calcStress(e) / days;
      }, 0);
      const eventRec = SL_DATA.events.reduce((s, e) => {
        const end = e.end || e.start;
        if (dateStr < e.start || dateStr > end) return s;
        const days = Math.max(1, (new Date(end).getTime() - new Date(e.start).getTime()) / 86400000 + 1);
        return s + calcRecovery(e) / days;
      }, 0);

      const bombStress = SL_DATA.bombInstances.reduce((s, b) =>
        s + bombDailyStress(b.severity, b.radius, b.loggedAt, dateStr), 0);

      days.push({
        date: dateStr,
        ongoing:  ongoingDaily,
        projects: projStress,
        events:   eventStress,
        bombs:    bombStress,
        recovery: ongoingRecDail + projRec + eventRec,
      });
    }
    return days;
  }, []);

  const W = 600, H = 200, pad = 32;
  const N = data.length;

  const maxVal = useMemo(() =>
    Math.max(...data.map(d => d.ongoing + d.projects + d.events + d.bombs)) * 1.2
  , [data]);

  const px = (i: number) => pad + (i / (N - 1)) * (W - 2 * pad);
  const py = (v: number) => H - pad - (v / maxVal) * (H - 2 * pad);

  const makePath = (tops: number[], bottoms: number[]) => {
    const fwd = tops.map((v, i) => `${i === 0 ? "M" : "L"}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(" ");
    const bwd = [...bottoms].reverse().map((v, i) => `L${px(N - 1 - i).toFixed(1)},${py(v).toFixed(1)}`).join(" ");
    return `${fwd} ${bwd} Z`;
  };

  const cum0 = data.map(() => 0);
  const cum1 = data.map(d => d.ongoing);
  const cum2 = data.map(d => d.ongoing + d.projects);
  const cum3 = data.map(d => d.ongoing + d.projects + d.events);
  const cum4 = data.map(d => d.ongoing + d.projects + d.events + d.bombs);

  const monthTicks = useMemo(() => {
    const ticks: { i: number; label: string }[] = [];
    data.forEach((d, i) => {
      if (d.date.slice(8) === "01") ticks.push({ i, label: MONTH_NAMES[new Date(d.date).getMonth()] });
    });
    return ticks;
  }, [data]);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    setMouseX(relX);
    const svgX = (relX / rect.width) * W;
    const idx = Math.round(((svgX - pad) / (W - 2 * pad)) * (N - 1));
    setTipIdx(Math.max(0, Math.min(N - 1, idx)));
  };

  const tip = tipIdx !== null ? data[tipIdx] : null;
  const cursorSvgX = tipIdx !== null ? px(tipIdx) : 0;

  return (
    <div className="graph-card">
      <div className="graph-head">
        <div className="graph-title">STRESS LOAD · LAST 180 DAYS</div>
        <div className="graph-legend">
          <div className="leg-item"><div className="leg-dot" style={{ background: "var(--g200)" }} />ONGOING</div>
          <div className="leg-item"><div className="leg-dot" style={{ background: "var(--g500)" }} />PROJECTS</div>
          <div className="leg-item"><div className="leg-dot" style={{ background: "var(--amber)" }} />EVENTS</div>
          <div className="leg-item"><div className="leg-dot" style={{ background: "var(--red)" }} />BOMBS</div>
          <div className="leg-item"><div className="leg-dot" style={{ background: "var(--teal)", opacity: 0.6 }} />RECOVERY</div>
        </div>
      </div>

      <div
        ref={containerRef}
        className="graph-area"
        style={{ height: H, position: "relative", cursor: "crosshair" }}
        onMouseMove={onMouseMove}
        onMouseLeave={() => setTipIdx(null)}
      >
        <svg className="graph-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: "block" }}>
          {/* grid */}
          {[0.25, 0.5, 0.75, 1].map(f => {
            const y = H - pad - f * (H - 2 * pad);
            return (
              <g key={f}>
                <line x1={pad} y1={y} x2={W - pad} y2={y} stroke="var(--g100)" strokeWidth="0.5" strokeDasharray="2 3" />
                <text x={pad - 4} y={y + 3} textAnchor="end" fill="var(--g300)" fontSize="9" fontFamily="Share Tech Mono">
                  {Math.round(maxVal * f)}
                </text>
              </g>
            );
          })}

          {/* stacked areas */}
          <path d={makePath(cum1, cum0)} fill="var(--g200)" opacity="0.9" />
          <path d={makePath(cum2, cum1)} fill="var(--g500)" opacity="0.85" />
          <path d={makePath(cum3, cum2)} fill="var(--amber)" opacity="0.9" />
          <path d={makePath(cum4, cum3)} fill="var(--red)" opacity="0.85" />

          {/* recovery line */}
          <polyline
            points={data.map((d, i) => `${px(i).toFixed(1)},${py(d.recovery).toFixed(1)}`).join(" ")}
            fill="none" stroke="var(--teal)" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.8"
          />

          {/* month ticks */}
          {monthTicks.map(({ i, label }) => (
            <g key={label + i}>
              <line x1={px(i)} y1={H - pad} x2={px(i)} y2={H - pad + 4} stroke="var(--g300)" strokeWidth="0.8" />
              <text x={px(i)} y={H - 8} textAnchor="middle" fill="var(--g400)" fontSize="9" fontFamily="Share Tech Mono">{label}</text>
            </g>
          ))}

          {/* hover cursor */}
          {tipIdx !== null && (
            <line x1={cursorSvgX} y1={pad} x2={cursorSvgX} y2={H - pad} stroke="var(--g600)" strokeWidth="0.8" opacity="0.8" />
          )}
        </svg>

        {/* tooltip overlay */}
        {tip && (
          <div className="tt" style={{
            left: mouseX > 220 ? mouseX - 155 : mouseX + 12,
            top: 8,
            display: "block",
          }}>
            <div style={{ fontSize: 11, color: "var(--g500)", letterSpacing: "0.18em", marginBottom: 5 }}>
              {new Date(tip.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase()}
            </div>
            <div className="tt-row"><span className="tt-label">Ongoing</span><span className="tt-val">{tip.ongoing.toFixed(2)}</span></div>
            <div className="tt-row"><span className="tt-label">Projects</span><span className="tt-val">{tip.projects.toFixed(2)}</span></div>
            {tip.events > 0 && <div className="tt-row"><span style={{ color: "var(--amber)" }}>Events</span><span className="tt-val">{tip.events.toFixed(1)}</span></div>}
            {tip.bombs > 0 && <div className="tt-row"><span style={{ color: "var(--red)" }}>Bombs</span><span className="tt-val" style={{ color: "var(--red)" }}>{tip.bombs.toFixed(2)}</span></div>}
            <div style={{ borderTop: "1px solid var(--g100)", marginTop: 4, paddingTop: 4 }}>
              <div className="tt-row"><span className="tt-label">TOTAL</span><span className="tt-val">{(tip.ongoing + tip.projects + tip.events + tip.bombs).toFixed(2)}</span></div>
              <div className="tt-row"><span style={{ color: "var(--teal)" }}>Recovery</span><span className="tt-val" style={{ color: "var(--teal)" }}>{tip.recovery.toFixed(2)}</span></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Dashboard({ zone, setZone, navigateTo }: { zone: number; setZone: (z: number) => void; navigateTo: (s: ScreenKey) => void }) {
  const [today, setToday] = useState<string>("");
  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }).toUpperCase());
  }, []);

  const totals = useMemo(() => {
    const all = [...SL_DATA.ongoing, ...SL_DATA.projects];
    const stress = all.reduce((s, i) => s + calcStress(i), 0);
    const rec = all.reduce((s, i) => s + calcRecovery(i), 0);
    const todayStr = new Date().toISOString().slice(0, 10);
    const bombHit = SL_DATA.bombInstances.reduce((s, b) =>
      s + bombDailyStress(b.severity, b.radius, b.loggedAt, todayStr), 0);
    const activeBombs = SL_DATA.bombInstances.filter(b =>
      bombDailyStress(b.severity, b.radius, b.loggedAt, todayStr) > 0).length;
    return { stress, rec, net: stress - rec + bombHit, bombs: activeBombs, bombHit };
  }, []);

  const stressors = useMemo(() => (
    [...SL_DATA.ongoing, ...SL_DATA.projects]
      .map(i => ({ name: i.name, val: calcStress(i) }))
      .filter(i => i.val > 0)
      .sort((a, b) => b.val - a.val)
      .slice(0, 6)
  ), []);
  const stressorsMax = stressors[0]?.val || 1;

  const activeProjects = useMemo(() => {
    const tod = new Date().toISOString().slice(0, 10);
    return SL_DATA.projects.filter(p => p.end >= tod);
  }, []);

  const recoveries = useMemo(() => (
    [...SL_DATA.ongoing, ...SL_DATA.projects]
      .map(i => ({ name: i.name, val: calcRecovery(i) }))
      .filter(i => i.val > 0)
      .sort((a, b) => b.val - a.val)
      .slice(0, 6)
  ), []);
  const recMax = recoveries[0]?.val || 1;

  const calcLoad = Math.round(totals.stress);
  const feltMap = [22, 45, 68, 84, 95];
  const felt = feltMap[zone];
  const gap: Gap = { calc: calcLoad, felt, delta: felt - calcLoad };

  return (
    <div className="scrollable">
      <div className="s-label">CURRENT POSITION{today && ` · ${today}`}</div>

      <div className="dash-grid">
        <Barometer zone={zone} onSetZone={setZone} gap={gap} />
        <div className="sum-stack">
          <div className="sum-row">
            <div className="sum-card dr">
              <div className="corner">DR</div>
              <div className="sum-label">STRESS LOAD</div>
              <div className="sum-value">{calcLoad}<span className="unit">pts</span></div>
              <div className="sum-sub">DEBIT · 30 day window</div>
            </div>
            <div className="sum-card cr">
              <div className="corner">CR</div>
              <div className="sum-label">RECOVERY</div>
              <div className="sum-value">{Math.round(totals.rec)}<span className="unit">pts</span></div>
              <div className="sum-sub">CREDIT · 30 day window</div>
            </div>
          </div>
          <div className="sum-row">
            <div className="sum-card net">
              <div className="corner">P&amp;L</div>
              <div className="sum-label">NET LOAD</div>
              <div className="sum-value">{totals.net >= 0 ? "+" : ""}{Math.round(totals.net)}</div>
              <div className="sum-sub">STRESS − RECOVERY + BOMBS</div>
            </div>
            <div className="sum-card bombs">
              <div className="corner">!</div>
              <div className="sum-label">ACTIVE BOMBS</div>
              <div className="sum-value">{totals.bombs}</div>
              <div className="sum-sub">IN BLAST RADIUS TODAY</div>
            </div>
          </div>
        </div>
      </div>

      <AreaGraph />

      <div style={{ height: 12 }} />
      <div className="two-col">
        <div className="list-card">
          <div className="list-title">TOP STRESSORS <span className="count">DR · 6</span></div>
          {stressors.map(s => (
            <div key={s.name} className="list-row">
              <span className="lr-name">{s.name}</span>
              <div className="lr-bar"><div className="lr-bar-fill red" style={{ width: `${(s.val / stressorsMax) * 100}%` }} /></div>
              <span className="lr-val neg">{s.val.toFixed(1)}</span>
            </div>
          ))}
        </div>
        <div className="list-card">
          <div className="list-title">TOP RECOVERY <span className="count">CR · 6</span></div>
          {recoveries.map(r => (
            <div key={r.name} className="list-row">
              <span className="lr-name">{r.name}</span>
              <div className="lr-bar"><div className="lr-bar-fill teal" style={{ width: `${(r.val / recMax) * 100}%` }} /></div>
              <span className="lr-val pos">+{r.val.toFixed(1)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="two-col">
        <div className="list-card">
          <div className="list-title">ACTIVE PROJECTS <span className="count">{activeProjects.length}</span></div>
          {activeProjects.map(p => {
            const net = calcRecovery(p) - calcStress(p);
            return (
              <div key={p.id} className="list-row">
                <span className="lr-name">{p.name}</span>
                <span className="lr-meta">→ {p.end.slice(5)}</span>
                <span className={`lr-val ${net >= 0 ? "pos" : "neg"}`}>{net >= 0 ? "+" : ""}{net.toFixed(1)}</span>
              </div>
            );
          })}
        </div>
        <div className="list-card danger">
          <div className="list-title">KNOWN BOMBS <span className="count">{SL_DATA.bombTemplates.length}</span></div>
          {SL_DATA.bombTemplates.map(b => (
            <div key={b.id} className="list-row">
              <span className="lr-name">{b.name}</span>
              <span className="lr-val bomb">SEV {b.defaultSeverity} · {b.defaultRadius}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="action-row">
        <button className="act-btn" onClick={() => navigateTo("stack")}><span className="ico">+</span> ADD ONGOING</button>
        <button className="act-btn" onClick={() => navigateTo("stack")}><span className="ico">◇</span> NEW PROJECT</button>
        <button className="act-btn" onClick={() => navigateTo("notes")}><span className="ico">✎</span> CHECK IN</button>
        <button className="act-btn danger" onClick={() => navigateTo("bomb")}><span className="ico">!</span> SOMETHING HAPPENED</button>
      </div>
    </div>
  );
}

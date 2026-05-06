"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { SL_DATA, ZONES, calcStress, calcRecovery } from "@/lib/data";
import type { ScreenKey } from "./App";

interface Gap { calc: number; felt: number; delta: number }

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
          <div key={z.key} className="baro-lbl" style={{ color: i === zone ? z.color : "#3B6D11" }}>{z.key}</div>
        ))}
      </div>
      <div className="baro-meta">
        <div>CALC LOAD <span className="v">{gap.calc}</span></div>
        <div>FELT <span className="v" style={{ color: ZONES[zone].color }}>{gap.felt}</span></div>
        <div>GAP <span className="v" style={{ color: Math.abs(gap.delta) > 15 ? "#EF9F27" : "#97C459" }}>{gap.delta > 0 ? "+" : ""}{gap.delta}</span></div>
      </div>
    </div>
  );
}

interface MonthDatum { m: string; o: number; p: number; e: number; b: number }

function StackedGraph({ totalRec }: { totalRec: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [tip, setTip] = useState<{ idx: number; x: number; y: number; d: MonthDatum } | null>(null);

  const data: MonthDatum[] = useMemo(() => {
    const ongoingBase = SL_DATA.ongoing.reduce((s, i) => s + calcStress(i), 0);
    const projBase = SL_DATA.projects.reduce((s, i) => s + calcStress(i), 0);
    const months = ["DEC", "JAN", "FEB", "MAR", "APR", "MAY"];
    return months.map((m, i) => {
      const f = 0.86 + i * 0.025;
      return {
        m,
        o: ongoingBase * f,
        p: projBase * (0.5 + i * 0.1),
        e: i === 3 ? 8 : i === 5 ? 6 : 0,
        b: i === 1 ? 15 : i === 3 ? 22 : i === 5 ? 28 : 0,
      };
    });
  }, []);

  const W = 600, H = 170, pad = 32;
  const max = Math.max(...data.map(d => d.o + d.p + d.e + d.b)) * 1.15;
  const barW = (W - pad * 2) / data.length;
  const barPad = barW * 0.18;

  const onBarHover = (e: React.MouseEvent, idx: number) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setTip({ idx, x: e.clientX - rect.left, y: e.clientY - rect.top, d: data[idx] });
  };

  return (
    <div className="graph-card">
      <div className="graph-head">
        <div className="graph-title">STRESS LOAD · LAST 6 MONTHS</div>
        <div className="graph-legend">
          <div className="leg-item"><div className="leg-dot" style={{ background: "#2a4a18" }} />ONGOING</div>
          <div className="leg-item"><div className="leg-dot" style={{ background: "#639922" }} />PROJECTS</div>
          <div className="leg-item"><div className="leg-dot" style={{ background: "#EF9F27" }} />EVENTS</div>
          <div className="leg-item"><div className="leg-dot" style={{ background: "#E24B4A" }} />BOMBS</div>
          <div className="leg-item"><div className="leg-dot" style={{ background: "#1D9E75", opacity: 0.6 }} />RECOVERY</div>
        </div>
      </div>
      <div className="graph-area" ref={ref} onMouseLeave={() => setTip(null)}>
        <svg className="graph-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          {[0.25, 0.5, 0.75, 1].map(f => {
            const y = H - pad - f * (H - pad * 2);
            return <line key={f} x1={pad} y1={y} x2={W - pad} y2={y} stroke="#1a3010" strokeWidth="0.5" strokeDasharray="2 3" />;
          })}
          {[0.25, 0.5, 0.75, 1].map(f => {
            const y = H - pad - f * (H - pad * 2);
            return <text key={`t${f}`} x={pad - 4} y={y + 3} textAnchor="end" fill="#3B6D11" fontSize="7" fontFamily="Share Tech Mono">{Math.round(max * f)}</text>;
          })}
          {data.map((d, i) => {
            const x = pad + i * barW + barPad;
            const bw = barW - barPad * 2;
            const sc = (H - pad * 2) / max;
            const ho = d.o * sc, hp = d.p * sc, he = d.e * sc, hb = d.b * sc;
            let y = H - pad;
            const segs: React.ReactNode[] = [];
            y -= ho; segs.push(<rect key="o" x={x} y={y} width={bw} height={ho} fill="#2a4a18" rx="1" />);
            y -= hp; segs.push(<rect key="p" x={x} y={y} width={bw} height={hp} fill="#639922" rx="1" />);
            if (he > 0) { y -= he; segs.push(<rect key="e" x={x} y={y} width={bw} height={he} fill="#EF9F27" rx="1" />); }
            if (hb > 0) { y -= hb; segs.push(<rect key="b" x={x} y={y} width={bw} height={hb} fill="#E24B4A" rx="1" opacity="0.9" />); }
            return (
              <g key={i}>
                {segs}
                <text x={x + bw / 2} y={H - 10} textAnchor="middle" fill="#4a7a30" fontSize="9" fontFamily="Share Tech Mono">{d.m}</text>
                <rect x={x - barPad / 2} y={pad} width={barW} height={H - pad * 2} fill="transparent"
                      onMouseMove={(e) => onBarHover(e, i)} style={{ cursor: "crosshair" }} />
              </g>
            );
          })}
          <polyline
            points={data.map((d, i) => {
              const recVal = totalRec * (0.88 + i * 0.025);
              const x = pad + i * barW + barW / 2;
              const y = H - pad - (recVal / max) * (H - pad * 2);
              return `${x},${y}`;
            }).join(" ")}
            fill="none" stroke="#1D9E75" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.7" />
        </svg>
        {tip && (
          <div className="tt" style={{ left: tip.x > 360 ? tip.x - 150 : tip.x + 12, top: Math.max(0, tip.y - 70), display: "block" }}>
            <div style={{ fontSize: 9, color: "#639922", letterSpacing: "0.18em", marginBottom: 5 }}>{tip.d.m} 2026</div>
            <div className="tt-row"><span className="tt-label">Ongoing</span><span className="tt-val">{tip.d.o.toFixed(1)}</span></div>
            <div className="tt-row"><span className="tt-label">Projects</span><span className="tt-val">{tip.d.p.toFixed(1)}</span></div>
            {tip.d.e > 0 && <div className="tt-row"><span style={{ color: "#EF9F27" }}>Events</span><span className="tt-val">{tip.d.e.toFixed(1)}</span></div>}
            {tip.d.b > 0 && <div className="tt-row"><span style={{ color: "#E24B4A" }}>Bombs</span><span className="tt-val" style={{ color: "#E24B4A" }}>{tip.d.b.toFixed(1)}</span></div>}
            <div style={{ borderTop: "1px solid #2a4a18", marginTop: 5, paddingTop: 5 }}>
              <div className="tt-row"><span className="tt-label">TOTAL</span><span className="tt-val">{(tip.d.o + tip.d.p + tip.d.e + tip.d.b).toFixed(1)}</span></div>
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
    const radiusDays: Record<string, number> = { "1d": 24, "2d": 48, "3d": 72, "1w": 168, "2w": 336, hrs: 4 };
    const bombHit = SL_DATA.bombInstances.reduce((s, b) => s + (b.severity / 100) * (radiusDays[b.radius] || 24) / 24, 0);
    return { stress, rec, net: stress - rec + bombHit, bombs: SL_DATA.bombInstances.length, bombHit };
  }, []);

  const stressors = useMemo(() => (
    [...SL_DATA.ongoing, ...SL_DATA.projects]
      .map(i => ({ name: i.name, val: calcStress(i) }))
      .filter(i => i.val > 0)
      .sort((a, b) => b.val - a.val)
      .slice(0, 6)
  ), []);
  const stressorsMax = stressors[0]?.val || 1;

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
              <div className="sum-sub">IN BLAST RADIUS</div>
            </div>
          </div>
        </div>
      </div>

      <StackedGraph totalRec={totals.rec} />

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
          <div className="list-title">ACTIVE PROJECTS <span className="count">{SL_DATA.projects.length}</span></div>
          {SL_DATA.projects.map(p => {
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

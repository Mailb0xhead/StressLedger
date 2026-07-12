"use client";

import { useState, useMemo, useEffect } from "react";
import { SL_DATA, BombInstance } from "@/lib/data";

const RADII = [
  { key: "hrs", label: "HOURS", days: 0.25 },
  { key: "1d", label: "1 DAY", days: 1 },
  { key: "2d", label: "2 DAYS", days: 2 },
  { key: "3d", label: "3 DAYS", days: 3 },
  { key: "1w", label: "1 WEEK", days: 7 },
  { key: "2w", label: "2 WEEKS", days: 14 },
];

function severityLabel(v: number) {
  if (v < 25) return "MINOR · ROUTINE";
  if (v < 50) return "MODERATE · MANAGEABLE";
  if (v < 75) return "SIGNIFICANT · DISRUPTS";
  if (v < 90) return "SEVERE · DERAILS";
  return "CRITICAL · CONSUMES";
}
function severityColor(v: number) {
  if (v < 50) return "var(--g700)";
  if (v < 75) return "var(--amber)";
  return "var(--red)";
}

export default function LogBomb({ addBomb, bombs }: { addBomb: (b: BombInstance) => void; bombs: BombInstance[] }) {
  const [selectedTpl, setSelectedTpl] = useState<string>("b1");
  const [instanceName, setInstanceName] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState(80);
  const [radius, setRadius] = useState("2d");
  const [newType, setNewType] = useState("");
  const [now, setNow] = useState<string>("");

  useEffect(() => {
    setNow(new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).toUpperCase());
  }, []);

  const tpl = SL_DATA.bombTemplates.find(t => t.id === selectedTpl);
  const isNew = selectedTpl === "NEW";

  useEffect(() => {
    if (tpl) {
      setSeverity(tpl.defaultSeverity);
      setRadius(tpl.defaultRadius);
    }
  }, [selectedTpl]);

  const radiusObj = RADII.find(r => r.key === radius)!;
  const stressHit = (severity / 100) * radiusObj.days * 4;
  const clearsOn = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + Math.ceil(radiusObj.days));
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase();
  }, [radius]);

  const handleLog = () => {
    const name = isNew ? newType : tpl?.name;
    if (!name || !instanceName) { alert("Type and instance name required."); return; }
    addBomb({
      id: "bi_" + Date.now(),
      templateId: isNew ? null : selectedTpl,
      instanceName,
      description,
      severity,
      radius,
      loggedAt: new Date().toISOString().slice(0, 10),
      clearsOn,
    });
    setInstanceName("");
    setDescription("");
    alert("Bomb logged.");
  };

  return (
    <div className="bomb-wrap">
      <div className="bomb-head">
        <div className="bomb-title-row">
          <div className="bomb-icon">!</div>
          <div>
            <div className="bomb-h1">LOG BOMB</div>
            <div className="bomb-sub">EXCEPTIONAL ITEM · WRITE-DOWN TO STRESS LEDGER</div>
          </div>
        </div>
        <div className="bomb-clock">
          LOGGED · <span className="v">{now}</span><br />
          OPERATOR · <span className="v">DOUG W.</span>
        </div>
      </div>

      <div className="bomb-form">
        <div className="form-card">
          <div className="field">
            <div className="fl">BOMB TYPE <em>· choose template or new</em></div>
            <div className="type-row">
              {SL_DATA.bombTemplates.map(t => (
                <div key={t.id}
                     className={`type-pill ${selectedTpl === t.id ? "active" : ""}`}
                     onClick={() => setSelectedTpl(t.id)}>
                  {t.name}
                </div>
              ))}
              <div className={`type-pill new ${isNew ? "active" : ""}`} onClick={() => setSelectedTpl("NEW")}>
                + NEW TYPE
              </div>
            </div>
          </div>

          {isNew && (
            <div className="field">
              <div className="fl">NEW TYPE NAME</div>
              <input className="fi" value={newType} onChange={e => setNewType(e.target.value)} placeholder="e.g. Travel disruption" />
            </div>
          )}

          <div className="field">
            <div className="fl">INSTANCE · <em>what specifically happened</em></div>
            <input className="fi" value={instanceName} onChange={e => setInstanceName(e.target.value)}
                   placeholder={tpl ? `e.g. ${tpl.name} — call at 8pm Friday` : "short headline"} />
          </div>

          <div className="field">
            <div className="fl">DESCRIPTION <em>· optional context</em></div>
            <textarea className="fi" value={description} onChange={e => setDescription(e.target.value)}
                      placeholder="What you'll want to remember about this when reviewing the audit trail." />
          </div>
        </div>

        <div className="sev-card">
          <div className="fl" style={{ marginBottom: 6 }}>SEVERITY · <em>1–100 emotional impact</em></div>
          <div className="sev-head">
            <div className="sev-num" style={{ color: severityColor(severity) }}>{severity}<span className="of">/100</span></div>
            <div className="sev-state" style={{ color: severityColor(severity) }}>{severityLabel(severity)}</div>
          </div>
          <input className="sev-slider" type="range" min={1} max={100} value={severity}
                 onChange={e => setSeverity(Number(e.target.value))} />
          <div className="sev-ticks">
            <span>0</span><span>25</span><span>50</span><span>75</span><span>100</span>
          </div>
        </div>

        <div className="form-card">
          <div className="field">
            <div className="fl">BLAST RADIUS · <em>recovery hangover window</em></div>
            <div className="radius-pills">
              {RADII.map(r => (
                <div key={r.key} className={`rpill ${radius === r.key ? "active" : ""}`} onClick={() => setRadius(r.key)}>{r.label}</div>
              ))}
            </div>
          </div>
        </div>

        <button className="btn-log" onClick={handleLog}>! BOOK BOMB TO LEDGER</button>
      </div>

      <div className="bomb-side">
        <div>
          <div className="s-label red">LIVE IMPACT PREVIEW</div>
          <div className="impact-strip">
            <div className="imp-cell">
              <div className="imp-lbl">STRESS HIT</div>
              <div className="imp-val red">+{stressHit.toFixed(1)}</div>
              <div className="imp-sub">PTS</div>
            </div>
            <div className="imp-cell">
              <div className="imp-lbl">RADIUS</div>
              <div className="imp-val amber">{radiusObj.label.split(" ")[0]}</div>
              <div className="imp-sub">{radiusObj.label.split(" ")[1] || ""}</div>
            </div>
            <div className="imp-cell">
              <div className="imp-lbl">CLEARS ON</div>
              <div className="imp-val">{clearsOn}</div>
              <div className="imp-sub">RECOVERY DUE</div>
            </div>
          </div>
        </div>

        <div className="active-blasts">
          <div className="ab-title">ACTIVE BLASTS <span className="count">{bombs.length}</span></div>
          {bombs.length === 0 && <div style={{ fontSize: 13, color: "var(--g300)", letterSpacing: "0.12em" }}>NO ACTIVE BOMBS · ALL CLEAR</div>}
          {bombs.map(b => {
            const r = RADII.find(rr => rr.key === b.radius) || RADII[2];
            const elapsed = Math.max(0, (Date.now() - new Date(b.loggedAt).getTime()) / (1000 * 60 * 60 * 24));
            const pct = Math.min(100, (elapsed / r.days) * 100);
            return (
              <div key={b.id} className="blast-row" style={{ display: "block" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span className="blast-name">{b.instanceName}</span>
                  <span className="blast-meta">SEV {b.severity} · {b.radius}</span>
                </div>
                <div className="blast-radius-bar"><div className="fill" style={{ width: `${pct}%` }} /></div>
                <div style={{ fontSize: 11, color: "var(--g300)", letterSpacing: "0.1em", marginTop: 4 }}>
                  CLEARS {b.clearsOn?.toUpperCase?.() || b.clearsOn}
                </div>
              </div>
            );
          })}
        </div>

        <div className="form-card" style={{ borderColor: "#2a4a18" }}>
          <div className="fl">PROTOCOL · <em>after logging</em></div>
          <div style={{ fontSize: 13, color: "var(--g600)", letterSpacing: "0.06em", lineHeight: 1.7 }}>
            → Disengage from triggering source for 30 min<br />
            → Pre-allocate recovery time matching radius<br />
            → Add note to journal once acute phase passes<br />
            → Review at monthly close
          </div>
        </div>
      </div>
    </div>
  );
}

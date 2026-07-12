"use client";

import { useState } from "react";
import { SL_DATA, ZONES, calcStress, LogType } from "@/lib/data";
import type { ScreenKey } from "./App";

const LOG_TYPES: { key: LogType; label: string; tag: string }[] = [
  { key: "general", label: "GENERAL", tag: "NOTE" },
  { key: "reflection", label: "REFLECTION", tag: "RFL" },
  { key: "win", label: "WIN", tag: "WIN" },
  { key: "concern", label: "CONCERN", tag: "WRN" },
  { key: "bomb", label: "BOMB FOLLOW-UP", tag: "BMB" },
  { key: "action", label: "ACTION ITEM", tag: "ACT" },
];

type Section = "checkin" | "log" | "plan";
type PlanKey = keyof typeof SL_DATA.mgmtPlan;

export default function Notes({ zone, setZone, navigateTo }: { zone: number; setZone: (z: number) => void; navigateTo: (s: ScreenKey) => void }) {
  const [section, setSection] = useState<Section>("checkin");
  const [logType, setLogType] = useState<LogType>("general");
  const [logText, setLogText] = useState("");
  const [logEntries, setLogEntries] = useState(SL_DATA.logEntries);
  const [hidden, setHidden] = useState("");
  const [checkNote, setCheckNote] = useState("");
  const [editingPlan, setEditingPlan] = useState<PlanKey | null>(null);
  const [plan, setPlan] = useState({ ...SL_DATA.mgmtPlan });

  const calcLoad = Math.round(
    SL_DATA.ongoing.reduce((s, i) => s + calcStress(i), 0) +
    SL_DATA.projects.reduce((s, i) => s + calcStress(i), 0)
  );
  const feltMap = [22, 45, 68, 84, 95];
  const felt = feltMap[zone];
  const gap = felt - calcLoad;

  const addLog = () => {
    if (!logText.trim()) return;
    setLogEntries([{ id: "l_" + Date.now(), date: new Date().toISOString().slice(0, 10), type: logType, text: logText.trim() }, ...logEntries]);
    setLogText("");
  };

  const submitCheckin = () => {
    alert(`Check-in submitted: ${ZONES[zone].key}${hidden ? ` (hidden: "${hidden}")` : ""}`);
    setHidden("");
    setCheckNote("");
  };

  const planSections: { key: PlanKey; title: string }[] = [
    { key: "protecting", title: "WHAT I'M PROTECTING" },
    { key: "reducing", title: "WHAT I'M REDUCING" },
    { key: "bombs", title: "HANDLING BOMBS" },
    { key: "focus", title: "CURRENT FOCUS" },
  ];

  return (
    <div className="split">
      <div className="left-panel">
        <div className="lp-section">
          <div className="lp-label">SECTION</div>
          <div className={`sub-nav-item ${section === "checkin" ? "active" : ""}`} onClick={() => setSection("checkin")}>
            <span className="sni-icon">◎</span><span className="sni-label">CHECK-IN</span>
            <span className="sni-count">{SL_DATA.checkIns.length}</span>
          </div>
          <div className={`sub-nav-item ${section === "log" ? "active" : ""}`} onClick={() => setSection("log")}>
            <span className="sni-icon">≡</span><span className="sni-label">LOG</span>
            <span className="sni-count">{logEntries.length}</span>
          </div>
          <div className={`sub-nav-item ${section === "plan" ? "active" : ""}`} onClick={() => setSection("plan")}>
            <span className="sni-icon">◇</span><span className="sni-label">MGMT PLAN</span>
            <span className="sni-count">4</span>
          </div>
        </div>

        {section === "checkin" && (
          <div className="lp-section">
            <div className="lp-label">HOW ARE YOU FEELING</div>
            <div className="baro-v">
              {ZONES.map((z, i) => (
                <div key={z.key} className={`bv ${zone === i ? "active" : ""}`} onClick={() => setZone(i)}>
                  <div className="bv-fill" style={{ background: z.color }} />
                  <span className="bv-text" style={{ color: zone === i ? z.color : "transparent" }}>{z.key}</span>
                </div>
              ))}
            </div>

            <div className="gap-strip">
              <div className="gs-row"><span className="gs-label">CALC LOAD</span><span className="gs-val">{calcLoad}</span></div>
              <div className="gs-row"><span className="gs-label">FELT</span><span className="gs-val">{felt}</span></div>
              <div className="gs-row"><span className="gs-label">GAP</span><span className={`gs-val ${Math.abs(gap) > 15 ? "amber" : ""}`}>{gap > 0 ? "+" : ""}{gap}</span></div>
            </div>

            <div className="left-field">
              <div className="lf-label">HIDDEN STRESSOR</div>
              <input className="lf-input" placeholder="anything weighing on you?" value={hidden} onChange={e => setHidden(e.target.value)} />
            </div>
            <div className="left-field">
              <div className="lf-label">QUICK NOTE</div>
              <textarea className="lf-input" placeholder="(optional)" value={checkNote} onChange={e => setCheckNote(e.target.value)} />
            </div>
            <button className="left-btn" onClick={submitCheckin}>BOOK CHECK-IN</button>
          </div>
        )}

        {section === "log" && (
          <div className="lp-section">
            <div className="lp-label">ENTRY TYPE</div>
            <div className="ltype-pills">
              {LOG_TYPES.map(t => (
                <div key={t.key} className={`ltype ${logType === t.key ? "active" : ""}`} onClick={() => setLogType(t.key)}>
                  <span>{t.label}</span><span className="lt-tag">{t.tag}</span>
                </div>
              ))}
            </div>
            <div className="left-field">
              <div className="lf-label">NEW ENTRY</div>
              <textarea className="lf-input" placeholder="What's on your mind…" rows={4} value={logText} onChange={e => setLogText(e.target.value)} />
            </div>
            <button className="left-btn" onClick={addLog}>+ POST ENTRY</button>
          </div>
        )}

        {section === "plan" && (
          <div className="lp-section">
            <div className="lp-label">PLAN STATUS</div>
            <div className="gap-strip">
              <div className="gs-row"><span className="gs-label">LAST UPDATED</span><span className="gs-val">MAY 02</span></div>
              <div className="gs-row"><span className="gs-label">SECTIONS</span><span className="gs-val">4 / 4</span></div>
              <div className="gs-row"><span className="gs-label">REVIEW DUE</span><span className="gs-val amber">JUN 01</span></div>
            </div>
            <div className="left-field">
              <div className="lf-label">QUICK GUIDANCE</div>
              <div style={{ fontSize: 12, color: "var(--g600)", lineHeight: 1.7, letterSpacing: "0.04em" }}>
                The plan is your operating manual.<br />
                Edit any section by clicking <span style={{ color: "#C0DD97" }}>EDIT</span>.<br />
                Reviewed at monthly close.
              </div>
            </div>
            <button className="left-btn purple" onClick={() => navigateTo("analysis")}>◈ ANALYZE PLAN</button>
          </div>
        )}
      </div>

      <div className="right-panel">
        <div className="rp-head">
          <div className="rp-title">
            {section === "checkin" ? "CHECK-IN HISTORY" : section === "log" ? "JOURNAL · RECENT" : "STRESS MANAGEMENT PLAN"}
          </div>
          <div className="rp-meta">
            {section === "checkin" && `${SL_DATA.checkIns.length} ENTRIES · LAST ${SL_DATA.checkIns[0].date}`}
            {section === "log" && `${logEntries.length} ENTRIES · TYPE FILTER: ALL`}
            {section === "plan" && "EDITABLE · 4 SECTIONS"}
          </div>
        </div>

        <div className="rp-body">
          {section === "checkin" && (
            <>
              {SL_DATA.checkIns.map((c, i) => (
                <div key={i} className="note-entry">
                  <div className="ne-head">
                    <div className="ne-tag" style={{ color: ZONES[c.zone].color }}>► {ZONES[c.zone].key}</div>
                    <div className="ne-date">{c.date}</div>
                  </div>
                  <div className="ne-body">
                    {c.note !== "-" && <div>{c.note}</div>}
                    {c.hiddenStressor !== "-" && (
                      <div style={{ marginTop: 6, color: "var(--amber)", fontSize: 13, letterSpacing: "0.06em" }}>
                        ⚠ HIDDEN: {c.hiddenStressor}
                      </div>
                    )}
                    {c.note === "-" && c.hiddenStressor === "-" && <div style={{ color: "var(--g300)" }}>—</div>}
                  </div>
                </div>
              ))}
            </>
          )}

          {section === "log" && (
            <>
              {logEntries.map(e => {
                const t = LOG_TYPES.find(t => t.key === e.type);
                return (
                  <div key={e.id} className={`note-entry ${e.type}`}>
                    <div className="ne-head">
                      <div className={`ne-tag ${e.type}`}>{t?.label || e.type.toUpperCase()}</div>
                      <div className="ne-date">{e.date}</div>
                    </div>
                    <div className="ne-body">{e.text}</div>
                  </div>
                );
              })}
            </>
          )}

          {section === "plan" && (
            <>
              {planSections.map(ps => (
                <div key={ps.key} className="plan-section">
                  <div className="plan-head">
                    <div className="plan-title">{ps.title}</div>
                    <div className="plan-edit" onClick={() => setEditingPlan(editingPlan === ps.key ? null : ps.key)}>
                      {editingPlan === ps.key ? "✓ DONE" : "✎ EDIT"}
                    </div>
                  </div>
                  {editingPlan === ps.key ? (
                    <textarea
                      className="plan-body editing"
                      style={{ width: "100%", color: "var(--g900)", fontFamily: "var(--mono)", fontSize: 14, lineHeight: 1.7 }}
                      value={plan[ps.key]}
                      onChange={e => setPlan({ ...plan, [ps.key]: e.target.value })}
                      rows={5}
                    />
                  ) : (
                    <div className="plan-body">{plan[ps.key]}</div>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

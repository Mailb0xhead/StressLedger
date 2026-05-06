"use client";

import { useState, useEffect } from "react";
import Dashboard from "./Dashboard";
import Stack from "./Stack";
import LogBomb from "./LogBomb";
import Notes from "./Notes";
import Analysis from "./Analysis";
import { SL_DATA, BombInstance } from "@/lib/data";

const SCREENS = [
  { key: "dashboard", label: "DASHBOARD", num: "01" },
  { key: "stack",     label: "STACK",     num: "02" },
  { key: "bomb",      label: "BOMB",      num: "03", danger: true },
  { key: "notes",     label: "NOTES",     num: "04" },
  { key: "analysis",  label: "ANALYSIS",  num: "05" },
] as const;

export type ScreenKey = (typeof SCREENS)[number]["key"];

function TopBar() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="topbar">
      <div className="tb-left">
        <div className="tb-logo">
          <span className="ts">Stress</span>
          <span className="tl">Ledger</span>
          <span className="tb-cursor" />
        </div>
        <div className="tb-tag">EMOTIONAL ACCOUNTING</div>
      </div>
      <div className="tb-right">
        <div className="tb-status">
          <div className="pulse" />
          LEDGER · OPEN
        </div>
        <div className="tb-meta">
          <div className="tb-date">
            {now
              ? now
                  .toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
                  .toUpperCase()
              : "—"}
          </div>
          <div className="tb-clock">
            {now ? now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "—"}
          </div>
        </div>
        <div className="tb-user">DOUG W.</div>
      </div>
    </div>
  );
}

function NavTabs({ current, onChange }: { current: ScreenKey; onChange: (k: ScreenKey) => void }) {
  return (
    <div className="nav-tabs">
      {SCREENS.map((s) => (
        <div
          key={s.key}
          className={"danger" in s && s.danger ? "nt-bomb" : `nt ${current === s.key ? "active" : ""}`}
          onClick={() => onChange(s.key)}
          data-screen-label={`${s.num} ${s.label}`}
        >
          <span className="nt-num">{s.num}</span> {"danger" in s && s.danger ? "! " : ""}
          {s.label}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<ScreenKey>("dashboard");
  const [zone, setZone] = useState(2);
  const [bombs, setBombs] = useState<BombInstance[]>(SL_DATA.bombInstances.map((b) => ({ ...b })));
  const addBomb = (b: BombInstance) => setBombs((bs) => [b, ...bs]);

  return (
    <div className="chassis">
      <TopBar />
      <NavTabs current={screen} onChange={setScreen} />
      <div className="main">
        <div className={`screen ${screen === "dashboard" ? "active" : ""}`} data-screen-label="01 Dashboard">
          {screen === "dashboard" && <Dashboard zone={zone} setZone={setZone} navigateTo={setScreen} />}
        </div>
        <div className={`screen ${screen === "stack" ? "active" : ""}`} data-screen-label="02 Stack">
          {screen === "stack" && <Stack />}
        </div>
        <div className={`screen ${screen === "bomb" ? "active" : ""}`} data-screen-label="03 Bomb">
          {screen === "bomb" && <LogBomb addBomb={addBomb} bombs={bombs} />}
        </div>
        <div className={`screen ${screen === "notes" ? "active" : ""}`} data-screen-label="04 Notes">
          {screen === "notes" && <Notes zone={zone} setZone={setZone} navigateTo={setScreen} />}
        </div>
        <div className={`screen ${screen === "analysis" ? "active" : ""}`} data-screen-label="05 Analysis">
          {screen === "analysis" && <Analysis />}
        </div>
      </div>
    </div>
  );
}

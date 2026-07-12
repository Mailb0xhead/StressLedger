"use client";

import { useState, useRef, useEffect } from "react";
import { SL_DATA, calcStress, calcRecovery } from "@/lib/data";

const FOCUS_MODES = [
  { key: "load",     icon: "◧", label: "CURRENT LOAD",    prompt: "Analyze my current stress load. Where am I overcommitted?" },
  { key: "risk",     icon: "⚠", label: "RISK & EXPOSURE", prompt: "What are the biggest risks to my emotional balance sheet right now?" },
  { key: "recovery", icon: "◯", label: "RECOVERY GAPS",   prompt: "Identify gaps between my stress load and my recovery activities." },
  { key: "bombs",    icon: "!", label: "BOMB PATTERNS",   prompt: "Look at my bomb history. What patterns do you see?" },
  { key: "close",    icon: "⌬", label: "MONTHLY CLOSE",   prompt: "Run a monthly close on my stress ledger. What's the verdict for this month?" },
];

const QUICK = [
  "Where can I cut 10 hrs/mo?",
  "Why does my felt stress exceed calculated?",
  "Top 3 actions for this week",
  "Is the BD work worth keeping?",
];

function buildContext() {
  const d = SL_DATA;
  const totalStress = d.ongoing.concat(d.projects as any).reduce((s, i: any) => s + (i.stress / 100) * i.hrs, 0);
  const totalRec = d.ongoing.concat(d.projects as any).reduce((s, i: any) => s + (i.recovery / 100) * i.hrs, 0);
  const top = (d.ongoing as any[]).concat(d.projects as any[])
    .map(i => ({ n: i.name, dr: (i.stress / 100) * i.hrs, cr: (i.recovery / 100) * i.hrs }))
    .sort((a, b) => b.dr - a.dr).slice(0, 5);

  return `User: Doug W. — StressLedger snapshot ${new Date().toISOString().slice(0, 10)}.
Total stress (DR): ${totalStress.toFixed(1)} pts/mo. Recovery (CR): ${totalRec.toFixed(1)} pts/mo. Net: ${(totalStress - totalRec).toFixed(1)}.
Active bombs: ${d.bombInstances.map(b => `${b.instanceName} (sev ${b.severity}, ${b.radius})`).join("; ")}.
Top stressors: ${top.map(t => `${t.n} dr ${t.dr.toFixed(1)}/cr ${t.cr.toFixed(1)}`).join("; ")}.
Projects: ${d.projects.map(p => p.name).join(", ")}.

You are an emotional-accounting analyst. Use accounting language (DR=stress, CR=recovery, net load, write-down, monthly close). Structure responses with labeled sections. Use ⚠ for warnings, ✓ for what's working, → for action items. Be direct, not therapeutic. Keep responses concise — under 200 words.`;
}

interface Block { type: "section" | "para"; title?: string; items?: { kind: string; body: string }[]; kind?: string; body?: string }

function parseAIResponse(text: string): Block[] {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  const out: Block[] = [];
  let currentSection: Block | null = null;

  lines.forEach(line => {
    if (/^[A-Z][A-Z0-9 &·\-]{2,40}:?$/.test(line) && line.length < 50) {
      currentSection = { type: "section", title: line.replace(/:$/, ""), items: [] };
      out.push(currentSection);
      return;
    }
    let kind = "text";
    let body = line;
    if (/^[⚠!]/.test(line))      { kind = "warn";   body = line.replace(/^[⚠!]\s*/, ""); }
    else if (/^[✓✔]/.test(line)) { kind = "good";   body = line.replace(/^[✓✔]\s*/, ""); }
    else if (/^[→>]/.test(line)) { kind = "action"; body = line.replace(/^[→>]\s*/, ""); }
    else if (/^[-•·]/.test(line)){ kind = "text";   body = line.replace(/^[-•·]\s*/, ""); }

    if (currentSection) {
      currentSection.items!.push({ kind, body });
    } else {
      out.push({ type: "para", kind, body });
    }
  });
  return out;
}

function AIBubble({ parsed }: { parsed: Block[] }) {
  return (
    <>
      {parsed.map((blk, i) => {
        if (blk.type === "section") {
          return (
            <div key={i} className="ai-section">
              <div className="ai-section-h">{blk.title}</div>
              {blk.items!.map((it, j) => (
                <div key={j} className={`ai-bullet ${it.kind !== "text" ? it.kind : ""}`}>
                  <span className="b-mark">{it.kind === "warn" ? "⚠" : it.kind === "good" ? "✓" : it.kind === "action" ? "→" : "·"}</span>
                  <span>{it.body}</span>
                </div>
              ))}
            </div>
          );
        }
        return (
          <div key={i} className={`ai-bullet ${blk.kind !== "text" ? blk.kind : ""}`} style={{ padding: "4px 0" }}>
            {blk.kind !== "text" && <span className="b-mark">{blk.kind === "warn" ? "⚠" : blk.kind === "good" ? "✓" : blk.kind === "action" ? "→" : ""}</span>}
            <span>{blk.body}</span>
          </div>
        );
      })}
    </>
  );
}

interface Msg { role: "system" | "user" | "ai"; text: string; time?: string }

export default function Analysis() {
  const [mode, setMode] = useState("load");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    { role: "system", text: "CONTEXT LOADED · LEDGER SNAPSHOT 2026-05-05 · 18 ONGOING · 5 PROJECTS · 2 ACTIVE BOMBS" },
  ]);
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, busy]);

  const send = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || busy) return;
    setInput("");
    const time = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    setMessages(m => [...m, { role: "user", text, time }]);
    setBusy(true);

    try {
      const ctx = buildContext();
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context: ctx, question: text }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setMessages(m => [...m, { role: "ai", text: data.reply }]);
    } catch (e: any) {
      setMessages(m => [...m, { role: "ai", text: `SYSTEM ERROR: ${e.message || "unable to reach analysis engine."}\n\nUsing fallback heuristics.\n\nCURRENT LOAD:\n⚠ BD for Business is your single largest unrecovered drain (12.8 stress pts vs 1.6 recovery)\n⚠ Net load ~+150 pts — running at deficit\n→ Cap BD at 10 hrs/mo, reallocate to fitness or social\n→ Geekfest ends May 30 — protect that window` }]);
    } finally {
      setBusy(false);
    }
  };

  const runMode = (m: typeof FOCUS_MODES[number]) => {
    setMode(m.key);
    send(m.prompt);
  };

  const calcLoad = SL_DATA.ongoing.concat(SL_DATA.projects as any).reduce((s, i: any) => s + calcStress(i), 0);
  const calcRec = SL_DATA.ongoing.concat(SL_DATA.projects as any).reduce((s, i: any) => s + calcRecovery(i), 0);

  return (
    <div className="split">
      <div className="left-panel" style={{ width: 230 }}>
        <div className="lp-section">
          <div className="lp-label">FOCUS MODE</div>
          {FOCUS_MODES.map(m => (
            <button key={m.key} className={`analysis-btn ${mode === m.key ? "active" : ""}`} onClick={() => runMode(m)}>
              <span className="ab-icon">{m.icon}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        <div className="lp-section">
          <div className="lp-label">QUICK ASK</div>
          {QUICK.map(q => (
            <button key={q} className="quick-prompt" onClick={() => send(q)}>{q}</button>
          ))}
        </div>

        <div className="lp-section">
          <div className="lp-label">DATA CONTEXT</div>
          <div className="context-pills">
            <div className="ctx-pill"><span className="ctx-label">DR LOAD</span><span className="ctx-val red">{calcLoad.toFixed(0)}</span></div>
            <div className="ctx-pill"><span className="ctx-label">CR RECOVERY</span><span className="ctx-val teal">{calcRec.toFixed(0)}</span></div>
            <div className="ctx-pill"><span className="ctx-label">NET LOAD</span><span className="ctx-val amber">{(calcLoad - calcRec >= 0 ? "+" : "") + (calcLoad - calcRec).toFixed(0)}</span></div>
            <div className="ctx-pill"><span className="ctx-label">ACTIVE BOMBS</span><span className="ctx-val red">{SL_DATA.bombInstances.length}</span></div>
            <div className="ctx-pill"><span className="ctx-label">PROJECTS</span><span className="ctx-val">{SL_DATA.projects.length}</span></div>
            <div className="ctx-pill"><span className="ctx-label">CHECK-INS</span><span className="ctx-val">{SL_DATA.checkIns.length}</span></div>
          </div>
        </div>

        <div className="lp-section" style={{ marginTop: "auto", borderTop: "1px solid var(--g100)" }}>
          <div style={{ fontSize: 11, color: "var(--g300)", letterSpacing: "0.16em", lineHeight: 1.7 }}>
            ENGINE: CLAUDE HAIKU 4.5<br />
            CONTEXT: FULL LEDGER SNAPSHOT<br />
            PRIVACY: SESSION ONLY
          </div>
        </div>
      </div>

      <div className="right-panel">
        <div className="rp-head">
          <div className="rp-title">▣ AI ANALYSIS · {FOCUS_MODES.find(m => m.key === mode)!.label}</div>
          <div className="rp-meta">CONNECTED · LIVE</div>
        </div>

        <div className="chat-area" ref={scrollRef}>
          {messages.map((msg, i) => {
            if (msg.role === "system") {
              return <div key={i} className="msg system"><div className="msg-bubble">▶ {msg.text}</div></div>;
            }
            if (msg.role === "user") {
              return (
                <div key={i} className="msg user">
                  <div className="msg-meta">DOUG W. · {msg.time}</div>
                  <div className="msg-bubble">{msg.text}</div>
                </div>
              );
            }
            return (
              <div key={i} className="msg ai">
                <div className="msg-meta">◈ ANALYST · CLAUDE</div>
                <div className="msg-bubble">
                  <AIBubble parsed={parseAIResponse(msg.text)} />
                </div>
              </div>
            );
          })}
          {busy && (
            <div className="msg ai">
              <div className="msg-meta">◈ ANALYST · CLAUDE · ANALYZING</div>
              <div className="typing">
                <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
              </div>
            </div>
          )}
        </div>

        <div className="chat-input-row">
          <textarea
            className="chat-input"
            placeholder="Ask anything about your ledger… (Enter to send, Shift+Enter for newline)"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
            }}
            disabled={busy}
            rows={1}
          />
          <button className="chat-send" onClick={() => send()} disabled={busy}>
            {busy ? "..." : "SEND ▶"}
          </button>
        </div>
      </div>
    </div>
  );
}

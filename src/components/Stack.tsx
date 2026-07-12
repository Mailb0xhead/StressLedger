"use client";

import { useState, useMemo } from "react";
import { SL_DATA, calcStress } from "@/lib/data";

type TabKey = "ongoing" | "projects" | "events" | "bombs";

const STACK_TABS: { key: TabKey; label: string }[] = [
  { key: "ongoing", label: "ONGOING" },
  { key: "projects", label: "PROJECTS" },
  { key: "events", label: "EVENTS" },
  { key: "bombs", label: "BOMBS" },
];

interface Col {
  key: string;
  label: string;
  editable: boolean;
  type?: "text" | "num" | "select";
  options?: string[];
  flex?: string;
  r?: boolean;
  c?: boolean;
  format?: (v: any, r: any) => any;
  cellClass?: (v: any, r: any) => string;
}

interface HistoryEntry { date: string; field: string; from: any; to: any; reason: string }

function StackBudget({ items, type }: { items: any[]; type: TabKey }) {
  const stress = items.reduce((s, i) => s + (i.stress || 0) / 100 * (i.hrs || 0), 0);
  const rec = items.reduce((s, i) => s + (i.recovery || 0) / 100 * (i.hrs || 0), 0);
  const net = stress - rec;
  const hrs = items.reduce((s, i) => s + (i.hrs || 0), 0);
  const ongoingTotal = SL_DATA.ongoing.reduce((s, i) => s + calcStress(i), 0);
  const projTotal = SL_DATA.projects.reduce((s, i) => s + calcStress(i), 0);
  const evtTotal = SL_DATA.events.reduce((s, i) => s + calcStress(i), 0);
  const bombTotal = SL_DATA.bombInstances.reduce((s, b) => s + (b.severity / 100) * 5, 0);
  const total = ongoingTotal + projTotal + evtTotal + bombTotal || 1;
  const segs = [
    { color: "var(--g200)", w: ongoingTotal / total * 100, k: "O" },
    { color: "var(--g500)", w: projTotal / total * 100, k: "P" },
    { color: "var(--amber)", w: evtTotal / total * 100, k: "E" },
    { color: "var(--red)", w: bombTotal / total * 100, k: "B" },
  ];

  let off = 0;
  return (
    <div className="budget-strip">
      <div className="bud-row">
        <div className="bud-cell"><div className="bud-lbl">DR · STRESS</div><div className="bud-val red">{stress.toFixed(1)}</div><div className="bud-sub">PTS</div></div>
        <div className="bud-cell"><div className="bud-lbl">CR · RECOVERY</div><div className="bud-val teal">{rec.toFixed(1)}</div><div className="bud-sub">PTS</div></div>
        <div className="bud-cell"><div className="bud-lbl">NET LOAD</div><div className="bud-val amber">{net >= 0 ? "+" : ""}{net.toFixed(1)}</div><div className="bud-sub">P&amp;L</div></div>
        <div className="bud-cell"><div className="bud-lbl">TIME USED</div><div className="bud-val">{hrs}</div><div className="bud-sub">HRS / MO</div></div>
        <div className="bud-cell"><div className="bud-lbl">ACTIVE ITEMS</div><div className="bud-val">{items.length}</div><div className="bud-sub">{type.toUpperCase()}</div></div>
      </div>
      <div className="prog-track">
        {segs.map(s => {
          const seg = <div key={s.k} className="prog-seg" style={{ left: `${off}%`, width: `${s.w}%`, background: s.color }} />;
          off += s.w;
          return seg;
        })}
      </div>
    </div>
  );
}

function EditableRow({ row, cols, editing, onSave, onCancel, onStartEdit, onShowHistory, onDelete }: {
  row: any; cols: Col[]; editing: boolean;
  onSave: (newRow: any, reason: string) => void;
  onCancel: () => void; onStartEdit: () => void;
  onShowHistory: (row: any) => void; onDelete: (row: any) => void;
}) {
  const [draft, setDraft] = useState<any>(row);
  const [reason, setReason] = useState("");

  const startEdit = () => {
    if (editing) return;
    setDraft({ ...row });
    setReason("");
    onStartEdit();
  };
  const updateField = (k: string, v: any) => setDraft((d: any) => ({ ...d, [k]: v }));

  const save = () => {
    if (!reason.trim()) { alert("Reason for change required (audit trail)."); return; }
    onSave(draft, reason);
    setReason("");
  };

  return (
    <tr className={editing ? "editing" : ""}>
      {cols.map(c => {
        const val = (editing ? draft : row)[c.key];
        if (editing && c.editable) {
          if (c.type === "select") {
            return (
              <td key={c.key}>
                <select className={`cell-input ${c.r ? "r" : ""}`} value={val || ""} onChange={e => updateField(c.key, e.target.value)}>
                  {c.options!.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </td>
            );
          }
          return (
            <td key={c.key}>
              <input className={`cell-input ${c.r ? "r" : ""}`}
                     type={c.type === "num" ? "number" : "text"}
                     value={val ?? ""}
                     onChange={e => updateField(c.key, c.type === "num" ? Number(e.target.value) : e.target.value)} />
            </td>
          );
        }
        const display = c.format ? c.format(val, row) : val;
        const cls = c.cellClass ? c.cellClass(val, row) : "";
        return (
          <td key={c.key} onClick={() => c.editable && startEdit()}>
            <span className={`cell ${c.editable ? "editable" : ""} ${c.r ? "r" : ""} ${c.c ? "c" : ""} ${cls}`}>
              {display === null || display === undefined || display === "" ? "—" : display}
            </span>
          </td>
        );
      })}
      <td>
        {editing ? (
          <div className="act-cell" style={{ flexDirection: "column", alignItems: "stretch", gap: 5, padding: 6 }}>
            <input className="cell-input reason"
                   placeholder="reason for change · required"
                   value={reason}
                   onChange={e => setReason(e.target.value)} />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <span className="ico-btn ico-cancel" onClick={onCancel} title="cancel">✗</span>
              <span className="ico-btn ico-save" onClick={save} title="save">✓</span>
            </div>
          </div>
        ) : (
          <div className="act-cell">
            <span className="ico-btn ico-hist" onClick={() => onShowHistory(row)} title="history">⌕</span>
            <span className="ico-btn ico-del" onClick={() => onDelete(row)} title="delete">×</span>
          </div>
        )}
      </td>
    </tr>
  );
}

export default function Stack() {
  const [tab, setTab] = useState<TabKey>("ongoing");
  const [items, setItems] = useState<Record<TabKey, any[]>>({
    ongoing: SL_DATA.ongoing.map(i => ({ ...i })),
    projects: SL_DATA.projects.map(i => ({ ...i })),
    events: SL_DATA.events.map(i => ({ ...i })),
    bombs: SL_DATA.bombInstances.map(i => ({ ...i })),
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState<any | null>(null);
  const [history, setHistory] = useState<Record<string, HistoryEntry[]>>({});
  const [sort, setSort] = useState<{ key: string | null; dir: "asc" | "desc" }>({ key: null, dir: "asc" });

  const colDefs: Record<TabKey, Col[]> = {
    ongoing: [
      { key: "name", label: "NAME", editable: true, type: "text", flex: "2.2fr" },
      { key: "hrs", label: "HRS", r: true, editable: true, type: "num", flex: "0.7fr", cellClass: () => "muted" },
      { key: "period", label: "PER", c: true, editable: true, type: "select", options: ["day", "wk", "mo"], flex: "0.6fr", cellClass: () => "muted", format: v => v },
      { key: "stress", label: "DR", r: true, editable: true, type: "num", flex: "0.6fr", cellClass: () => "red" },
      { key: "recovery", label: "CR", r: true, editable: true, type: "num", flex: "0.6fr", cellClass: () => "teal" },
      { key: "_net", label: "NET", r: true, editable: false, flex: "0.7fr",
        format: (_v, r) => { const n = (r.recovery - r.stress) * r.hrs / 100; return (n >= 0 ? "+" : "") + n.toFixed(1); },
        cellClass: (_v, r) => r.recovery - r.stress >= 0 ? "teal" : "red" },
      { key: "strategy", label: "STRATEGY", editable: true, type: "text", flex: "2fr", cellClass: () => "dim" },
    ],
    projects: [
      { key: "name", label: "PROJECT", editable: true, type: "text", flex: "2.2fr" },
      { key: "start", label: "START", editable: true, type: "text", flex: "1fr", cellClass: () => "muted" },
      { key: "end", label: "END", editable: true, type: "text", flex: "1fr", cellClass: () => "muted" },
      { key: "hrs", label: "HRS/MO", r: true, editable: true, type: "num", flex: "0.7fr", cellClass: () => "muted" },
      { key: "stress", label: "DR", r: true, editable: true, type: "num", flex: "0.5fr", cellClass: () => "red" },
      { key: "recovery", label: "CR", r: true, editable: true, type: "num", flex: "0.5fr", cellClass: () => "teal" },
      { key: "outcome", label: "OUTCOME", editable: true, type: "text", flex: "1.5fr", cellClass: () => "dim" },
      { key: "notes", label: "NOTES", editable: true, type: "text", flex: "1.5fr", cellClass: () => "dim" },
    ],
    events: [
      { key: "name", label: "EVENT", editable: true, type: "text", flex: "2.2fr" },
      { key: "start", label: "WHEN", editable: true, type: "text", flex: "1fr", cellClass: () => "muted" },
      { key: "hrs", label: "HRS", r: true, editable: true, type: "num", flex: "0.6fr", cellClass: () => "muted" },
      { key: "stress", label: "DR", r: true, editable: true, type: "num", flex: "0.5fr", cellClass: () => "red" },
      { key: "recovery", label: "CR", r: true, editable: true, type: "num", flex: "0.5fr", cellClass: () => "teal" },
      { key: "notes", label: "NOTES", editable: true, type: "text", flex: "2fr", cellClass: () => "dim" },
    ],
    bombs: [
      { key: "instanceName", label: "INSTANCE", editable: true, type: "text", flex: "2.2fr" },
      { key: "severity", label: "SEV", r: true, editable: true, type: "num", flex: "0.5fr", cellClass: () => "red" },
      { key: "radius", label: "RADIUS", c: true, editable: true, type: "select", options: ["hrs", "1d", "2d", "3d", "1w", "2w"], flex: "0.7fr", cellClass: () => "amber" },
      { key: "loggedAt", label: "LOGGED", editable: false, flex: "1fr", cellClass: () => "muted" },
      { key: "clearsOn", label: "CLEARS", editable: false, flex: "1fr", cellClass: () => "muted" },
      { key: "description", label: "NOTE", editable: true, type: "text", flex: "2.4fr", cellClass: () => "dim" },
    ],
  };

  const cols = colDefs[tab];
  const rows = items[tab];

  const sortedRows = useMemo(() => {
    if (!sort.key) return rows;
    const r = [...rows];
    r.sort((a, b) => {
      const av = a[sort.key!], bv = b[sort.key!];
      if (typeof av === "number") return sort.dir === "asc" ? av - bv : bv - av;
      return sort.dir === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    return r;
  }, [rows, sort]);

  const handleSort = (key: string) => {
    setSort(s => s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" });
  };

  const handleSave = (newRow: any, reason: string) => {
    const id = newRow.id;
    const prev = items[tab].find(r => r.id === id);
    const changes: { field: string; from: any; to: any }[] = [];
    Object.keys(newRow).forEach(k => {
      if (prev[k] !== newRow[k]) changes.push({ field: k, from: prev[k], to: newRow[k] });
    });
    setItems(it => ({ ...it, [tab]: it[tab].map(r => r.id === id ? newRow : r) }));
    setHistory(h => {
      const today = new Date().toISOString().slice(0, 10);
      const newEntries = changes.map(c => ({ date: today, ...c, reason }));
      return { ...h, [id]: [...newEntries, ...(h[id] || [])] };
    });
    setEditingId(null);
  };

  const handleDelete = (row: any) => {
    if (!confirm(`Remove "${row.name || row.instanceName}" from stack?`)) return;
    setItems(it => ({ ...it, [tab]: it[tab].filter(r => r.id !== row.id) }));
  };

  const counts = {
    ongoing: items.ongoing.length,
    projects: items.projects.length,
    events: items.events.length,
    bombs: items.bombs.length,
  };

  return (
    <>
      <StackBudget items={rows} type={tab} />
      <div className="stack-tabs">
        {STACK_TABS.map(t => (
          <div key={t.key} className={`st ${tab === t.key ? "active" : ""}`} onClick={() => { setTab(t.key); setEditingId(null); }}>
            {t.label} <span className="st-count">{counts[t.key]}</span>
          </div>
        ))}
      </div>

      <div className="grid-wrap">
        <table>
          <colgroup>
            {cols.map(c => <col key={c.key} style={{ width: c.flex || "1fr" }} />)}
            <col style={{ width: "120px" }} />
          </colgroup>
          <thead>
            <tr>
              {cols.map(c => {
                const isSorted = sort.key === c.key;
                const sortable = c.type === "num" || ["name", "start", "end", "severity", "radius", "instanceName"].includes(c.key);
                return (
                  <th key={c.key}
                      className={`${c.r ? "r" : ""} ${c.c ? "c" : ""} ${sortable ? "sortable" : ""} ${isSorted ? (sort.dir === "asc" ? "sort-asc" : "sort-desc") : ""}`}
                      onClick={() => sortable && handleSort(c.key)}>
                    {c.label}
                  </th>
                );
              })}
              <th className="r">·</th>
            </tr>
          </thead>
          <tbody>
            {sortedRows.map(r => (
              <EditableRow key={r.id}
                           row={r}
                           cols={cols}
                           editing={editingId === r.id}
                           onStartEdit={() => setEditingId(r.id)}
                           onCancel={() => setEditingId(null)}
                           onSave={handleSave}
                           onDelete={handleDelete}
                           onShowHistory={(row) => setHistoryOpen(row)} />
            ))}
            <tr className="add-row">
              <td colSpan={cols.length + 1}>
                <span className="add-cell" onClick={() => {
                  const id = tab + "_" + Date.now();
                  const blank: any = tab === "ongoing" ? { id, name: "New activity", hrs: 1, period: "mo", stress: 10, recovery: 10, strategy: "-" }
                    : tab === "projects" ? { id, name: "New project", start: "2026-05-15", end: "2026-06-15", hrs: 1, stress: 30, recovery: 10, outcome: "-", notes: "-" }
                    : tab === "events" ? { id, name: "New event", start: "2026-05-15", hrs: 2, stress: 30, recovery: 0, notes: "-" }
                    : { id, instanceName: "New bomb", severity: 50, radius: "1d", loggedAt: "2026-05-05", clearsOn: "2026-05-06", description: "-" };
                  setItems(it => ({ ...it, [tab]: [...it[tab], blank] }));
                  setEditingId(id);
                }}>+ ADD {STACK_TABS.find(t => t.key === tab)!.label}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className={`hist-drawer ${historyOpen ? "show" : ""}`}>
        <div className="hd-hdr">
          <div className="hd-title">AUDIT TRAIL · {historyOpen?.name || historyOpen?.instanceName}</div>
          <div className="hd-close" onClick={() => setHistoryOpen(null)}>✗ CLOSE</div>
        </div>
        {historyOpen && (history[historyOpen.id]?.length ? (
          history[historyOpen.id].map((h, i) => (
            <div key={i} className="hd-row">
              <span className="hd-date">{h.date}</span>
              <span className="hd-field">{h.field.toUpperCase()}</span>
              <span className="hd-change">{String(h.from)} → {String(h.to)}</span>
              <span className="hd-reason">"{h.reason}"</span>
            </div>
          ))
        ) : (
          <div style={{ fontSize: 13, color: "var(--g300)", letterSpacing: "0.14em", padding: "8px 0" }}>
            NO CHANGES YET · EDIT A FIELD TO BEGIN AUDIT TRAIL
          </div>
        ))}
      </div>
    </>
  );
}

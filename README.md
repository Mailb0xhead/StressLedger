# StressLedger

Data-driven emotional accounting. Built by a data geek, not a therapist.

Next.js 15 (App Router) · TypeScript · client-rendered terminal-style UI.

## Quickstart

```bash
npm install
cp .env.example .env.local   # add your ANTHROPIC_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Stack

- **App Router** — `src/app`
- **Components** — `src/components` (one file per screen)
- **Seed data** — `src/lib/data.ts` (in-memory; backend TBD)
- **AI route** — `src/app/api/analyze/route.ts` calls Anthropic via `@anthropic-ai/sdk`

## Environment

| Variable | Purpose |
| --- | --- |
| `ANTHROPIC_API_KEY` | Required for `/api/analyze`. Server-only. |
| `ANTHROPIC_MODEL` | Optional. Defaults to `claude-haiku-4-5`. |

## Backend

`StressLedger-Backend` will eventually serve the ledger. For now everything is
client-state seeded from `src/lib/data.ts`. Swap `useLedger` to fetch when ready.

## Screens

1. **Dashboard** — barometer, summary cards, 6-month stacked graph, top stressors / recovery, projects, bombs.
2. **Stack** — full-width data grid with inline edit + audit trail (reason-required) per row.
3. **Bomb** — log an exceptional item; live impact preview; active blasts list.
4. **Notes** — split panel: check-in / journal / management plan.
5. **Analysis** — Claude-powered chat over a snapshot of your ledger.

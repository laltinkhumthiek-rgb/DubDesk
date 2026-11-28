# DubDesk — project notes for Claude Code

DubDesk tracks dubbing and localization projects for the client Amazon. Client assets (videos, audio, documents) arrive, are watermarked, then shared with vendors and productions. The app shows project status, delivery dates, SLA-driven timelines and projects at risk.

It started as a single-page claude.ai artifact and was moved here to keep developing as a normal codebase.

## Run it

No build step and no dependencies. Either open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000   # then open http://localhost:8000
```

## Files

| Path | What it is |
|---|---|
| `index.html` | Page shell: left pane (`#side`), main view (`#view`), toast. Loads `data/seed.js` then `app.js`. |
| `styles.css` | All styles. Color and type tokens are on `:root` at the top. Dark, glass look. |
| `app.js` | All logic in one IIFE: data lists, storage, hash router, every page renderer, the timeline engine, the glass dropdown component. |
| `data/seed.js` | `window.DUBDESK_SEED`: starting data used when the browser has nothing saved. |
| `data/projects.json` | The same data as plain JSON (export from the artifact on 2026-11-28). |
| `reference/BHSD_FTR_NEOV.xlsx` | The user's Smartsheet tracker for Sundar Poonam. The timeline engine was checked against it; every computed date matches. |
| `reference/sla-neov-feature.md` | The SLA turnaround times as the user gave them. |

## Storage

`app.js` tries `claude.use("db")` first. That only exists when the page runs as a claude.ai artifact, which gives it a shared Firestore-like database (`projects/<id>`, `settings/sla`, `settings/timeline`). Anywhere else it falls back to `localStorage` key `dubdesk.local.v1` (`{projects, sla, tlCfg}`), seeded from `window.DUBDESK_SEED` on first load.

So outside claude.ai the data lives in one browser only. Making it shared for a team needs a real backend; keep the `saveProject` / `deleteProject` / `saveSla` / `saveTlCfg` functions as the seam to swap.

## Routes (location.hash)

`#dashboard`, `#wip` (projects in progress: list / cards / board), `#delivered` (Fully Delivered + Closed for Billing: list / cards), `#metrics`, `#sla`, `#new`, `#p-<id>` (project page), `#edit-<id>`.

## Data model (one project)

`id, upid, code (caps), intakeId, title, seasonType ("season"|"movie"), season, eps, runtime (HH:MM:SS), origLang, genres[], synopsis, service, tier ("0"-"4"), client, workflow, playbook, orderReceived, estStart, mixEta (manual override), cdd (Global CDD), status, orders{dub|conform|compliance|other: {langs[], total, validated}}, contacts{client,e2e,tm,pom,subom}, assets[{id,type,name,received,vendor,stage,sharedAt}], timeline{straightToFinal, m{<milestoneId>: {sch?, upd?, act?}}}, createdAt, updatedAt`

Dates are `YYYY-MM-DD` strings, compared as strings.

## Business rules — keep these exact

- **Done statuses:** "Fully Delivered" and "Closed for Billing". Everything else is active.
- **At risk:** active project where Global CDD minus effective Mix date is 14 calendar days or less; 7 or less is critical. Effective Mix = timeline Mix to Deluxe (actual, else updated ETA, else scheduled), else `mixEta`.
- **Timeline (`TL_DEF`, `timeline(p)`):** SLAs are **working days** (weekends and `tlCfg.holidays` skipped). Each step's scheduled date counts from the previous step's effective date (actual, else updated ETA, else scheduled). Prelim / Final / Clean start from client-schedule anchor dates. M&E Received defaults to the Clean date. CB, ADS, TB and Supervisor Approval of TB count from Final DL Sent. "Straight to Final" drops the Prelim group. The Mix "updated ETA" field is stored as `p.mixEta`.
- **Milestone status:** actual set = Done (with working days over SLA if late); no actual and date passed = Late (red); within 3 working days = Due soon; otherwise Scheduled.
- **Validated orders:** languages per order type from `CLIENT_LANGS` (name, deliverable code, locale) plus other world languages without a client code. `NA` means no orders for that type and cannot be combined with languages. Total = number of languages, NA counts 0.

## UI conventions

- Glass panels, rounded corners, cyan accent; fonts Unbounded (display), Figtree (body), JetBrains Mono (data).
- Every native `<select>` is wrapped automatically by the glass dropdown component (`enhanceSelect`, kept in sync by a MutationObserver). Read and set values on the native select and listen for its `change` event; never style the native popup. Options whose text starts with "Select" and value "" are hidden as placeholders.
- Multi-selects (genres, order languages) use `msHtml` / `wireMs`.
- On `#wip` and `#delivered`, clicking a project (`[data-open]`) opens the preview drawer (`renderPreview`, `S.preview`) instead of navigating; elsewhere it opens `#p-<id>`. Cmd/Ctrl-click still follows the link.
- Must work at phone width with no horizontal page scroll.

## Open questions from the user (not yet answered)

1. Mix-to-CDD gap: the app counts 15 days for Sundar Poonam (24 Dec to 8 Jan); the user's sheet shows 14. Confirm how the team counts before changing the risk rule.
2. Where Dub+Sub languages (Tamil, Telugu) and sub-only languages go among the four order types.
3. CB, ADS, TB were read as Creative Brief, Adapted Script, Glossary Tool, from matching dates in the sheet.
4. Per-asset-type SLAs (video / audio / documents) for watermarking and vendor hand-off were promised but not yet given. The asset tracker on the project page and the SLAs page hold placeholders for them.

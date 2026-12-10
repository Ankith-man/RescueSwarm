# Project memory

## Product intent & audience

- **RESCUE SWARM** — a single-file React tactical dashboard simulating autonomous emergency response & supply-chain logistics (fictional Cyclone Vayu / Deccan Flood Sector).
- Audience: emergency-response commanders / demo viewers; explicitly a simulated training environment, with simulated-data disclaimers surfaced in the UI.
- Core flows: login → KPI overview → 5 tabs (Tactical Map & Swarm, Supply Chain, Emergency SOS, AI Command Center, Analytics), plus a Git & Vercel deploy-help modal.

## Brand personality & voice

- Tactical, mission-control tone: agent call-signs (`WTH-AI`, `SUP-AI`, `RTE-AI`, `REQ-AI`, `LOG-AI`), status badge language (`VERIFIED_SAFE`, `BLOCKED_FLOODED`, `IN_TRANSIT`).
- Emphasizes human-in-the-loop safety: every autonomous dispatch requires explicit commander approval.

## Visual design & UX direction

- Dark tactical navy theme: `#050B18` base, glassmorphic cards; electric cyan/blue accents, emerald for healthy status, red/amber for emergency badges.
- **Recent direction shift (user-driven): clean & minimal UI** — reduced visual density, softened card shadows/borders, calmer navigation styling, less aggressive all-caps label usage, improved spacing, clearer focus states, and better mobile/scrolling ergonomics. Favor restraint and readability over dense telemetry styling going forward.
- Persistent top telemetry banner distinguishing simulated data from live agent activity, plus a "HUMAN APPROVAL GATE ACTIVE" indicator.
- Dense KPI strip (7 cards) with secondary sub-metrics; tabbed navigation below.
- Custom pannable/zoomable SVG map (click-drag pan, ZoomIn/ZoomOut/Reset controls, 5 toggleable layers); clickable markers/routes open a Tactical Inspector card.
- Live telemetry feed with streaming agent entries; animated vehicle movement for in-transit units.
- Recharts area/bar charts on a ResponsiveContainer for analytics.
- Login UX: demo entry is the primary, prominent action ("ENTER DEMO DASHBOARD"); credential form is secondary behind a "Sign in with commander credentials instead" link.

## Decisions, constraints & rationale

- App lives in `src/App.jsx` (single-file); wrapped in a React `ErrorBoundary` for resilient recovery.
- Added `recharts` as the only extra dependency beyond the template defaults (lucide-react for icons).
- RTE-AI never declares a route safe unless `VERIFIED_SAFE`; user overrides trigger an explicit warning.
- Approving a dispatch deducts warehouse stock (WH-01/WH-02), sets vehicle `IN_TRANSIT`, updates the SOS request, and enables simulated delivery completion.
- AI copilot is grounded in live React state; optionally uses `import.meta.env.VITE_GEMINI_API_KEY` (`gemini-2.5-flash`), otherwise falls back to a local multi-agent reasoning engine — the fallback must remain fully functional without any API key.
- SOS submissions automatically create a map pin, agent triage log entries, and a pending dispatch proposal.
- Frictionless demo access is a priority: user explicitly wants to bypass verification and reach the dashboard immediately.
- Clean/minimal restyle was applied globally (cards, labels, nav, spacing, focus states) with all functionality verified intact; production build and lint pass.

## Open questions & assumptions

- Auth is demo-only; credential form remains for optional use but demo login is the default path.
- Fleet (8 vehicles), inventory (6 categories), and sector data are static seed state mutated in-memory only — no persistence across reloads.
- Map coordinates/sectors are stylized for the fictional scenario, not real geodata.
- Gemini integration is untested until a user provides `VITE_GEMINI_API_KEY`.
- Exact degree of minimalism is unconfirmed — user may want either subtle refinement or a bigger departure from the tactical-dark aesthetic; confirm before major visual overhauls.
# AI Impact Model — Claude Code Build Prompts

A screen-by-screen prompt pack to rebuild the **AI Impact Model** (a board-grade decision platform that scores enterprise AI investments) using Claude Code. Each section is a self-contained prompt: paste it directly into Claude Code.

---

## 0. Master / Project Setup Prompt (run first)

> **Build an executive-grade React SPA called "AI Impact Model" — a 5-step wizard that scores AI investment proposals for C-suite decision-making. No real backend persistence; all assessment state lives in React state. Use a streaming AI gateway for the swarm debate, scoring narrative, and floating advisor chat.**
>
> **Stack (mandatory):**
> - React 18 + Vite 5 + TypeScript 5
> - Tailwind CSS v3 with semantic HSL tokens (no raw colors in components)
> - shadcn/ui components (Button, Card, Slider, Tabs, Dialog, Toast, Tooltip)
> - Recharts (radar, bar, line)
> - D3.js (force-directed swarm graph + DAG for causal actions)
> - framer-motion for hero/section transitions
> - react-router-dom for `/`, `/docs`, `/auth`
> - react-markdown for AI message rendering
> - Lucide icons
>
> **Brand system (put in `index.css` + `tailwind.config.ts`):**
> - Primary `#5B2D8E` (deep purple), accent `#E8B931` (gold), success `#27AE60`, danger `#E74C3C`
> - Surfaces: near-white `hsl(0 0% 99%)`, ink `hsl(240 10% 8%)`, muted `hsl(240 5% 45%)`
> - Fonts: **DM Sans** for headings/UI, **JetBrains Mono** for numbers/data, no serifs anywhere
> - Cards: 1px hairline borders `hsl(240 6% 90%)`, radius `12px`, shadow `0 1px 2px rgba(0,0,0,0.04)`
> - All colors as HSL CSS variables; never use `text-white` or `bg-black` directly in components
>
> **Layout:**
> - Full-width app shell (`w-full`), no max-width on outer container
> - Step 1 input form is the only screen constrained: `max-w-2xl mx-auto`
> - Top bar: brand mark left, step pill nav center, Sign Out + Docs link right
>
> **Auth gate (no Supabase Auth):**
> - `/auth` route with username + password form
> - Hardcoded creds: username `impact`, password `human@2026`
> - On success set `sessionStorage.aim_auth = 'true'` and route to `/`
> - `App.tsx` reads sessionStorage and renders `<Auth />` if not authed
> - Sign Out button clears sessionStorage and reloads
>
> **Five steps (each is its own screen + state machine):**
> 1. **Ingest** — project brief intake form
> 2. **Gap-Finding Swarm** — 10-agent live multi-agent debate
> 3. **AI Impact Score** — 6-pillar radar + overall logistic-regression score
> 4. **Causal Actions** — D3 DAG mapping interventions → score lifts
> 5. **Board Dashboard** — investment recommendation, scenario sliders, exec summary
>
> **Cross-cutting:** a floating bottom-right **AI Advisor chat** widget always present (after Step 1) that streams answers from `/functions/v1/ai-chat` with full assessment context (project name, current step, pillar scores, stress patterns, top actions).
>
> Create the project skeleton, design tokens, routing, auth gate, and empty page components for all 5 steps. Stop after scaffolding so I can review.

---

## 1. Auth Screen — `src/pages/Auth.tsx`

> Build a single-page login gate for the AI Impact Model.
>
> **Layout:** Full-viewport split — left 60% is a dark gradient hero (`from hsl(258 53% 36%) to hsl(258 70% 18%)`) with the brand mark, the tagline *"One number. One page. One defensible decision."*, and three small badge stats: "6 Pillars · 10 Agents · 1 Score". Right 40% is a centered card on light background with the login form.
>
> **Form:**
> - Title: "Sign in to AI Impact Model"
> - Subtitle: "Enter your demo credentials"
> - Inputs: Username, Password (with show/hide toggle)
> - Primary button: "Sign In" full-width, primary color
> - Below button: small muted helper text "Demo access only"
>
> **Logic:**
> - Hardcoded check: `username === 'impact' && password === 'human@2026'`
> - On success: `sessionStorage.setItem('aim_auth', 'true')` then call `onAuthenticated()` prop
> - On failure: shake the card (framer-motion) + red helper text "Invalid credentials"
> - No backend calls
>
> **Polish:** subtle animated gradient on the hero side, DM Sans throughout, JetBrains Mono for the stat numbers.

---

## 2. Step 1 — Ingest Screen

> Build the project intake form for Step 1 of the AI Impact Model wizard.
>
> **Component:** `<IngestForm onSubmit={(name, brief, docs) => void} />`
>
> **Layout:** Centered, `max-w-2xl mx-auto py-12`. Above the form, an executive intro block:
> - H1: "Score your next AI investment in 5 minutes"
> - Sub: "Paste a project brief. Our 10-agent swarm will diagnose gaps, score 6 pillars, and recommend an investment decision."
> - Three small icon stats in a row: ⚡ "5 min", 🎯 "6 pillars scored", 🤖 "10 agents debating"
>
> **Form fields:**
> 1. **Project Name** — single-line input, required
> 2. **Project Brief** — large textarea (8 rows), placeholder shows a strong example like *"Deploy a GenAI-powered claims triage assistant across 4 EU markets, integrated with Guidewire, $2M budget, 6-month timeline, owned by Claims Ops + IT."*
> 3. **Supporting Docs (optional)** — textarea (5 rows) for pasted RFPs, vendor proposals, or one-pagers
> 4. **Quick-load examples** — 3 chip buttons under the form labeled with example titles (from `EXAMPLES` array in `aiim-data.ts`); clicking fills the form
>
> **CTA:** Single full-width primary button "▸ Run Gap-Finding Swarm" — disabled until name + brief have content. On click, call `onSubmit` and the parent advances to Step 2.
>
> **Side note card** (right of the form on `lg:` breakpoint): "What happens next?" with a 5-step bullet preview of the wizard.

---

## 3. Step 2 — Gap-Finding Swarm Screen

> Build the live multi-agent swarm debate screen (Step 2). This is the visual centerpiece of the app.
>
> **Two-pane layout (60/40 split, full-width):**
>
> **Left pane — Live Swarm Graph (D3.js force-directed):**
> - 10 agent nodes from the `AGENTS` array (Orchestrator, Doc Intelligence, Problem Analyst, Data Analyst, Tech Analyst, Talent Analyst, Execution Analyst, Gap Detector, Stress Diagnostician, Action Advisor)
> - Each agent has its glyph icon (◉ ◈ △ ◇ ⬡ ○ □ ◎ ✦ ★) and color from the data file
> - 35 satellite "skill" nodes (from `SWARM_NODES`) clustered around their parent agent
> - Soft glow links between active agents; pulse animation on the currently-speaking agent
> - When an agent finishes, draw a thin line from it to the Orchestrator (consensus formation)
> - Background: very dark (`hsl(258 30% 6%)`), nodes glow in their brand color
>
> **Right pane — Debate Feed:**
> - Header: "Live Multi-Agent Debate" with a status pill (Idle / Running / Synthesizing / Complete)
> - Scrollable log of agent turns. Each turn is a card with: agent icon + name, a stance tag (`✓ Agrees` / `⚡ Challenges` / `💡 Adds Insight`), streamed markdown content (use react-markdown), and a confidence bar (0–100)
> - Auto-scroll to newest message
> - Final card from Orchestrator: "Consensus Summary" with a confidence score and a numbered list of detected gaps
>
> **Wiring:**
> - Call edge function `/functions/v1/swarm-debate` with `{ projectName, brief, docs }`
> - Parse SSE stream: each event is `{ agent: string, stance: string, content: string (delta), done: boolean, confidence?: number }`
> - Append delta tokens to the current agent's message; when `done`, lock the card and pulse the corresponding D3 node
> - When stream ends, surface a primary button "▸ Answer Gap Questions" that advances the wizard to the GapFillChat sub-phase
>
> **Sub-phase: GapFillChat** — after the swarm finishes, render a chat-style Q&A where the Gap Detector asks 3–5 clarifying questions (from `generateGapQuestions(scores)`); user can type an answer or click "Let agent answer" to auto-fill. Then a "▸ Compute Impact Score" CTA advances to Step 3.

---

## 4. Step 3 — AI Impact Score Screen

> Build the scoring dashboard for Step 3.
>
> **Top hero band (full-width, gradient `hsl(258 53% 36%)` → `hsl(258 70% 22%)`, white text):**
> - Left: massive score number in JetBrains Mono (e.g., `73`) with `/100` suffix, label below ("Strong Investment" / "Conditional Go" / "High Risk" — color-coded)
> - Center: one-sentence executive verdict streamed from AI, e.g. *"Solid foundations on data and tech, but talent depth and change management are the binding constraints."*
> - Right: confidence pill (`±4 pts`, `n=20 dimensions`) and a small "How is this calculated?" info popover explaining the logistic regression
>
> **Main grid (3 columns on `xl:`):**
>
> 1. **Pillar Radar (Recharts RadarChart)** — 6 axes: Success, Problem, Data, Tech, Talent, Execution. Two overlays: current score (filled, primary color) and "industry benchmark" (dashed, muted). Each axis label clickable to open a drill-down dialog showing the underlying 20 dimensions with sliders that re-compute the score live.
>
> 2. **Pillar Cards (vertical stack)** — one card per pillar showing: pillar name, score `0–100` in mono, a 4px progress bar, the 2 weakest dimensions inside it as small chips, and an arrow `↑` / `↓` vs benchmark.
>
> 3. **Stress Patterns Panel** — output of `diagnoseStress(scores)`. Each detected pattern is a red/amber card with: pattern name (e.g., "Talent–Tech Mismatch"), a one-line diagnosis, the dimensions involved (chips), and a "View causal chain" link that pre-selects the pattern in Step 4.
>
> **Footer CTA:** "▸ See Causal Actions" button.
>
> **Interactivity:** all sliders and dimension changes flow through `computeScores` + `getOverallScore` from `aiim-data.ts` — no backend call needed for re-scoring.

---

## 5. Step 4 — Causal Actions Screen

> Build the causal action-mapping screen for Step 4.
>
> **Layout:** Two-pane (65/35 full-width).
>
> **Left pane — Causal DAG (D3.js Directed Acyclic Graph):**
> - Three vertical layers, left to right:
>   - **Actions** (interventions, e.g. "Hire 2 MLOps engineers", "Launch data quality sprint", "Set up exec steering committee")
>   - **Dimensions** (the 20 underlying dimensions affected)
>   - **Pillars** (the 6 top-level pillars)
> - Edges weighted by causal lift (thicker = larger expected score gain), animated flow particles when an action is selected
> - Click an action node → highlight its full causal path in primary color, dim everything else
> - Hover any node → tooltip with current value, expected lift, and confidence
> - Use `generateActions(scores, stressPatterns)` to seed the action list
>
> **Right pane — Action Recommendation Stack:**
> - Header: "Top 5 Recommended Actions, ranked by score lift per dollar"
> - Each action card: title, expected score lift (`+6 pts`), cost band (`$ / $$ / $$$`), time-to-impact (`30 / 90 / 180 days`), pillars affected (chips), an "Add to plan" toggle, and a "Why?" expander that streams a 2-sentence rationale from AI
> - Below the list: "Selected Plan Impact" mini summary showing cumulative expected lift and total cost
>
> **AI Insights Panel** (collapsible drawer at the bottom): a continuously-streaming log of strategic commentary from the Action Advisor agent — auto-scrolling, markdown-rendered, with timestamp chips.
>
> **Footer CTA:** "▸ Open Board Dashboard".

---

## 6. Step 5 — Board Dashboard Screen

> Build the executive board dashboard for Step 5 — the final investment-decision interface.
>
> **Top recommendation banner (full-width):**
> - Color-coded by verdict: Green = "INVEST" / Amber = "INVEST WITH CONDITIONS" / Red = "DO NOT INVEST"
> - Large recommendation text + one-line rationale
> - Right side: three KPI tiles in mono — Expected ROI, Payback Period, Confidence
>
> **Three-column body:**
>
> 1. **Scenario Modeling (sliders)**
>    - "Budget" slider (0.5x → 2x baseline)
>    - "Timeline" slider (3 → 18 months)
>    - "Talent investment" slider (0 → 5 hires)
>    - Each slider live-recomputes the score and ROI; show delta chips next to the recommendation
>
> 2. **Executive Summary (AI-generated, streaming)**
>    - 4 short sections: *Why invest*, *Key risks*, *Conditions to meet before funding*, *Decision deadline*
>    - Streamed from `/functions/v1/ai-chat` with the full assessment context
>    - "Regenerate" and "Copy to clipboard" buttons
>
> 3. **Decision Sign-Off Panel**
>    - Two role rows: "Sponsor" and "CFO"
>    - Each shows name input, decision dropdown (Approve / Conditional / Reject), and a comment box
>    - "Lock decision" button that timestamps and freezes the panel
>
> **Bottom row (full-width):**
> - **Investment Heatmap** — 6×N grid where rows = pillars, columns = quarters; cells colored by expected score over time
> - **Comparable Projects** — small table of past assessments with scores and outcomes (use seed data)
>
> **Export bar:** "Download PDF Brief" + "Email to Board" + "Share read-only link" (all stub buttons that toast success).

---

## 7. Floating AI Advisor Widget — `src/components/AIChatWidget.tsx`

> Build a persistent floating AI Advisor chat available on every screen after auth.
>
> **Closed state:** circular button bottom-right (24px from edges), primary color, sparkles icon, subtle pulse animation. Tooltip on hover: "Ask the AI Advisor".
>
> **Open state:** 380×560 panel anchored bottom-right, rounded-2xl, hairline border, soft shadow.
> - Header: "AI Investment Advisor" + status dot + close button
> - Body: scrollable message list, user messages right-aligned in primary tint, assistant messages left-aligned with markdown rendering (react-markdown) and a small agent avatar
> - Empty state: 3 suggested prompt chips that adapt to the current step (e.g., on Step 3: "Why is my talent score low?" / "What's my biggest risk?" / "Compare me to benchmark")
> - Footer: textarea + send button; Enter sends, Shift+Enter newline
>
> **Streaming wiring:**
> - POST to `${VITE_SUPABASE_URL}/functions/v1/ai-chat` with `{ messages, context }` where `context` includes `{ projectName, currentStep, overallScore, scoreLabel, pillarScores, stressPatterns, topActions }`
> - Parse SSE line-by-line (handle `[DONE]`, partial JSON, CRLF, and final flush — see the gateway streaming guide)
> - Append delta tokens to the last assistant message; never push a new message per token
> - Handle 429 → toast "Rate limited, try again in a moment"; 402 → toast "AI credits exhausted"
>
> **Behavior:**
> - Open state persists across step changes (don't unmount)
> - When the user advances a step, optionally show a small system message "Now on Step 3 — Impact Score" so the advisor stays oriented

---

## 8. Documentation Page — `/docs`

> Build a Notion-style documentation page at `/docs`.
>
> **Layout:** Two-column. Left 240px sticky sidebar with section nav; right reading column `max-w-3xl`.
>
> **Sections:**
> 1. Overview — what the AI Impact Model is, who it's for
> 2. The 6-Pillar Framework — table of pillars with definitions and the 20 underlying dimensions
> 3. The Scoring Math — explain logistic regression, weights, confidence intervals (with a small KaTeX or plain-text formula block)
> 4. The 10-Agent Swarm — table of agents, their role, and what they output
> 5. Causal Action Engine — how interventions are mapped to score lifts
> 6. Board Dashboard — how to interpret the verdict
> 7. Demo Credentials — username / password
> 8. FAQ — 6–8 expandable questions
>
> **Style:** typographic, generous line-height, JetBrains Mono for code/formulas, pull-quotes in primary color, anchor links on every heading.
>
> Add a small "← Back to App" link in the top-left.

---

## 9. Edge Functions

### `supabase/functions/ai-chat/index.ts`
> Stream responses from Lovable AI Gateway (`https://ai.gateway.lovable.dev/v1/chat/completions`, model `google/gemini-3-flash-preview`). System prompt frames the model as an "AI Investment Advisor" embedded in the assessment, injecting the passed `context` (project name, step, scores, stress patterns, top actions). Forward the gateway's SSE body verbatim. Handle 429/402 with explicit JSON errors. CORS headers for browser calls.

### `supabase/functions/swarm-debate/index.ts`
> Orchestrate 10 sequential streamed LLM calls, one per agent persona. Each call sees the prior agents' messages and is instructed to take a stance (`agree` / `challenge` / `add_insight`) with a confidence score. After all 10, run an Orchestrator synthesis call that produces the consensus + 3–5 gap questions. Emit a unified SSE stream of `{agent, stance, content, done, confidence}` events. Same 429/402 handling and CORS.

---

## 10. Final Polish Pass Prompt

> Do a final polish pass:
> - Verify every screen uses semantic Tailwind tokens — no raw hex or `text-white`
> - Add framer-motion page transitions between steps (subtle 200ms fade + 8px slide)
> - Add keyboard shortcuts: `Cmd+K` opens the AI Advisor, `→` advances step when valid
> - Add a top progress bar showing the 5 steps with the current step highlighted and completed steps checkmarked
> - Add empty/loading/error states for every async surface (swarm, score, advisor)
> - Make the whole app responsive down to 768px (stack 2-pane layouts vertically below `lg:`)
> - Add SEO: title `AI Impact Model — Score AI Investments in 5 Minutes`, meta description under 160 chars, single H1 per route, JSON-LD `SoftwareApplication`
> - Run a final accessibility check: focus rings, aria-labels on icon buttons, contrast ratios

---

*End of prompt pack. Paste sections 0 → 10 into Claude Code in order.*

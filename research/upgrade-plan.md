# /make-brand "final boss" upgrade plan

Synthesized from Opus teardowns of 7 installed competitor skills (brand-designer, brand-guidelines/
Sentry, brand-voice-enforcement, brandalf, brandkit, build-a-brand, brand-library) judged against our
baseline. Full analyses: scratchpad `analyses.md` (session artifact). Strategy: we already lead on
strategy theory (Ehrenberg-Bass, category-code audit, signature devices, NN/g spectra), determinism,
and anti-slop; the field beats us on **client-grade deliverables, mark concepting, operational voice
tooling, and imagery art-direction**. Steal structures, never their aesthetics (their defaults are
the slop we ban).

## Transformative

**T1 — GUIDELINES generator: the client-facing brand manual.** *(brand-designer, build-a-brand)*
New `assets/guidelines/guidelines.tmpl.md` + `scripts/guidelines.mjs` → `brand/<id>/GUIDELINES.md`.
Fixed page spine: Cover · Strategy & Positioning · Brand Foundation · Logo (variants + per-variant
deploy rule + clear-space as a measured unit + min sizes digital px / print inches) · Logo Don'ts
(stretch/rotate/recolor/shadow/busy-bg, rendered visually on the board too) · Color system (hex +
RGB + computed CMYK + optional Pantone + never-combos + WCAG contrast notes) · Typography (numeric
scale) · Icons (digital brands only) · Voice & Tone · Imagery rules · Applications/touchpoints ·
Do & Don't. Conditional sections: skip Icons/dev-tokens for non-digital brands; add print/packaging
touchpoints for physical brands (keyed off the domain-archetype discovery field).

**T2 — Mark-concepting system.** *(brandkit, brand-designer, build-a-brand)*
CRAFT.md gains a "Mark concepting" section BEFORE optical corrections:
- Five methods: Monogram+Meaning (negative space, cuts, folds — never a boring letter icon) ·
  Product Action (build→frame/scaffold/cursor; protect→shield/boundary — abstract, not literal) ·
  Metaphor Fusion (two meaningful ideas → one reduced mark) · Negative Space (hidden element,
  protected center, cutout initial) · Construction Geometry (circles, diagonal cuts, grids,
  modular blocks, measured linework). Use one, combine two max.
- Category→symbol-logic seed table (dev tool → cursor/frame/bolt/scaffold/grid; security →
  shield/eye/seal/protected core; voice → waveform/speech path; etc.) — framed as **audit targets
  to riff against per G3/G4**, never a pick-from menu.
- Discovery: `logoConstruction` decision (wordmark | lettermark | icon+mark | combination) with
  exemplars/tradeoffs; `markLane` per direction with **lane diversity required across directions**.

**T3 — Operational voice layer.** *(brand-voice-enforcement, brand-guidelines, brand-designer)*
Editorial 03 grows from theory to operations (NN/g spectra stay the substrate):
- **We Are / We Are Not** table (attribute + gloss | shadow-failure + boundary), also machine-read
  in `voice.lock.json` as `weAreWeAreNot[]`.
- **Three tone dials** layered on the spectra: Formality / Energy (incl. a named Warm band for
  bad-news/error) / **Technical Depth** (new axis: audience expertise) — each with observable
  signal descriptors per level.
- **Tone-by-context grid**: rows = contexts, columns = the 3 dials + a mandatory one-line
  **Key Principle** per context ("Add new value each touch"-class rules).
- **Surface→tone routing table** (concrete UI surfaces → tone) + explicit **personality-OFF list**
  with the emotional-state reason (billing→trust, errors→frustrated).
- **Before/after exemplars**: 3–5 brand-specific ✅/❌ pairs with per-line annotations tagged to the
  attribute/dial each edit serves → `editorial/EXEMPLARS.md`, doubles as /use-brand lint fixture.
- **Humor target-vector rule**: frustration at the situation, never the user; only where the reader
  has attention budget.
- **Microcopy formulas** (new capability): error (what happened → why → what next), empty state,
  confirmation dialog (specific button labels, consequences), buttons (verb, 2–3 words, no periods),
  tooltips — as fill-slots + a /use-brand `ui-microcopy` copy kind.
- **Second lexicon tier** in anti-slop verbal: filler/apology/vague-affirmation
  (Please→omit · Sorry→be specific · Oops · Success!→describe what happened · Invalid→explain),
  instruction-style replacements. Plus per-brand `lexicon: {preferred[], prohibited[]}` in the spec.

## High

**H1 — Logo usage as spec + artifact.** `spec.logo: {clearSpace, minSize:{digitalPx,printIn}, misuse[]}`;
design.md Logo-Usage block; board renders a visual misuse plate (5 violation tiles + clear-space
diagram keyed to monogram height). *(brand-designer, build-a-brand)*

**H2 — Color system completeness.** Computed RGB + CMYK per swatch, optional `pantone`, WCAG
contrast check per declared fg/bg pair, `neverPair[]` list. design.md table + manifest + guidelines.
*(brand-designer, build-a-brand)*

**H3 — Numeric type scale.** Named tiers (display/h1/h2/body/caption) with px, line-height,
letter-spacing, min sizes, on-dark rules → design.md §Typography + dev-token surface. *(build-a-brand)*

**H4 — Imagery concept layer in anti-slop.** New §IMAGERY: banned stock metaphors (hourglass,
lightbulb, handshake, chess, glowing brain, network nodes, rising graph…) + the three tests
(Wikipedia / Shutterstock / 4-other-brands) + substitution rule (symbol→scene, object→moment,
metaphor→documentary) + verbatim no-text-in-image guardrail + never-name-real-publications +
crop-survival rule + keychain test (hero shows the product IN USE) + positive art-direction
vocabulary (the reach-for list). *(build-a-brand, brandkit)*

**H5 — Directions that embody, not describe.** build-directions.mjs: each card renders in a layout
archetype matching its code-break (masthead / hero / literary spread / doc-grid), not one recolored
template; adjective-overlap audit (top-3 adjectives per direction, ≥2 shared → push apart);
markLane diversity check. *(build-a-brand)*

**H6 — Audience model.** Discovery captures {primary segment, 1–2 secondary, one anchor persona} —
never one over-specific individual. *(build-a-brand)*

**H7 — BRIEF.md + read-back gate.** End of Phase 1: one-page strategic brief artifact (industry,
audience model, values, personality, competitors, constraints: must-age-well / works-in-monochrome /
favicon-to-billboard) + a read-back + deliverable-preview AskUserQuestion before creative spend.
*(brand-designer, build-a-brand)*

**H8 — QUICK mode + headless contract.** Quick sub-mode (skip browser board, model picks strongest
argued direction, compressed authoring, own completion criteria); `discovery.json` pre-seed contract;
non-interactive fallback = auto-select best direction through G1–G5 + single compact missing-fields
stop. Interactive mode keeps the never-silently-auto-decide rule. *(build-a-brand)*

**H9 — Portable prompts/ in the kit.** `scripts/prompts.mjs` → `brand/<id>/prompts/`:
system-prompt.md (paste-anywhere brand voice header) + task starters (tweet, landing-hero, email,
error-message, imagery) interpolated from the spec + voice fills. *(build-a-brand)*

**H10 — /use-brand steward hardening.** Source-of-truth preamble (re-read brand.json/design.md/
anti-slop before any render; never from memory); "Brand constraints applied" list in every report;
missing/partial-kit degradation protocol (announce → best-effort vs regenerate); enforcement
strictness dial (strict|balanced|flexible — **G1 stays hard regardless**) + conflict protocol;
`openQuestions[]` register (deferred decisions + provisional recommendation, flagged when touched);
per-content-type calibration preflight (which 2–3 voice attributes lead). *(brandalf,
brand-voice-enforcement)*

## Medium / polish

**M1 — Favicon export.** Deterministic raster tier from monogram SVG (16/32/48/180 + .ico +
site.webmanifest + head snippet) via existing playwright CPU-raster path. *(brand-designer)*
**M2 — Physical mockups.** Card / poster / sticker-sheet-applied families in `_factory.mjs`. *(brandkit, build-a-brand)*
**M3 — Board rhythm + premium detail.** "Not every panel equally loud" doctrine + detail tier
(page numbers, footer labels, alignment marks, thin rules, one highlighted word) + 5-question
coherence pass in Phase 6 (represent? metaphor? logo expresses it? scales UI/print/image/detail?
ownable?). *(brandkit)*
**M4 — Multi-script fallbacks.** Noto per-script chains in fonts.css keyed to `languages[]`. *(build-a-brand)*
**M5 — Asset-weight hygiene.** Compress-to-slot, bake grades into rasters, no live CSS filters on
photos (Chromium lossless-bitmap trap). *(build-a-brand)*
**M6 — Crop-and-read QA.** Phase 6: crop-read the risk tiers (favicon, monogram, pill glyphs) +
structured verdict {clean|degraded|catastrophic} beside the rubric. *(build-a-brand)*
**M7 — Punctuation micro-spec.** Casing conventions + hyphen/en-dash/em-dash function table as the
positive spec beside our em-dash-overuse ban. *(brand-guidelines)*
**M8 — Tagline quality bar.** Specific-verb exemplar pattern + anti-fluff rule in taglines
generation. *(brandkit)*

## Explicitly NOT adopting

Image-model logos (raster PNG marks) · named visual modes as presets (they ARE category codes — used
only as G3 break-targets) · their permissive color rules (cyan glow, lilac, indigo stay banned) ·
binary Plain/Voice tone taxonomy (spectra stay) · fabricated-stat voice tactics · remote-URL brand
source as primary mechanism (breaks self-containment; optional `canonicalSource` pointer only) ·
Tailwind 50-900 auto-ramps (accent inflation) · their B2B-SaaS exemplar voices (all of them fail our
isolation test) · softening any anti-slop gate.

## From the brand-library teardown (folded in)

- **WCAG contrast math** → strengthens H2: compute relative-luminance contrast ratios for fg/bg,
  fg/panel, accents/bg at generate time; warn below 4.5:1 (3:1 large/UI); record in the manifest.
- **Logo misuse gallery** → strengthens H1: brand-kit emits `logos/misuse.svg` — the real wordmark
  shown stretched / rotated / drop-shadowed / recolored / on-busy-bg, each with a red ✗; surfaced on
  the board and in GUIDELINES.md. Plus a co-branding rule (equal height, separation, divider).
- **Post-render conformance lint** → strengthens H10: /use-brand verifies each finished deliverable
  back against the kit (fonts = kit fonts? colors ⊆ palette? contrast AA? banned terms absent?
  anti-slop clean?) and prints a pass/revisions report — closes the loop creation-side gates leave open.
- **Worked tone rows** → strengthens T3: pre-seed the tone-by-context grid with five canonical
  contexts each carrying a concrete example string, so authors calibrate against samples.
- **Compact injectable brand block** → folds into H9: prompts/system-prompt.md doubles as the terse
  BRAND CONTEXT block for any downstream LLM call.
- **Asset naming + size budgets** → folds into M5: slugged naming + per-format size budgets for
  /use-brand outputs.
- NOT adopting: their markdown-as-database parsing (spec JSON is our truth), 60/30/10 percent-
  compliance metric (fights ownable-lead-color theory), their aesthetic defaults (Inter, #2563EB,
  midnight-purple presets — all G1 hits), manual sign-off ceremony.

# design.md — {{NAME}} (brand source of truth)

> **What this is.** The brand kit for video-maker. Point a brief at it
> (`"style": { "design_md": "brand/{{ID}}/design.md" }`) and the `/make-video` DESIGN stage adopts it
> **verbatim** (palette, type, signature devices, backgrounds, tone, don'ts, render-safety).
> **Anti-slop compliance:** `brand/{{ID}}/craft/anti-slop.md` is part of this contract; every surface rendered from this file must pass it.
> **SCAFFOLD** — the `{{BRAND_FILL:...}}` markers below are prose for you to author; everything else is
> generated from `brand.spec.json`. Match the section depth of a finished kit. Primary language: **{{LANG}}**.

Register: {{TAGLINE}}. The core tension: {{BRAND_FILL:the one tension that drives the whole brand}}.
The ONE idea: {{BRAND_FILL:the single thesis every frame re-proves}}.

## Palette
{{ACCENT_LINE}}
| Role | Hex | RGB | CMYK | Use |
|---|---|---|---|---|
{{PALETTE_ROWS}}

CMYK is a device-independent approximation (no ICC profile) — treat as a starting point for print, not a proof.
Contrast (WCAG 2.x, ✓ AA ≥ 4.5:1 body / ≥ 3:1 large·UI · ⚠ below): {{CONTRAST_NOTES}}
Never pair: {{NEVER_PAIR}}

Rules: role-locked solids; decoratives 10–22% opacity; one focal accent per frame; never animate a
gradient FILL (banding). Name one deliberate adjacency — which colors touch and what the contrast does
(simultaneous contrast); no blue→purple stops in any gradient (aesthetic ban, on top of the banding rule).
{{BRAND_FILL:any brand-specific color discipline}}

## Typography
Display: **{{DISPLAY}}** · Mono: **{{MONO}}** (vendored woff2 — link `assets/fonts/fonts.css`, offline/deterministic).
Banned defaults (Inter, Geist, Space Grotesk, Instrument Serif, Roboto, Arial) never appear here; the display
face is a documented point-of-view choice (see `traces.type` in `brand.spec.json`); an optional third text/serif
face may be declared for long copy.
Hero 80–140px at 1080p; body ≥28px; mono (`tabular-nums`) for code/metadata/numbers.

Numeric scale (px are UI/web reference sizes; scale up proportionally for 1080p video per the hero range above):
| Tier | px | Line-height | Tracking | Min | Notes |
|---|---|---|---|---|---|
{{TYPE_SCALE_ROWS}}

On dark: reversed text reads heavier (irradiation) — drop one weight step vs the same tier on light, and
keep body ≥ the Min column; never set display tiers in the mono/text face.
{{BRAND_FILL:the typographic register clash and where each face is used}}

## Signature devices (the unmistakable layer)
Use **at least one per scene**. Gate (checked, not asserted): no device is particles, orbs, scanlines,
starfields, glitch, glassmorphism cards, or 4-point sparkles (grid banned only as decoration —
grid-as-anchor is legitimate); each device carries a one-line story trace.
{{DEVICES_LIST}}

## Logo / wordmark / monogram
Outlined SVGs in `assets/logos/` (font-independent, centered by measured bbox). Wordmark: `{{WORDMARK_FIRST}}`
+ `{{WORDMARK_SECOND}}`, treatment per spec — one of accent-split | monochrome | full-accent | case-contrast.
Monogram `{{MONOGRAM}}`.

**Mechanics**
- **Clear space:** {{CLEAR_SPACE}} on every side — nothing (type, edge, other mark) enters that margin.
- **Minimum size:** {{MIN_SIZE_ROW}}
- **Co-branding:** lock partner marks to **equal visual height** (match x-height/cap-height, not bounding box),
  hold adequate separation (≥ the clear-space unit between marks), and insert a thin vertical divider rule
  when the two marks would otherwise touch or read as one lockup.

**Misuse** — the wordmark shown 5 ways wrong is baked to `assets/logos/misuse.svg` (surfaced on the board):
{{MISUSE_LIST}}
{{BRAND_FILL:logo do's and don'ts specific to this brand}}

## Backgrounds — static & dynamic (render-safe)
Each pattern ships a static PNG (`bg-<name>.png` / `-portrait.png`) + a seek-safe dynamic twin
(`bg-<name>.dynamic.html`): paused GSAP timeline on `window.__timelines`, animate transforms/opacity/
stroke-dashoffset only, finite repeats, mulberry32 seed, byte-identical re-seek, no gradient-fill/
backdrop-filter animation, GSAP vendored at `assets/vendor/`.
{{BRAND_FILL:the brand's background materials/motifs}}

## Voice / narration (TTS)
See `voice/voice.lock.json` for the locked narration config (engine, language, params, output contract).
{{BRAND_FILL:the narrator register in one paragraph — who they are, pace, tone}}

## Motion · Copy/tone · Don'ts · Assets
- **Motion:** {{BRAND_FILL:eases, durations, the house entrance}}
- **Copy/tone:** {{BRAND_FILL:on-screen + narration voice rules, reading-load budget — no "It's not X. It's Y." cadence, no "Find Your ..." taglines, no buzzwords (the canonical lexicon in Don'ts #9)}}
- **Don'ts** — pre-seeded from `craft/anti-slop.md` (any hit fails the gate; regenerate, don't patch):
  1. Purple/indigo gradients — incl. blue→purple — anywhere.
  2. Cyan-on-dark with glowing colored box-shadows.
  3. Uppercase eyebrow pill above a centered hero headline.
  4. Row of three feature cards (rounded + soft shadow + thin-line icon on top).
  5. Rounded icon tile stacked above a heading.
  6. Oversized italic-serif hero headline.
  7. Corporate Memphis figures (flat vector humans, elastic limbs, small heads).
  8. 4-point AI sparkles.
  9. Buzzwords (the canonical lexicon): streamline · empower · supercharge · unleash · seamless ·
     effortless · frictionless · world-class · enterprise-grade · revolutionize · unlock · elevate ·
     game-changing.
  10. "It's not X. It's Y." manufactured-contrast cadence.
  11. "Find Your …" tagline construction.
  12. {{BRAND_FILL:brand-specific additions to the no-go list, continuing the numbering}}
- **Assets:** `fonts/` · `logos/` · `stickers/` · `patterns/` · `mockups/` · `vendor/` (see `brand.json`).

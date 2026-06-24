# design.md — {{NAME}} (brand source of truth)

> **What this is.** The brand kit for video-maker. Point a brief at it
> (`"style": { "design_md": "brand/{{ID}}/design.md" }`) and the `/make-video` DESIGN stage adopts it
> **verbatim** (palette, type, signature devices, backgrounds, tone, don'ts, render-safety).
> **SCAFFOLD** — the `{{BRAND_FILL:...}}` markers below are prose for you to author; everything else is
> generated from `brand.spec.json`. Match the section depth of a finished kit. Primary language: **{{LANG}}**.

Register: {{TAGLINE}}. The core tension: {{BRAND_FILL:the one tension that drives the whole brand}}.
The ONE idea: {{BRAND_FILL:the single thesis every frame re-proves}}.

## Palette
{{ACCENT_LINE}}
| Role | Hex | Use |
|---|---|---|
{{PALETTE_ROWS}}

Rules: role-locked solids; decoratives 10–22% opacity; one focal accent per frame; never animate a
gradient FILL (banding). {{BRAND_FILL:any brand-specific color discipline}}

## Typography
Display: **{{DISPLAY}}** · Mono: **{{MONO}}** (vendored woff2 — link `assets/fonts/fonts.css`, offline/deterministic).
Hero 80–140px at 1080p; body ≥28px; mono (`tabular-nums`) for code/metadata/numbers.
{{BRAND_FILL:the typographic register clash and where each face is used}}

## Signature devices (the unmistakable layer)
Use **at least one per scene**. None reads as generic AI.
{{DEVICES_LIST}}

## Logo / wordmark / monogram
Outlined SVGs in `assets/logos/` (font-independent, centered by measured bbox). Wordmark: `{{WORDMARK_FIRST}}`
(accent) + `{{WORDMARK_SECOND}}` (fg). Monogram `{{MONOGRAM}}`. Clear space ≥ cap height.
{{BRAND_FILL:logo do's and don'ts}}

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
- **Copy/tone:** {{BRAND_FILL:on-screen + narration voice rules, reading-load budget}}
- **Don'ts:** {{BRAND_FILL:a numbered no-go list (anti-patterns, AI-slop to forbid)}}
- **Assets:** `fonts/` · `logos/` · `stickers/` · `patterns/` · `mockups/` · `vendor/` (see `brand.json`).

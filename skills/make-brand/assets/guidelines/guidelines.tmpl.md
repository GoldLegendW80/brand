<!--
  GUIDELINES.md — the client-facing brand manual. SCAFFOLD.
  Everything outside {{BRAND_FILL:...}} is generated from brand.spec.json by scripts/guidelines.mjs.
  The {{BRAND_FILL:...}} markers are prose for /make-brand (the LLM) to author from discovery + design.md —
  DO NOT ship them literally. Match the register of a finished manual: plain, declarative, client-readable
  (this is the document a designer hands a client, not an internal working note). No buzzwords
  (craft/anti-slop.md COPY list); no "It's not X. It's Y." cadence.
-->
# {{NAME}} — Brand Guidelines

**Version {{VERSION}} · {{DATE}}**

{{TAGLINE}}

{{BRAND_FILL:one-sentence statement of what this manual is for and who should follow it — the audience is anyone producing something with the mark (internal team, agency, partner)}}

---

## 1. Strategy & positioning

{{POSITIONING}}

- **Category:** {{CATEGORY_CODES}}
- **The break:** {{CATEGORY_BREAK}}
- **Core tension:** {{BRAND_FILL:the one tension that drives the identity — the "big nose" the brand owns instead of hides}}

{{TRACE_STRATEGY}}

## 2. Brand foundation

- **Mission.** {{BRAND_FILL:one sentence — the change the brand exists to make}}
- **Values.** {{BRAND_FILL:3–4 values, each a single word or short phrase + one line of what it means in practice (not a platitude)}}
- **Why-story.** {{BRAND_FILL:the origin/reason in 2–4 sentences — the true story a story fact from discovery grows from, not a founding-myth cliché}}

## 3. Logo

The mark ships as outlined SVGs in `assets/logos/` (font-independent, centered by measured bbox).
Use the supplied files — never re-typeset the wordmark in a live font.

### Variants & deploy rules
| Variant | File | Deploy rule |
|---|---|---|
{{LOGO_VARIANTS}}

### Clear space
Keep clear on all four sides: **{{CLEAR_SPACE}}**. Nothing — type, image edge, another mark, or a
busy texture — enters this zone. Measure it from the mark itself so it scales with the placement.

### Minimum size
Below these the mark loses legibility — step up a variant (use the monogram) rather than shrinking further.
| Context | Minimum |
|---|---|
| Digital | {{MIN_DIGITAL}} |
| Print | {{MIN_PRINT}} |

### Co-branding
When {{NAME}} appears beside another mark: match **optical height** (not bounding-box height), separate
by at least one clear-space unit, and divide the two marks with a thin vertical rule. Neither mark sits
inside the other's clear space. {{BRAND_FILL:any partner-specific lockup rule, or "none" if co-branding is not anticipated}}

## 4. Logo don'ts

Reference plate: `assets/logos/misuse.svg` (each violation shown on the real wordmark with a red ✗).

{{LOGO_MISUSE}}

## 5. Color system

| Role | Hex | RGB | CMYK |{{PANTONE_HEAD}} Use |
|---|---|---|---|{{PANTONE_RULE}}---|
{{COLOR_ROWS}}

**Never pair.** {{NEVER_PAIR}}

**Contrast.** Text must clear WCAG AA (4.5:1 body, 3:1 for large ≥24px / UI). Checked pairs:
{{CONTRAST_NOTES}}

{{TRACE_PALETTE}}

## 6. Typography

{{TYPE_INTRO}}

{{TYPE_SCALE}}

- **Minimum sizes.** Body never below its scale minimum; captions never below theirs. Below minimum, cut copy — don't shrink type.
- **On dark.** Reversed text reads heavier: drop one weight step and confirm the pair still clears AA against the dark surface.
- {{BRAND_FILL:any brand-specific type rule — tracking on the display face, tabular-nums for data, the punctuation signature}}

{{TRACE_TYPE}}
{{ICONS_SECTION}}
## {{VOICE_NUM}}. Voice & tone

Full operational voice is in `editorial/03-VOICE-STORYTELLING.md` (and the machine-readable
`voice/voice.lock.json`). The summary a client needs:

**Register.** {{VOICE_SPECTRA}}

**We are / we are not.**
{{WE_ARE}}

**Tone by context.** Voice is constant; tone slides by the reader's emotional state.
{{BRAND_FILL:one line per context this brand publishes into — launch (excited) · docs (focused) · error/failure (frustrated — drop jokes, be direct) · social (skimming) · sales (skeptical). Cross-reference editorial/03 for the full grid}}

## {{IMAGERY_NUM}}. Imagery rules

Art-direction contract: `craft/anti-slop.md` §IMAGERY governs every image shipped under this brand.

The three tests every candidate image must pass:
1. **Wikipedia test** — would this exact image illustrate the generic concept on Wikipedia? If yes, it's a cliché — reject.
2. **Shutterstock test** — could you buy this as stock with a one-word search? If yes, it says nothing about {{NAME}} — reject.
3. **Four-other-brands test** — could four competitors use this identical image? If yes, it builds category recall, not brand recall — reject.

Substitution rule: symbol → scene · object → moment · metaphor → documentary. Show the product **in use**
(the keychain test), never a stock metaphor. No text baked into images; never name a real publication.
{{BRAND_FILL:the brand's specific imagery vocabulary — the concrete scenes, textures, and moments to reach for, traced to the story}}
{{APPLICATIONS_SECTION}}
## {{DODONT_NUM}}. Do & don't

**Do**
- Use the supplied logo files; respect clear space and minimum sizes.
- Lead with the ownable color; ration the accents.
- Set type from the scale; keep the display face for display.
- {{BRAND_FILL:2–3 brand-specific do's traced to the identity}}

**Don't**
- Re-typeset, stretch, rotate, recolor, or shadow the mark (see §4).
- Introduce a color outside the system, or pair the never-pair combination.
- Ship a cliché stock image (§{{IMAGERY_NUM}}) or a buzzword from the banned lexicon (`craft/anti-slop.md`).
- {{BRAND_FILL:2–3 brand-specific don'ts — the mistakes most likely for THIS brand}}

---

*Generated by /make-brand. Source of truth: `brand.spec.json` · `design.md` · `editorial/` · `craft/anti-slop.md`. Regenerate this manual after any spec change.*

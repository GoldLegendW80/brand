# 03 · Voice & storytelling — {{NAME}}

Narration language: **{{LANG}}**. Pace ~{{WPM_LOW}}–{{WPM_HIGH}} WPM. (Engine config in `voice/voice.lock.json`.)

## 1. The register (internalize in one paragraph)
Specify it as coordinates on the four NN/g spectra — funny↔serious, formal↔casual,
respectful↔irreverent, enthusiastic↔matter-of-fact — with an "X but not Y" guardrail per trait,
each derived from THIS brand. The dry-snark register elsewhere in this doc is ONE example, not the
default. Trust gates humor: in trust-sensitive categories (finance, health, security, insurance)
slide toward serious — funny variants measurably erode trust there.
{{BRAND_FILL:who the narrator IS as a person — formality, first/third person, authority source (craft? credentials? charisma?), overall tone — plus the four spectrum coordinates with an "X but not Y" guardrail each}}

### We Are / We Are Not
The X-but-not-Y guardrails, rendered as a lintable table. Each **We Are** attribute pairs with its
**shadow failure** — the version of that same trait taken too far, which the voice must never become.
This is the machine-read source for `voice.lock.json` → `weAreWeAreNot[]`; keep the attribute nouns
single-word so a linter can match them.

| We Are | We Are Not |
|--------|------------|
{{BRAND_FILL:4–6 rows. Left cell: **Attribute** + one-line gloss (what the trait sounds like in a sentence). Right cell: **Shadow-failure** + boundary one-liner (the over-rotation to avoid, e.g. "Confident, not arrogant — we state what we know, we don't posture"). Derive each pair from a §1 spectrum coordinate; no category-generic virtues (never plain "friendly / professional / innovative")}}

## 1b. Tone by context (voice is constant, tone modulates)
The §1 voice never changes; the tone slides along its spectra by the **reader/viewer's emotional
state** in each context, not by brand preference. Fill the grid below for the five canonical
contexts. Three dials set the tone; **Key Principle** is the mandatory one-line operating rule the
writer applies in that context. Depth = the audience-expertise register the copy speaks at, not the
subject's difficulty. The docs/tutorial row is worked as a calibration example — replace it, don't
delete the shape. The **Example** cell on every row is a neutral, deliberately non-SaaS specimen line
(a bakery, a trailhead, a public library) — it demonstrates the *shape* the row's dials produce.
**Replace every Example with a line this brand actually ships; keep the shape, not the words.**

| Context | Formality | Energy | Technical Depth | Key Principle | Example (replace, keep the shape) |
|---------|-----------|--------|-----------------|---------------|-----------------------------------|
| launch | {{BRAND_FILL:high/med/low}} | {{BRAND_FILL:high/med/low}} | {{BRAND_FILL:high/med/low}} | {{BRAND_FILL:one-line rule}} | {{BRAND_FILL:one launch line in this voice}} — _e.g._ "The ovens are lit. Doors open Saturday, 7am." |
| docs/tutorial | med | med | high | state the next action before the theory; one idea per step | {{BRAND_FILL:one docs step}} — _e.g._ "Set the dough on the counter. It needs an hour before it's ready — don't rush it." |
| error/failure | {{BRAND_FILL:high/med/low}} | {{BRAND_FILL:warm}} | {{BRAND_FILL:high/med/low}} | {{BRAND_FILL:one-line rule — bad news gets the Warm band, zero jokes}} | {{BRAND_FILL:one error line, warm band}} — _e.g._ "The trail's closed past the second bridge — snowmelt washed it out. The north loop is open and adds 20 minutes." |
| social | {{BRAND_FILL:high/med/low}} | {{BRAND_FILL:high/med/low}} | {{BRAND_FILL:high/med/low}} | {{BRAND_FILL:one-line rule}} | {{BRAND_FILL:one social line}} — _e.g._ "Rye sold out by nine again. We heard you. Making a double batch Thursday." |
| sales/support | {{BRAND_FILL:high/med/low}} | {{BRAND_FILL:high/med/low/warm}} | {{BRAND_FILL:high/med/low}} | {{BRAND_FILL:one-line rule}} | {{BRAND_FILL:one sales/support line}} — _e.g._ "Yes — the annual card covers every branch, not just this one. Bring it or your ID and we'll look it up." |

Dial legend: **Formality** high/med/low · **Energy** high/med/low/**warm** (warm = the empathetic band
reserved for bad news — present but never peppy) · **Technical Depth** high/med/low (the reader's
expertise register: high = assumes domain fluency, low = assumes none).

Surface → tone routing (both directions are explicit — a surface is either ON or OFF, never a guess):

| Personality ON (voice shows — reader has attention budget) | Personality OFF (voice recedes — see list below) |
|------------------------------------------------------------|--------------------------------------------------|
| onboarding · empty states · 404 / what's-new · marketing pages — per the brand dials | billing / payment · errors / failure · settings / configuration · docs reference |

### Personality OFF
Some surfaces carry no voice at all — added personality reads as a wrong note against the reader's
emotional state. On these, write plain and get out of the way:
- **Billing / payment** → the reader is protecting money; the operative feeling is *trust*.
- **Errors / failure** → the reader is *frustrated*; every extra word is friction.
- **Settings / configuration** → the reader is *focused* on a task; be a label, not a companion.
- **Docs reference** → the reader wants *information*; wit delays the answer.
{{BRAND_FILL:add any brand-specific OFF surfaces + the emotional-state reason (e.g. legal/consent → caution; account deletion → gravity). If none, write "none beyond the four above."}}

## 2. Persona(s)
{{BRAND_FILL:single narrator, or a split-persona device (e.g. two voices and their dynamic). If split, name them + how they interrupt each other}}

## 3. Break the 4th wall
Address the viewer directly; tease, confess, acknowledge the format. (Warmth disguised as needling
is one example stance — derive the actual one from the §1 spectra.)
{{BRAND_FILL:the specific 4th-wall moves that fit this brand}}

## 4. Teach in one breath, joke in the next
~one human/comedic beat every 10–15s — density scales with the §1 funny↔serious coordinate (fewer,
drier where trust gates humor). Never two technical sentences back-to-back; never two jokes either.
**Target vector:** humor aims at the situation, the format, or the absurdity — **never at the user**.
The reader is the protagonist, not the punchline; a joke that lands at their expense fails the gate.
And only where the reader has attention budget: earned moments (a payoff, an aside between hard steps),
never in the middle of a task, an error, or a decision. Where personality is OFF (§1b), humor is OFF.
Humor taxonomy for {{NAME}}: {{BRAND_FILL:which mechanics land — dry aside, anti-climax/bathos, aphorism, self-deprecation, absurd naming are examples; pick per the §1 coordinates}}

## 5. Open loops
Plant ≥1 explicit loop in the first ~30s; keep it open; close only at the payoff/turn. Smaller loops open/close per chapter.

## 6. The cold open (write last, place first)
No greeting, no logo, no "in this video". Open on a relatable irony or a stolen hook; land a punch by ~3s; identity comes after.
{{BRAND_FILL:the specific hook/tension/irony that opens a {{NAME}} video — never a stock LLM hook ("Everyone tells you to X. They're wrong."), never a "Find Your …" framing}}

## 7. The turn (write first — the so-what)
Data → an uncomfortable insight → a stinging number → a flat, slightly-sad button. The essay surfaces here.
{{BRAND_FILL:the genre of reframe that sticks for this audience + one topic-neutral example turn — never realized as the "It's not X. It's Y." cadence}}

## 8. On-screen copy rules
Language {{LANG}}; one message per scene; numbers are heroes (tabular-nums, one focal digit). Banned
lexicon (canonical, from craft/anti-slop.md): streamline · empower · supercharge · unleash · seamless ·
effortless · frictionless · world-class · enterprise-grade · revolutionize · unlock · elevate ·
game-changing (machine list: `brand.spec.json` → `editorial.noSlop`); technical terms only
where load-bearing. Captions verbatim; titles = extracted phrases (never the full caption).

**Casing & punctuation function table (fixed — the defaults every surface obeys unless the brand
override below moves them):**

| Mark / case | Rule |
|-------------|------|
| Title Case | named features/products only ("Smart Compose") — not headings, not buttons |
| Sentence case | headings, body, buttons ("Save changes", not "Save Changes") |
| Period | in complete sentences only — **no period** in short UI labels, buttons, or single-clause captions |
| ALL CAPS | acronyms only (never for emphasis — that's a brand-override decision, below) |
| Hyphen `-` | compounds and ranges inside UI ("read-only", "3-5 items") |
| En-dash `–` | date/number ranges ("Mon–Fri", "2024–2026") |
| Em-dash `—` | interruption in **long prose ONLY** — and even there, sparingly: canon bans the em-dash as a rhythm crutch (`craft/anti-slop.md`), so never as a default beat-setter, never in UI |

{{BRAND_FILL:punctuation/case style overrides — the brand's deviations from the table above (all-caps punch lines? lowercase body/headings? emoji policy?). State each as "override: X because Y"; if none, write "none — the fixed table governs."}}

## § Before / After — the voice in action
The register only exists once someone can see it move a line. Author pairs: the category-generic
version of a line (correct, publishable, and instantly forgettable) → the same line in THIS voice.
Each pair carries a per-line annotation naming the **attribute or dial** the edit serves, so the
change is legible as a decision, not a rewrite. These pairs double as /use-brand lint fixtures (the
✅ side is the target, the ❌ side is the fail), so **write them to `editorial/EXEMPLARS.md`** as
you author them — that file is the machine-checkable copy of this section.

{{BRAND_FILL:3–5 pairs. For each: ❌ the generic line · ✅ the same line in this voice · _why:_ the attribute/dial the edit serves (e.g. "→ We-Are 'plain' + lowered Formality: dropped the hedge and the buzzword"). Use real touchpoints this brand ships (a button, an error, a launch line, an empty state). No competitor sample copy; no "It's not X. It's Y." cadence; each ✅ must survive the isolation test on its own}}

> Also write these pairs to `editorial/EXEMPLARS.md` (same ❌/✅/why shape) — /use-brand reads that
> file as lint fixtures. If EXEMPLARS.md is absent, the universal anti-slop list is the only gate.

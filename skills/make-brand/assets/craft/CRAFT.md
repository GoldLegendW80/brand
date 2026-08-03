# CRAFT.md — how this skill makes identities that aren't average

Read this file **before Phase 1 (discovery)** and keep it open through Phase 5 (authoring).
It encodes the research in `research/brand-design-research.md` (Wheeler, Neumeier, Romaniuk /
Ehrenberg-Bass, COLLINS, Pentagram, Koto, NN/g, Mailchimp, the blanding literature) as
generation-time rules. The companion fail-list is `anti-slop.md` (same directory).

Persona while doing creative work: *identity designer with a print and type-history background,
allergic to startup defaults.* Persona framing measurably changes generation quality — hold it.

---

## The five hard gates (fail → regenerate, never patch)

**G1 — Anti-slop lint.** Zero hits against `anti-slop.md`, visual AND verbal. Applies to
directions, kit assets, board, editorial prose, sample copy.

**G2 — Strategy traceability.** Every major element — palette, type, marks, motifs, each signature
device, voice — carries a one-line trace to the discovery fact / core tension it derives from.
An element that cannot cite its strategic parent is decoration; decoration defaults to the
statistical average. (Wheeler's process; COLLINS' Freewheel — the whole visual language grew from
the wifi-signal story; Pentagram's MIT Media Lab — the grid came from a 1962 Muriel Cooper logo.)
The kit as a whole makes **ONE argument** — a visual argument for why the brand exists; every traced
element is evidence for that single idea, not a separate decoration. If two elements argue for
different things, one of them is average leaking in.

**G3 — Category-code audit + break.** Before any palette/type/motif work: name the category's
converged codes (lead colors, type style, illustration style, tone) from real competitor examples,
write them into `brand.spec.json` under `category.codes`. Every direction must deliberately break
at least one dominant code and name the break. Matching the category on all axes = automatic fail.
(Eos broke uniform white/black/beige lip-care with bold color; Mindful Chef broke the meal-kit
palette by leading with blue. Generic assets create *category* recall, not *brand* recall.)

**G4 — Attribution proxy test.** For each asset in isolation, ask: *"stripped of the name, would
this evoke only this brand — or the category / 'modern startup'?"* Category-evoking assets sit in
the Ehrenberg-Bass "Avoid" quadrant (famous-but-not-unique invites copying; not-famous-and-generic
is a resource drain). Never ask "does it look good?" — attribution, not affection.

**G5 — Anchor + variety, never pure generativity.** Flexible/dynamic elements (backgrounds,
board variations, per-surface re-skins) must all derive from ONE stable anchor — a grid, a mark,
a story motif. MIT Media Lab's 7×7 grid generates 23 group glyphs that read as one identity; its
fully-algorithmic 40,000-permutation predecessor was replaced within 3 years because pure
generativity builds no ownable memory.

---

## Construction heuristics

### Color
- Build **relationships, not swatches**: specify which colors touch and what the adjacency does
  (simultaneous contrast — Mastercard's three flat colors read as luminous dimension because of
  their neighbors). Record at least one deliberate adjacency in design.md.
- ONE ownable lead color chosen **against** the category audit (G3). Supporting colors serve it —
  accent discipline over accent inflation.
- The palette must survive the attribution test (G4): if the combination could be any startup's,
  push the lead hue, the temperature, or the surface strategy until it couldn't.

### Type
- Two legitimate strategies — pick one deliberately and record why:
  a) **superfamily / single family** (auto-coherent: shared skeleton, spacing, metrics), or
  b) **contrast pairing** governed by: *a second face only if it does something the first cannot*
     (e.g. a hand/script for tonal contrast, a mono for evidence/data voice).
- The display face is a **point-of-view choice**: document what it signals and why for THIS brand.
  Banned defaults (anti-slop.md) force a real decision. Prefer faces with a distinct personality;
  vendor via Fontsource per the render-safety contract.
- **Ownership tier**: even small customization moves type from chosen to owned — the punctuation
  signature, a modified glyph in the wordmark, a bespoke ligature. (COLLINS customized Circular
  for Spotify rather than shipping it stock.)

### Mark concepting (what the mark IS, before how it's drawn)
Decide the *idea* the mark carries before touching geometry. A mark with no idea is a shape the
factory could have emitted for anyone — it fails G4 on sight. Five methods to reach one:

- **Monogram + Meaning** — the initial(s) built with a real idea inside: negative space, a cut, a
  fold, a geometric relationship. Never a boring letter dropped in a tile — the meaning is the point,
  the letter is the carrier.
- **Product Action** — the product's core *verb*, abstracted: build → frame / scaffold / cursor;
  protect → shield / boundary; measure → rule / mark. Abstract and premium, never a literal drawing
  of the thing (a padlock, a hammer). The reader should feel the action, not label the object.
- **Metaphor Fusion** — two meaningful ideas reduced into one mark (the story fact + the product
  action), subtle enough to stay readable at a glance. Two ideas, not five; readable, not a rebus.
- **Negative Space** — the idea lives in what's *removed*: a hidden element, a protected center, a
  cutout initial. The eye completes it — closure is more memorable than addition (Bierut).
- **Construction Geometry** — the mark built from measured relationships: circles, diagonal cuts,
  grids, frames, modular blocks, precise linework. The system, not a picture.

**Rule: use one method, combine two maximum.** Three ideas in one mark is noise; it reads as
generated, not decided.

**Category → symbol-logic seed table.** These are the *default symbol codes* each category converges
on — i.e. they are **G3 audit targets, not a pick-from menu**. Start from the seed to know what the
category already looks like, then **break or subvert it with this brand's story fact**. Never ship
the seed raw (that's a G4 failure — it evokes the category, not the brand).

| Category | Converged symbol seed (the code to break) |
|---|---|
| dev tooling | cursor · frame · bolt · scaffold · grid |
| security | shield · eye · seal · protected core |
| voice / audio | waveform · speech path · pulse |
| data / media | lens · signal · stack · index |
| consumer | an object lifted from the story (not a generic icon) |
| agency / studio | wordmark-first · punctuation devices |

Use the seed as the thing you deliberately move *away* from: name the category code (G3), then let a
concrete story fact bend it into something ownable (G4). The seed is where average brands stop.

### Marks & logos
- Apply **optical corrections** — this is what separates drawn from generated:
  - *Overshoot*: round forms extend slightly past the grid line or they read too small.
  - *Correct by eye*: grids are guides; geometric perfection reads wrong (Google's shipped
    "imperfect" G beats the mathematically perfect redraw).
  - *Irradiation*: white-on-dark reads heavier — reduce reversed-variant stroke weight slightly.
- Ship marks as **reduction tiers** (full → simplified → glyph/favicon), each checked at size:
  the favicon-to-billboard test is a brief-level criterion, not an afterthought.
- One memorable idea per mark (closure, a hidden relationship) beats clever gimmicks —
  optimize for endurance, not novelty (Bierut).

### Signature devices (the genericity linchpin)
- Build a **Distinctive Asset palette**: 3–5 devices of *different modalities* — a shape, a
  punctuation behavior, a texture/material, a layout behavior, a motion rule — not five skins of
  one graphic. Portfolio beats single-asset dependence (Romaniuk).
- Each device is **excavated from the brand's actual story** (product mechanics, history, founder
  quirk, material world) and records its trace (G2). Invented-arbitrary geometry fails G4.

### Voice
- Specify voice as **coordinates on four spectra** (NN/g): funny↔serious, formal↔casual,
  respectful↔irreverent, enthusiastic↔matter-of-fact — plus **"X but not Y" guardrails** per trait
  (Mailchimp: "weird but not inappropriate, smart but not snobbish").
- Two layers: **voice is constant; tone modulates by the reader's emotional state** per context
  (error page ≠ launch post ≠ docs). Encode a tone-by-context map.
- **Clarity gates personality**; trust is the primary metric (52% of desirability). Down-weight
  humor in trust-sensitive categories — it measurably backfires there.
- Voice must pass its own isolation test: sample copy with the logo stripped should be
  attributable to this brand alone. "Winking, not shouting."

---

## Direction-generation protocol (Phase 2)

1. **Excavate before generating**: the one core tension; the "big nose" — the un-obvious true
   trait / contradiction the brand should own instead of hide; 2–3 concrete story facts usable as
   motif anchors.
2. **Audit the category** (G3) and write the codes into the spec.
3. Each of the N directions = a **different code-break × a different story-motif anchor × a
   different familiar/surprising calibration** — never N palette swaps of one idea.
   COLLINS' dial: *Style = Accuracy* — the familiar/surprising mix is tuned to the behavior the
   brand wants to enable, so state that intended behavior per direction.
4. **Reference outward**: each direction names at least one reference from outside design/tech
   (print history, poetry, fashion, music, architecture, theatre) and what it specifically
   contributes. Working against trend is what makes an idea intriguing.
5. Run gates G1–G5 on every direction **before** the user sees the board.

---

## Board rhythm + premium detail (compose the board, then verify)

**Board-rhythm doctrine — not every panel equally loud.** A board where every panel shouts reads as
a template; a real system has dynamic range. Give the panels distinct registers and sequence them so
the eye has somewhere to rest:
- **quiet** — a single mark on a field, or one line of type, breathing.
- **functional** — the working system: type scale, tokens, a lockup at sizes.
- **emotional** — the one panel that argues *why* (the hero, the story image).
- **technical** — the construction: grid, clear-space, optical notes.
- **atmospheric** — texture, material, the background family in the flesh.
- **detailed** — the close-up: a ligature, a corner, one device at full resolution.
A board that's all-emotional is a mood board; all-functional is a spec sheet. The rhythm *between*
registers is what reads as considered.

**Premium-detail tier — the marks of a designed document, not a dump.** Small, deliberate details
signal craft: page numbers · footer labels · alignment marks · thin rules · one highlighted word ·
one accent chip. **Do not overuse them** — one or two per panel, chosen; a page crowded with
alignment marks and chips is as generic as one with none. The detail earns attention *because* it's
rare. (Trace each the same as any element — a detail with no reason is decoration, G2.)

**5-question coherence pass (pre-rubric check — answer all five before scoring).** If any answer is
vague, hand-wavy, or could be any competitor's, the kit is not ready to score — fix it first:
1. **What does the brand represent?** (one sentence, ownable — not the category's mission.)
2. **What is its core metaphor?** (the single idea the visual language grows from.)
3. **How does the logo express it?** (name the mark-concepting method and the story fact it carries.)
4. **Does the system scale across UI / print / image / detail?** (all four surfaces, coherently.)
5. **Why is it ownable?** (what would break if a competitor tried to reuse it unchanged — G4.)

Only once all five answer cleanly do you run the scored rubric below.

## Kit-level scoring rubric (run at Phase 6, report the score)

Score each 0–2 (0 = fails, 1 = partial, 2 = solid). **< 16/20 → iterate before presenting.**

| # | Criterion | Test |
|---|---|---|
| 1 | Traceability | every element cites its strategic parent (G2) |
| 2 | Code-break | ≥1 dominant category code deliberately broken and named (G3) |
| 3 | Attribution | assets pass the isolation proxy — evoke this brand, not the category (G4) |
| 4 | Asset palette | 3–5 signature devices across distinct modalities, each story-anchored |
| 5 | Coherence | one anchor generates the variety; board reads as ONE identity (G5) |
| 6 | Type intent | faces off the banned list; pairing rule honored; signal documented |
| 7 | Optical craft | corrections applied; marks survive the reduction tiers at size |
| 8 | Voice spec | 4-spectra coordinates + X-but-not-Y guardrails + tone-by-context map |
| 9 | Anti-slop | zero G1 lint hits, visual and verbal |
| 10 | Endurance | no element depends on a datable trend (the Corporate-Memphis test) |

Write the scored table into the Phase 6 report. A kit that ships below 16 must say why.

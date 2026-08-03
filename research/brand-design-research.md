# Brand identity design — deep research report

**Question:** What does world-class brand identity design actually consist of — and how can an AI
brand-kit generator avoid "AI slop" aesthetics and produce distinctive, professional, unique brand
identities?

**Purpose:** Rewrite the creative guidance inside `/make-brand` (and downstream `/use-brand`) so the
generated kits stop converging on generic, template-shaped output.

**Method:** Multi-angle web research (5 search angles → 23 sources → 114 extracted claims, each backed
by a verbatim quote from the source). A subset of claims went through adversarial 3-vote verification
(marked ✅ *verified 3-0* below); the remaining claims carry their source + quote but the verification
pass was interrupted (marked with their source only). One claim was killed 0-3 and is excluded.

**Sources (23):**
Marty Neumeier — *ZAG* (martyneumeier.com) · Alina Wheeler — *Designing Brand Identity*, 6th ed. ·
Koto (koto.studio → koto.com) · AIGA Eye on Design — Bierut on the Mastercard rebrand · The Brand
Identity — COLLINS interview · Jenni Romaniuk — *Building Distinctive Brand Assets* (OUP) ·
marketingscience.info (Ehrenberg-Bass) · Base Design — "Blanding" · Design Week — "The rise of
blanding" · Mark-Making — "Blanding: what, why, how to avoid" · Branding Strategy Insider — "The Age
of Average Brands" · LogoGeek — optical corrections · responsivelogos.co.uk (Joe Harrison) · Google
Fonts Knowledge — superfamily pairing · impeccable.style/slop · prg.sh — "Why your AI keeps building
the same purple gradient website" · 925 Studios — "AI slop design tells" · Wikipedia — Corporate
Memphis · Built In — "AI design slop era" · Pentagram — MIT Media Lab · Nielsen Norman Group — tone
of voice · The Brand Algorithm — Distinctive Asset Grid · Mailchimp — Voice & Tone guide.

---

## 1. Strategy foundations — strategy precedes and drives visual identity

- ✅ *verified 3-0* — Wheeler's *Designing Brand Identity* codifies identity creation as one universal
  phase-based methodology — **research → strategy → identity design → touchpoints/launch →
  governance** — applying to any project scope. Strategy work precedes and drives visual execution.
  > "Part 2 presents a universal process regardless of the project's scope and nature."
- ✅ *verified 3-0* — Branding is a **learnable, structured discipline**, not pure intuition: Wheeler's
  book "demystifies branding … and gives practitioners a roadmap."
- ✅ *verified 3-0* — Neumeier's *ZAG*: **radical differentiation is the #1 strategy** of
  high-performance brands — be radically different, not incrementally better.
  > "Discover 'radical differentiation'—the number-one strategy of high-performance brands."
- ✅ *verified 3-0* — In a market of me-too products, matching competitors loses; brands must
  "out-position, out-maneuver, and **out-design** the competition" — strategy explicitly linked to
  design execution. (Neumeier)
- Koto positions **Strategy as a discipline upstream of identity**: "Clear thinking that helps brands
  understand who they are, what they stand for, and where they should head" — positioning, research,
  naming, architecture all before visual identity. *(koto.com)*
- Wheeler's 6th edition (2024) teaches through **outcome-linked case studies** — 50+ structured as
  goals → process → strategy → solutions → results — identity judged by strategic intent and measured
  outcome, not aesthetics alone. It also operationalizes 100+ subjects into checklists and diagrams —
  supporting the premise that **identity quality criteria can be encoded as explicit rules and gates**.
- Pentagram's MIT Media Lab identity was driven by an explicit **strategic tension framed as a
  question**: "Could a new MIT Media Lab identity combine the two traditions of timelessness and
  flexibility?" — the strategy question set the design direction *and* the evaluation criterion.
- COLLINS' Freewheel identity: logomark derived from the strategic goal (freedom of choice), and the
  **entire visual language extracted from the logomark** ("energetic, flying lines … express the wifi
  signal") — signature devices grow out of the brand's actual product story.

**Implication for a generator:** every visual decision must trace back to a named strategic input (the
tension, the positioning, the audience). A palette or motif that can't cite its strategic parent is
decoration, and decoration defaults to the statistical average.

## 2. Distinctiveness science — what separates ownable from generic

The Ehrenberg-Bass / Romaniuk body of work is the closest thing branding has to hard science:

- Distinctive brand assets = **non-brand-name elements** (colors, logos, characters, sounds) whose
  function is to make the brand **noticed and recalled in cluttered environments** — they build
  *mental availability*, "not aesthetics for its own sake." *(Romaniuk / marketingscience.info)*
- An asset must satisfy two measurable criteria: **Fame** (what % of the audience links it to the
  brand) and **Uniqueness** (of those, what % name *only* this brand). **Uniqueness matters more than
  fame.** *(marketingscience.info)*
- The **Distinctive Asset Grid** scores every element on those two axes with an action per quadrant:
  famous+unique → "Use or Lose" (deploy consistently everywhere); unique-not-famous → "Invest";
  **famous-not-unique → "Avoid"** (category-generic elements invite competitor copying);
  low/low → drop. A working threshold: **>50% on both axes**. *(the-brand-algorithm.com)*
- The correct distinctiveness test: show the asset **in isolation, stripped of the brand name**, ask
  open-ended "What brand, if any, comes to mind?" — **never ask whether people "like" it.**
- Generic assets create **category recall, not brand recall** — the core mechanism behind why
  blanded/templated identities fail to build memory.
- Romaniuk recommends a **Distinctive Asset *palette*** — a portfolio of asset types (color, shape,
  character, tagline, sound), each with different strengths — rather than betting on a logo alone.
- Cost of discarding assets: Tropicana's removal of the "orange with the straw" pack is estimated to
  have cost **$26.3M in sales in under a month**. Mastercard's 2016 redesign *kept* the red/yellow
  circles (essentially stable since 1968) — professional rebrands **protect existing distinctive
  assets** rather than inventing novel ones. Burberry stripped its 1901 knight emblem in 2018 and
  **reversed the decision in under five years**. *(Design Week, AIGA)*
- Commercial stakes: Kantar/BrandZ (40,000 brands) — meaningfully different brands command up to
  **2× willingness-to-pay**; the 2017 study: "different" brands **+28% brand value over 3 years vs
  −5%** for bland ones; loyalty-card data shows a **22% price premium** for different+meaningful.
  Ipsos/JKR: only **~15% of brand assets are truly distinctive**. *(Design Week, Mark-Making)*
- Distinctiveness ≠ differentiation: **distinctiveness** = salience/recognition (being recognized);
  **differentiation** = strategic positioning (being different). A generator must optimize both:
  differentiated strategy AND ownable, recognizable assets — Murrell's "deeply differentiated,
  **doubly distinctive** (visual *and* verbal), first to mind and first to find."
  *(Branding Strategy Insider)*

## 3. The blanding critique — why identities converge

- The **blanding formula** (term coined by Brunfaut & Greenwood, Fast Company, Dec 2018): made-up-word
  name → clean sans-serif wordmark → generous white space → direct tone → no logo mark → cheerful
  illustrations → vibrant purple/turquoise. "Brand paint-by-numbers." *(Base Design)*
- Cause: startups **copy the visual codes of Apple/Google/Airbnb/Uber without having earned them** —
  the giants' pared-back identities work because they evolved alongside strong products; imitators
  signal only "we have nothing to say about ourselves." *(Base Design)*
- The omnichannel excuse is a fallacy: bold sans + flat color does scale from screen to billboard,
  but "simplicity is the *easiest* way to accommodate diverse platforms, not the *best*" —
  constraints should make brands **more** creative, not less. *(Base Design)*
- Documented convergence cases: DTC mattress brands (Eve/Emma/Casper/Purple) share "the same fully
  circular typefaces with a neutral 'smile' in their letterforms" — **designed for algorithms, not
  people** *(Design Week)*; UK meal-kits cluster on one palette until Mindful Chef broke the category
  code by leading with blue *(Mark-Making)*; Twitter's 2021 study — only **38% could identify a brand
  from its redacted tweets** (5 options, 17% of those admitted guessing); 27 brands documented using
  the identical "Find Your…" tagline construction. *(Branding Strategy Insider)*
- **Corporate Memphis** (Facebook's "Alegria," Buck, 2017): flat vector figures, elastic limbs, small
  heads, purple/blue skin, bright solid fills. Spread because it's cheap and template-commoditized
  (Freepik, UnDraw); by 2022–23 it collapsed into parody — proof that **overused safe styles carry a
  datable expiration**. *(Wikipedia)*
- Base Design's antidote: excavate the brand's true, un-obvious trait — "a contradiction, a surprise
  … Does your company have a big nose? … you might as well own it" — then translate that lived truth
  into visuals. Expressive = "personal, honest, true and different," not loud. Demonstrated values
  beat stated ones.

## 4. AI-slop markers — the documented tells (encode as a lint list)

Multiple independent practitioner catalogs converge on the same tells:

**Why slop happens (mechanism):**
- LLMs are "statistical pattern matchers, not designers" — unconstrained prompts return "the median
  of every Tailwind CSS tutorial scraped from GitHub between 2019 and 2024." *(prg.sh)*
- The ubiquitous purple: **Tailwind picked `bg-indigo-500` as its demo default**; that one choice
  saturated the web, then the training corpora. Purple is chosen by frequency, not judgment. *(prg.sh)*
- "AI slop has no position. It is the output of averaging, which means it resembles everything and
  argues for nothing." A reviewer of 12+ SaaS products in one year "couldn't tell which product she
  was looking at." *(Built In)*
- Generative systems "gravitate towards what is already familiar, proven and statistically average
  unless strong creative direction is applied." *(Design Week)*

**Visual tells (the lint list):**
- **Color:** purple/violet gradients (esp. blue→purple/indigo — "the single loudest AI tell in
  2026"), cyan-on-dark, dark mode with glowing colored box-shadows, reflexive cream/beige "tasteful"
  backgrounds. *(impeccable.style — 46-item catalog; 925 Studios)*
- **Type:** Inter, Geist, Space Grotesk, Instrument Serif as defaults — "nobody made a typography
  decision." Oversized italic-serif hero headlines. *(925 Studios, impeccable.style)*
- **Layout:** row of three feature cards (rounded corners, soft shadow, thin-line icon on top);
  thick colored side-tab border on cards; rounded-square icon tile above heading; uppercase "eyebrow"
  pill above hero; centered hero + single CTA + progress dots; identical empty states
  (illustration + two lines of copy); soft orbital gradient blob; 0.1-opacity shadows.
  *(impeccable.style, prg.sh, Built In)*
- **Illustration:** Corporate Memphis figures, "floating torso" diverse teams. *(Built In, Wikipedia)*
- **Copy:** em-dash overuse; "streamline / empower / supercharge / world-class / enterprise-grade";
  manufactured-contrast aphorism cadence ("It's not X. It's Y."). Remedy: specific concrete
  verbs/nouns describing what the product literally does. *(impeccable.style)*
- Tells **shift by era** (2022–2026) rather than disappearing — the lint list must be maintained, not
  fixed once. *(impeccable.style)*

**Documented countermeasures:**
- **Constraint is the cure**: "give it a real typeface with a point of view, a specific palette, a
  layout principle, and a tone … memorable brands take positions the model would never take by
  default." *(925 Studios)*
- **Extract concrete design references before prompting** and feed descriptions of *why they work* as
  constraints, plus explicit avoid-lists ("Do not use Inter, Roboto, or Arial"; "No purple gradients
  on white backgrounds"). *(prg.sh)*
- Persona framing measurably changes output ("You are a senior frontend engineer … background in
  print design"). *(prg.sh)*
- A specific **point of view about the particular product** — not about AI or trends — is what ages
  best. Derive every visual decision from the brand's story/position, never from category averages.
  *(Built In)*

## 5. Color craft

- Professional palette work is grounded in **perceptual relationships between adjacent colors**, not
  isolated picks: Pentagram's Mastercard mark uses Chevreul/Albers simultaneous contrast so three
  flat colors read as luminous dimension — "the orange in the middle looks lighter when it's touching
  the red and darker when it's touching the yellow." *(AIGA Eye on Design)*
- **Category color audit** is a real professional move: Eos broke into lip-care because "everybody
  else was white. Or black. Or beige. So Eos went in. With colour. Boldly." *(COLLINS)* Mindful Chef
  led with blue against a converged meal-kit palette. *(Mark-Making)*
- Ownable color = a distinctive asset scored on Fame/Uniqueness like any other (Mastercard red+yellow
  since 1968; category-generic colors sit in the grid's "Avoid" quadrant). *(Ehrenberg-Bass, AIGA)*
- Anti-tells: purple/indigo defaults, cyan-on-dark, cream/beige reflex (see §4).

## 6. Typography craft

- **Superfamily strategy**: a superfamily = several explicitly related families (serif/sans/slab)
  sharing one structural skeleton — shared spacing, proportions, motifs, vertical metrics — so
  intra-family pairings cohere automatically and fonts swap without breaking layouts. Pairing within
  one family/superfamily often provides all needed contrast. Named examples: Merriweather &
  Merriweather Sans, Roboto Slab & Roboto Mono, Nunito & Nunito Sans, Quattrocento pair; DSType's
  Breve as the commercial exemplar. *(Google Fonts Knowledge)*
- **The governing pairing rule** (directly implementable): "only introduce a secondary typeface if it
  can do something our primary typeface cannot" — e.g. an unrelated script/hand face added for direct
  tonal contrast. *(Google Fonts Knowledge)*
- **When top studios customize type**: COLLINS commissioned customized Lineto Circular for Spotify as
  the single tailored face unifying mobile/web/environments/advertising — "a clean, muscular voice."
  *(The Brand Identity)*
- Typeface choice **signals**: Mastercard's lowercase FF Mark = "modern, contemporary" for a global
  brand; Pentagram reinstated Helvetica at MIT Media Lab specifically for institutional continuity —
  type selected to support the system, not to be expressive on its own. *(AIGA, Pentagram)*
- Anti-tell: Inter/Geist/Space Grotesk/Instrument Serif as unexamined defaults (§4).

## 7. Logo & wordmark craft — what separates drawn from generated

- **Optical corrections are the professional signature** *(LogoGeek)*:
  - *Overshoot*: a circle mathematically equal in height to a square looks smaller — round shapes
    must extend slightly past the grid.
  - Grids are guides, not rules: designers "correct by eye so the design 'looks' like it's applied to
    a grid." Google's 'G' redrawn geometrically perfect **looks wrong**; the shipped "imperfect"
    version looks right.
  - *Irradiation*: white-on-dark reads heavier than dark-on-light — reversed variants get slightly
    reduced stroke weight.
  - Gestalt closure (WWF panda): separate shapes the brain assembles — memorability from minimal
    elements.
- **Versatility is a brief-level criterion**: Mastercard's simplification was driven by "billboards
  down to smartwatch screens." *(AIGA)*
- **Responsive logo systems**: Joe Harrison's 2014 responsivelogos.co.uk demonstrates marks as a
  system of size-appropriate reductions (billboard → favicon), operationalized as breakpoint tiers —
  replicable by a generator (multiple detail tiers per mark).
- Bierut: "less and less interested in novelty or cleverness as a really important attribute of good
  design" — simplicity that endures beats clever gimmicks. *(AIGA)*

## 8. Uniqueness methods — how top studios generate original directions

- **Work against trend; source outside design**: "differentiation, working against trend, is what
  makes an idea intriguing … we're more inspired by fields outside of design — poetry, art, fashion,
  music, theatre, fiction." *(Brian Collins)*
- **Style = Accuracy**: calibrate a deliberate mix of the familiar and the surprising "depending on
  the behavior you wish to enable" — style is a precision instrument, not decoration. *(COLLINS)*
- **Motif extraction from the brand's own story**: Freewheel's flying lines = the wifi signal;
  Pentagram anchored the MIT Media Lab grid on **Muriel Cooper's seven-bar MIT Press logo, unchanged
  since 1962** — distinctive geometry excavated from the institution's history, not invented
  arbitrarily. *(COLLINS, Pentagram)*
- **Category-code inversion**: audit what the category does, then break it deliberately (Eos §5,
  Mindful Chef §5).
- **The "big nose" excavation**: find the un-obvious true trait — a contradiction, a flaw — and own
  it visually. *(Base Design)*

## 9. Systems beyond the logo — flexible identities, motion, verbal voice

**Flexible/dynamic identity:**
- MIT Media Lab (Pentagram, 2014): one shared **7×7 grid generates the ML monogram plus a distinct
  glyph for each of 23 research groups** — coherent-but-varied, the canonical model for systemized
  variety.
- Cautionary datum: the previous identity (Richard The, 2011) was *fully algorithmic* — 40,000+
  permutations — and was replaced within a few years. **Pure generativity without a stable anchor
  fails to build an ownable asset.** The fix was constrained variety anchored on one historical
  motif. *(Pentagram)*
- ✅ *verified 2-0* — Koto scopes brand as **integrated visual AND verbal systems** — Visual, Motion,
  Verbal, Sonic identity + Typography + Iconography — "multi-modal system rather than a logo or color
  palette alone." Koto's craft bar: "unmistakable … Built to flex. Made to last" across pixels,
  print, product.

**Verbal identity:**
- NN/g's framework: tone described as **coordinates on four spectra** — funny↔serious,
  formal↔casual, respectful↔irreverent, enthusiastic↔matter-of-fact — not vague adjectives.
- NN/g's study (100 adults, 4 industries): tone measurably affects perceived friendliness,
  trustworthiness, desirability; **trustworthiness explains 52% of desirability variance**
  (friendliness only ~8%) — judge every tone choice primarily on trust. Casual, conversational,
  moderately enthusiastic tones performed best overall, **but humor backfires in trust-sensitive
  categories** (insurance: the funny variant was *less* trusted) — tone must match category context.
- Mailchimp's guide: **voice is constant, tone varies by situation** (two-layer model: fixed voice
  traits + tone-by-context rules). Voice traits are specified with **"X but not Y" guardrails** —
  "weird but not inappropriate, smart but not snobbish." Tone is selected from the **reader's
  emotional state**, not brand preference. And "it's always more important to be clear than
  entertaining" — clarity is the gate, personality the layer. "We prefer winking to shouting."

## 10. Evaluation — how professionals judge identity work

Published, implementable rubrics found:

1. **Distinctive Asset Grid** (Romaniuk/Ehrenberg-Bass): score every kit element on Fame ×
   Uniqueness; >50%/>50% = working asset; famous-but-generic = Avoid; act per quadrant. For a
   generator (no survey data), the proxy question per element: *"stripped of the name, would this
   evoke only this brand — or the category?"*
2. **Isolation attribution test**: show asset without the name, ask "what brand comes to mind?" —
   never "do you like it?"
3. **Strategy-traceability** (Wheeler, Pentagram, COLLINS): every element judged against the
   strategic question/tension it answers; case-study structure = goals → process → strategy →
   solution → result.
4. **Style = Accuracy** (COLLINS): does the familiar/surprising mix match the behavior the brand
   wants to enable?
5. **Versatility tests**: favicon→billboard (Mastercard brief); responsive reduction tiers
   (Harrison); "unmistakable and flexible everywhere" (Koto).
6. **Trust-first tone check** (NN/g): does the voice build or erode trust in this category?
7. **Anti-slop lint** (§4): the 46-item tells catalog as a fail-list; era-refreshed.
8. **Endurance over novelty** (Bierut): would this survive a decade, or is it clever-now?

---

# Actionable synthesis — generator-implementable rules

## A. Hard gates (fail → regenerate)

**G1 — No-default-aesthetics lint.** Reject any direction/kit that contains: blue→purple/indigo
gradient; purple-on-white SaaS scheme; cyan-on-dark with glow shadows; reflexive cream/beige;
Inter/Geist/Space Grotesk/Instrument Serif (or generic geometric sans as sole voice); orbital
gradient blob; 3-feature-card row with thin-line icons; icon-tile-above-heading cards; eyebrow pill
+ centered hero + single CTA; Corporate Memphis figures; copy containing streamline / empower /
supercharge / world-class / enterprise-grade or "It's not X. It's Y." cadence.
*Maintain this list as era-dated and refresh it — tells shift, they don't disappear.*

**G2 — Strategy traceability.** Every major element (palette, type, mark, motif, signature device,
voice) must cite the discovery fact / tension it derives from, in one line. Untraceable element =
decoration = regenerate. (Wheeler process; Freewheel/MIT precedent.)

**G3 — Category-code audit before palette/type.** Name the category's converged codes (colors, type
style, tone) from real competitor examples, then **deliberately break at least one dominant code**
(Eos, Mindful Chef). A direction that matches category codes on all axes fails.

**G4 — Attribution proxy test.** For each asset in isolation: "stripped of the name, does this evoke
only this brand?" If it evokes the category (or 'modern startup'), it sits in the Avoid quadrant —
regenerate. (Ehrenberg-Bass.)

**G5 — Anchor + variety, never pure generativity.** Dynamic/flexible systems must derive all variants
from ONE stable anchor (a grid, a mark, a motif from the brand's story) — MIT Media Lab's 7×7, not
the 40,000-permutation predecessor it replaced.

## B. Construction heuristics

**Color.**
- Build palettes as **relationships**, not swatches: test adjacent-color interaction (simultaneous
  contrast), specify which colors touch.
- One **ownable lead color** chosen *against* the category audit; supporting colors serve it.
- Never pick hue by "what feels tech/premium" — pick by code-break + story trace.

**Type.**
- Two legitimate strategies: (a) **superfamily/single-family** for automatic coherence; (b)
  **contrast pairing** governed by the rule: *second face only if it does something the first
  cannot* (e.g. hand/script for tonal contrast).
- The display face must be a **deliberate point-of-view choice** — document what it signals and why
  this brand; the banned-defaults list (G1) forces the decision.
- Customization tier (à la Spotify/Circular): even small — a modified glyph, a bespoke ligature, the
  punctuation signature — moves type from "chosen" to "owned."

**Marks.**
- Encode **optical corrections**: overshoot on round forms, reduced stroke for reversed (white-on-dark)
  variants, correct-by-eye over pure grid geometry.
- Ship marks as **responsive reduction tiers** (full → simplified → glyph/favicon), each tested at
  size.
- Prefer **enduring simplicity + one memorable idea** (closure, a hidden relationship) over clever
  gimmicks. (Bierut, WWF.)

**Signature devices.**
- Build a **Distinctive Asset palette**: 3–5 device *types* of different modality (a shape, a
  punctuation behavior, a texture/material, a layout behavior, a motion rule) — not five variations
  of one graphic.
- Each device extracted from the brand's actual story/history (Freewheel wifi-lines, MIT Press
  bars) — record the trace (G2).

**Voice.**
- Specify voice as **coordinates on NN/g's four spectra** + Mailchimp-style **"X but not Y"
  guardrails** per trait.
- Two layers: fixed voice traits; **tone modulated by the reader's emotional state** per context
  (docs vs error vs launch).
- **Clarity gates personality**; trust is the primary metric — humor down-weighted in trust-sensitive
  categories.
- Verbal distinctiveness is mandatory, not garnish: brands are interchangeable in blind tests (38%
  Twitter study) — the voice must pass its own isolation test ("would this copy be recognizable
  without the logo?"). Ban converged constructions ("Find Your …").

## C. Direction-generation protocol (for the inspiration board)

1. **Excavate before generating**: capture the one core tension, the "big nose" (un-obvious true
   trait / contradiction), and 2–3 concrete story facts usable as motif sources.
2. **Audit the category**: list its converged codes explicitly in the direction file.
3. Generate N directions where each direction = **a different code-break + a different story-motif
   anchor + a different familiar/surprising calibration** ("Style = Accuracy") — not N palette swaps
   of one idea.
4. Pull references from **outside design/tech** (poetry, fashion, music, theatre, architecture, print
   history) — name the reference and what specifically it contributes.
5. Persona-frame the generation (measurably changes output): e.g. "identity designer with a print and
   type-history background, allergic to startup defaults."
6. Run every direction through gates G1–G5 **before** showing the user.

## D. Kit-level scoring rubric (0–2 each, report the score)

| Criterion | Test |
|---|---|
| Traceability | every element cites its strategic parent (G2) |
| Code-break | ≥1 dominant category code deliberately broken, named (G3) |
| Attribution | passes isolation proxy — evokes this brand, not the category (G4) |
| Asset palette | 3–5 devices across distinct modalities, each story-anchored |
| Coherence | one anchor generates the variety; board reads as ONE identity (G5) |
| Type intent | faces off the banned list; pairing rule honored; signal documented |
| Optical craft | corrections applied; marks survive favicon→billboard tiers |
| Voice spec | 4-spectra coordinates + X-but-not-Y guardrails + tone-by-context map |
| Anti-slop | zero G1 lint hits, visual and verbal |
| Endurance | no element depends on a datable trend (Corporate-Memphis test) |

Score <16/20 → iterate before presenting.

---

## Verification note

5 claims adversarially verified (3-0 / 2-0 votes, marked ✅). 1 claim refuted 0-3 and excluded. The
remaining claims each carry a verbatim source quote captured at fetch time but did not complete the
adversarial vote (infrastructure interruption); treat them as *quoted-source* confidence, one notch
below *verified*. All 23 source URLs listed in the header for re-verification.

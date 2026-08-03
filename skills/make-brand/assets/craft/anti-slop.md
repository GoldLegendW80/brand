# Anti-slop lint — the fail list

Era-dated catalog of visual, typographic, layout, and verbal tells that mark output as
AI-generated or template-made. Any direction, kit asset, or deliverable that hits an item below
**fails the gate — regenerate, don't patch**. Tells shift by era rather than disappearing: refresh
this list, never treat it as finished. (Sources: impeccable.style/slop 46-tell catalog; prg.sh on
Tailwind `bg-indigo-500` provenance; 925 Studios; Built In; Corporate Memphis criticism; Base
Design "blanding"; era 2022–2026.)

This file ships with the skill AND is copied into every generated kit (`brand/<id>/craft/anti-slop.md`)
so downstream renderers can lint deliverables against it.

## Why slop happens (keep in mind while judging)

LLMs return the statistical median of their training data. Unconstrained generation = "the median
of every Tailwind CSS tutorial scraped from GitHub." The purple gradient is not a taste — it is
`bg-indigo-500`'s demo-default saturation of the corpus. Slop "has no position: it is the output of
averaging, which means it resembles everything and argues for nothing." The cure is constraint and
a point of view derived from THIS brand's story — never category averages.

## COLOR — fail on any of:

- Blue→purple / indigo gradient anywhere (the single loudest AI tell of the era).
- Purple/violet accent on white as the default scheme.
- Cyan-on-dark with glowing colored box-shadows.
- Reflexive cream/beige "tasteful" background chosen without a story trace.
- A palette that matches the brand's category convergence (check the category audit in
  `brand.spec.json` — if the lead color is a category code, it sits in the Ehrenberg-Bass
  "Avoid" quadrant).
- Hue picked because it "feels tech / premium / trustworthy" with no code-break or story parent.

## TYPE — fail on any of:

- Inter, Geist, Space Grotesk, or Instrument Serif as the display or sole voice
  ("nobody made a typography decision").
- Roboto or Arial as a deliberate brand face.
- A single generic geometric sans doing every job (headline + body + UI) with no documented signal.
- Oversized italic-serif hero headline (era tell).
- A second typeface that does nothing the first cannot (violates the pairing rule).

## LAYOUT / GRAPHIC — fail on any of:

- Row of three feature cards: rounded corners + soft shadow + thin-line icon on top.
- Thick colored side-tab accent border on a card.
- Rounded-square icon tile stacked above a heading.
- Uppercase "eyebrow" pill label above a centered hero headline + single CTA (+ progress dots).
- Soft orbital gradient blob backdrop **as an unchosen default** — a palette-derived blob or
  starfield family is allowed only as a deliberate, trace-recorded direction choice made against
  the category audit; never as the fallback.
- Generic status-pill labels (LIVE · PROD · SHIPPED · BETA) shipped as default chrome.
- 0.1-opacity default shadows everywhere.
- Identical empty states: illustration + two lines of copy.
- Glassmorphism panels as the default surface treatment.
- 4-point AI sparkle glyphs (the ✦ "magic" star) anywhere — icons, bullets, buttons.
- Corporate Memphis figures: flat vector humans, elastic oversized limbs, small heads,
  purple/blue skin, bright solid fills ("Alegria" style — dated, parodied, expired).
- "Floating torso" diverse-team hero illustrations.

## IMAGERY CONCEPTS — fail on any of:

Hero and supporting imagery is where the median leaks back in *after* the palette and type are fixed.
An image that illustrates an abstract noun with its stock symbol is slop no matter how well it's lit.

- **Banned stock metaphors** (the symbol → concept clichés — the moment you reach for one, stop):
  hourglass = time · lightbulb = ideas · chess = strategy · handshake = trust / partnership ·
  glowing brain = AI · network nodes = connection · rising graph = growth · rocket = launch ·
  puzzle pieces = integration · magnifying glass = search.

**Three tests — an image fails if it flunks any:**
1. **Wikipedia test** — could this be the lead image on the Wikipedia article for the abstract noun?
   If yes, it illustrates the *concept*, not the brand.
2. **Shutterstock test** — do the top-20 stock-photo results for the obvious keyword look like this?
   If yes, it's the category's convergence, not an idea.
3. **4-other-brands test** — could four unrelated industries reuse this image unchanged? If yes, it
   attributes to nothing (the imagery equivalent of G4).

**The substitution rule** — when an image wants to be a symbol, trade down to the specific:
- trade the **SYMBOL** for the **SCENE** (not a lightbulb — the desk at 2am where the idea landed),
- trade the **OBJECT** for the **MOMENT** (not a handshake — the two people mid-decision),
- trade the **METAPHOR** for the **DOCUMENTARY** (not a rocket — the actual thing shipping).

**The keychain test** — hero imagery shows the **product IN USE**, never a representational
stand-in. A keychain company shows keys on the chain in a pocket, not a metaphor for "keeping things
together." If the image is a stand-in for the product rather than the product living its life, redo it.

**Image-prompt hygiene** (when writing prompts for any image model):
- Append **verbatim**: `ABSOLUTELY NO TEXT of any kind in the image — no titles, no logos, no
  watermarks, no captions, no typography.` (Models hallucinate garbled type; the brand supplies type
  in composition, never the generator.)
- **Never name real publications or brands** in a prompt (no "shot like *Kinfolk*", no "Apple-style").
  Describe the visual qualities instead — the light, the film stock, the crop, the palette.
- **Compose for the crop the image will land in**: name the slot's aspect ratio and the subject
  anchor (e.g. "16:9 hero, subject anchored lower-left, negative space upper-right for the wordmark").

### What good art direction reaches for (the reach-for list)
Balance the ban list — when you strip a cliché, reach *toward* the concrete and material:
**real materials** (paper grain, brushed metal, worn wood) · **documentary moments** (the product
mid-use, unstaged) · **cinematic landscape** (real light, real weather, real place) · **editorial
crops** (tight, off-center, magazine-confident) · **material texture close-ups** (the surface at a
distance no stock photo bothers with). These attribute to a brand because they're specific; stock
symbols attribute to a concept because they're generic.

## COPY / VERBAL — fail on any of:

- The canonical buzzword lexicon (every checklist in the bundle quotes THIS list): streamline ·
  empower · supercharge · unleash · seamless · effortless · frictionless · world-class ·
  enterprise-grade · revolutionize · unlock · elevate · game-changing.
- Manufactured-contrast aphorism cadence: "It's not X. It's Y." / "X isn't about A. It's about B."
- "Find Your …" tagline construction (27 documented brand collisions).
- Em-dash overuse as rhythm crutch.
- Voice indistinguishable from the category: test copy stripped of the logo — if it could be any
  competitor's, it fails (blind-test data: only 38% could identify brands from their own tweets).
- Humor-by-default in trust-sensitive categories (finance, health, security, insurance): funny
  variants measurably erode trust there; trust explains 52% of desirability, friendliness ~8%.
- **Second lexicon tier — filler, apology, and vague affirmation.** The buzzword list above is the
  marketing tell; this is the *interface* tell. Each word below carries no information; replace it
  with the specific thing that happened. Instruction-style replacements:

  | Fail word | Replace with |
  |---|---|
  | Please | (omit — it doesn't add information) |
  | Sorry | (be specific about the problem instead) |
  | Oops | (be specific about what happened) |
  | Success! | (describe what actually happened) |
  | Invalid | (explain what is wrong and how to fix it) |
  | "An error has occurred" | (say what happened, why if it helps, and what to do next) |

## MOTION — fail on any of:

- Floating/bobbing idle loops on hero elements with no editorial meaning.
- Gradient hue-rotation as ambient decoration.
- Parallax blob drift as the default background behavior.
- Any motion that isn't derivable from a signature device's `animationRule`.

## The four countermeasures (apply while generating, not after)

1. **Constrain first**: a real typeface with a point of view, a specific palette with named
   relationships, a layout principle, a tone — stated BEFORE generating, so defaults never stand.
2. **Reference outward**: pull concrete references from outside design/tech (print history, poetry,
   fashion, architecture, music) and state what each contributes.
3. **Trace everything**: every element cites the discovery fact / tension it derives from.
   Untraceable = decoration = the average.
4. **Take a position the median would never take**: memorable brands are deliberate outliers.
   If a choice would survive in any competitor's kit unchanged, it is not a choice.

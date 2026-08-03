# editorial/ — the editing brain for {{NAME}}

`design.md` says what a frame **looks like**; these docs say how frames **move, cut, and talk**. Together
they drive `/make-video` (and `/edit-video`) so every video is unmistakably {{NAME}}.

This folder was scaffolded by `/make-brand`. The **structure** (story spine, rhythm gears, shot
rotation, the per-scene schema, the VALIDATE defects) is a universal engine, inherited by every brand.
The **`{{BRAND_FILL:...}}` markers** are the brand's own creative decisions — author them against a
testable rule: every answer must clear the `editorial.noSlop` lexicon AND name ≥1 concrete
brand-specific choice (a device, a palette role, a story fact — never a category average).

One-line editorial line: {{BRAND_FILL:30 words combining your retention mechanics + your product philosophy + your narrator voice}}

Read in order:
1. **00-EDITORIAL-LINE** — the angle, thesis, story spine, the tension, the 8 principles.
2. **01-RHYTHM** — pacing: the 5 shot-gears, the burst/lull wave, cut-on-the-idea, silence.
3. **02-VISUAL-GRAMMAR** — the 8 shot types, the rotation law, the 3 text layers, color discipline, the signature devices.
4. **03-VOICE-STORYTELLING** — narrator register, the We-Are/We-Are-Not table, the tone-by-context grid, humor, open loops, the cold open, the turn, before/after exemplars.
5. **04-LLM-PLAYBOOK** — the per-scene schema + the VALIDATE defect gate for the make-video pipeline.
6. **05-MICROCOPY** — *(conditional: only for brands with a product UI)* per-element copy formulas — errors, empty states, dialogs, buttons, tooltips.

**Non-negotiable:** `design.md` wins on every surface question (palette, type, devices); these docs win
on motion (when to cut, what to say, how fast). On any surface `design.md` does not cover, the noSlop
list wins; the machine-readable gates live in `brand.spec.json` (`editorial.noSlop`, `editorial.brandDefects`).
On conflict: keep the structure, re-skin it — never the reverse.

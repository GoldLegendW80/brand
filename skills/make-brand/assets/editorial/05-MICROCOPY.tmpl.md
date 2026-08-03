# 05 · Microcopy — {{NAME}}

> **Conditional.** This doc is for brands that ship a product UI (app, dashboard, CLI, settings).
> If {{NAME}} has no interface — pure media, print, or campaign — skip it; the §1b tone grid and
> the anti-slop list already govern all prose. Where a brand does have a UI, these formulas turn the
> §1b **Personality OFF** surfaces into concrete, per-element rules.

The voice from doc 03 still applies, but microcopy runs at the tightest word budget on any surface:
the reader is mid-task, not mid-story. Every element below has a **formula** (the universal shape)
and a **fill slot** (the brand's own words). Formulas are fixed; fill slots author against the §1b
dials and the anti-slop lexicon.

## 1. Error messages
Three parts, in order — omit part 2 only when the cause adds nothing:
1. **What happened** — plain, specific, no blame on the reader.
2. **Why** — only if it helps the reader act; skip if it's internal noise.
3. **What to do next** — the one action that resolves or advances it.
Tone: use YOUR error/failure row from 03 §1b — energy **Warm** is the only fixed part (bad news gets
the empathetic band, zero jokes); formality and depth are whatever that row says for this brand. Never
"Oops", never "Something went wrong" alone, never an error code with no next step.

{{BRAND_FILL:one good/bad pair for this brand — ❌ a vague or blaming error · ✅ the same failure written what-happened → why → next-step. Use a real failure this product produces}}

## 2. Empty states
Two parts: **what would be here** once populated + **the action that populates it**. This is the one
UI surface where personality is allowed (the reader is exploring, not stuck) — a single on-brand
line, then the action. No decorative illustration standing in for the missing content.

{{BRAND_FILL:one empty-state line + its action for a real empty surface in this product (e.g. "No projects yet — create your first" with the exact CTA). Keep it to the §1 register}}

## 3. Confirmation dialogs
- **Title** states the action clearly ("Delete project?", not "Are you sure?").
- **Body** names the **consequences** — required when the action is destructive or irreversible.
- **Buttons** are specific: the confirm button repeats the verb ("Delete project"), never "OK"/"Yes".
  The cancel path is always a clear way out.

{{BRAND_FILL:one destructive-action dialog for this product — title · consequence line · the two button labels. The confirm label must name the action, not "Confirm"}}

## 4. Buttons
Action verb, specific, **2–3 words**. No trailing period, no exclamation mark. The label says what
happens on click ("Save changes", "Send invite"), not a mood ("Let's go!", "Get started ✨").

{{BRAND_FILL:5–8 real button labels for this product's primary flows — each an action verb + object, 2–3 words}}

## 5. Tooltips
≤2 sentences. Explain **the why, not the what** — this is the canonical formula (use-brand's
ui-microcopy scaffold is aligned to the same wording). If the label already says what the control
does, a tooltip repeating it is noise. Reach for a tooltip only when a control's purpose isn't
self-evident.

{{BRAND_FILL:2–3 tooltips for genuinely non-obvious controls in this product — each states the why in ≤2 sentences}}

## 6. Avoid / prefer
The filler tier — seeded universal below; extend with brand-specific rows. These are the microcopy
equivalents of the anti-slop lexicon: reflexive words that add length and subtract meaning.

| Avoid | Prefer |
|-------|--------|
| Please (as filler) | omit it — the instruction is the ask |
| Sorry / We're sorry | be specific about what happened and what's next |
| Success! / Done! | describe what actually happened ("Invite sent to 3 people") |
| Oops / Whoops | state the failure plainly (§1 error row) |
| Are you sure? | name the action and its consequence in the title |
{{BRAND_FILL:add brand-specific avoid/prefer rows — words this brand's category over-uses, and the replacement in this voice}}

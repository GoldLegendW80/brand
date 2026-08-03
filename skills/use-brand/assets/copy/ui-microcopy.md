<!-- UI MICROCOPY — on-brand scaffold. The running /use-brand agent fills every {{SLOT}} in the brand voice. -->
# UI microcopy — {{BRAND}}

<!-- VOICE INPUTS (filled by copy.mjs from the kit — read these before writing) -->
> **Brand:** {{BRAND}} · **Tagline:** {{TAGLINE}}
> **Voice lock:** {{VOICE_LOCK}}
> **Read first (absolute paths):**
> - Voice & storytelling (editorial 03): {{VOICE_FILE}}
> - Editorial line (00): {{LINE_FILE}}
> - LLM playbook + no-slop gate (04): {{PLAYBOOK_FILE}}
> - Microcopy formulas (editorial 05): read these before filling the slots below — they are the per-element source rules
> **Voice exemplars:** {{EXEMPLARS_FILE}}
> **Microcopy formulas:** {{MICROCOPY_FILE}}
> **Signature devices to deploy where natural:** {{DEVICES}}
> **Punctuation signature:** {{PUNCT}}
> **Banned (kit machine list):** {{BANNED}}
> **Lead attributes for this content type:** {{LEAD_ATTRS}}
> **Topic / what the product/surface is:** {{TOPIC}}

---

Microcopy is where voice meets a stressed reader. Route every line through the kit's **tone-by-context
grid** (editorial 03, §1b) — most of these surfaces sit in its **error/failure column** (frustrated
reader → drop the jokes, be direct, warm not cheerful). On **trust surfaces** (billing, security,
data loss, account) personality is OFF: plain, exact, calm. Avoid the filler/apology reflexes —
**Please · Sorry · Oops · Success! · Invalid** — replace each with a specific description of what
happened and what to do. Buttons are verbs, 2–3 words, no periods.

## Error messages (3)
Formula each: **what happened → why (only if it helps) → the next step the user can take.** Name the
real cause; never "Something went wrong." No blame on the user, no apology reflex.

1. **Context:** {{ERROR_1_CONTEXT}}
   → {{ERROR_1}}
2. **Context:** {{ERROR_2_CONTEXT}}
   → {{ERROR_2}}
3. **Context:** {{ERROR_3_CONTEXT}}
   → {{ERROR_3}}

## Empty states (2)
Formula each: **what goes here → the one action that fills it.** Not decorative — earn the space with
a next step. No "Nothing here yet" boilerplate.

1. **Context:** {{EMPTY_1_CONTEXT}}
   → {{EMPTY_1}}
2. **Context:** {{EMPTY_2_CONTEXT}}
   → {{EMPTY_2}}

## Confirmation dialogs (2)
Formula each: **title (the consequence, stated plainly) → one line on what happens → two specific
button labels** (the action verb + a clear cancel — never "OK / Cancel"). Destructive actions name
the thing and are reversible-or-not, said out loud.

1. **Context:** {{CONFIRM_1_CONTEXT}}
   - **Title:** {{CONFIRM_1_TITLE}}
   - **Body:** {{CONFIRM_1_BODY}}
   - **Confirm button:** {{CONFIRM_1_YES}} · **Cancel button:** {{CONFIRM_1_NO}}
2. **Context:** {{CONFIRM_2_CONTEXT}}
   - **Title:** {{CONFIRM_2_TITLE}}
   - **Body:** {{CONFIRM_2_BODY}}
   - **Confirm button:** {{CONFIRM_2_YES}} · **Cancel button:** {{CONFIRM_2_NO}}

## Button labels (6)
Verb-first, 2–3 words, no periods, no "Click here". Each says what happens when pressed.

1. {{BUTTON_1}}
2. {{BUTTON_2}}
3. {{BUTTON_3}}
4. {{BUTTON_4}}
5. {{BUTTON_5}}
6. {{BUTTON_6}}

## Tooltips (3)
Formula each: **≤2 sentences — the why, not the what.** If the label already says what the control
does, a tooltip repeating it is noise; reach for one only when a control's purpose isn't self-evident
(add the value the label can't — including why it's disabled).

1. **Control:** {{TOOLTIP_1_CONTROL}}
   → {{TOOLTIP_1}}
2. **Control:** {{TOOLTIP_2_CONTROL}}
   → {{TOOLTIP_2}}
3. **Control:** {{TOOLTIP_3_CONTROL}}
   → {{TOOLTIP_3}}

---

## VALIDATE (before delivering)
- [ ] **On-voice** — matches editorial 03 ({{VOICE_FILE}}); tone routed per the error/failure column of the tone-by-context grid.
- [ ] **No AI-slop / no banned words** — zero hits on (streamline, empower, supercharge, unleash, seamless, effortless, frictionless, world-class, enterprise-grade, revolutionize, unlock, elevate, game-changing; no "It's not X. It's Y." cadence; no "Find Your ..." formulas) plus the kit's own list in {{PLAYBOOK_FILE}}; no filler/apology reflexes (Please · Sorry · Oops · Success! · Invalid); no emoji as decoration.
- [ ] **Specific, not vague** — every error names the real cause and a next step; no "Something went wrong", no "Nothing here yet", no bare "OK / Cancel".
- [ ] **Personality OFF on trust surfaces** — billing, security, data-loss, and account lines are plain and calm, no jokes (editorial 03 §1b personality-OFF list).
- [ ] **Buttons obey the shape** — verbs, 2–3 words, no periods; confirm/cancel labels are specific to the action.
- [ ] **Fits the channel** — each string reads at a glance; nothing wraps to a paragraph.
- [ ] **Signature** — the punctuation signature ({{PUNCT}}) or a signature device used where it lands naturally, never forced onto a stressed reader.

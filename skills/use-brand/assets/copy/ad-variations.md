<!-- AD VARIATIONS — on-brand scaffold. The running /use-brand agent fills every {{SLOT}} in the brand voice. -->
# Ad variations — {{BRAND}}

<!-- VOICE INPUTS (filled by copy.mjs from the kit — read these before writing) -->
> **Brand:** {{BRAND}} · **Tagline:** {{TAGLINE}}
> **Voice lock:** {{VOICE_LOCK}}
> **Read first (absolute paths):**
> - Voice & storytelling (editorial 03): {{VOICE_FILE}}
> - Editorial line (00): {{LINE_FILE}}
> - LLM playbook + no-slop gate (04): {{PLAYBOOK_FILE}}
> **Voice exemplars:** {{EXEMPLARS_FILE}}
> **Signature devices to deploy where natural:** {{DEVICES}}
> **Punctuation signature:** {{PUNCT}}
> **Banned (kit machine list):** {{BANNED}}
> **Lead attributes for this content type:** {{LEAD_ATTRS}}
> **Topic / what's being advertised:** {{TOPIC}}

---

Three distinct variants. Vary the angle (pain, proof, curiosity, specificity, receipt/number, category-inversion), not just the wording. No "Tired of ...?" or "What if ...?" openers.
Headline ≤ 40 chars · Primary text ≤ 125 chars · CTA = 2–4 words naming the actual action/deliverable — never "Learn More" / "Get Started".

## Variant A — {{A_ANGLE}}
- **Headline:** {{A_HEADLINE}}
- **Primary text:** {{A_PRIMARY}}
- **CTA:** {{A_CTA}}

## Variant B — {{B_ANGLE}}
- **Headline:** {{B_HEADLINE}}
- **Primary text:** {{B_PRIMARY}}
- **CTA:** {{B_CTA}}

## Variant C — {{C_ANGLE}}
- **Headline:** {{C_HEADLINE}}
- **Primary text:** {{C_PRIMARY}}
- **CTA:** {{C_CTA}}

---

## VALIDATE (before delivering)
- [ ] **On-voice** — matches editorial 03 ({{VOICE_FILE}}); reads like the brand, not generic ad-speak.
- [ ] **No AI-slop / no banned words** — zero hits on (streamline, empower, supercharge, unleash, seamless, effortless, frictionless, world-class, enterprise-grade, revolutionize, unlock, elevate, game-changing; no "It's not X. It's Y." cadence; no "Find Your ..." formulas) plus the kit's own list in {{PLAYBOOK_FILE}}; no "limited time only" manufactured urgency; no emoji as decoration.
- [ ] **True** — claims are accurate; no overpromising.
- [ ] **Fits the channel** — headline ≤ 40 chars, primary ≤ 125 chars, CTA 2–4 words.
- [ ] **Three real angles** — A/B/C test different hooks, not the same idea reworded.
- [ ] **Signature** — punctuation signature ({{PUNCT}}) or a signature device used where it fits the format.

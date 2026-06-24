<!-- LANDING COPY — on-brand scaffold. The running /use-brand agent fills every {{SLOT}} in the brand voice. -->
# Landing copy — {{BRAND}}

<!-- VOICE INPUTS (filled by copy.mjs from the kit — read these before writing) -->
> **Brand:** {{BRAND}} · **Tagline:** {{TAGLINE}}
> **Voice lock:** {{VOICE_LOCK}}
> **Read first (absolute paths):**
> - Voice & storytelling (editorial 03): {{VOICE_FILE}}
> - Editorial line (00): {{LINE_FILE}}
> - LLM playbook + no-slop gate (04): {{PLAYBOOK_FILE}}
> **Signature devices to deploy where natural:** {{DEVICES}}
> **Punctuation signature:** {{PUNCT}}
> **Topic / what the page sells:** {{TOPIC}}

---

## Hero
**Headline** (≤ 10 words, the one promise):
{{HERO_HEADLINE}}

**Subhead** (1 sentence, the proof or the how):
{{HERO_SUBHEAD}}

## Feature blurbs
Three. Each: a short mono-style label, then 1–2 sentences. Lead with the outcome, not the mechanism.

### {{FEATURE_1_LABEL}}
{{FEATURE_1_BODY}}

### {{FEATURE_2_LABEL}}
{{FEATURE_2_BODY}}

### {{FEATURE_3_LABEL}}
{{FEATURE_3_BODY}}

## CTA
Primary button + one line of reassurance underneath.

**Button:** {{CTA_BUTTON}}
**Under:** {{CTA_SUBTEXT}}

---

## VALIDATE (before delivering)
- [ ] **On-voice** — matches editorial 03 ({{VOICE_FILE}}); headline isn't a generic SaaS hero.
- [ ] **No AI-slop / no banned words** — none of the no-slop list ({{PLAYBOOK_FILE}}): no hype vocabulary (revolutionary, cutting-edge, seamless, supercharge, unlock, elevate, empower, game-changing), no "the only X you'll ever need", no emoji as decoration.
- [ ] **True** — every feature claim is real; numbers are sourced.
- [ ] **Fits the channel** — headline ≤ 10 words; blurbs scannable; one clear CTA.
- [ ] **Outcome-first** — each blurb leads with what the user gets, not the feature name.
- [ ] **Signature** — punctuation signature ({{PUNCT}}) or a signature device used where natural (e.g. in the labels or hero).

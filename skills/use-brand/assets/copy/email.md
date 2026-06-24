<!-- EMAIL — on-brand scaffold. The running /use-brand agent fills every {{SLOT}} in the brand voice. -->
# Email — {{BRAND}}

<!-- VOICE INPUTS (filled by copy.mjs from the kit — read these before writing) -->
> **Brand:** {{BRAND}} · **Tagline:** {{TAGLINE}}
> **Voice lock:** {{VOICE_LOCK}}
> **Read first (absolute paths):**
> - Voice & storytelling (editorial 03): {{VOICE_FILE}}
> - Editorial line (00): {{LINE_FILE}}
> - LLM playbook + no-slop gate (04): {{PLAYBOOK_FILE}}
> **Signature devices to deploy where natural:** {{DEVICES}}
> **Punctuation signature:** {{PUNCT}}
> **Topic / what the email is about:** {{TOPIC}}

---

**Subject** (≤ 50 chars, earns the open without clickbait):
{{SUBJECT}}

**Preview text** (≤ 90 chars, complements the subject, doesn't repeat it):
{{PREVIEW}}

**Body** (short. greeting → one idea → the proof → one ask. Write like a person, not a newsletter machine):
{{BODY}}

**CTA** (one button/link, named clearly):
{{CTA}}

---

## VALIDATE (before delivering)
- [ ] **On-voice** — matches editorial 03 ({{VOICE_FILE}}); sounds like a person wrote it to one reader.
- [ ] **No AI-slop / no banned words** — none of the no-slop list ({{PLAYBOOK_FILE}}): no "I hope this email finds you well", no hype vocabulary (revolutionary, cutting-edge, seamless, supercharge, game-changing), no emoji as decoration.
- [ ] **True** — every claim is real; the ask matches what's actually offered.
- [ ] **Fits the channel** — subject ≤ 50 chars, preview ≤ 90 chars, body scannable in 15 seconds.
- [ ] **One ask** — a single clear CTA, not three competing links.
- [ ] **Signature** — punctuation signature ({{PUNCT}}) or a signature device used where natural.

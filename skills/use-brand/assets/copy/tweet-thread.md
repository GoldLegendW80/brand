<!-- TWEET THREAD — on-brand scaffold. The running /use-brand agent fills every {{SLOT}} in the brand voice. -->
# Tweet thread — {{BRAND}}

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
> **Topic / what the thread is about:** {{TOPIC}}

---

5–7 tweets. Each ≤ 280 chars and able to stand alone if quoted. Tweet 1 is the hook (no "a thread 🧵"); the last is the turn + CTA. Open a loop early, close it at the end. No engagement-bait — "Most people don't know...", "Let that sink in", "Follow for more" are banned. The "N/" numbering below is brand-optional: drop it if the kit voice doesn't count.

**1/ (hook)**
{{TWEET_1}}

**2/**
{{TWEET_2}}

**3/**
{{TWEET_3}}

**4/**
{{TWEET_4}}

**5/**
{{TWEET_5}}

**6/ (optional)**
{{TWEET_6}}

**7/ (turn + CTA)**
{{TWEET_7}}

---

## VALIDATE (before delivering)
- [ ] **On-voice** — matches editorial 03 ({{VOICE_FILE}}); consistent register across every tweet.
- [ ] **No AI-slop / no banned words** — zero hits on (streamline, empower, supercharge, unleash, seamless, effortless, frictionless, world-class, enterprise-grade, revolutionize, unlock, elevate, game-changing; no "It's not X. It's Y." cadence; no "Find Your ..." formulas) plus the kit's own list in {{PLAYBOOK_FILE}}; no "🧵 a thread"; no emoji as decoration; no engagement-bait ("Most people don't know...", "Let that sink in", "Follow for more").
- [ ] **True** — every claim and number is real and verifiable.
- [ ] **Fits the channel** — each tweet ≤ 280 chars; hook tweet works as a standalone post.
- [ ] **Loop closed** — the loop opened in tweet 1 pays off by the last tweet.
- [ ] **Signature** — punctuation signature ({{PUNCT}}) or a signature device used where natural.

<!-- tweet starter — portable task prompt. prompts.mjs fills {{TOKEN}}s from the spec and leaves the
     one {{BRAND_FILL}} exemplar for the make-brand author. Self-contained: paste it under the
     BRAND CONTEXT block (system-prompt.md) into any LLM. -->
# TASK — a tweet as {{NAME}}

Write one tweet (or a tight thread if the topic needs it) in the {{NAME}} voice.

## Structure
- Lead with the sharpest concrete thing — a result, a number, a small true observation. No wind-up.
- One idea per tweet. If it's a thread, each tweet earns its place; the last one lands the turn.
- ≤ 280 characters per tweet. Numbers are heroes; hashtags are not the voice.
- Break the 4th wall only where it fits the register below.

## Brand constraints
- **Voice coordinates:** {{VOICE_SPECTRA}}
- **We are / we are not:** {{WE_ARE}} — not {{WE_ARE_NOT}}
- **Punctuation signature (use where natural):** {{PUNCTUATION}}
- **Signature devices to lean on verbally:** {{DEVICE_NAMES}}
- **Never:** the brand-prohibited lexicon ({{PROHIBITED_LEXICON}}); the universal AI-slop words
  (streamline · empower · supercharge · unleash · seamless · effortless · frictionless · world-class ·
  enterprise-grade · revolutionize · unlock · elevate · game-changing); the "It's not X. It's Y."
  cadence; the "Find Your …" construction; emoji as decoration.

## One brand exemplar (the tuning fork — match its texture, don't reuse its topic)
{{BRAND_FILL:one real tweet-length line in the {{NAME}} voice — concrete, in-register, no slop — that shows an author what "on-voice" sounds like here}}

Deliver the tweet(s). Then check: on-voice, zero banned words, true, fits 280.

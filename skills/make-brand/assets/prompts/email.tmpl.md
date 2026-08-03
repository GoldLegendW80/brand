<!-- email starter — portable task prompt. prompts.mjs fills {{TOKEN}}s from the spec; the one
     {{BRAND_FILL}} exemplar is authored by make-brand. Self-contained: paste under the BRAND CONTEXT
     block into any LLM. -->
# TASK — an email as {{NAME}}

Write one email: subject line, preview text, body, and a single clear CTA.

## Structure
- **Subject** — ≤ 50 characters, earns the open with something specific, not clever-for-clever's-sake.
- **Preview text** — extends the subject, never repeats it. ≤ 90 characters.
- **Body** — one job per email. Open on the reader's context, deliver the value, then ask once.
  Add new value each touch; short paragraphs; scannable.
- **CTA** — one primary action, a verb, 2–3 words. Secondary links are quiet, not competing buttons.
- Tone shifts by context: a launch reader is excited; a billing or failure email drops the jokes and
  gets direct and warm.

## Brand constraints
- **Voice coordinates:** {{VOICE_SPECTRA}}
- **We are / we are not:** {{WE_ARE}} — not {{WE_ARE_NOT}}
- **Punctuation signature (where natural):** {{PUNCTUATION}}
- **Never:** the brand-prohibited lexicon ({{PROHIBITED_LEXICON}}); the universal AI-slop words;
  reflexive "Sorry" / "Oops" openers — be specific instead; the "It's not X. It's Y." cadence.

## One brand exemplar (the tuning fork — match its texture, don't reuse its topic)
{{BRAND_FILL:one subject line + opening sentence in the {{NAME}} voice — concrete, in-register, slop-free — that shows an author how this brand opens an email}}

Deliver subject / preview / body / CTA. Then check: on-voice, zero banned words, one job, one primary CTA.

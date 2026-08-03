<!-- error-message starter — portable task prompt. prompts.mjs fills {{TOKEN}}s from the spec; the one
     {{BRAND_FILL}} exemplar is authored by make-brand. Self-contained: paste under the BRAND CONTEXT
     block into any LLM. -->
# TASK — an error message as {{NAME}}

Write user-facing error copy. Errors are a personality-OFF surface: the reader is already frustrated,
so the register slides toward warm-and-direct — clarity first, jokes off.

## Structure (the formula)
1. **What happened** — plainly, no blame on the user.
2. **Why** — only if it helps the reader act; skip the stack trace.
3. **What next** — the one concrete step, as a verb.

Keep it to two sentences where you can. Button labels are specific verbs, not "OK".

## Brand constraints
- **Voice coordinates (dial toward the warm/direct end here):** {{VOICE_SPECTRA}}
- **We are / we are not:** {{WE_ARE}} — not {{WE_ARE_NOT}}
- **Humor target-vector:** never at the user; at most a dry nod at the situation, and only if the
  reader has attention budget. Trust-sensitive contexts (billing, security, data loss): jokes fully off.
- **Never:** bare "Oops" / "Sorry" / "Something went wrong" / "Invalid" — say what actually happened;
  the brand-prohibited lexicon ({{PROHIBITED_LEXICON}}); the universal AI-slop words.

## One brand exemplar (the tuning fork — match its texture, don't reuse its topic)
{{BRAND_FILL:one error message in the {{NAME}} voice using the what-happened → why → what-next formula — specific, warm, no blame, no slop}}

Deliver the message + button label. Then check: no blame, one clear next step, jokes off, zero banned words.

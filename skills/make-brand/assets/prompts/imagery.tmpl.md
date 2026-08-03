<!-- imagery starter — portable task prompt for writing IMAGE-MODEL prompts (not for generating copy).
     prompts.mjs fills {{TOKEN}}s from the spec; the one {{BRAND_FILL}} exemplar is authored by
     make-brand. This starter carries the image-prompt hygiene (H4): the verbatim no-text guardrail,
     the never-name-real-publications rule, and the crop-survival line. Self-contained: paste under the
     BRAND CONTEXT block into any LLM or hand the finished prompt to any image model. -->
# TASK — an image prompt as {{NAME}}

Write a prompt for an image model that produces a brand-true image. You are art-directing, not
decorating: the hero should show the product or subject IN USE (the keychain test — a moment, not a
symbol).

## Structure
- **Subject** — a specific scene or moment, not an abstract metaphor.
- **Composition** — where the eye lands, the crop, the light.
- **Palette** — pull from the brand roles below; one focal accent.
- **Mood** — the register from the voice, translated to light and texture.

## Image-prompt hygiene (non-negotiable — copy these constraints into the model prompt verbatim)
- **No text in the image.** Append to every image-model prompt, verbatim:
  `ABSOLUTELY NO TEXT of any kind in the image — no titles, no logos, no watermarks, no captions, no typography.`
  Type is set in layout later, never baked into a generation.
- **Never name a real publication, brand, artist, or person** to borrow their look (no "in the style
  of <magazine>", no "shot for <brand>"). Describe the qualities you want instead — the lens, the era,
  the material, the light.
- **Crop-survival:** the image must still read when cropped to a square and to a wide banner. Keep the
  subject and the focal accent away from the extreme edges; nothing load-bearing in a corner.
- **No banned stock metaphors** (the full symbol → concept fail-list): hourglass = time · lightbulb =
  ideas · chess = strategy · handshake = trust/partnership · glowing brain = AI · network nodes =
  connection · rising graph = growth · rocket = launch · puzzle pieces = integration · magnifying
  glass = search. Also off: floating-torso diverse-team illustrations, Corporate Memphis figures,
  4-point AI sparkles.

## Brand constraints
- **Palette (roles + hexes):**
{{PALETTE_BLOCK}}
- **Voice → mood:** {{VOICE_SPECTRA}}
- **We are / we are not:** {{WE_ARE}} — not {{WE_ARE_NOT}}

## One brand exemplar (the tuning fork — match its approach, don't reuse its subject)
{{BRAND_FILL:one full image-model prompt in the {{NAME}} direction — a documentary product-in-use moment, brand palette, the no-text tail appended, no named publications, crop-safe}}

Deliver the image prompt. Then check: no-text tail present, no real publication named, crop-survives, product-in-use, no banned metaphor.

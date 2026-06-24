# Voice setup — {{NAME}}

Narration language: **{{LANG}}**. The locked config is `voice/voice.lock.json`. Two paths:

## Path A — TTS preset (default, zero setup)
No reference clip needed. `voice.lock.json.mode = "tts-preset"`. The video pipeline uses a neutral
engine for `{{LANG}}`:
- **Kokoro** (local, default) — pick a voice; or
- **Edge-TTS** (Azure neural) — pick a `<locale>Neural` voice for the language; or
- **Voxtral** (local MLX, CC-BY-NC).

This is enough to produce a full video. Swap to a cloned voice later without changing anything else.

## Path B — Cloned voice (opt-in, your own voice)
`voice.lock.json.mode = "clone"`. Requires:
1. **A reference clip** ≥ ~15s of the target voice, mono, clean (transcode to 24 kHz mono WAV with ffmpeg).
   Put it at `voice/ref.wav` and set `reference_clip` in the lock.
2. **The local runtime** — Chatterbox via `mlx-audio` on **Apple Silicon**. The skill does **NOT** install
   this (heavy; weights are **CC-BY-NC / non-commercial**). Install it yourself in your video repo.
3. Reproduce with the locked params (`exaggeration 0.25 · cfg 0.5 · temp 0.8`), **one `generate()` call per
   whole scene**, output 24 kHz mono WAV peak-normalized 0.89 → `assets/audio/sNN.wav` + `durations.json`.

Knobs: `exaggeration` low = calmer; `cfg` lower (~0.3) = slower/more deliberate; `temperature` lower = more stable.

## Captions (both paths)
Word-level timing via **faster-whisper** (`model: small`, `word_timestamps: true`) for karaoke captions.
Never hand-distribute caption timing.

> Persona / tone for this brand: see `editorial/03-VOICE-STORYTELLING.md`.

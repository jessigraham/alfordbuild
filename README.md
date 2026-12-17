# Alford

Alford is Todd's home AI assistant. This repo holds the private decision page Todd uses to approve how Alford is built.

- `public/index.html` is the code-gated pitch page. Decision 01 is Alford's voice.
- `public/voices/` holds the five Kokoro auditions, all reading the same script. Regenerate with `cd tools/kokoro && npm install && node gen.mjs ../../public/voices` (then convert WAV to M4A with afconvert).
- Alford is private except dictation: Kokoro for speech (on his PC), Wispr Flow for listening (cloud dictation that types into Open WebUI; privacy mode and Kingsview compliance review before client data; local Whisper is the fallback), Open WebUI as today's front end.
- `api/decision.js` emails each decision via Resend. Set `RESEND_API_KEY`, `DECISION_TO`, `DECISION_FROM` on Vercel.
- The page is no-index (meta tag and `X-Robots-Tag` header).

Hardware: 64 GB GPU memory across two GPUs, 2 TB SSD, Synology NAS with 24 TB.

Reference: `../ToddAI-Pitch-Reference.pdf` (the Todd AI breakdown from November 25, 2026).

## Steps (one link, new intake over time)

The page is a series of steps. Todd opens the same link with the same code; the first unfinished step is where he lands. If the step before it is complete, a pop-up says so and its Next button takes him on.

- Steps live in the `STEPS` list near the bottom of `public/index.html`. Each step is a `<section class="step" id="...">` with the same `id`.
- To close a step for every device, set `done:true` (and `result`, for the voice) in `STEPS`, then push. A step Todd submits also counts as done on his own device right away.
- To add a step: add a `<section class="step" id="new-id" hidden>` and a matching entry in `STEPS`. Intake steps send `{decision, answers:{question: answer}}` to `/api/decision`, which emails them to `DECISION_TO`.
- Direct links: `/#voice`, `/#email`.

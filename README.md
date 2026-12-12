# PaintCraft

> **How was your day? Turn your words into a live watercolor painting.**
> *Como foi o seu dia? Transforme o seu desabafo em uma pintura em aquarela animada.*

An emotion-painting visual journal inspired by Candy's student demo at Stanford **AI@GSB** (*Peter Steinberger on Personal AI Agents*, Nov 2026). Part of **CraftLab AI**.

![PaintCraft Preview](assets/preview.png)

## Highlights

- **Editorial Paper Journal UI** — Warm cold-press paper aesthetic, time-aware greeting, ruled notebook lines, voice dictation (Web Speech API), subtle ambient backdrop wash synced to the painting's pigments, and instant **PT-BR / EN** language toggle.
- **Procedural Wet-on-Wet Watercolor Engine (`watercolor.js`)** — Zero external dependencies, pure HTML5 Canvas 2D. Generates cold-press cotton paper texture, recursively deformed organic watercolor polygons with `multiply` pigment mixing, and 7 expressive brushstroke choreographies (`drip`, `splatter`, `bloom`, `sweep`, `mist`, `drybrush`, `petal`) animated live at 60fps with exact deterministic replay.
- **Nuanced Emotion Analysis + Optional Live LLM (`emotions.js`)** — Works out of the box with **zero API key** in Portuguese and English, detecting subtext (brevity, repetition, contrast clauses, understatement) and outputting 3–4 nuanced emotions with weights, pigments, empathetic insights, and verbatim quotes from your entry. Optionally plug in your own **Gemini**, **Claude (Anthropic)**, or **OpenAI** key (stored locally in `localStorage`).
- **Persistent Visual Journal & Archival Export (`app.js`)** — Save days to your local watercolor gallery wall (*Keep this day / Guardar este dia*), replay any painting stroke-by-stroke, or download a framed high-resolution PNG print.

## Quick Start

No build step or dependencies required.

1. **Open directly:** double-click `index.html` in any modern browser.
2. **Or run a local server:**
   ```bash
   python -m http.server 8765
   ```
   Then open `http://localhost:8765`.

## Project Structure

```text
paintcraft/
├── index.html       # Editorial notebook, painting canvas, gallery drawer, AI modal
├── styles.css       # Archival watercolor paper theme and ambient backdrop washes
├── emotions.js      # Bilingual (PT-BR / EN) nuanced emotion engine & optional LLM bridge
├── watercolor.js    # Procedural wet-on-wet watercolor canvas & swatch renderer
├── app.js           # Journal controller, dictation, localStorage gallery, PNG export
└── assets/
    └── preview.png  # Screenshot preview
```

## License

MIT — see [LICENSE](LICENSE).

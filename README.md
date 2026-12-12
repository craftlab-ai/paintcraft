# PaintCraft

> **How was your day? Turn your words into a live fine-art painting.**
> *Como foi o seu dia? Transforme o seu desabafo em uma pintura animada ao vivo.*

**Live App:** https://craftlab-ai.github.io/paintcraft/

An emotion-painting visual journal & fine-art studio inspired by Candy's student demo at Stanford **AI@GSB** (*Peter Steinberger on Personal AI Agents*, Nov 2026). Part of **CraftLab AI**.

### Studio Híbrido — Daylight Atelier
![PaintCraft Daylight Atelier](assets/preview.png)

### Modo Exposição — Dark Museum (MoMA Spotlight)
![PaintCraft Dark Museum Exhibition](assets/preview-museum.png)

## Highlights

- **Studio Híbrido (Atelier Claro & Museu Escuro)** — Split-screen editorial workspace with warm sunlit linen lighting, hand-torn *deckle-edge* cotton paper casting real depth shadows, 1-click **Dark Museum** theme, and a full-screen **MoMA Exhibition Mode** with overhead spotlight, smoked-glass curatorial placard, and framed miniatures carousel.
- **4 Real Procedural Art Mediums (`watercolor.js`)** — Zero external dependencies, pure HTML5 Canvas 2D:
  - **Aquarela (Watercolor)** — Wet-on-wet organic blooms, pigment cauliflowers, weeping drips & splatters on 300g/m² cold-press paper.
  - **Óleo (Oil Impasto)** — Thick directional bristle strokes with specular highlights & shadow ridges on woven linen canvas.
  - **Nanquim (Sumi-e Ink)** — Monochrome/duotone Japanese ink washes & calligraphic strokes on fibrous *washi* paper.
  - **Pastel (Dry Pastel)** — Velvety chalk-grain clouds across laid Ingres paper.
- **Live-as-You-Type & Interactive Porcelain Palette (`app.js`)** — Your artwork blooms softly as you write or dictate (Web Speech API). Click any well on the 3D ceramic porcelain palette to spotlight that emotion's brushwork and verbatim quote on the canvas.
- **Nuanced Emotion Analysis + Optional Live LLM (`emotions.js`)** — Works out of the box with **zero API key** in **PT-BR** and **EN**, detecting subtext (brevity, repetition, contrasts, understatement). Optionally connect your own **Gemini**, **Claude (Anthropic)**, or **OpenAI** key (stored strictly in `localStorage`).
- **30-Day Watercolor Horizon & Monthly Mosaic** — Continuous wet-on-wet watercolor timeline ribbon across the studio footer plus a 30-tile watercolor calendar mosaic and framed archival PNG export.

## Quick Start

No build step or dependencies required.

- **Online:** open https://craftlab-ai.github.io/paintcraft/
- **Locally:** double-click `index.html`, or run:
  ```bash
  python -m http.server 8765
  ```

## License

MIT — see [LICENSE](LICENSE).

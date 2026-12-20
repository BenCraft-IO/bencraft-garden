# A Little World of Wishes 💗

A dreamy, interactive wishes & notes website — a personalised digital greeting
card combined with an emotional storytelling experience. Pastel pink, lavender
and cream, glassmorphism, floating hearts, handwritten notes, a photo gallery,
generated ambient music, and a final hidden letter.

Built with plain HTML5, CSS3 and vanilla JavaScript. No frameworks, no build
step, no external dependencies — it runs by opening `index.html` and deploys
directly to GitHub Pages.

## Features

- 🌸 Full-screen landing — *"A Little World Made Just for You"* with an animated
  envelope that opens (flap, letter, heart burst) into the main experience
- ✨ Wishes section — featured wish + six wish cards with varied scroll-reveal
  animations (rise, slide, zoom)
- 💌 Handwritten notes — paper-textured, taped notes that unfold in a modal;
  the last note carries the closing message
- 🙈 Surprise button — a hidden message with a shower of hearts
- 🖼️ Photo gallery — polaroid cards with captions and a lightbox
  (elegant SVG placeholders included, ready to replace)
- 🎵 Optional background music — generated live with WebAudio (soft pads +
  music-box plucks), visible play/pause, **never autoplays**
- 💗 Finale — glowing beating heart with expanding rings and
  *"One More Surprise"* revealing the final letter with a cinematic fade
- 🪄 Ambient layer — canvas hearts/stars/particles, mouse & touch sparkles
- 📱 Mobile-first responsive, no horizontal overflow, safe-area aware
- ♿ Semantic HTML, ARIA labels, focus states, Esc-to-close,
  `prefers-reduced-motion` respected

## Project structure

```
wishes/
├── index.html
├── css/style.css
├── js/
│   ├── content.js      ← EDIT THIS: all words, wishes, notes, photos
│   ├── animations.js   ← hearts/stars canvas, sparkles, reveals
│   └── main.js         ← rendering, envelope, modal, music, finale
├── assets/
│   ├── images/         ← moment-1.svg … moment-6.svg (placeholders)
│   ├── audio/          ← see its README to use your own song
│   └── fonts/          ← optional self-hosted fonts
└── README.md
```

## Make it yours

1. **Words** — open `js/content.js`. Every heading, wish, note, caption and
   the final letter lives in one `WISHES_CONTENT` object. Change `from`,
   `signature`, and any text; the page updates itself.
2. **Photos** — drop your images into `assets/images/` (JPG/PNG/WebP,
   ideally ≤ 1600 px wide, compressed) and update the `gallery` paths in
   `content.js`, e.g. `src: "assets/images/us-1.jpg"`.
3. **Music** — the built-in generated music needs no file. To use your own
   song instead, see `assets/audio/README.md`.
4. **Colours** — tweak the CSS variables at the top of `css/style.css`.

## Run locally

Double-click `index.html`, or serve the folder:

```bash
cd wishes
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to GitHub Pages

This folder is designed to live inside a repository (e.g. `bencraft-garden`)
or as its own repo. All asset paths are relative, so project Pages work:

1. Commit the `wishes/` folder and push to GitHub.
2. Repo **Settings → Pages → Deploy from a branch → `main` / (root)**.
3. Your site appears at
   `https://<username>.github.io/<repo>/wishes/`
   (or `https://<username>.github.io/<repo>/` if `wishes/` is the repo root —
   then move its contents up one level).

## QA notes

- All JS passes `node --check`; a headless DOM harness exercised
  open-surprise, note open/close, surprise toggle, finale letter, lightbox
  and music toggle (stubbed AudioContext) with no errors.
- Particle counts are capped on mobile; animations use transform/opacity.
- Music only starts after an explicit tap (browser autoplay policy + kindness).

---

*Made with love · BenCraft-IO*

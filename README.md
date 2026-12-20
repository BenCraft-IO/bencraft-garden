# BenCraft Garden 🌿

Five original single-file creative-coding pieces by **BenCraft-IO** —
botany, code, and a little bit of light.

> Original work by BenCraft-IO, inspired by creative coding.
> No code, text, or assets were copied from any other project.

## The pieces

### 🌌 [Bryophyta Spore Universe](bryophyta-spore-universe.html)
Thousands of glowing spores orbit a green heart of light. A sparse subset
carries genus names — *Riccia, Marchantia, Funaria, Sphagnum, Anthoceros,
Porella…* Press **“Release the spores”** and the scattered cloud flies in
and settles into counter-rotating rings. Drag to tilt; **pinch/wheel to
zoom (1–4×) and time slows to ~0.15×** so genus names stay readable;
double-tap resets. Only 28 labels, spaced to never overlap.

### 🌸 [Flower of Species](flower-of-species.html)
A big rose bush filling the screen: a large central rose plus smaller
roses and buds, all formed from Bangladeshi plant species text particles
(Latin and Bangla, ~44 names), lush green leaves, branches, grass, falling
petals — and **butterflies** flapping around the roses, landing and taking
off with sparkle trails. Words gather → bud → bloom; **“Bloom again”**
replays. **Pinch/wheel zoom slows time** so names are readable.

### ✍️ [Portrait of Words](portrait-of-words.html)
A pixelated word mosaic: load a photo and it is auto-pixelated into a grid
of tiny love phrases — "love you", "miss you", "don't leave me",
"forever yours", "তুমি আমার", "ভালোবাসি" — each cell coloured by the
photo's own pixel colour. A slider adjusts pixel size (coarse ↔ fine),
Strong contrast/edge mapping makes the face clearly recognizable;
phrase length varies with brightness. Mouse/touch magnifies nearby words,
**pinch/wheel zoom slows time**, and **Download PNG** saves the mosaic.
A built-in portrait is drawn in code, so it works with no photo. Photos are
processed **only on your device** and are never uploaded.

### ❄️ [I Love You Snow](i-love-you-snow.html)
“I love you” snowing gently in nine languages (আমি তোমাকে ভালোবাসি,
Je t'aime, Te amo, 愛してる, 사랑해, Ich liebe dich…) among thousands of
snowflakes over a moonlit night — pine silhouettes, snowy hills, and a
tiny cabin with a warm window. Words land in the snow, rest a while, then
melt away. Aurora ribbons ripple overhead, shooting stars streak by, heart
snowflakes drift down, chimney smoke curls from the cabin, and the snow
visibly piles up. Move to stir a gust, tap for a heart burst of sparkles;
**“Let it snow more”** thickens the snowfall.

### 🌌 [Our Universe](universe-multiverse.html)
A **Star Walk style sky map that zooms out to the multiverse**, built on
**real NASA / ESA / Hubble imagery** (public domain, in `assets/`, ~2.4 MB
total, preloaded with a progress screen). At the Earth stage you look
around a living night sky: drag to pan with a **compass strip**, named
bright stars (Sirius, Vega, Betelgeuse, Polaris…) with diffraction spikes,
**constellation lines and names** (Orion, Ursa Major, Cassiopeia,
Scorpius, Leo, Cygnus, Taurus), the Milky Way band, twilight horizon,
optional celestial **grid**, and a **sky-time slider** that rotates the
whole sky through the night. Tap any star or constellation for its story.
Then pinch / slide / press **▶ Journey** to zoom out through the
**solar system** (photoreal NASA planet discs — Apollo Earth, Juno
Jupiter, Cassini Saturn with its rings), the **Milky Way** (Whirlpool
galaxy photo, our Sun marked "you are here"), the **Local Group** (real
Andromeda and Triangulum photos), the **observable universe** (Hubble
Deep Field with a cosmic-web overlay), and finally the **multiverse** —
photographic galaxy bubbles, ours highlighted; tap a bubble for a ripple
and chime. Entering each stage **slows the journey** and slides in a fact
card with a "did you know" line. Clean bottom dock: scale name/size,
− slider +, sky time, Journey, music, grid, volume.
**Background music is generated live with WebAudio** (no audio files):
evolving pad chords, sparse pentatonic plucks, a sub drone that grows
grander as you zoom out.

## How to run

- **Just open it:** double-click any `.html` file. No build step, no npm —
  pure canvas 2D + vanilla JavaScript, system fonts. (Our Universe loads
  its NASA photos from the local `assets/` folder, so keep them together.)
- **GitHub Pages:** this folder is a ready-to-publish Pages site.
  `index.html` is the landing page linking all five pieces. Enable Pages
  on the repo (Settings → Pages → deploy from branch, root) and it goes live.
- Works on phone and desktop; touch supported; particle counts and pixel
  ratio are capped for smooth 60 fps; `prefers-reduced-motion` is respected.

## Recording for reels 🎬

1. Open the piece full-screen on your phone (portrait orientation).
2. The compositions are centred, so a **9:16 crop** (1080×1920) keeps the
   subject, title, and button in frame.
3. Screen-record, then tap the action button on camera:
   *Release the spores* / *Bloom again* / drag across the portrait.
4. Trim the first half-second, add your music, export.

Tip: record the flower piece from a fresh load so the gather → bud → bloom
sequence plays from the beginning, or tap “Bloom again” to restart it.

## Credits

Original work by **BenCraft-IO**, inspired by creative coding.
Universe imagery: **NASA / ESA / Hubble** (public domain) — Apollo 17,
Suomi NPP, SDO, MESSENGER, Magellan, Hubble, Juno, Cassini, Voyager,
GALEX/Spitzer. Venus and Mercury discs are warm-tinted from NASA
grayscale/UV frames for a natural look.

Two curious minds, endless possibilities. 🥹✨

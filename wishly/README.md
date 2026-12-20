# Wishly 💌

Make a beautiful, personal wish page — for a birthday, someone you love,
Eid, a thank-you, or just because — and send it as **one single HTML file**
that opens anywhere, offline, forever. No account, no server, no tracking.

Made by **BenCraft-IO**.

## What it does

- Pick an occasion (birthday, love, friendship, anniversary, Eid,
  congratulations, thank-you, good luck) and a theme.
- Write a headline and message, add little note cards, photos, and a
  hidden surprise message behind a 🎁 button.
- Choose floating hearts, petals, or stars, an envelope opening intro,
  and **generated background music that sounds different for every
  category, theme and occasion** — warm piano pads for Love, a bright
  music box for Birthday, romantic strings for Anniversary, gentle
  hijaz-flavoured plucks for Eid, calm lo-fi chords for Work, a slow
  lullaby for Good Night, koto-like plucks for Sakura, a deep synth
  drone for Cosmic, a vinyl waltz for Vintage Letter, harp arpeggios
  for Elegant Floral, and more (15 category moods + 6 theme moods +
  8 occasion moods; a card blends its theme's instrument with its
  occasion's harmony, or pick theme-only / occasion-only). Preview
  category music in the wish generator and card music in the creator,
  with a volume slider. Music is synthesized live with WebAudio — no
  audio files, nothing stored — and only starts when the visitor taps
  play (never autoplays). Exported greetings embed the music engine
  and that card's mood, with play/pause + volume controls.
- Export downloads one standalone `.html` file: all CSS, JS, and photos
  are embedded inside it. Send it on WhatsApp, Telegram, email — it just
  opens in any browser. It makes **zero network requests**.
- Your draft auto-saves in the browser (text in `localStorage`, photos in
  IndexedDB), so closing the tab doesn't lose your work. Nothing ever
  leaves your device until you send the file yourself. Photos are site
  data, so clearing browser cache/history does **not** remove them —
  use the ✕ on a photo, **Remove all photos**, or **🧹 Reset
  everything** inside Wishly (deletes draft, notes, photos, theme and
  settings, and removes the whole Wishly database from the browser).
- **🔒 Privacy mode** ("Don't save my draft"): session-only — Wishly
  writes nothing to `localStorage` or IndexedDB at all, deletes any
  previously saved copies, and your work vanishes when the tab closes.
- Fun tools: **🎲 category random wish generator** — 15 categories
  (Love, Birthday, Anniversary, Friendship, Work & Career, Eid,
  Congratulations, Thank You, Good Luck, Get Well, New Year,
  Apology/Sorry, Miss You, Good Morning, Good Night), each with
  8+ English and 5+ বাংলা wishes; English / বাংলা / Both toggle,
  copy, use-in-card, and ♡ favourite wishes (saved on-device only,
  memory-only in privacy mode, wiped by Reset). The original
  one-tap occasion wish buttons still work too. Plus a sticker row
  that inserts at your cursor, an autosave
  indicator, a confetti celebration on download, and keyboard
  shortcuts (`Ctrl/⌘+S` download, `Ctrl/⌘+Enter` fullscreen preview).
- Friendly **4-step creator** (1 Occasion & Theme → 2 Words →
  3 Photos & Notes → 4 Preview & Share) with progress indicator,
  large touch targets, and a sticky Preview/Download bar on mobile —
  in a vibrant deep-plum/violet + coral + teal palette.

## Themes

| Theme | Tier | Feel |
|---|---|---|
| 💗 Dreamy Love | Free | Soft pinks, floating hearts |
| 🎂 Birthday Bash | Free | Warm confetti colours |
| ✉️ Vintage Letter | Free | Aged paper, sepia ink |
| 🌸 Sakura | Free | Cherry-blossom petals |
| ✨ Cosmic | Premium | Deep-space night sky, stars |
| 🌿 Elegant Floral | Premium | Botanical green & gold |

## Run it

Pure vanilla HTML/CSS/JS, no dependencies, no build step.

```bash
# from this folder — any static server works, or just open index.html
python3 -m http.server 8000
# then visit http://localhost:8000
```

> Opening `index.html` directly from disk also works in most browsers;
> a local server is recommended so IndexedDB photo storage is reliable.

## Project structure

```
wishly/
├── index.html        # app shell
├── css/              # app styles
├── js/
│   ├── app.js        # editor UI logic
│   ├── themes.js     # WishlyThemes — 6 themes + 8 occasions
│   ├── wishes.js     # WishlyWishes — 15-category random wish bank (EN + বাংলা)
│   ├── music.js      # WishlyMusic — generated WebAudio moods per category/theme/occasion
│   ├── storage.js    # WishlyStorage — draft + photo persistence
│   └── export.js     # WishlyExport — standalone HTML generator
└── assets/           # SVG placeholders / artwork
```

### Module APIs

```js
// themes.js
WishlyThemes.THEMES            // [{id,name,free,premium,occasions,colors,font,particle,description,emoji}]
WishlyThemes.OCCASIONS         // [{id,label,emoji,defaultHeadline,defaultMessage}]
WishlyThemes.getTheme(id)      // theme object (falls back to first theme)
WishlyThemes.getOccasion(id)   // occasion object (falls back to first occasion)

// storage.js
WishlyStorage.saveDraft(state)           // localStorage 'wishly-draft-v1', images stripped
WishlyStorage.loadDraft()                // -> state | null
await WishlyStorage.clearDraft()        // deletes draft text AND IndexedDB photos
await WishlyStorage.resetAll()          // EVERYTHING: draft+settings+photos+database deleted
WishlyStorage.setSessionOnly(true)      // privacy mode: no storage writes at all
await WishlyStorage.saveImage(id, blobOrDataUrl)  // IndexedDB 'wishly-db' / 'images'
await WishlyStorage.getImages()                   // -> [{id, dataUrl}]
await WishlyStorage.deleteImage(id)
await WishlyStorage.clearImages()

// music.js
WishlyMusic.getCategoryMood('love')              // mood config for a wish category
WishlyMusic.getThemeMood('sakura')               // mood config for a theme
WishlyMusic.getOccasionMood('eid')               // mood config for an occasion
WishlyMusic.resolveCardMood('sakura', 'eid')     // blended card mood ('auto'|'theme'|'occasion')
WishlyMusic.player.toggle(mood, {source:'card', volume:0.7})  // shared player, user-tap only
WishlyMusic.player.setVolume(0.5)
WishlyMusic.standaloneScript(mood, 0.7)          // embeddable engine+mood for exports

// export.js
WishlyExport.buildStandaloneHTML(state, images)   // -> complete standalone HTML string
WishlyExport.downloadHTML(state, images, 'for-you.html')
```

Export state shape:

```js
{
  occasion: 'birthday', themeId: 'dreamy-love',
  recipient: 'Aisha', sender: 'Ben',
  headline: 'Happy Birthday!', message: '...',
  notes: [{ title: 'One thing', text: '...' }],
  colors: { accent: '#e75480', bg: '#fff0f5' },   // optional overrides
  animations: { hearts: true, petals: false, stars: false, envelope: true },
  music: true, musicVolume: 0.7, musicMode: 'auto', // 'auto' | 'theme' | 'occasion'
  secret: 'A hidden message behind the surprise button'
}
```

All user text is HTML-escaped in the export, colours/fonts are validated
before entering CSS, only `data:image/…` photos are embedded, and the
generated page respects `prefers-reduced-motion`.

## Privacy

Everything runs locally. Drafts and photos stay in your browser's storage
on your device; the exported file contains only what you put in it.
**🧹 Reset everything** removes all Wishly data from the browser, and
**🔒 privacy mode** prevents anything from being saved in the first place.

## License

MIT — see [LICENSE](LICENSE). © BenCraft-IO

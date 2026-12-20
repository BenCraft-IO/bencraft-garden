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
  and gentle generated ambient music (starts only when the visitor taps —
  never autoplays).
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
  music: true,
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

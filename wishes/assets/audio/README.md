# Background music 🎵

By default the page **generates** its ambient music live with WebAudio
(soft pad chords + music-box plucks in `js/main.js`) — no audio file needed,
and it never autoplays: it starts only when the visitor taps the Music button.

## Use your own song instead

1. Put your file here, e.g. `assets/audio/our-song.mp3`
   (MP3/AAC, ideally < 5 MB, loop-friendly).
2. In `js/main.js`, replace the generated-music section with a simple
   `<audio>` element approach:

```js
var song = new Audio("assets/audio/our-song.mp3");
song.loop = true;
// in the music button handler:
playing ? song.play() : song.pause();
```

Keep the visible play/pause button and never call `play()` before a user tap.
Only use music you have the rights to share.

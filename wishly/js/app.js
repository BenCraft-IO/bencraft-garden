/* Wishly by BenCraft-IO — creator app.
   Uses window.WishlyThemes / WishlyStorage / WishlyExport / WishlyMusic when present,
   with built-in fallbacks so the page never breaks if a module is missing. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- fallbacks (used only if themes.js is absent) ---------- */
  var FALLBACK_THEMES = [
    { id: 'dreamy-love', name: 'Dreamy Love', emoji: '💗', premium: false, description: 'Soft pinks, floating hearts and a tender glow for someone you adore.', colors: { accent: '#e5638c', bg: '#fdf0f4' } },
    { id: 'birthday', name: 'Birthday Bash', emoji: '🎂', premium: false, description: 'Confetti-bright and joyful — cake, candles and pure celebration.', colors: { accent: '#e8843c', bg: '#fff6ec' } },
    { id: 'vintage-letter', name: 'Vintage Letter', emoji: '✉️', premium: false, description: 'Aged paper, serif type and wax-seal romance, like a letter from long ago.', colors: { accent: '#9a6b3f', bg: '#f7efe0' } },
    { id: 'sakura', name: 'Sakura', emoji: '🌸', premium: false, description: 'Cherry-blossom petals drifting over a calm spring morning.', colors: { accent: '#d97ba6', bg: '#fdf3f7' } },
    { id: 'cosmic', name: 'Cosmic', emoji: '🌌', premium: true, description: 'A starlit galaxy greeting for wishes written in the stars.', colors: { accent: '#8b7cf0', bg: '#1d1b3a' } },
    { id: 'elegant-floral', name: 'Elegant Floral', emoji: '💐', premium: true, description: 'Refined blooms and gold accents for the most graceful occasions.', colors: { accent: '#b08a3c', bg: '#fdfaf2' } }
  ];
  var FALLBACK_OCCASIONS = [
    { id: 'birthday', name: 'Birthday', emoji: '🎂', headline: 'Happy Birthday!', message: 'Wishing you a day as wonderful as you are — and a year full of everything you hope for.' },
    { id: 'love', name: 'Love', emoji: '💗', headline: 'You Have My Heart', message: 'Every ordinary day feels a little more magical because you are in it.' },
    { id: 'friendship', name: 'Friendship', emoji: '🤝', headline: 'Grateful For You', message: 'Thank you for being the kind of friend who makes life brighter just by being in it.' },
    { id: 'anniversary', name: 'Anniversary', emoji: '💍', headline: 'Happy Anniversary', message: 'Another year of us — and I would choose you again in every lifetime.' },
    { id: 'eid', name: 'Eid', emoji: '🌙', headline: 'Eid Mubarak', message: 'May your Eid be filled with peace, blessings, good food and the people you love most.' },
    { id: 'congratulations', name: 'Congratulations', emoji: '🎉', headline: 'Congratulations!', message: 'You did it! So proud of you and everything this achievement represents.' },
    { id: 'thank-you', name: 'Thank You', emoji: '🙏', headline: 'Thank You', message: 'Words feel small, but please know how much your kindness meant to me.' },
    { id: 'good-luck', name: 'Good Luck', emoji: '🍀', headline: 'Good Luck!', message: 'You have got this. I believe in you — go show them what you can do.' }
  ];
  var COLOR_PRESETS = [
    { name: 'Blush pink', accent: '#e5638c', bg: '#fdf0f4' },
    { name: 'Lavender dream', accent: '#8b7cf0', bg: '#f2eefc' },
    { name: 'Peach cream', accent: '#e8843c', bg: '#fff6ec' },
    { name: 'Mint garden', accent: '#3d9d74', bg: '#eef8f2' },
    { name: 'Ocean calm', accent: '#3c7de8', bg: '#edf3fd' },
    { name: 'Golden hour', accent: '#b08a3c', bg: '#fdfaf2' },
    { name: 'Berry', accent: '#a03c7d', bg: '#faeef6' },
    { name: 'Vintage sepia', accent: '#9a6b3f', bg: '#f7efe0' }
  ];
  var MAX_IMAGES = 8;
  var STICKERS = ['💗','🌸','🎂','✨','🎁','🌙','🍀','💐','⭐','🎉','🕊️','🌈','🧸','🍰','💌','🔥'];
  /* Random wish bank lives in js/wishes.js (window.WishlyWishes):
     15 categories x English + Bangla, independent of card occasion. */
  var WISH_CATEGORIES = (window.WishlyWishes && window.WishlyWishes.CATEGORIES) || [];
  var FAV_WISH_KEY = 'wishly-favourite-wishes-v1';

  /* ---------- normalize theme / occasion data from WishlyThemes ---------- */
  function asArray(data) {
    if (!data) return null;
    if (Array.isArray(data)) return data;
    if (typeof data === 'object') {
      return Object.keys(data).map(function (k) {
        var v = data[k];
        if (v && typeof v === 'object' && !v.id) v = Object.assign({ id: k }, v);
        return v;
      }).filter(Boolean);
    }
    return null;
  }
  function isPremiumTheme(t) {
    return !!(t && (t.premium === true || t.isPremium === true || t.tier === 'premium' || t.access === 'premium'));
  }
  function themeColors(t) {
    var c = (t && (t.colors || t.palette)) || {};
    return {
      accent: c.accent || (t && t.accent) || '#e5638c',
      bg: c.bg || c.background || (t && t.bg) || '#fdf0f4'
    };
  }
  function normalizeTheme(raw) {
    var fb = FALLBACK_THEMES.filter(function (t) { return t.id === raw.id; })[0] || {};
    return {
      id: raw.id,
      name: raw.name || raw.title || fb.name || raw.id,
      emoji: raw.emoji || raw.icon || fb.emoji || '💌',
      description: raw.description || raw.desc || fb.description || '',
      premium: isPremiumTheme(raw) || (raw.premium === undefined && !!fb.premium),
      font: raw.font || null,
      colors: themeColors(raw.id && raw.colors ? raw : Object.assign({}, fb, raw))
    };
  }
  function normalizeOccasion(raw) {
    var fb = FALLBACK_OCCASIONS.filter(function (o) { return o.id === raw.id; })[0] || {};
    return {
      id: raw.id,
      name: raw.name || raw.label || raw.title || fb.name || raw.id,
      emoji: raw.emoji || raw.icon || fb.emoji || '✨',
      headline: raw.headline || raw.defaultHeadline || fb.headline || '',
      message: raw.message || raw.defaultMessage || fb.message || ''
    };
  }

  var THEMES = FALLBACK_THEMES.map(normalizeTheme);
  var OCCASIONS = FALLBACK_OCCASIONS.map(normalizeOccasion);
  try {
    if (window.WishlyThemes) {
      var tArr = asArray(window.WishlyThemes.THEMES);
      var oArr = asArray(window.WishlyThemes.OCCASIONS);
      if (tArr && tArr.length) THEMES = tArr.filter(function (t) { return t && t.id; }).map(normalizeTheme);
      if (oArr && oArr.length) OCCASIONS = oArr.filter(function (o) { return o && o.id; }).map(normalizeOccasion);
    }
  } catch (e) { /* fallbacks already in place */ }

  function getTheme(id) {
    try {
      if (window.WishlyThemes && typeof window.WishlyThemes.getTheme === 'function') {
        var t = window.WishlyThemes.getTheme(id);
        if (t) return normalizeTheme(t.id ? t : Object.assign({ id: id }, t));
      }
    } catch (e) { /* ignore */ }
    return THEMES.filter(function (t) { return t.id === id; })[0] || THEMES[0];
  }
  function getOccasion(id) {
    try {
      if (window.WishlyThemes && typeof window.WishlyThemes.getOccasion === 'function') {
        var o = window.WishlyThemes.getOccasion(id);
        if (o) return normalizeOccasion(o.id ? o : Object.assign({ id: id }, o));
      }
    } catch (e) { /* ignore */ }
    return OCCASIONS.filter(function (o) { return o.id === id; })[0] || OCCASIONS[0];
  }

  /* ---------- state ---------- */
  function defaultState() {
    var occ = getOccasion('birthday');
    var theme = getTheme('birthday');
    return {
      occasion: occ.id,
      themeId: theme.id,
      recipient: '',
      sender: '',
      headline: occ.headline,
      message: occ.message,
      notes: [{ title: 'A little note', text: 'You make the world softer just by being in it.' }],
      colors: { accent: theme.colors.accent, bg: theme.colors.bg },
      animations: { hearts: true, petals: false, stars: true, envelope: true },
      music: false,
      musicVolume: 0.7,
      musicMode: 'auto',
      secret: ''
    };
  }
  var state = defaultState();
  var images = []; // [{id, dataUrl, name}]
  var previewOpened = false;
  var previewSecretOpen = false;
  var overlaySecretOpen = false;
  var overlayOpened = false;
  var overlayThemeOverride = null;
  var lastFocus = null;
  var sessionOnly = false;      // privacy mode: nothing written to browser storage
  var lastWishKey = '';         // avoid repeating the same random wish
  var lastTextField = null;     // sticker insertion target
  var wishCategory = 'birthday'; // generator category (independent of occasion)
  var wishLang = 'en';           // 'en' | 'bn' | 'both'
  var currentWish = null;        // {category, lang, text, key}
  var favouriteWishes = [];      // [{category, lang, text}] — memory; persisted only outside privacy mode

  function mergeState(saved) {
    if (!saved || typeof saved !== 'object') return;
    var d = defaultState();
    var cap = function (v, fallback, max) {
      return typeof v === 'string' ? v.slice(0, max) : fallback;
    };
    var hex = function (v, fallback) {
      return (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v.trim())) ? v.trim() : fallback;
    };
    var anim = (saved.animations && typeof saved.animations === 'object') ? saved.animations : {};
    state = {
      occasion: OCCASIONS.some(function (o) { return o.id === saved.occasion; }) ? saved.occasion : d.occasion,
      themeId: THEMES.some(function (t) { return t.id === saved.themeId; }) ? saved.themeId : d.themeId,
      recipient: cap(saved.recipient, '', 60),
      sender: cap(saved.sender, '', 60),
      headline: cap(saved.headline, d.headline, 90),
      message: cap(saved.message, d.message, 1200),
      notes: Array.isArray(saved.notes) ? saved.notes.filter(Boolean).slice(0, 12).map(function (n) {
        return { title: String(n.title || '').slice(0, 60), text: String(n.text || '').slice(0, 400) };
      }) : d.notes,
      colors: {
        accent: hex(saved.colors && saved.colors.accent, d.colors.accent),
        bg: hex(saved.colors && saved.colors.bg, d.colors.bg)
      },
      animations: {
        hearts: anim.hearts == null ? d.animations.hearts : !!anim.hearts,
        petals: anim.petals == null ? d.animations.petals : !!anim.petals,
        stars: anim.stars == null ? d.animations.stars : !!anim.stars,
        envelope: anim.envelope == null ? d.animations.envelope : !!anim.envelope
      },
      music: !!saved.music,
      musicVolume: (typeof saved.musicVolume === 'number' && isFinite(saved.musicVolume))
        ? Math.min(1, Math.max(0, saved.musicVolume)) : d.musicVolume,
      musicMode: ['auto', 'theme', 'occasion'].indexOf(saved.musicMode) >= 0 ? saved.musicMode : 'auto',
      secret: typeof saved.secret === 'string' ? saved.secret.slice(0, 200) : ''
    };
  }

  /* ---------- small helpers ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 3400);
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function hexToRgba(hex, alpha) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return 'rgba(247,200,216,' + alpha + ')';
    var n = parseInt(m[1], 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
  }
  function isDark(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return false;
    var n = parseInt(m[1], 16);
    var lum = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
    return lum < 110;
  }
  function safeCall(fn, arg) {
    try { return Promise.resolve(fn(arg)); } catch (e) { return Promise.resolve(null); }
  }
  var storage = function () { return window.WishlyStorage || null; };
  var exporter = function () { return window.WishlyExport || null; };

  /* ---------- background decor ---------- */
  (function buildDecor() {
    if (reducedMotion) return;
    var wrap = $('bgDecor');
    var glyphs = ['♡', '✦', '✿', '♥', '✧'];
    var colors = ['#f3aec6', '#c9b8f5', '#f7c8d8', '#e9b44c'];
    for (var i = 0; i < 26; i++) {
      var s = el('span', null, glyphs[i % glyphs.length]);
      s.style.left = (Math.random() * 98) + 'vw';
      s.style.top = (55 + Math.random() * 60) + 'vh';
      s.style.fontSize = (12 + Math.random() * 20) + 'px';
      s.style.color = colors[i % colors.length];
      s.style.animationDuration = (16 + Math.random() * 22) + 's';
      s.style.animationDelay = (-Math.random() * 24) + 's';
      wrap.appendChild(s);
    }
  })();

  /* ---------- generated background music (js/music.js) ----------
     One shared player: generator category music and card theme/occasion
     music never overlap. Nothing autoplays; audio is generated live and
     never stored (privacy/reset only affect the volume/mode settings,
     which live in the draft like every other setting). */
  var musicPlayer = (window.WishlyMusic && window.WishlyMusic.player) || null;
  var cardMusicThemeId = null; // theme whose card mood is playing (overlay-safe)

  function categoryMood() {
    return window.WishlyMusic ? window.WishlyMusic.getCategoryMood(wishCategory) : null;
  }
  function cardMood(themeOverride) {
    return window.WishlyMusic
      ? window.WishlyMusic.resolveCardMood(themeOverride || state.themeId, state.occasion, state.musicMode)
      : null;
  }
  function isMusicPlaying(source, moodId) {
    return !!(musicPlayer && musicPlayer.isPlaying() &&
      musicPlayer.currentSource() === source &&
      (!moodId || (musicPlayer.currentMood() && musicPlayer.currentMood().id === moodId)));
  }
  function paintGreetingMusicBtn(btn, mood) {
    var playing = isMusicPlaying('card', mood && mood.id);
    btn.classList.toggle('playing', playing);
    btn.textContent = playing ? '⏸️' : '🎵';
    btn.setAttribute('aria-pressed', String(playing));
    btn.setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' card music' +
      (mood ? ' — ' + mood.label : ''));
    btn.title = mood ? mood.label + ' — ' + mood.description : 'Card music';
  }
  function syncMusicUI() {
    var catMood = categoryMood();
    var cMood = cardMood();
    var wishBtn = $('wishMusicBtn');
    if (wishBtn && catMood) {
      var wishPlaying = isMusicPlaying('generator', catMood.id);
      var meta = wishCategoryMeta(wishCategory);
      wishBtn.textContent = wishPlaying
        ? '⏸ Pause ' + meta.label + ' music'
        : '▶ Play ' + meta.label + ' music';
      wishBtn.setAttribute('aria-pressed', String(wishPlaying));
      var wishMoodEl = $('wishMusicMood');
      if (wishMoodEl) wishMoodEl.textContent = '🎼 ' + catMood.label + ' — ' + catMood.description;
    }
    var cardBtn = $('cardMusicBtn');
    if (cardBtn && cMood) {
      var cardPlaying = isMusicPlaying('card');
      cardBtn.textContent = cardPlaying ? '⏸ Pause card music' : '▶ Preview card music';
      cardBtn.setAttribute('aria-pressed', String(cardPlaying));
      var cardMoodEl = $('cardMusicMood');
      if (cardMoodEl) cardMoodEl.textContent = '🎼 ' + cMood.label + ' — ' + cMood.description;
    }
    var modeSel = $('musicModeSelect');
    if (modeSel && modeSel.value !== state.musicMode) modeSel.value = state.musicMode;
    ['wishMusicVolume', 'cardMusicVolume'].forEach(function (id) {
      var slider = $(id);
      if (slider && document.activeElement !== slider) {
        slider.value = String(Math.round(state.musicVolume * 100));
      }
    });
    document.querySelectorAll('.g-music').forEach(function (btn) {
      paintGreetingMusicBtn(btn, { id: btn.dataset.moodId, label: btn.dataset.moodLabel,
        description: btn.dataset.moodDescription });
    });
  }
  function toggleMusic(source, mood, themeId) {
    if (!musicPlayer || !mood) { toast('🎵 Music is unavailable right now.'); return; }
    if (musicPlayer.supported && !musicPlayer.supported()) {
      toast('🎵 Music is not available in this browser.');
      return;
    }
    if (source === 'card') cardMusicThemeId = themeId || state.themeId;
    musicPlayer.toggle(mood, { source: source, volume: state.musicVolume });
    syncMusicUI();
  }
  function setMusicVolume(v) {
    var n = Number(v);
    state.musicVolume = isFinite(n) ? Math.min(1, Math.max(0, n)) : 0.7;
    if (musicPlayer) musicPlayer.setVolume(state.musicVolume);
    syncMusicUI();
    scheduleSave(); // a setting like any other; gated by privacy mode
  }
  /* Theme/occasion/mode changed while card music plays: follow along. */
  function refreshPlayingCardMood() {
    if (!isMusicPlaying('card')) return;
    var desired = cardMood(cardMusicThemeId);
    if (desired && musicPlayer.currentMood() && musicPlayer.currentMood().id !== desired.id) {
      musicPlayer.play(desired, { source: 'card', volume: state.musicVolume });
    }
  }
  if (musicPlayer && musicPlayer.onStateChange) {
    musicPlayer.onStateChange(function () { syncMusicUI(); });
  }

  /* ---------- greeting renderer (mirrors export) ---------- */
  function makeParticles(anim) {
    var wrap = el('div', 'g-particles');
    wrap.setAttribute('aria-hidden', 'true');
    if (reducedMotion) return wrap;
    var sets = [];
    if (anim.hearts) sets.push({ cls: 'heart', glyphs: ['♥', '♡'], n: 14 });
    if (anim.petals) sets.push({ cls: 'petal', glyphs: ['❀', '✿', '🌸'], n: 14 });
    if (anim.stars) sets.push({ cls: 'star', glyphs: ['✦', '✧', '⋆'], n: 18 });
    sets.forEach(function (set) {
      for (var i = 0; i < set.n; i++) {
        var p = el('span', 'g-particle ' + set.cls, set.glyphs[i % set.glyphs.length]);
        p.style.left = (Math.random() * 96) + '%';
        p.style.top = set.cls === 'star' ? (Math.random() * 92) + '%' : (58 + Math.random() * 42) + '%';
        p.style.fontSize = (11 + Math.random() * 17) + 'px';
        p.style.animationDuration = (set.cls === 'star' ? 1.8 + Math.random() * 2.4 : 6 + Math.random() * 7) + 's';
        p.style.animationDelay = (-Math.random() * 8) + 's';
        wrap.appendChild(p);
      }
    });
    return wrap;
  }

  function burst(host) {
    if (reducedMotion) return;
    var b = el('div', 'g-burst');
    b.setAttribute('aria-hidden', 'true');
    var glyphs = ['♥', '✦', '❀', '♡', '✧'];
    for (var i = 0; i < 22; i++) {
      var s = el('span', null, glyphs[i % glyphs.length]);
      var ang = (i / 22) * Math.PI * 2, dist = 90 + Math.random() * 130;
      s.style.setProperty('--bx', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--by', Math.sin(ang) * dist - 60 + 'px');
      s.style.setProperty('--br', (Math.random() * 260 - 130) + 'deg');
      s.style.color = ['#e5638c', '#b79ced', '#e9b44c', '#f3aec6'][i % 4];
      s.style.fontSize = (13 + Math.random() * 15) + 'px';
      b.appendChild(s);
    }
    host.appendChild(b);
    setTimeout(function () { b.remove(); }, 1100);
  }

  function renderGreeting(container, opts) {
    opts = opts || {};
    var theme = opts.themeOverride ? getTheme(opts.themeOverride) : getTheme(state.themeId);
    var colors = opts.themeOverride ? theme.colors : state.colors;
    var occ = getOccasion(state.occasion);
    var dark = isDark(colors.bg);

    container.innerHTML = '';
    container.style.overflow = (state.animations.envelope && !opts.opened) ? 'hidden' : '';
    var g = el('div', 'greeting');
    g.style.setProperty('--g-bg', colors.bg);
    g.style.setProperty('--g-accent', colors.accent);
    g.style.setProperty('--g-accent-soft', hexToRgba(colors.accent, 0.45));
    g.style.setProperty('--g-glow', hexToRgba(colors.accent, 0.35));
    g.style.setProperty('--g-glow2', hexToRgba(colors.accent, 0.2));
    g.style.setProperty('--g-env', hexToRgba(colors.accent, 0.12));
    g.style.setProperty('--g-ink', dark ? '#f5eefc' : '#4a3345');
    g.style.setProperty('--g-soft', dark ? '#cbb8e8' : '#7a5f72');
    g.style.background = colors.bg;
    g.style.color = dark ? '#f5eefc' : '#4a3345';
    if (theme.font) {
      if (theme.font.heading) g.style.setProperty('--g-font-heading', theme.font.heading);
      if (theme.font.body) g.style.setProperty('--g-font-body', theme.font.body);
      if (theme.font.hand) g.style.setProperty('--g-font-hand', theme.font.hand);
    }

    g.appendChild(makeParticles(state.animations));

    if (state.music) {
      var mood = cardMood(theme.id);
      var musicBtn = el('button', 'g-music', '🎵');
      musicBtn.type = 'button';
      if (mood) {
        musicBtn.dataset.moodId = mood.id;
        musicBtn.dataset.moodLabel = mood.label;
        musicBtn.dataset.moodDescription = mood.description;
      }
      paintGreetingMusicBtn(musicBtn, mood);
      musicBtn.addEventListener('click', function () { toggleMusic('card', mood, theme.id); });
      g.appendChild(musicBtn);
    }

    g.appendChild(el('p', 'g-occasion', occ.emoji + ' ' + occ.name));
    g.appendChild(el('p', 'g-for', state.recipient.trim() ? 'For ' + state.recipient.trim() : 'For someone special'));
    g.appendChild(el('h3', 'g-headline', state.headline.trim() || occ.headline || 'A Wish For You'));
    g.appendChild(el('div', 'g-divider', '✦ ♡ ✦'));
    g.appendChild(el('p', 'g-message', state.message.trim() || 'Wishing you all the happiness in the world.'));

    if (images.length) {
      var imgWrap = el('div', 'g-images');
      images.forEach(function (img) {
        var im = document.createElement('img');
        im.src = img.dataUrl;
        im.alt = img.name ? 'Photo: ' + img.name : 'A photo in this greeting';
        im.loading = 'lazy';
        imgWrap.appendChild(im);
      });
      g.appendChild(imgWrap);
    }

    var notes = state.notes.filter(function (n) { return n && ((n.title || '').trim() || (n.text || '').trim()); });
    if (notes.length) {
      var notesWrap = el('div', 'g-notes');
      notes.forEach(function (n) {
        var card = el('article', 'g-note');
        if (dark) { card.style.background = 'rgba(255,255,255,.1)'; card.style.color = '#f5eefc'; }
        if ((n.title || '').trim()) card.appendChild(el('h4', null, n.title.trim()));
        if ((n.text || '').trim()) card.appendChild(el('p', null, n.text.trim()));
        notesWrap.appendChild(card);
      });
      g.appendChild(notesWrap);
    }

    var surpriseWrap = el('div', 'g-surprise');
    var surpriseBtn = el('button', 'btn btn-primary', '🎁 A surprise for you');
    surpriseBtn.type = 'button';
    var secretBox = el('div', 'g-secret');
    secretBox.hidden = !opts.secretOpened;
    if (opts.secretOpened) {
      secretBox.textContent = state.secret.trim() || '♡ You are loved more than you know. ♡';
      surpriseBtn.textContent = '💗 With all my heart';
    }
    if (dark) { secretBox.style.background = 'rgba(255,255,255,.12)'; secretBox.style.color = '#f5eefc'; }
    surpriseBtn.addEventListener('click', function () {
      burst(g);
      if (opts.onSecret) opts.onSecret();
      secretBox.textContent = state.secret.trim() || '♡ You are loved more than you know. ♡';
      secretBox.hidden = false;
      surpriseBtn.textContent = '💗 With all my heart';
    });
    surpriseWrap.appendChild(surpriseBtn);
    surpriseWrap.appendChild(secretBox);
    g.appendChild(surpriseWrap);

    g.appendChild(el('p', 'g-from', state.sender.trim() ? '— ' + state.sender.trim() : '— with love'));
    g.appendChild(el('p', 'g-watermark', 'Made with Wishly · BenCraft-IO'));

    if (state.animations.envelope && !opts.opened) {
      var wrap = el('div', 'g-envelope-wrap');
      wrap.appendChild(el('p', 'g-env-title', state.recipient.trim() ? 'For ' + state.recipient.trim() + ' 💌' : 'A wish for you 💌'));
      wrap.appendChild(el('p', 'g-env-sub', 'Someone made this just for you.'));
      var env = el('button', 'g-envelope');
      env.type = 'button';
      env.setAttribute('aria-label', 'Open the envelope');
      env.appendChild(el('span', 'fold-l'));
      env.appendChild(el('span', 'fold-r'));
      env.appendChild(el('span', 'flap'));
      env.appendChild(el('span', 'seal', '♡'));
      wrap.appendChild(env);
      wrap.appendChild(el('p', 'g-env-hint', 'Tap to open ✨'));
      env.addEventListener('click', function () {
        env.classList.add('opening');
        burst(g);
        setTimeout(function () {
          container.style.overflow = '';
          wrap.classList.add('opened');
          if (opts.onOpen) opts.onOpen();
          setTimeout(function () { wrap.remove(); }, 700);
        }, reducedMotion ? 0 : 420);
      });
      g.insertBefore(wrap, g.firstChild);
    }

    container.appendChild(g);
    return g;
  }

  function renderPreview() {
    renderGreeting($('phoneScreen'), {
      opened: previewOpened,
      secretOpened: previewSecretOpen,
      onOpen: function () { previewOpened = true; },
      onSecret: function () { previewSecretOpen = true; }
    });
  }
  function renderOverlay() {
    renderGreeting($('overlayStage'), {
      opened: overlayOpened,
      secretOpened: overlaySecretOpen,
      themeOverride: overlayThemeOverride,
      onOpen: function () { overlayOpened = true; },
      onSecret: function () { overlaySecretOpen = true; }
    });
  }

  /* ---------- landing builders ---------- */
  function buildOccasionChips() {
    var row = $('occasionChips');
    row.innerHTML = '';
    OCCASIONS.forEach(function (occ) {
      var chip = el('button', 'chip', occ.emoji + ' ' + occ.name);
      chip.type = 'button';
      chip.dataset.occasion = occ.id;
      chip.setAttribute('aria-pressed', String(state.occasion === occ.id));
      chip.addEventListener('click', function () {
        setOccasion(occ.id, true);
        document.getElementById('creator').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      });
      row.appendChild(chip);
    });
  }
  function syncChips() {
    Array.prototype.forEach.call($('occasionChips').children, function (chip) {
      chip.setAttribute('aria-pressed', String(chip.dataset.occasion === state.occasion));
    });
  }

  function swatchStyle(node, theme) {
    var c = theme.colors;
    node.style.background = 'linear-gradient(150deg,' + hexToRgba(c.accent, 0.28) + ',' + c.bg + ' 70%)';
    node.style.color = isDark(c.bg) ? '#f5eefc' : '#4a3345';
  }

  function buildGallery() {
    var grid = $('galleryGrid');
    grid.innerHTML = '';
    THEMES.forEach(function (theme) {
      var card = el('article', 'template-card');
      var sw = el('div', 'template-swatch');
      swatchStyle(sw, theme);
      var badge = el('span', 'badge ' + (theme.premium ? 'badge-premium' : 'badge-free'), theme.premium ? '👑 Premium' : 'Free');
      sw.appendChild(badge);
      sw.appendChild(el('span', 'sw-for', 'For someone special'));
      sw.appendChild(el('span', 'sw-emoji', theme.emoji));
      sw.appendChild(el('span', 'sw-headline', theme.name));
      ['✦', '♡', '✿'].forEach(function (glyph, gi) {
        sw.appendChild(el('span', 'sw-float f-' + 'abc'[gi], glyph));
      });
      card.appendChild(sw);

      var body = el('div', 'template-body');
      body.appendChild(el('h3', null, theme.name));
      body.appendChild(el('p', null, theme.description || 'A beautiful Wishly theme.'));
      var actions = el('div', 'template-actions');
      var previewBtn = el('button', 'btn btn-soft btn-sm', '👁 Preview');
      previewBtn.type = 'button';
      previewBtn.setAttribute('aria-label', 'Preview the ' + theme.name + ' theme');
      previewBtn.addEventListener('click', function () { openOverlay(theme.id); });
      actions.appendChild(previewBtn);
      if (theme.premium) {
        var soon = el('button', 'btn btn-ghost btn-sm', '👑 Coming soon');
        soon.type = 'button';
        soon.addEventListener('click', function () { openPremium(theme); });
        actions.appendChild(soon);
      } else {
        var useBtn = el('button', 'btn btn-primary btn-sm', 'Use this theme');
        useBtn.type = 'button';
        useBtn.addEventListener('click', function () {
          selectTheme(theme.id);
          document.getElementById('creator').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
          toast(theme.emoji + ' ' + theme.name + ' selected — make it yours!');
        });
        actions.appendChild(useBtn);
      }
      body.appendChild(actions);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  /* ---------- creator builders ---------- */
  function buildOccasionSelect() {
    var sel = $('occasionSelect');
    sel.innerHTML = '';
    OCCASIONS.forEach(function (occ) {
      var o = el('option', null, occ.emoji + ' ' + occ.name);
      o.value = occ.id;
      sel.appendChild(o);
    });
    sel.value = state.occasion;
  }

  function buildThemeGrid() {
    var grid = $('themeGrid');
    grid.innerHTML = '';
    THEMES.forEach(function (theme) {
      var card = el('button', 'theme-card');
      card.type = 'button';
      card.dataset.theme = theme.id;
      card.setAttribute('role', 'radio');
      card.setAttribute('aria-checked', String(state.themeId === theme.id));
      card.setAttribute('aria-label', theme.name + (theme.premium ? ' (premium, coming soon)' : ' (free)'));
      var check = el('span', 'theme-check', '✓');
      check.setAttribute('aria-hidden', 'true');
      card.appendChild(check);
      card.appendChild(el('span', 'badge ' + (theme.premium ? 'badge-premium' : 'badge-free'), theme.premium ? '👑 Premium' : 'Free'));
      var sw = el('span', 'theme-swatch', theme.emoji);
      sw.style.display = 'flex';
      swatchStyle(sw, theme);
      card.appendChild(sw);
      var meta = el('span', 'theme-meta');
      meta.style.display = 'block';
      meta.appendChild(el('strong', null, theme.name));
      meta.appendChild(el('small', null, theme.premium ? 'Preview in gallery' : 'Tap to use'));
      card.appendChild(meta);
      card.addEventListener('click', function () {
        if (theme.premium) { openPremium(theme); return; }
        selectTheme(theme.id);
      });
      grid.appendChild(card);
    });
  }
  function syncThemeGrid() {
    Array.prototype.forEach.call($('themeGrid').children, function (card) {
      card.setAttribute('aria-checked', String(card.dataset.theme === state.themeId));
    });
    var premiumSelected = getTheme(state.themeId).premium;
    $('premiumWarning').hidden = !premiumSelected;
    $('downloadBtn').disabled = premiumSelected;
    $('downloadBtn').textContent = premiumSelected ? '👑 Premium theme — export unavailable' : '⬇ Download greeting (HTML)';
  }

  function buildPresets() {
    var row = $('presetRow');
    row.innerHTML = '';
    COLOR_PRESETS.forEach(function (p) {
      var b = el('button', 'preset');
      b.type = 'button';
      b.title = p.name;
      b.setAttribute('aria-label', 'Color preset: ' + p.name);
      b.setAttribute('aria-pressed', String(state.colors.accent === p.accent && state.colors.bg === p.bg));
      b.style.background = 'linear-gradient(135deg,' + p.accent + ' 50%,' + p.bg + ' 50%)';
      b.addEventListener('click', function () {
        state.colors = { accent: p.accent, bg: p.bg };
        $('accentColor').value = p.accent;
        $('bgColor').value = p.bg;
        syncPresets(); update();
      });
      row.appendChild(b);
    });
  }
  function syncPresets() {
    Array.prototype.forEach.call($('presetRow').children, function (b, i) {
      var p = COLOR_PRESETS[i];
      b.setAttribute('aria-pressed', String(!!p && state.colors.accent === p.accent && state.colors.bg === p.bg));
    });
  }

  /* notes editor */
  function buildNotes() {
    var list = $('notesList');
    list.innerHTML = '';
    if (!state.notes.length) {
      list.appendChild(el('p', 'field-hint', 'No notes yet — add one below.'));
    }
    state.notes.forEach(function (note, idx) {
      var box = el('div', 'note-editor');
      var head = el('div', 'note-editor-head');
      head.appendChild(el('strong', null, 'Note ' + (idx + 1)));
      var tools = el('div', 'note-tools');
      var up = el('button', 'icon-btn', '↑');
      up.type = 'button'; up.disabled = idx === 0;
      up.setAttribute('aria-label', 'Move note ' + (idx + 1) + ' up');
      up.addEventListener('click', function () { moveNote(idx, -1); });
      var down = el('button', 'icon-btn', '↓');
      down.type = 'button'; down.disabled = idx === state.notes.length - 1;
      down.setAttribute('aria-label', 'Move note ' + (idx + 1) + ' down');
      down.addEventListener('click', function () { moveNote(idx, 1); });
      var del = el('button', 'icon-btn danger', '✕');
      del.type = 'button';
      del.setAttribute('aria-label', 'Remove note ' + (idx + 1));
      del.addEventListener('click', function () {
        if (idx < 0 || idx >= state.notes.length) return;
        state.notes.splice(idx, 1);
        buildNotes(); update();
      });
      tools.appendChild(up); tools.appendChild(down); tools.appendChild(del);
      head.appendChild(tools);
      box.appendChild(head);

      var titleField = el('label', 'field');
      titleField.appendChild(el('span', 'field-label', 'Note title'));
      var titleInput = el('input');
      titleInput.type = 'text'; titleInput.maxLength = 60;
      titleInput.placeholder = 'e.g. One thing I love';
      titleInput.value = note.title;
      titleInput.setAttribute('aria-label', 'Note ' + (idx + 1) + ' title');
      titleInput.addEventListener('input', function () { note.title = titleInput.value; update(); });
      titleField.appendChild(titleInput);
      box.appendChild(titleField);

      var textField = el('label', 'field');
      textField.appendChild(el('span', 'field-label', 'Note text'));
      var textInput = el('textarea');
      textInput.rows = 2; textInput.maxLength = 400;
      textInput.placeholder = 'Write the note…';
      textInput.value = note.text;
      textInput.setAttribute('aria-label', 'Note ' + (idx + 1) + ' text');
      textInput.addEventListener('input', function () { note.text = textInput.value; update(); });
      textField.appendChild(textInput);
      box.appendChild(textField);
      list.appendChild(box);
    });
  }
  function moveNote(idx, dir) {
    var j = idx + dir;
    if (idx < 0 || idx >= state.notes.length || j < 0 || j >= state.notes.length) return;
    var tmp = state.notes[idx];
    state.notes[idx] = state.notes[j];
    state.notes[j] = tmp;
    buildNotes(); update();
  }

  /* thumbnails */
  function buildThumbs() {
    var row = $('thumbRow');
    row.innerHTML = '';
    images.forEach(function (img, idx) {
      var t = el('div', 'thumb');
      var im = document.createElement('img');
      im.src = img.dataUrl;
      im.alt = img.name || ('Photo ' + (idx + 1));
      t.appendChild(im);
      var rm = el('button', null, '✕');
      rm.type = 'button';
      rm.title = 'Remove this photo';
      rm.setAttribute('aria-label', 'Remove photo ' + (idx + 1));
      rm.addEventListener('click', function () { removeImage(idx); });
      t.appendChild(rm);
      row.appendChild(t);
    });

    var removeAllBtn = $('removeAllPhotosBtn');
    if (removeAllBtn) removeAllBtn.hidden = images.length === 0;
    $('imageHint').textContent = images.length
      ? images.length + ' of ' + MAX_IMAGES + ' photos added — ' +
        (sessionOnly ? 'kept only in this tab, never saved (tap ✕ to remove).' : 'saved on this device with your draft (tap ✕ to remove).') +
        ' Embedded into your downloaded file.'
      : 'Up to ' + MAX_IMAGES + ' photos. They are embedded into your downloaded file.';
  }

  /* ---------- form <-> state ---------- */
  function syncForm() {
    $('occasionSelect').value = state.occasion;
    $('recipientInput').value = state.recipient;
    $('senderInput').value = state.sender;
    $('headlineInput').value = state.headline;
    $('messageInput').value = state.message;
    $('secretInput').value = state.secret;
    $('accentColor').value = state.colors.accent;
    $('bgColor').value = state.colors.bg;
    $('animHearts').checked = !!state.animations.hearts;
    $('animPetals').checked = !!state.animations.petals;
    $('animStars').checked = !!state.animations.stars;
    $('animEnvelope').checked = !!state.animations.envelope;
    $('musicToggle').checked = !!state.music;
    if ($('musicModeSelect')) $('musicModeSelect').value = state.musicMode;
    syncMusicUI();
    updateCharCount();
    syncChips(); syncThemeGrid(); syncPresets();
  }
  function updateCharCount() {
    $('messageCount').textContent = $('messageInput').value.length + ' / 1200';
  }

  function setOccasion(id, fromChip) {
    var prev = getOccasion(state.occasion);
    var next = getOccasion(id);
    state.occasion = next.id;
    /* Only replace headline/message if they still hold the previous defaults. */
    if (!state.headline.trim() || state.headline === prev.headline) state.headline = next.headline;
    if (!state.message.trim() || state.message === prev.message) state.message = next.message;
    $('occasionSelect').value = next.id;
    $('headlineInput').value = state.headline;
    $('messageInput').value = state.message;
    updateCharCount();
    syncChips();
    update();
    if (fromChip) toast(next.emoji + ' ' + next.name + ' it is — now make it personal.');
  }

  function selectTheme(id) {
    var theme = getTheme(id);
    state.themeId = theme.id;
    /* Card music follows the newly chosen theme (overlay previews keep
       their own theme until tapped, since selecting happens behind it). */
    if (isMusicPlaying('card')) cardMusicThemeId = theme.id;
    state.colors = { accent: theme.colors.accent, bg: theme.colors.bg };
    $('accentColor').value = state.colors.accent;
    $('bgColor').value = state.colors.bg;
    syncThemeGrid(); syncPresets();
    update();
  }

  /* ---------- autosave / restore ---------- */
  var saveTimer = null;
  function setSaveIndicator(mode, text) {
    var ind = $('saveIndicator');
    if (!ind) return;
    ind.className = 'save-indicator' + (mode ? ' ' + mode : '');
    ind.textContent = text;
  }
  function scheduleSave() {
    if (sessionOnly) { setSaveIndicator('private', '🔒 Session-only — nothing is being saved'); return; }
    setSaveIndicator('saving', '● Saving…');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveDraft, 450);
  }
  function saveDraft() {
    if (sessionOnly) return; // privacy mode: never write to browser storage
    var s = storage();
    var status = $('draftStatus');
    if (!s || typeof s.saveDraft !== 'function') {
      status.textContent = 'Draft autosave is unavailable in this browser session.';
      setSaveIndicator('', '⚠️ Autosave unavailable');
      return;
    }
    safeCall(s.saveDraft.bind(s), JSON.parse(JSON.stringify(state))).then(function () {
      var time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      status.textContent = '💾 Draft saved on this device · ' + time;
      setSaveIndicator('', '✓ Saved ' + time);
    });
  }
  function update() {
    refreshEmptyHints();
    renderPreview();
    if (!$('previewOverlay').hidden) renderOverlay();
    refreshPlayingCardMood();
    syncMusicUI();
    scheduleSave();
  }

  /* ---------- images ---------- */
  function resizeImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var max = 1200;
          var scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
          var w = Math.max(1, Math.round(img.naturalWidth * scale));
          var h = Math.max(1, Math.round(img.naturalHeight * scale));
          var canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          var ctx = canvas.getContext('2d');
          if (!/png|gif|webp/i.test(file.type)) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
          ctx.drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL(/png/i.test(file.type) ? 'image/png' : 'image/jpeg', 0.85));
        } catch (e) { URL.revokeObjectURL(url); reject(e); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('bad image')); };
      img.src = url;
    });
  }

  function normalizeImage(raw, idx) {
    if (!raw) return null;
    if (typeof raw === 'string') raw = { dataUrl: raw };
    var dataUrl = raw.dataUrl || raw.dataURL || raw.src || raw.url || '';
    if (!/^data:image\//i.test(dataUrl)) return null; // embedded only, never remote
    return { id: raw.id != null ? raw.id : 'img-' + idx, dataUrl: dataUrl, name: raw.name || '' };
  }

  function persistImage(img) {
    var s = storage();
    if (!s || typeof s.saveImage !== 'function') return Promise.resolve();
    var arg = s.saveImage.length >= 2 ? null : img.dataUrl;
    var p;
    try { p = Promise.resolve(s.saveImage.length >= 2 ? s.saveImage(img.id, img.dataUrl) : s.saveImage(arg)); }
    catch (e) { return Promise.resolve(); }
    return p.then(function (res) {
      if (res != null && typeof res !== 'object') img.id = res;
      else if (res && res.id != null) img.id = res.id;
    }).catch(function () { /* keep in-memory copy */ });
  }

  function handleFiles(fileList) {
    var files = Array.prototype.slice.call(fileList || []).filter(function (f) { return /^image\//.test(f.type); });
    if (!files.length) { toast('Please choose image files.'); return; }
    var room = MAX_IMAGES - images.length;
    if (room <= 0) { toast('You already have ' + MAX_IMAGES + ' photos — remove one to add another.'); return; }
    if (files.length > room) { toast('Only the first ' + room + ' photo(s) were added (max ' + MAX_IMAGES + ').'); files = files.slice(0, room); }
    var chain = Promise.resolve();
    var added = 0;
    files.forEach(function (file) {
      chain = chain.then(function () {
        return resizeImage(file).then(function (dataUrl) {
          var img = { id: 'img-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8), dataUrl: dataUrl, name: String(file.name || 'photo').replace(/\.[^.]+$/, '') };
          images.push(img);
          added++;
          return persistImage(img);
        }).catch(function () { toast('One photo could not be read and was skipped.'); });
      });
    });
    chain.then(function () {
      buildThumbs(); update();
      if (added) toast('🌷 ' + added + ' photo' + (added === 1 ? '' : 's') + ' added to your wish.');
    });
  }

  function removeImage(idx) {
    if (idx < 0 || idx >= images.length) return;
    var img = images[idx];
    images.splice(idx, 1);
    var s = storage();
    var done = (s && typeof s.deleteImage === 'function' && img)
      ? safeCall(s.deleteImage.bind(s), img.id) : Promise.resolve(true);
    buildThumbs(); update();
    done.then(function (ok) {
      toast(ok === false
        ? 'Photo removed from the preview, but this browser would not delete its saved copy — try Reset everything.'
        : '🗑️ Photo removed from this device.');
    });
  }

  function removeAllPhotos() {
    if (!images.length) return;
    images = [];
    var s = storage();
    var done = (s && typeof s.clearImages === 'function')
      ? safeCall(s.clearImages.bind(s)) : Promise.resolve(true);
    buildThumbs(); update();
    done.then(function (ok) {
      toast(ok === false
        ? 'Photos removed from the preview, but this browser would not delete the saved copies — try Reset everything.'
        : '🗑️ All photos removed from this device.');
    });
  }

  /* ---------- overlays & modal ---------- */
  function openOverlay(themeOverride) {
    lastFocus = document.activeElement;
    overlayThemeOverride = themeOverride || null;
    overlayOpened = false;
    overlaySecretOpen = false;
    var theme = getTheme(overlayThemeOverride || state.themeId);
    $('overlayTitle').textContent = theme.emoji + ' ' + theme.name + (theme.premium ? ' · Premium preview' : ' preview');
    $('previewOverlay').hidden = false;
    document.body.style.overflow = 'hidden';
    renderOverlay();
    $('overlayCloseBtn').focus();
  }
  function closeOverlay() {
    $('previewOverlay').hidden = true;
    overlayThemeOverride = null;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  var premiumTheme = null;
  function openPremium(theme) {
    premiumTheme = theme;
    lastFocus = document.activeElement;
    $('premiumTitle').textContent = theme.emoji + ' ' + theme.name + ' is premium';
    $('premiumModal').hidden = false;
    document.body.style.overflow = 'hidden';
    $('premiumCloseBtn').focus();
  }
  function closePremium() {
    $('premiumModal').hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- fun: celebration, random wishes, stickers ---------- */
  function celebrate() {
    if (reducedMotion) return;
    var wrap = el('div', 'celebration');
    wrap.setAttribute('aria-hidden', 'true');
    var glyphs = ['💗', '🎉', '✨', '🌸', '🎊', '⭐', '💌'];
    for (var i = 0; i < 42; i++) {
      var sp = el('span', null, glyphs[i % glyphs.length]);
      sp.style.left = (Math.random() * 98) + 'vw';
      sp.style.fontSize = (15 + Math.random() * 22) + 'px';
      sp.style.animationDuration = (1.7 + Math.random() * 1.6) + 's';
      sp.style.animationDelay = (Math.random() * 0.5) + 's';
      wrap.appendChild(sp);
    }
    document.body.appendChild(wrap);
    setTimeout(function () { wrap.remove(); }, 3900);
  }

  /* ---------- category random wish generator ---------- */
  function wishCategoryMeta(id) {
    if (window.WishlyWishes) return window.WishlyWishes.getCategory(id);
    return { id: id, label: id, bnLabel: id, emoji: '✨' };
  }
  function buildWishGenerator() {
    var wrap = $('wishCategoryChips');
    if (!wrap) return;
    wrap.innerHTML = '';
    if (!WISH_CATEGORIES.length) {
      wrap.appendChild(el('p', 'field-hint', 'Wish bank unavailable right now.'));
      return;
    }
    WISH_CATEGORIES.forEach(function (cat) {
      var b = el('button', 'wish-cat-chip', cat.emoji + ' ' + cat.label);
      b.type = 'button';
      b.dataset.wishCategory = cat.id;
      b.setAttribute('aria-pressed', String(wishCategory === cat.id));
      b.title = cat.label + ' · ' + cat.bnLabel;
      b.addEventListener('click', function () { selectWishCategory(cat.id); });
      wrap.appendChild(b);
    });
    syncWishGenerator();
    renderFavouriteWishes();
  }
  function selectWishCategory(id) {
    wishCategory = id;
    syncWishGenerator();
    if (isMusicPlaying('generator')) {
      var mood = categoryMood();
      if (mood) musicPlayer.play(mood, { source: 'generator', volume: state.musicVolume });
    }
    syncMusicUI();
  }
  function setWishLang(lang) {
    wishLang = (lang === 'bn' || lang === 'both') ? lang : 'en';
    syncWishGenerator();
  }
  function syncWishGenerator() {
    var wrap = $('wishCategoryChips');
    if (wrap) Array.prototype.forEach.call(wrap.children, function (chip) {
      if (chip.dataset) chip.setAttribute('aria-pressed', String(chip.dataset.wishCategory === wishCategory));
    });
    var toggle = $('wishLangToggle');
    if (toggle) Array.prototype.forEach.call(toggle.children, function (btn) {
      var active = btn.dataset.wishLang === wishLang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    var favBtn = $('wishFavBtn');
    if (favBtn) {
      var isFav = !!(currentWish && isFavouriteWish(currentWish));
      favBtn.textContent = isFav ? '♥ Favourited' : '♡ Favourite';
      favBtn.setAttribute('aria-pressed', String(isFav));
    }
  }
  function generateWish() {
    if (!window.WishlyWishes) { toast('🎲 Wish generator is unavailable right now.'); return null; }
    currentWish = window.WishlyWishes.pick(wishCategory, wishLang, lastWishKey);
    lastWishKey = currentWish.key;
    renderCurrentWish();
    burst($('phoneScreen'));
    return currentWish;
  }
  function renderCurrentWish() {
    var box = $('wishResult');
    if (!box) return;
    box.innerHTML = '';
    if (!currentWish) {
      box.appendChild(el('p', 'wish-result-empty', '✨ Your random wish will appear here. Tap Generate!'));
    } else {
      var meta = wishCategoryMeta(currentWish.category);
      var langName = currentWish.lang === 'bn' ? 'বাংলা' : currentWish.lang === 'both' ? 'English + বাংলা' : 'English';
      box.appendChild(el('p', 'wish-result-meta', meta.emoji + ' ' + meta.label + ' · ' + langName));
      currentWish.text.split('\n\n').forEach(function (para) {
        box.appendChild(el('p', 'wish-result-text', para));
      });
      box.classList.remove('wish-pop'); void box.offsetWidth; box.classList.add('wish-pop');
    }
    ['wishUseBtn', 'wishCopyBtn', 'wishFavBtn'].forEach(function (id) {
      var b = $(id); if (b) b.disabled = !currentWish;
    });
    syncWishGenerator();
  }
  function useWishInCard(wish) {
    var w = wish || currentWish;
    if (!w) { toast('🎲 Generate a wish first!'); return; }
    state.message = w.text.slice(0, 1200);
    $('messageInput').value = state.message;
    updateCharCount();
    update();
    burst($('phoneScreen'));
    toast('💌 Wish added to your card — edit it to make it yours.');
  }
  function copyWishText(text) {
    var done = function () { toast('⧉ Wish copied — paste it anywhere.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { legacyCopy(text, done); });
    } else legacyCopy(text, done);
  }
  function isFavouriteWish(w) {
    return favouriteWishes.some(function (f) { return f.text === w.text && f.category === w.category; });
  }
  function persistFavouriteWishes() {
    if (sessionOnly) return; // privacy mode: favourites live in memory only, never saved
    try { window.localStorage.setItem(FAV_WISH_KEY, JSON.stringify(favouriteWishes)); } catch (e) { /* storage unavailable */ }
  }
  function loadFavouriteWishes() {
    if (sessionOnly) return;
    try {
      var raw = window.localStorage.getItem(FAV_WISH_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        favouriteWishes = parsed.filter(function (f) {
          return f && typeof f.text === 'string' && f.text.trim();
        }).map(function (f) {
          return { category: String(f.category || 'love'), lang: String(f.lang || 'en'), text: f.text.slice(0, 1200) };
        }).slice(0, 50);
      }
    } catch (e) { favouriteWishes = []; }
  }
  function toggleFavouriteWish() {
    if (!currentWish) return;
    if (isFavouriteWish(currentWish)) {
      favouriteWishes = favouriteWishes.filter(function (f) {
        return !(f.text === currentWish.text && f.category === currentWish.category);
      });
      toast('♡ Removed from favourites.');
    } else {
      favouriteWishes.unshift({ category: currentWish.category, lang: currentWish.lang, text: currentWish.text });
      favouriteWishes = favouriteWishes.slice(0, 50);
      toast(sessionOnly ? '♥ Saved for this session only (privacy mode).' : '♥ Saved to your favourite wishes.');
    }
    persistFavouriteWishes();
    renderFavouriteWishes();
    syncWishGenerator();
  }
  function renderFavouriteWishes() {
    var list = $('wishFavList');
    if (!list) return;
    list.innerHTML = '';
    var empty = $('wishFavEmpty');
    if (empty) empty.hidden = favouriteWishes.length > 0;
    var count = $('wishFavCount');
    if (count) count.textContent = favouriteWishes.length ? '(' + favouriteWishes.length + ')' : '';
    favouriteWishes.forEach(function (fav, i) {
      var meta = wishCategoryMeta(fav.category);
      var li = el('li', 'wish-fav-item');
      li.appendChild(el('p', 'wish-result-meta', meta.emoji + ' ' + meta.label));
      fav.text.split('\n\n').forEach(function (para) { li.appendChild(el('p', 'wish-fav-text', para)); });
      var actions = el('div', 'wish-fav-actions');
      var use = el('button', 'btn btn-soft btn-sm', '💌 Use');
      use.type = 'button';
      use.addEventListener('click', function () { useWishInCard(fav); });
      var copy = el('button', 'btn btn-soft btn-sm', '⧉ Copy');
      copy.type = 'button';
      copy.addEventListener('click', function () { copyWishText(fav.text); });
      var remove = el('button', 'btn btn-danger-ghost btn-sm', '✕ Remove');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Remove this favourite wish');
      remove.addEventListener('click', function () {
        favouriteWishes.splice(i, 1);
        persistFavouriteWishes();
        renderFavouriteWishes();
        syncWishGenerator();
        toast('♡ Favourite removed.');
      });
      actions.appendChild(use); actions.appendChild(copy); actions.appendChild(remove);
      li.appendChild(actions);
      list.appendChild(li);
    });
  }

  /* Quick buttons kept from the original generator: one tap fills the
     card message with a wish for the current occasion. */
  function randomWish(lang) {
    var occasionToCategory = {
      birthday: 'birthday', love: 'love', friendship: 'friendship',
      anniversary: 'anniversary', eid: 'eid', congratulations: 'congratulations',
      'thank-you': 'thank-you', 'good-luck': 'good-luck'
    };
    selectWishCategory(occasionToCategory[state.occasion] || 'birthday');
    setWishLang(lang);
    var wish = generateWish();
    if (wish) useWishInCard(wish);
  }

  function buildStickers() {
    var row = $('stickerRow');
    if (!row) return;
    row.innerHTML = '';
    STICKERS.forEach(function (sticker) {
      var b = el('button', 'sticker-btn', sticker);
      b.type = 'button';
      b.title = 'Insert ' + sticker;
      b.setAttribute('aria-label', 'Insert sticker ' + sticker + ' into your message');
      b.addEventListener('click', function () { insertSticker(sticker); });
      row.appendChild(b);
    });
  }
  function insertSticker(sticker) {
    var field = (lastTextField && document.contains(lastTextField)) ? lastTextField : $('messageInput');
    var start = field.selectionStart != null ? field.selectionStart : field.value.length;
    var end = field.selectionEnd != null ? field.selectionEnd : field.value.length;
    var max = field.maxLength > 0 ? field.maxLength : Infinity;
    var next = (field.value.slice(0, start) + sticker + field.value.slice(end)).slice(0, max);
    field.value = next;
    field.focus();
    var pos = Math.min(start + sticker.length, next.length);
    try { field.setSelectionRange(pos, pos); } catch (e) { /* noop */ }
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /* ---------- export / share / copy ---------- */
  function exportImages() {
    return images.map(function (i) { return { id: i.id, dataUrl: i.dataUrl, name: i.name }; });
  }
  function filename() {
    var base = (state.recipient.trim() || getOccasion(state.occasion).name || 'wish')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'wish';
    return 'wishly-' + base + '.html';
  }
  function guardExport(quiet) {
    if (getTheme(state.themeId).premium) {
      if (!quiet) toast('👑 Premium themes can\'t be exported yet — pick a free theme to download.');
      return false;
    }
    return true;
  }
  function download() {
    if (!guardExport()) return;
    var ex = exporter();
    if (!ex || typeof ex.downloadHTML !== 'function') {
      toast('Download is unavailable right now — the export module didn\'t load. Your draft is safe.');
      return;
    }
    try {
      var res = ex.downloadHTML(JSON.parse(JSON.stringify(state)), exportImages(), filename());
      Promise.resolve(res).then(function () {
        celebrate();
        toast('🎉 Downloaded! Send the file to ' + (state.recipient.trim() || 'them') + ' anywhere.');
      }).catch(function () { toast('Something went wrong creating the file. Please try again.'); });
    } catch (e) { toast('Something went wrong creating the file. Please try again.'); }
  }

  function shareText() {
    var lines = [];
    if (state.headline.trim()) lines.push(state.headline.trim());
    if (state.recipient.trim()) lines.push('For ' + state.recipient.trim());
    if (state.message.trim()) lines.push(state.message.trim());
    if (state.sender.trim()) lines.push('— ' + state.sender.trim());
    lines.push('(Made with Wishly by BenCraft-IO)');
    return lines.join('\n');
  }

  function share() {
    var title = state.headline.trim() || 'A wish for you';
    var ex = exporter();
    var tryFileShare = function () {
      if (!guardExport(true) || !ex || typeof ex.buildStandaloneHTML !== 'function' ||
          !navigator.share || !navigator.canShare || typeof File === 'undefined') return Promise.resolve(false);
      try {
        return Promise.resolve(ex.buildStandaloneHTML(JSON.parse(JSON.stringify(state)), exportImages()))
          .then(function (html) {
            if (typeof html !== 'string' || !html) return false;
            var file = new File([html], filename(), { type: 'text/html' });
            if (!navigator.canShare({ files: [file] })) return false;
            return navigator.share({ title: title, text: shareText(), files: [file] }).then(function () { return true; });
          }).catch(function (e) { return e && e.name === 'AbortError' ? true : false; });
      } catch (e) { return Promise.resolve(false); }
    };
    tryFileShare().then(function (done) {
      if (done) return;
      if (navigator.share) {
        navigator.share({ title: title, text: shareText() }).catch(function (e) {
          if (!e || e.name !== 'AbortError') copyMessage();
        });
      } else {
        copyMessage();
        toast('Sharing isn\'t supported here, so we copied the message instead. Download the file to send the full greeting.');
      }
    });
  }

  function copyMessage() {
    var text = shareText();
    var done = function () { toast('⧉ Message copied — paste it anywhere.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { legacyCopy(text, done); });
    } else legacyCopy(text, done);
  }
  function legacyCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var copied = false;
    try { copied = document.execCommand('copy'); } catch (e) { copied = false; }
    if (copied) done();
    else toast('Copy didn\'t work here — select the message text manually.');
    ta.remove();
  }

  /* ---------- reset everything + privacy mode ---------- */
  function hideSavedDraftBanner() {
    var banner = $('savedDraftBanner');
    if (banner) banner.hidden = true;
  }
  function showSavedDraftBanner(photoCount) {
    var banner = $('savedDraftBanner');
    var text = $('savedDraftBannerText');
    if (!banner || !text) return;
    var photos = photoCount
      ? photoCount + ' photo' + (photoCount === 1 ? '' : 's')
      : 'no photos';
    text.innerHTML = '<strong>💾 Saved draft found (' + photos + ')</strong> — ' +
      'continue where you left off, or reset everything and delete it from this browser.';
    banner.hidden = false;
  }
  function continueSavedDraft() {
    hideSavedDraftBanner();
    var creator = $('creator');
    if (creator) creator.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    toast('💾 Continuing your saved draft.');
  }
  function openReset() {
    lastFocus = document.activeElement;
    $('resetModal').hidden = false;
    document.body.style.overflow = 'hidden';
    $('resetConfirmBtn').focus();
  }
  function closeReset() {
    $('resetModal').hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function resetEverything() {
    closeReset();
    if (!$('previewOverlay').hidden) closeOverlay();
    if (!$('premiumModal').hidden) closePremium();
    document.body.style.overflow = '';
    previewSecretOpen = false;
    overlaySecretOpen = false;
    hideSavedDraftBanner();
    clearTimeout(saveTimer); // a pending autosave must not resurrect the draft
    state = defaultState();
    images = [];
    previewOpened = false;
    overlayOpened = false;
    lastWishKey = '';
    currentWish = null;
    favouriteWishes = [];
    try { window.localStorage.removeItem(FAV_WISH_KEY); } catch (e) { /* noop */ }
    renderCurrentWish();
    renderFavouriteWishes();
    if (musicPlayer) musicPlayer.pause();
    cardMusicThemeId = null;
    var s = storage();
    var job;
    if (s && typeof s.resetAll === 'function') job = safeCall(s.resetAll.bind(s));
    else if (s && typeof s.clearDraft === 'function') job = safeCall(s.clearDraft.bind(s));
    else job = Promise.resolve(true);
    buildNotes(); buildThumbs(); syncForm(); renderPreview(); goToStep(1, false);
    $('draftStatus').textContent = sessionOnly
      ? '🧹 Reset done. Privacy mode is still on — nothing will be saved.'
      : '🧹 Reset done — a fresh canvas. Nothing is saved until you start typing.';
    setSaveIndicator(sessionOnly ? 'private' : '',
      sessionOnly ? '🔒 Session-only — nothing is being saved' : '💾 Autosave on');
    Promise.resolve(job).then(function (ok) {
      toast(ok === false
        ? 'Reset done, but this browser would not delete some saved data — clear site data for this page in browser settings.'
        : '🧹 Everything reset — no data saved in this browser.');
    });
  }

  function setPrivacyMode(on) {
    sessionOnly = !!on;
    var s = storage();
    if (s && typeof s.setSessionOnly === 'function') s.setSessionOnly(sessionOnly);
    clearTimeout(saveTimer);
    if (sessionOnly) {
      hideSavedDraftBanner();
      /* Favourite wishes: delete the saved copy, keep the list in memory only. */
      try { window.localStorage.removeItem(FAV_WISH_KEY); } catch (e) { /* noop */ }
      /* Delete already-saved copies, keep current work in memory only. */
      var sessionImages = images.slice();
      var job = (s && typeof s.clearPersisted === 'function')
        ? safeCall(s.clearPersisted.bind(s)) : Promise.resolve(true);
      Promise.resolve(job).then(function () {
        sessionImages.forEach(function (img) { persistImage(img); }); // memory-only now
        buildThumbs();
      });
      setSaveIndicator('private', '🔒 Session-only — nothing is being saved');
      $('draftStatus').textContent = '🔒 Privacy mode on: your draft and photos live only in this tab and vanish when you close it. Previously saved copies were deleted.';
      toast('🔒 Privacy mode on — nothing will be saved in this browser.');
    } else {
      setSaveIndicator('saving', '● Saving…');
      $('draftStatus').textContent = 'Autosave is back on — your draft will be saved on this device.';
      images.forEach(function (img) { persistImage(img); });
      saveDraft();
      persistFavouriteWishes();
      toast('💾 Autosave back on.');
    }
    buildThumbs();
  }


  /* ---------- step-by-step wizard ---------- */
  var currentStep = 1;
  var STEP_TEXT = [
    'Step 1 of 4 — pick an occasion and a theme you love.',
    'Step 2 of 4 — write your words. A random wish or sticker can help!',
    'Step 3 of 4 — add notes, photos, colours and a little magic.',
    'Step 4 of 4 — preview it, then download or share your greeting.'
  ];
  function goToStep(n, focusPanel) {
    currentStep = Math.min(4, Math.max(1, n));
    var layout = $('creatorLayout');
    if (layout) layout.setAttribute('data-step', String(currentStep));
    document.querySelectorAll('#creatorForm [data-step]').forEach(function (panel) {
      var mine = Number(panel.getAttribute('data-step')) === currentStep;
      panel.hidden = !mine;
      if (mine) { panel.classList.remove('step-enter'); void panel.offsetWidth; panel.classList.add('step-enter'); }
    });
    document.querySelectorAll('.wizard-step').forEach(function (btn) {
      var step = Number(btn.getAttribute('data-goto-step'));
      btn.classList.toggle('is-current', step === currentStep);
      btn.classList.toggle('is-done', step < currentStep);
      if (step === currentStep) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
      var dot = btn.querySelector('.wizard-dot');
      if (dot) dot.textContent = step < currentStep ? '✓' : String(step);
    });
    var fill = $('wizardBarFill');
    if (fill) fill.style.width = (currentStep / 4 * 100) + '%';
    var status = $('wizardStatus');
    if (status) status.textContent = STEP_TEXT[currentStep - 1];
    var count = $('wizardNavCount');
    if (count) count.textContent = 'Step ' + currentStep + ' of 4';
    var back = $('wizardBack'), next = $('wizardNext');
    if (back) back.disabled = currentStep === 1;
    if (next) {
      next.hidden = currentStep === 4;
      next.textContent = currentStep === 3 ? 'Preview & Share →' : 'Continue →';
    }
    refreshEmptyHints();
    if (focusPanel) {
      var first = document.querySelector('#creatorForm [data-step="' + currentStep + '"] legend, #creatorForm [data-step="' + currentStep + '"] h3');
      var creator = $('creator');
      if (creator && window.innerWidth <= 900) creator.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      if (first) { first.setAttribute('tabindex', '-1'); first.focus({ preventScroll: true }); }
    }
  }
  function refreshEmptyHints() {
    var notes = $('notesEmpty'), photos = $('photosEmpty');
    if (notes) notes.hidden = !!(state.notes && state.notes.length);
    if (photos) photos.hidden = !!(images && images.length);
  }

  /* ---------- wire events ---------- */
  var wired = false;
  function wire() {
    if (wired) return; wired = true;
    $('creatorForm').addEventListener('submit', function (e) { e.preventDefault(); });
    $('occasionSelect').addEventListener('change', function (e) { setOccasion(e.target.value, false); });

    var bindText = function (id, key) {
      $(id).addEventListener('input', function (e) { state[key] = e.target.value; update(); });
    };
    bindText('recipientInput', 'recipient');
    bindText('senderInput', 'sender');
    bindText('headlineInput', 'headline');
    bindText('secretInput', 'secret');
    $('messageInput').addEventListener('input', function (e) {
      state.message = e.target.value; updateCharCount(); update();
    });

    $('addNoteBtn').addEventListener('click', function () {
      if (state.notes.length >= 12) { toast('That\'s plenty of notes — 12 is the max.'); return; }
      state.notes.push({ title: '', text: '' });
      buildNotes(); update();
      var inputs = $('notesList').querySelectorAll('.note-editor:last-child input');
      if (inputs.length) inputs[0].focus();
    });

    $('imageInput').addEventListener('change', function (e) {
      handleFiles(e.target.files);
      e.target.value = '';
    });

    $('accentColor').addEventListener('input', function (e) {
      state.colors.accent = e.target.value; syncPresets(); update();
    });
    $('bgColor').addEventListener('input', function (e) {
      state.colors.bg = e.target.value; syncPresets(); update();
    });

    var bindAnim = function (id, key) {
      $(id).addEventListener('change', function (e) {
        state.animations[key] = e.target.checked;
        if (key === 'envelope' && e.target.checked) previewOpened = false;
        update();
      });
    };
    bindAnim('animHearts', 'hearts');
    bindAnim('animPetals', 'petals');
    bindAnim('animStars', 'stars');
    bindAnim('animEnvelope', 'envelope');
    $('musicToggle').addEventListener('change', function (e) {
      state.music = e.target.checked;
      if (!state.music && isMusicPlaying('card')) musicPlayer.pause();
      update();
    });
    var musicModeSel = $('musicModeSelect');
    if (musicModeSel) musicModeSel.addEventListener('change', function (e) {
      state.musicMode = e.target.value;
      update();
    });
    var cardMusicBtn = $('cardMusicBtn');
    if (cardMusicBtn) cardMusicBtn.addEventListener('click', function () {
      toggleMusic('card', cardMood(), state.themeId);
    });
    var wishMusicBtn = $('wishMusicBtn');
    if (wishMusicBtn) wishMusicBtn.addEventListener('click', function () {
      toggleMusic('generator', categoryMood());
    });
    ['wishMusicVolume', 'cardMusicVolume'].forEach(function (id) {
      var slider = $(id);
      if (slider) slider.addEventListener('input', function (e) {
        setMusicVolume(Number(e.target.value) / 100);
      });
    });

    $('fullscreenBtn').addEventListener('click', function () { openOverlay(null); });
    $('replayBtn').addEventListener('click', function () {
      previewOpened = false;
      if (!state.animations.envelope) { state.animations.envelope = true; $('animEnvelope').checked = true; }
      renderPreview(); scheduleSave();
      $('phoneScreen').scrollTop = 0;
    });
    $('overlayCloseBtn').addEventListener('click', closeOverlay);
    $('overlayReplayBtn').addEventListener('click', function () {
      overlayOpened = false; renderOverlay(); $('overlayStage').scrollTop = 0;
    });
    $('previewOverlay').addEventListener('click', function (e) { if (e.target === this) closeOverlay(); });

    $('premiumCloseBtn').addEventListener('click', closePremium);
    $('premiumPreviewBtn').addEventListener('click', function () {
      var t = premiumTheme;
      closePremium();
      if (t) openOverlay(t.id);
    });
    $('premiumModal').addEventListener('click', function (e) { if (e.target === this) closePremium(); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!$('resetModal').hidden) closeReset();
        else if (!$('premiumModal').hidden) closePremium();
        else if (!$('previewOverlay').hidden) closeOverlay();
        return;
      }
      var mod = e.ctrlKey || e.metaKey;
      if (mod && (e.key === 's' || e.key === 'S')) { e.preventDefault(); download(); }
      else if (mod && e.key === 'Enter') { e.preventDefault(); openOverlay(null); }
    });

    /* sticker target = last text field the user touched */
    ['recipientInput', 'senderInput', 'headlineInput', 'messageInput', 'secretInput'].forEach(function (id) {
      $(id).addEventListener('focus', function () { lastTextField = $(id); });
    });
    $('notesList').addEventListener('focusin', function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) lastTextField = e.target;
    });

    $('randomWishBtn').addEventListener('click', function () { randomWish('en'); });
    $('randomWishBnBtn').addEventListener('click', function () { randomWish('bn'); });
    var wishGenBtn = $('wishGenerateBtn');
    if (wishGenBtn) wishGenBtn.addEventListener('click', generateWish);
    var wishUseBtn = $('wishUseBtn');
    if (wishUseBtn) wishUseBtn.addEventListener('click', function () { useWishInCard(null); });
    var wishCopyBtn = $('wishCopyBtn');
    if (wishCopyBtn) wishCopyBtn.addEventListener('click', function () {
      if (currentWish) copyWishText(currentWish.text);
    });
    var wishFavBtn = $('wishFavBtn');
    if (wishFavBtn) wishFavBtn.addEventListener('click', toggleFavouriteWish);
    var wishLangToggle = $('wishLangToggle');
    if (wishLangToggle) Array.prototype.forEach.call(wishLangToggle.children, function (btn) {
      btn.addEventListener('click', function () { setWishLang(btn.dataset.wishLang); });
    });
    $('privacyToggle').addEventListener('change', function (e) { setPrivacyMode(e.target.checked); });
    ['resetBtnHeader', 'resetBannerBtn', 'resetBtn', 'resetBtnTop', 'resetBtnFooter'].forEach(function (id) {
      var b = $(id);
      if (b) b.addEventListener('click', openReset);
    });
    var continueDraftBtn = $('continueDraftBtn');
    if (continueDraftBtn) continueDraftBtn.addEventListener('click', continueSavedDraft);
    $('resetCancelBtn').addEventListener('click', closeReset);
    $('resetConfirmBtn').addEventListener('click', resetEverything);
    $('resetModal').addEventListener('click', function (e) { if (e.target === this) closeReset(); });

    $('downloadBtn').addEventListener('click', download);
    $('shareBtn').addEventListener('click', share);
    $('copyBtn').addEventListener('click', copyMessage);

    /* wizard navigation + sticky mobile actions */
    document.querySelectorAll('.wizard-step').forEach(function (btn) {
      btn.addEventListener('click', function () { goToStep(Number(btn.getAttribute('data-goto-step')), true); });
    });
    var wBack = $('wizardBack'), wNext = $('wizardNext');
    if (wBack) wBack.addEventListener('click', function () { goToStep(currentStep - 1, true); });
    if (wNext) wNext.addEventListener('click', function () { goToStep(currentStep + 1, true); });
    var mPrev = $('mobilePreviewBtn'), mDown = $('mobileDownloadBtn');
    if (mPrev) mPrev.addEventListener('click', function () { openOverlay(null); });
    if (mDown) mDown.addEventListener('click', download);
    var wzPrev = $('wizardPreviewBtn'), wzDown = $('wizardDownloadBtn'), wzShare = $('wizardShareBtn');
    if (wzPrev) wzPrev.addEventListener('click', function () { openOverlay(null); });
    if (wzDown) wzDown.addEventListener('click', download);
    if (wzShare) wzShare.addEventListener('click', share);
    /* choosing from landing chips/gallery starts at step 1 */
    ['occasionChips', 'galleryGrid'].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener('click', function () { goToStep(1, false); });
    });
    var removeAllBtn = $('removeAllPhotosBtn');
    if (removeAllBtn) removeAllBtn.addEventListener('click', removeAllPhotos);
  }

  /* ---------- init / restore ---------- */
  function init() {
    buildOccasionChips();
    buildGallery();
    buildOccasionSelect();
    buildThemeGrid();
    buildPresets();
    buildNotes();
    buildThumbs();
    buildStickers();
    loadFavouriteWishes();
    buildWishGenerator();
    if (musicPlayer) musicPlayer.setVolume(state.musicVolume, true);
    syncForm();
    syncMusicUI();
    wire();
    goToStep(1, false);
    renderPreview();

    var s = storage();
    if (!s) {
      $('draftStatus').textContent = 'Draft autosave is unavailable in this browser session.';
      return;
    }
    var draftP = typeof s.loadDraft === 'function' ? safeCall(s.loadDraft.bind(s)) : Promise.resolve(null);
    var imagesP = typeof s.getImages === 'function' ? safeCall(s.getImages.bind(s)) : Promise.resolve(null);
    Promise.all([draftP, imagesP]).then(function (results) {
      var saved = results[0], savedImages = results[1];
      var hasSavedDraft = !!(saved && typeof saved === 'object' && Object.keys(saved).length);
      var restored = false;
      if (hasSavedDraft) {
        mergeState(saved);
        restored = true;
      }
      if (Array.isArray(savedImages) && savedImages.length) {
        images = savedImages.map(normalizeImage).filter(Boolean).slice(0, MAX_IMAGES);
        restored = restored || images.length > 0;
      }
      if (restored) {
        buildNotes(); buildThumbs();
        if (musicPlayer) musicPlayer.setVolume(state.musicVolume, true);
        syncForm(); renderPreview(); refreshEmptyHints(); syncMusicUI();
        showSavedDraftBanner(images.length);
        $('draftStatus').textContent = images.length
          ? '💾 Draft restored (including ' + images.length + ' photo' + (images.length === 1 ? '' : 's') +
            ' saved on this device) — tap Reset everything to start fresh.'
          : '💾 Draft restored from this device — tap Reset everything to start fresh.';
      } else {
        $('draftStatus').textContent = 'Your draft autosaves on this device as you type.';
      }
    }).catch(function () {
      $('draftStatus').textContent = 'Your draft autosaves on this device as you type.';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

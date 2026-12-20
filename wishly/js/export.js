/* Wishly — standalone HTML export (pure vanilla, no dependencies).
   buildStandaloneHTML(state, images) returns ONE self-contained .html file:
   inline CSS/JS only, images as data URLs, no external references at all.
   State: {occasion, themeId, recipient, sender, headline, message,
           notes:[{title,text}], colors:{accent,bg},
           animations:{hearts,petals,stars,envelope}, music:boolean,
           musicVolume:0..1, musicMode:'auto'|'theme'|'occasion', secret}
   Images: [{id,dataUrl}] | [dataUrl] | {id:dataUrl} */
(function (global) {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function richText(value) {
    return escapeHtml(value).replace(/\r\n|\r|\n/g, '<br>');
  }

  function safeColor(value, fallback) {
    if (typeof value !== 'string') return fallback;
    var v = value.trim();
    if (/^#[0-9a-fA-F]{3,8}$/.test(v)) return v;
    if (/^(rgb|rgba|hsl|hsla)\([0-9.,%\s/]+\)$/.test(v)) return v;
    if (/^[a-zA-Z]+$/.test(v)) return v;
    return fallback;
  }

  function safeFont(value, fallback) {
    if (typeof value !== 'string' || !value.trim()) return fallback;
    if (/[;{}<>\\]|url\s*\(|expression/i.test(value)) return fallback;
    return value;
  }

  function safeDataUrl(value) {
    if (typeof value !== 'string') return null;
    var v = value.trim();
    // Only embedded raster/vector images; never remote URLs.
    if (/^data:image\/(png|jpe?g|gif|webp|avif|bmp|svg\+xml);/i.test(v) &&
        !/["'<>]/.test(v)) return v;
    return null;
  }

  function normalizeImages(images) {
    var out = [];
    if (!images) return out;
    var list = Array.isArray(images) ? images : Object.keys(images).map(function (k) {
      var v = images[k];
      return (v && typeof v === 'object') ? v : { id: k, dataUrl: v };
    });
    list.forEach(function (item) {
      var raw = typeof item === 'string' ? item
        : item && (item.dataUrl || item.src || item.url);
      var url = safeDataUrl(raw);
      if (url) out.push(url);
    });
    return out;
  }

  var FALLBACK_THEME = {
    id: 'dreamy-love', name: 'Dreamy Love', emoji: '💗', particle: 'hearts',
    colors: { bg: '#fff0f5', bg2: '#ffe0ec', accent: '#e75480', accent2: '#ff9ebb',
              text: '#4a2436', muted: '#9a6b7d', card: '#ffffff' },
    font: { heading: "Georgia, serif", body: "system-ui, sans-serif",
            hand: "'Brush Script MT', cursive" }
  };

  function resolveTheme(state) {
    if (global.WishlyThemes && typeof global.WishlyThemes.getTheme === 'function') {
      return global.WishlyThemes.getTheme(state.themeId) || FALLBACK_THEME;
    }
    return FALLBACK_THEME;
  }

  function resolveOccasion(state) {
    if (global.WishlyThemes && typeof global.WishlyThemes.getOccasion === 'function' && state.occasion) {
      return global.WishlyThemes.getOccasion(state.occasion);
    }
    return null;
  }

  function particleKinds(state, theme) {
    var a = state.animations;
    if (a && (a.hearts || a.petals || a.stars)) {
      var kinds = [];
      if (a.hearts) kinds.push('hearts');
      if (a.petals) kinds.push('petals');
      if (a.stars) kinds.push('stars');
      return kinds;
    }
    if (a && a.hearts === false && a.petals === false && a.stars === false) return [];
    if (theme.particle === 'mixed') return ['hearts', 'petals', 'stars'];
    return [theme.particle || 'hearts'];
  }

  function buildStandaloneHTML(state, images) {
    state = state || {};
    var theme = resolveTheme(state);
    var occasion = resolveOccasion(state);
    var tc = theme.colors || FALLBACK_THEME.colors;
    var overrides = state.colors || {};
    var bg = safeColor(overrides.bg, tc.bg);
    /* A custom background replaces the whole gradient (not half of it),
       and a dark custom background gets light text, like the preview. */
    var lum = null;
    var hexMatch = /^#([0-9a-f]{6})$/i.exec(bg);
    if (hexMatch) {
      var n = parseInt(hexMatch[1], 16);
      lum = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
    }
    var darkBg = lum !== null && lum < 110;
    var themeDark = tc.bg && /^#([0-9a-f]{6})$/i.test(tc.bg) &&
      (function () { var m = parseInt(tc.bg.slice(1), 16);
        return 0.2126 * ((m >> 16) & 255) + 0.7152 * ((m >> 8) & 255) + 0.0722 * (m & 255) < 110; })();
    var colors = {
      bg: bg,
      bg2: overrides.bg ? bg : safeColor(tc.bg2, tc.bg),
      accent: safeColor(overrides.accent, tc.accent),
      accent2: safeColor(tc.accent2, tc.accent),
      text: darkBg && !themeDark ? '#f5eefc' : safeColor(tc.text, '#333333'),
      muted: darkBg && !themeDark ? '#cbb8e8' : safeColor(tc.muted, '#777777'),
      card: darkBg && !themeDark ? 'rgba(255,255,255,.12)' : safeColor(tc.card, '#ffffff')
    };
    var fonts = {
      heading: safeFont(theme.font && theme.font.heading, FALLBACK_THEME.font.heading),
      body: safeFont(theme.font && theme.font.body, FALLBACK_THEME.font.body),
      hand: safeFont(theme.font && theme.font.hand, FALLBACK_THEME.font.hand)
    };

    var recipient = state.recipient || '';
    var sender = state.sender || '';
    var headline = state.headline || (occasion && occasion.defaultHeadline) || 'A Wish For You';
    var message = state.message || (occasion && occasion.defaultMessage) || '';
    var secret = state.secret || '';
    var notes = Array.isArray(state.notes) ? state.notes : [];
    var imgs = normalizeImages(images);
    var animations = state.animations || {};
    var kinds = particleKinds(state, theme);
    var themeEmoji = theme.emoji || '💌';
    var occasionEmoji = (occasion && occasion.emoji) || themeEmoji;

    var notesHtml = notes.filter(function (n) {
      return n && (typeof n === 'string' ? n.trim() : (n.title || n.text));
    }).map(function (n) {
      var title = typeof n === 'string' ? '' : (n.title || '');
      var text = typeof n === 'string' ? n : (n.text || '');
      return '<article class="note-card">' +
        (title ? '<h3>' + escapeHtml(title) + '</h3>' : '') +
        '<p>' + richText(text) + '</p></article>';
    }).join('\n');

    var imagesHtml = imgs.map(function (url, i) {
      return '<figure class="photo"><img src="' + escapeHtml(url) +
        '" alt="Wish photo ' + (i + 1) + '"></figure>';
    }).join('\n');

    var envelopeHtml = animations.envelope
      ? '<div id="envelope" role="dialog" aria-label="Open your wish">' +
        '<div class="envelope-card"><div class="envelope-emoji" aria-hidden="true">💌</div>' +
        '<p class="envelope-for">' + (recipient ? 'For ' + escapeHtml(recipient) : 'You have a wish') + '</p>' +
        '<button id="open-wish" type="button">Open your wish</button></div></div>' +
        '<noscript><style>#envelope{display:none}</style></noscript>'
      : '';

    var secretHtml = secret
      ? '<div class="surprise"><button id="surprise-btn" type="button" aria-expanded="false">' +
        '🎁 A hidden surprise</button>' +
        '<div id="secret" class="secret" hidden><p>' + richText(secret) + '</p></div></div>'
      : '';

    var musicVolume = (typeof state.musicVolume === 'number' && isFinite(state.musicVolume))
      ? Math.min(1, Math.max(0, state.musicVolume)) : 0.7;
    var musicMode = ['auto', 'theme', 'occasion'].indexOf(state.musicMode) >= 0
      ? state.musicMode : 'auto';
    var musicMood = null;
    if (state.music && global.WishlyMusic &&
        typeof global.WishlyMusic.resolveCardMood === 'function') {
      musicMood = global.WishlyMusic.resolveCardMood(theme.id, state.occasion, musicMode);
    }
    var musicHtml = state.music
      ? '<div class="music-controls">' +
        '<button id="music-btn" type="button" aria-pressed="false">🎵 Play music</button>' +
        '<label class="music-volume"><span aria-hidden="true">🔊</span>' +
        '<span class="visually-hidden">Music volume</span>' +
        '<input id="music-volume" type="range" min="0" max="100" value="' +
        Math.round(musicVolume * 100) + '" aria-label="Music volume"></label>' +
        (musicMood
          ? '<p class="music-mood">🎼 ' + escapeHtml(musicMood.label) + ' — ' +
            escapeHtml(musicMood.description) + '</p>'
          : '') +
        '</div>'
      : '';

    // Inline behaviour: envelope, particles, surprise, WebAudio ambience.
    // Written without template literals so it embeds cleanly; starts nothing
    // audible until the visitor taps (no autoplay), and honours reduced motion.
    var script = [
      '(function(){',
      '"use strict";',
      'var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;',
      'var env=document.getElementById("envelope");',
      'var openBtn=document.getElementById("open-wish");',
      'if(env&&openBtn){openBtn.addEventListener("click",function(){',
      'env.classList.add("opened");',
      'setTimeout(function(){if(env.parentNode)env.parentNode.removeChild(env);},reduced?0:650);});}',
      'var kinds=' + JSON.stringify(kinds) + ';',
      'var glyphs={hearts:["\\u2764\\uFE0F","\\uD83D\\uDC97","\\uD83D\\uDC96"],',
      'petals:["\\uD83C\\uDF38","\\uD83C\\uDF37","\\u2740"],',
      'stars:["\\u2728","\\u2B50","\\u2726"]};',
      'if(kinds.length&&!reduced){var layer=document.getElementById("particles");',
      'var pool=[];kinds.forEach(function(k){pool=pool.concat(glyphs[k]||[]);});',
      'for(var i=0;i<28;i++){var s=document.createElement("span");',
      's.className="particle";s.textContent=pool[i%pool.length];',
      's.style.left=(Math.random()*100)+"vw";',
      's.style.fontSize=(14+Math.random()*22)+"px";',
      's.style.animationDuration=(7+Math.random()*8)+"s";',
      's.style.animationDelay=(-Math.random()*10)+"s";',
      's.style.opacity=(0.45+Math.random()*0.55).toFixed(2);',
      'layer.appendChild(s);}}',
      'var sBtn=document.getElementById("surprise-btn");',
      'var secret=document.getElementById("secret");',
      'if(sBtn&&secret){sBtn.addEventListener("click",function(){',
      'var show=secret.hidden;secret.hidden=!show;',
      'sBtn.setAttribute("aria-expanded",show?"true":"false");',
      'sBtn.textContent=show?"\\uD83D\\uDC9D Surprise!":"\\uD83C\\uDF81 A hidden surprise";});}',
      '})();'
    ].join('\n');
    if (state.music) {
      /* Embed the exact Wishly music engine + this card's mood.
         Generated WebAudio only — no files, no network, no autoplay. */
      if (musicMood && global.WishlyMusic &&
          typeof global.WishlyMusic.standaloneScript === 'function') {
        script += '\n' + global.WishlyMusic.standaloneScript(musicMood, musicVolume);
      } else {
        script += '\n' + [
          '(function(){var b=document.getElementById("music-btn");if(!b)return;',
          'var ctx=null,nodes=null;',
          'b.addEventListener("click",function(){',
          'if(nodes){nodes.forEach(function(n){try{n.stop();}catch(e){}});nodes=null;',
          'b.textContent="\\uD83C\\uDFB5 Play music";b.setAttribute("aria-pressed","false");return;}',
          'var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;',
          'if(!ctx)ctx=new AC();if(ctx.state==="suspended")ctx.resume();',
          'var g=ctx.createGain();g.gain.value=0.05;g.connect(ctx.destination);nodes=[];',
          '[261.63,329.63,392,523.25].forEach(function(f){var o=ctx.createOscillator();',
          'o.type="sine";o.frequency.value=f;o.connect(g);o.start();nodes.push(o);});',
          'b.textContent="\\u23F8\\uFE0F Pause music";b.setAttribute("aria-pressed","true");});})();'
        ].join('\n');
      }
    }

    var css = [
      '*{box-sizing:border-box}',
      'html,body{margin:0;padding:0}',
      'body{font-family:' + fonts.body + ';color:' + colors.text + ';min-height:100vh;',
      'background:linear-gradient(160deg,' + colors.bg + ' 0%,' + colors.bg2 + ' 100%);',
      'display:flex;flex-direction:column;align-items:center;padding:24px 16px 40px}',
      '#particles{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:0}',
      '.particle{position:absolute;top:-40px;animation-name:fall;animation-timing-function:linear;animation-iteration-count:infinite}',
      '@keyframes fall{0%{transform:translateY(0) rotate(0deg)}100%{transform:translateY(110vh) rotate(320deg)}}',
      'main{position:relative;z-index:1;width:100%;max-width:680px;text-align:center}',
      '.occasion-emoji{font-size:56px;line-height:1;margin:18px 0 6px}',
      '.for{font-family:' + fonts.hand + ';font-size:26px;color:' + colors.accent + ';margin:0}',
      'h1{font-family:' + fonts.heading + ';font-size:clamp(34px,8vw,54px);line-height:1.12;margin:10px 0 18px;color:' + colors.text + '}',
      '.card{background:' + colors.card + ';border:1px solid ' + colors.accent2 + ';border-radius:20px;',
      'padding:26px 24px;box-shadow:0 12px 34px rgba(0,0,0,.10);margin:0 auto 20px;text-align:left}',
      '.message{font-size:18px;line-height:1.75;margin:0;white-space:normal}',
      '.sender{font-family:' + fonts.hand + ';font-size:24px;color:' + colors.accent + ';text-align:right;margin:18px 0 0}',
      '.photos{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin:0 0 20px}',
      '.photo{margin:0}.photo img{width:100%;height:100%;max-height:340px;object-fit:cover;border-radius:16px;display:block;box-shadow:0 8px 24px rgba(0,0,0,.14)}',
      '.notes{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin:0 0 20px}',
      '.note-card{background:' + colors.card + ';border-top:4px solid ' + colors.accent + ';border-radius:14px;padding:18px;text-align:left;box-shadow:0 8px 22px rgba(0,0,0,.08)}',
      '.note-card h3{font-family:' + fonts.heading + ';margin:0 0 8px;color:' + colors.accent + '}',
      '.note-card p{margin:0;line-height:1.65;color:' + colors.text + '}',
      'button{font:inherit;font-weight:700;cursor:pointer;border:0;border-radius:999px;padding:12px 24px;',
      'background:' + colors.accent + ';color:#fff;box-shadow:0 8px 20px rgba(0,0,0,.16);margin:6px}',
      'button:hover{filter:brightness(1.07)}button:focus-visible{outline:3px solid ' + colors.accent2 + ';outline-offset:3px}',
      '.secret{background:' + colors.card + ';border:2px dashed ' + colors.accent + ';border-radius:16px;padding:20px;margin:14px auto;max-width:520px;line-height:1.7}',
      '.theme-name{color:' + colors.muted + ';font-size:13px;letter-spacing:.04em;text-transform:uppercase;margin:8px 0 0}',
      'footer{position:relative;z-index:1;margin-top:28px;color:' + colors.muted + ';font-size:14px;text-align:center}',
      '#envelope{position:fixed;inset:0;z-index:10;display:flex;align-items:center;justify-content:center;padding:20px;',
      'background:linear-gradient(160deg,' + colors.bg + ',' + colors.bg2 + ');transition:opacity .6s ease,transform .6s ease}',
      '#envelope.opened{opacity:0;transform:scale(1.04);pointer-events:none}',
      '.envelope-card{background:' + colors.card + ';border:1px solid ' + colors.accent2 + ';border-radius:24px;',
      'padding:40px 34px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.16);max-width:420px;width:100%}',
      '.envelope-emoji{font-size:72px;line-height:1}',
      '.envelope-for{font-family:' + fonts.hand + ';font-size:28px;color:' + colors.accent + ';margin:14px 0 20px}',
      '.music-controls{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;margin:10px auto 4px;max-width:560px}',
      '.music-controls button.playing{filter:brightness(1.12)}',
      '.music-volume{display:inline-flex;align-items:center;gap:8px}',
      '.music-volume input[type=range]{width:130px;accent-color:' + colors.accent + ';cursor:pointer}',
      '.music-mood{flex:1 1 100%;margin:2px 0 0;color:' + colors.muted + ';font-size:14px;line-height:1.5}',
      '.visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
      '@media (prefers-reduced-motion: reduce){',
      '.particle{display:none}#envelope{transition:none}*{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}'
    ].join('\n');

    return '<!DOCTYPE html>\n' +
      '<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta name="generator" content="Wishly by BenCraft-IO">\n' +
      '<title>' + escapeHtml(headline) + (recipient ? ' — for ' + escapeHtml(recipient) : '') + '</title>\n' +
      '<style>\n' + css + '\n</style>\n</head>\n<body>\n' +
      envelopeHtml + '\n' +
      '<div id="particles" aria-hidden="true"></div>\n' +
      '<main>\n' +
      '<div class="occasion-emoji" aria-hidden="true">' + escapeHtml(occasionEmoji) + '</div>\n' +
      (recipient ? '<p class="for">For ' + escapeHtml(recipient) + '</p>\n' : '') +
      '<h1>' + escapeHtml(headline) + '</h1>\n' +
      (message
        ? '<section class="card"><p class="message">' + richText(message) + '</p>' +
          (sender ? '<p class="sender">— ' + escapeHtml(sender) + '</p>' : '') +
          '</section>\n'
        : (sender ? '<p class="sender">— ' + escapeHtml(sender) + '</p>\n' : '')) +
      (imgs.length ? '<section class="photos">' + imagesHtml + '</section>\n' : '') +
      (notesHtml ? '<section class="notes">' + notesHtml + '</section>\n' : '') +
      secretHtml + '\n' + musicHtml + '\n' +
      '<p class="theme-name">' + escapeHtml(themeEmoji) + ' ' + escapeHtml(theme.name || '') + ' theme</p>\n' +
      '</main>\n' +
      '<footer>Made with Wishly by BenCraft-IO</footer>\n' +
      '<script>\n' + script + '\n</' + 'script>\n' +
      '</body>\n</html>\n';
  }

  function downloadHTML(state, images, filename) {
    var html = buildStandaloneHTML(state, images);
    var name = filename || 'wishly-wish.html';
    if (!/\.html?$/i.test(name)) name += '.html';
    if (typeof document === 'undefined' || typeof Blob === 'undefined' ||
        !global.URL || typeof global.URL.createObjectURL !== 'function') {
      return html; // non-browser (tests): hand the markup back
    }
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var url = global.URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { global.URL.revokeObjectURL(url); }, 1000);
    return name;
  }

  global.WishlyExport = {
    buildStandaloneHTML: buildStandaloneHTML,
    downloadHTML: downloadHTML,
    escapeHtml: escapeHtml
  };
})(typeof window !== 'undefined' ? window : globalThis);

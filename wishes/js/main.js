/* A Little World of Wishes — main experience logic
   Renders content.js, envelope reveal, notes modal, surprise,
   gallery lightbox, finale letter, generated ambient music. */
(function () {
  "use strict";
  var C = window.WISHES_CONTENT;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* ---------- render content ---------- */
  $("landing-eyebrow").textContent = C.landing.eyebrow;
  $("landing-title").textContent = C.landing.title;
  $("landing-sub").textContent = C.landing.subtitle;
  $("open-btn").textContent = C.landing.button;

  $("wishes-heading").textContent = C.wishesHeading;
  $("wishes-intro").textContent = C.wishesIntro;
  $("featured-title").textContent = C.featuredWish.title;
  $("featured-text").textContent = C.featuredWish.text;

  var variants = ["", "from-left", "from-right", "zoom"];
  $("wish-grid").innerHTML = C.wishes.map(function (w, i) {
    return '<article class="wish-card glass reveal ' + variants[i % 4] + '">' +
      '<span class="wish-icon" aria-hidden="true">' + esc(w.icon) + "</span>" +
      "<h3>" + esc(w.title) + "</h3><p>" + esc(w.text) + "</p></article>";
  }).join("");

  $("notes-heading").textContent = C.notesHeading;
  $("notes-intro").textContent = C.notesIntro;
  $("note-grid").innerHTML = C.notes.map(function (n, i) {
    var preview = n.body.split("\n")[0];
    if (preview.length > 92) preview = preview.slice(0, 92) + "…";
    return '<button type="button" class="note paper reveal ' + variants[(i + 1) % 4] +
      '" data-note="' + i + '" aria-label="Open ' + esc(n.title) + '">' +
      '<span class="note-seal" aria-hidden="true">' + esc(n.seal) + "</span>" +
      "<h3>" + esc(n.title) + "</h3><p>" + esc(preview) + "</p>" +
      '<span class="tap-hint">tap to unfold</span></button>';
  }).join("");

  $("surprise-heading").textContent = C.surprise.heading;
  $("surprise-text").textContent = C.surprise.text;
  $("surprise-btn").textContent = C.surprise.button;
  $("surprise-hidden-text").textContent = C.surprise.hidden;

  $("gallery-heading").textContent = C.galleryHeading;
  $("gallery-intro").textContent = C.galleryIntro;
  $("gallery-grid").innerHTML = C.gallery.map(function (g, i) {
    return '<button type="button" class="photo reveal ' + variants[i % 4] +
      '" data-photo="' + i + '" aria-label="View photo: ' + esc(g.caption) + '">' +
      '<figure><img src="' + esc(g.src) + '" alt="' + esc(g.caption) +
      '" loading="lazy"><figcaption>' + esc(g.caption) + "</figcaption></figure></button>";
  }).join("");

  $("finale-heading").textContent = C.finale.heading;
  $("finale-text").textContent = C.finale.text;
  $("finale-btn").textContent = C.finale.button;
  $("letter-title").textContent = C.finale.letterTitle;
  $("letter-body").textContent = C.finale.letter;
  $("letter-sign").textContent = C.signature;
  $("footer-credit").textContent = C.credit;

  /* ---------- landing → experience ---------- */
  var opened = false;
  function openSurprise() {
    if (opened) return;
    opened = true;
    var env = $("envelope");
    env.classList.add("open");
    var r = env.getBoundingClientRect();
    if (window.heartBurst) window.heartBurst(r.left + r.width / 2, r.top + r.height / 2, 30);
    setTimeout(function () {
      $("landing").classList.add("leaving");
      setTimeout(function () {
        $("landing").hidden = true;
        var exp = $("experience");
        exp.hidden = false;
        window.scrollTo({ top: 0, behavior: "auto" });
        if (window.observeReveals) window.observeReveals(exp);
        var first = exp.querySelector(".nav a");
        if (first) first.focus({ preventScroll: true });
      }, 850);
    }, 1050);
  }
  $("open-btn").addEventListener("click", openSurprise);
  $("envelope").addEventListener("click", openSurprise);

  /* ---------- notes modal ---------- */
  var modal = $("note-modal"), lastFocus = null;
  function openNote(i) {
    var n = C.notes[i];
    if (!n) return;
    lastFocus = document.activeElement;
    $("modal-seal").textContent = n.seal;
    $("modal-title").textContent = n.title;
    $("modal-body").textContent = n.body;
    $("modal-sign").textContent = C.signature;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modal.querySelector(".modal-close").focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  $("note-grid").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-note]");
    if (btn) openNote(Number(btn.getAttribute("data-note")));
  });
  modal.addEventListener("click", function (e) {
    if (e.target.hasAttribute("data-close")) closeModal();
  });

  /* ---------- gallery lightbox ---------- */
  var lb = $("lightbox");
  function openPhoto(i) {
    var g = C.gallery[i];
    if (!g) return;
    lastFocus = document.activeElement;
    $("lightbox-img").src = g.src;
    $("lightbox-img").alt = g.caption;
    $("lightbox-cap").textContent = g.caption;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lb.querySelector(".modal-close").focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  $("gallery-grid").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-photo]");
    if (btn) openPhoto(Number(btn.getAttribute("data-photo")));
  });
  lb.addEventListener("click", function (e) {
    if (e.target.hasAttribute("data-close-lb")) closeLb();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (!modal.hidden) closeModal(); if (!lb.hidden) closeLb(); }
  });

  /* ---------- surprise button ---------- */
  $("surprise-btn").addEventListener("click", function (e) {
    var box = $("surprise-hidden");
    box.hidden = !box.hidden;
    if (!box.hidden && window.heartBurst) window.heartBurst(e.clientX, e.clientY, 34);
    e.currentTarget.textContent = box.hidden ? C.surprise.button : "Hide the secret 🙈";
  });

  /* ---------- finale letter ---------- */
  $("finale-btn").addEventListener("click", function (e) {
    var letter = $("final-letter");
    if (!letter.hidden) return;
    letter.hidden = false;
    if (window.heartBurst) window.heartBurst(e.clientX, e.clientY, 40);
    setTimeout(function () {
      letter.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    e.currentTarget.textContent = "💗 Forever yours 💗";
  });

  /* ---------- generated ambient music (never autoplays) ----------
     Soft pad chords + sparse music-box plucks via WebAudio.
     To use your own song instead, see assets/audio/README.md. */
  var audio = null, playing = false, timers = [];
  function buildAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    var ctx = new AC();
    var master = ctx.createGain(); master.gain.value = 0.0;
    var filter = ctx.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = 1400;
    filter.connect(master); master.connect(ctx.destination);
    var chords = [
      [261.63, 329.63, 392.0],   /* C  */
      [220.0, 261.63, 329.63],   /* Am */
      [174.61, 220.0, 261.63],   /* F  */
      [196.0, 246.94, 293.66]    /* G  */
    ];
    var step = 0;
    function pad() {
      if (!playing) return;
      var notes = chords[step % chords.length]; step++;
      notes.forEach(function (f) {
        [-4, 4].forEach(function (cents) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = "triangle"; o.frequency.value = f; o.detune.value = cents;
          g.gain.setValueAtTime(0, ctx.currentTime);
          g.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 2.6);
          g.gain.linearRampToValueAtTime(0, ctx.currentTime + 8.4);
          o.connect(g); g.connect(filter);
          o.start(); o.stop(ctx.currentTime + 8.6);
        });
      });
      timers.push(setTimeout(pad, 7000));
    }
    var scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    function pluck() {
      if (!playing) return;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = scale[Math.floor(Math.random() * scale.length)];
      g.gain.setValueAtTime(0.09, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.4);
      o.connect(g); g.connect(master);
      o.start(); o.stop(ctx.currentTime + 2.5);
      timers.push(setTimeout(pluck, 1400 + Math.random() * 2600));
    }
    return { ctx: ctx, master: master, pad: pad, pluck: pluck };
  }
  $("music-btn").addEventListener("click", function () {
    if (!audio) audio = buildAudio();
    if (!audio) { $("music-label").textContent = "No audio"; return; }
    playing = !playing;
    var btn = $("music-btn");
    btn.classList.toggle("playing", playing);
    btn.setAttribute("aria-pressed", String(playing));
    btn.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
    $("music-label").textContent = playing ? "Playing" : "Music";
    if (playing) {
      if (audio.ctx.resume) audio.ctx.resume();
      audio.master.gain.linearRampToValueAtTime(0.85, audio.ctx.currentTime + 1.4);
      audio.pad(); audio.pluck();
    } else {
      audio.master.gain.linearRampToValueAtTime(0.0, audio.ctx.currentTime + 0.7);
      timers.forEach(clearTimeout); timers = [];
    }
  });
})();

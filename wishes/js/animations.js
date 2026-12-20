/* A Little World of Wishes — ambient animation layer
   Floating hearts, glowing particles, tiny stars (canvas),
   pointer sparkles, heart bursts, scroll reveals.
   Transform/opacity only; particle caps; reduced-motion aware. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- canvas sky: hearts, stars, particles ---------- */
  var canvas = document.getElementById("sky");
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  var W = 0, H = 0, items = [], raf = null, last = 0;

  function resize() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }
  function seed() {
    var cap = W < 640 ? 46 : 80;
    items = [];
    for (var i = 0; i < cap; i++) {
      var kind = i % 5 === 0 ? "heart" : (i % 3 === 0 ? "star" : "dot");
      items.push({
        kind: kind,
        x: Math.random() * W,
        y: Math.random() * H,
        r: kind === "heart" ? 7 + Math.random() * 11 : 1 + Math.random() * 2.6,
        vy: -(0.12 + Math.random() * 0.4),
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.004 + Math.random() * 0.01,
        alpha: 0.25 + Math.random() * 0.55,
        hue: [335, 315, 265, 25][i % 4],
        tw: Math.random() * Math.PI * 2
      });
    }
  }
  function drawHeart(x, y, s, color, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 16, s / 16);
    ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.bezierCurveTo(-11, -4, -6, -14, 0, -7);
    ctx.bezierCurveTo(6, -14, 11, -4, 0, 5);
    ctx.fill(); ctx.restore();
  }
  function frame(t) {
    if (!ctx) return;
    var dt = Math.min(32, t - last || 16); last = t;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < items.length; i++) {
      var p = items[i];
      p.y += p.vy * dt * 0.06;
      p.sway += p.swaySpeed * dt * 0.06;
      p.tw += 0.03;
      if (p.y < -24) { p.y = H + 24; p.x = Math.random() * W; }
      var x = p.x + Math.sin(p.sway) * 22;
      var a = p.alpha * (0.72 + 0.28 * Math.sin(p.tw));
      if (p.kind === "heart") {
        drawHeart(x, p.y, p.r, "hsl(" + p.hue + ",85%,72%)", a);
      } else if (p.kind === "star") {
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#fff";
        ctx.shadowColor = "hsl(" + p.hue + ",90%,80%)"; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill(); ctx.restore();
      } else {
        ctx.save(); ctx.globalAlpha = a * 0.8;
        ctx.fillStyle = "hsl(" + p.hue + ",80%,78%)";
        ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill(); ctx.restore();
      }
    }
    raf = requestAnimationFrame(frame);
  }
  if (ctx) {
    resize();
    window.addEventListener("resize", resize);
    if (reduced) { /* one still frame */
      last = 16; frame(16); cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(frame);
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) cancelAnimationFrame(raf);
        else { last = 0; raf = requestAnimationFrame(frame); }
      });
    }
  }

  /* ---------- pointer sparkles ---------- */
  var layer = document.getElementById("sparkle-layer");
  var lastSparkle = 0;
  function sparkle(x, y) {
    if (!layer || reduced) return;
    var now = performance.now();
    if (now - lastSparkle < 55) return;
    lastSparkle = now;
    var s = document.createElement("span");
    s.className = "sparkle";
    s.textContent = ["✨", "💗", "🌸", "⭐"][Math.floor(Math.random() * 4)];
    s.style.left = x + "px"; s.style.top = y + "px";
    s.style.fontSize = (11 + Math.random() * 13) + "px";
    layer.appendChild(s);
    setTimeout(function () { s.remove(); }, 950);
    while (layer.children.length > 42) layer.firstChild.remove();
  }
  window.addEventListener("pointermove", function (e) { sparkle(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener("touchmove", function (e) {
    if (e.touches[0]) sparkle(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  /* ---------- heart burst (surprise / finale) ---------- */
  window.heartBurst = function (x, y, count) {
    if (!layer) return;
    count = reduced ? 6 : (count || 26);
    for (var i = 0; i < count; i++) {
      var h = document.createElement("span");
      h.className = "heart-burst";
      h.textContent = ["💗", "💖", "🌸", "✨", "💜"][i % 5];
      var ang = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      var dist = 90 + Math.random() * 190;
      h.style.left = x + "px"; h.style.top = y + "px";
      h.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      h.style.setProperty("--dy", Math.sin(ang) * dist - 70 + "px");
      h.style.setProperty("--rot", (Math.random() * 160 - 80) + "deg");
      h.style.fontSize = (15 + Math.random() * 20) + "px";
      layer.appendChild(h);
      (function (el) { setTimeout(function () { el.remove(); }, 1700); })(h);
    }
  };

  /* ---------- scroll reveals ---------- */
  window.observeReveals = function (root) {
    var els = (root || document).querySelectorAll(".reveal:not(.shown)");
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("shown"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("shown"); io.unobserve(en.target); }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
  };
})();

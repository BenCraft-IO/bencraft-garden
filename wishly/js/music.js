/* Wishly by BenCraft-IO — generated background music.
   Pure WebAudio: no audio files, no network, no storage, and nothing
   ever autoplays — an AudioContext is only created inside a user tap.

   Every wish category (15), every card theme (6) and every occasion (8)
   has its own musical mood: scale, root, tempo, waveform, pattern,
   chord movement, melody shape and tone shaping all differ.
   A card's music blends its theme (instrument / pattern / texture) with
   its occasion (scale / harmony / tempo), so e.g. Sakura + Eid is
   koto-like plucks in a gentle hijaz flavour, while Cosmic + Birthday
   is a deep synth drone under a bright major scale.

   Exposes window.WishlyMusic (and module.exports under Node for tests). */
(function (global) {
  'use strict';

  /* ================================================================
     Player core — deliberately self-contained (no closure references)
     so export.js can embed this exact function, plus one mood, into
     a standalone greeting file via standaloneScript().
     ================================================================ */
  function createPlayerCore(global) {
    'use strict';

    function clamp01(v) {
      v = Number(v);
      if (!isFinite(v)) return 0.7;
      return Math.min(1, Math.max(0, v));
    }
    function midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

    function createPlayer(options) {
      options = options || {};
      var ctx = null;
      var master = null;
      var compressor = null;
      var mood = null;
      var source = null;          // who asked for music: 'generator' | 'card' | ...
      var playing = false;
      var volume = clamp01(options.volume == null ? 0.7 : options.volume);
      var timer = null;
      var nextStepTime = 0;
      var step = 0;               // 16th-note step counter
      var voices = [];            // live nodes, for clean stop
      var noiseSource = null;     // vinyl / lo-fi texture, when the mood asks
      var listeners = [];

      function emit() {
        var snapshot = {
          playing: playing,
          mood: mood,
          moodId: mood ? mood.id : null,
          source: source,
          volume: volume
        };
        listeners.slice().forEach(function (fn) {
          try { fn(snapshot); } catch (e) { /* a listener must never break music */ }
        });
      }
      function onStateChange(fn) {
        if (typeof fn === 'function') listeners.push(fn);
        return function () {
          listeners = listeners.filter(function (f) { return f !== fn; });
        };
      }

      function ensureContext() {
        if (ctx) return true;
        var AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -20;
        compressor.knee.value = 24;
        compressor.ratio.value = 6;
        compressor.connect(ctx.destination);
        master = ctx.createGain();
        master.gain.value = volume * volume * 0.9;
        master.connect(compressor);
        return true;
      }

      function track(node) {
        voices.push(node);
        if (voices.length > 220) voices = voices.slice(-160);
        return node;
      }

      /* One synthesized note. kind: 'lead' | 'pad' | 'bass' | 'sparkle' */
      function note(midi, when, dur, kind) {
        if (!ctx || !mood) return;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        var filter = ctx.createBiquadFilter();
        var type = kind === 'bass' ? (mood.bassWave || 'sine')
          : kind === 'pad' ? (mood.padWave || mood.waveform)
          : mood.waveform;
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(midiToFreq(midi), when);
        if (mood.detune && kind !== 'bass') osc.detune.value = mood.detune;
        filter.type = 'lowpass';
        filter.frequency.value = (mood.filterFreq || 2400) * (kind === 'bass' ? 0.45 : 1);
        filter.Q.value = mood.filterQ || 0.6;

        var peak = kind === 'pad' ? 0.055
          : kind === 'bass' ? 0.11
          : kind === 'sparkle' ? 0.035
          : 0.085;
        peak *= (mood.gain || 1);
        var attack = kind === 'pad' ? Math.min(1.4, dur * 0.45)
          : kind === 'bass' ? 0.02
          : (mood.attack || 0.012);
        var release = Math.max(0.08, Math.min(dur, mood.decay || dur));
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + attack);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + attack + release);

        osc.connect(filter); filter.connect(gain); gain.connect(master);
        osc.start(when);
        osc.stop(when + attack + release + 0.1);
        track(osc);

        /* A soft octave shimmer on plucked / music-box moods. */
        if (mood.shimmer && kind === 'lead') {
          var sh = ctx.createOscillator();
          var sg = ctx.createGain();
          sh.type = 'sine';
          sh.frequency.setValueAtTime(midiToFreq(midi + 12), when);
          sg.gain.setValueAtTime(0.0001, when);
          sg.gain.exponentialRampToValueAtTime(peak * mood.shimmer, when + 0.01);
          sg.gain.exponentialRampToValueAtTime(0.0001, when + Math.min(1.1, release));
          sh.connect(sg); sg.connect(master);
          sh.start(when); sh.stop(when + Math.min(1.2, release) + 0.1);
          track(sh);
        }
      }

      function startTexture() {
        stopTexture();
        if (!ctx || !mood || !mood.texture) return;
        /* Generated vinyl / tape hiss — a looping noise buffer, very quiet. */
        var len = ctx.sampleRate * 2;
        var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
        var data = buffer.getChannelData(0);
        var last = 0;
        for (var i = 0; i < len; i++) {
          var white = Math.random() * 2 - 1;
          last = (last + 0.02 * white) / 1.02;      // brown-ish, gentle
          data[i] = last * 3.2 + (Math.random() < 0.00035 ? (Math.random() - 0.5) * 0.5 : 0);
        }
        noiseSource = ctx.createBufferSource();
        noiseSource.buffer = buffer;
        noiseSource.loop = true;
        var nf = ctx.createBiquadFilter();
        nf.type = 'lowpass'; nf.frequency.value = mood.texture === 'vinyl' ? 3200 : 1800;
        var ng = ctx.createGain();
        ng.gain.value = mood.texture === 'vinyl' ? 0.012 : 0.008;
        noiseSource.connect(nf); nf.connect(ng); ng.connect(master);
        noiseSource.start();
      }
      function stopTexture() {
        if (noiseSource) {
          try { noiseSource.stop(); } catch (e) { /* already stopped */ }
          noiseSource = null;
        }
      }

      function degreeToMidi(degree, octaveShift) {
        var scale = mood.scale;
        var len = scale.length;
        var idx = ((degree % len) + len) % len;
        var oct = Math.floor(degree / len);
        return mood.root + scale[idx] + 12 * (oct + (octaveShift || 0));
      }
      function chordForBar(bar) {
        var chords = mood.chords && mood.chords.length ? mood.chords : [[0, 2, 4]];
        return chords[bar % chords.length];
      }

      /* Schedule one 16th-note step according to the mood's pattern. */
      function scheduleStep(s, when) {
        var beat = 60 / mood.tempo;
        var bar = Math.floor(s / 16);
        var inBar = s % 16;
        var chord = chordForBar(bar);
        var pattern = mood.pattern;
        var melody = mood.melody || [];
        var density = mood.density == null ? 0.7 : mood.density;

        /* --- harmony layer --- */
        if (pattern === 'pads' || pattern === 'strings' || pattern === 'lofi' || pattern === 'drone') {
          if (inBar === 0) {
            chord.forEach(function (deg, i) {
              note(degreeToMidi(deg, 0), when + i * (pattern === 'drone' ? 0.25 : 0.03),
                beat * (pattern === 'drone' ? 7.5 : 4.4), 'pad');
            });
            note(degreeToMidi(chord[0], -1), when, beat * 4.2, 'bass');
            if (pattern === 'drone') {
              note(degreeToMidi(chord[0] + 4, -1), when + beat, beat * 6.5, 'pad');
            }
          }
          if (pattern === 'lofi' && inBar === 8) {
            chord.forEach(function (deg) { note(degreeToMidi(deg, 0), when, beat * 2.2, 'pad'); });
          }
        } else if (pattern === 'waltz') {
          /* 3/4 feel inside the 16-step bar: bass, chord, chord (x2). */
          if (inBar === 0 || inBar === 8) note(degreeToMidi(chord[0], -1), when, beat * 1.4, 'bass');
          if (inBar === 4 || inBar === 12) {
            chord.forEach(function (deg) { note(degreeToMidi(deg, 0), when, beat * 1.5, 'pad'); });
          }
        } else if (pattern === 'fanfare') {
          if (inBar === 0 || inBar === 6 || inBar === 8) {
            chord.forEach(function (deg) { note(degreeToMidi(deg, 0), when, beat * 0.9, 'pad'); });
            note(degreeToMidi(chord[0], -1), when, beat * 1.1, 'bass');
          }
        } else { /* arpeggio / plucks / harp / musicbox / lullaby */
          if (inBar === 0) note(degreeToMidi(chord[0], -1), when, beat * 3.4, 'bass');
          if (inBar === 8 && pattern !== 'lullaby') {
            note(degreeToMidi(chord[Math.min(1, chord.length - 1)], -1), when, beat * 2.4, 'bass');
          }
          if (pattern === 'harp' && (inBar === 0 || inBar === 8)) {
            chord.forEach(function (deg, i) {
              note(degreeToMidi(deg, 1), when + i * beat * 0.22, beat * 2.6, 'lead');
            });
          }
        }

        /* --- melody layer --- */
        var deg = melody.length ? melody[s % melody.length] : -1;
        var stepGate = pattern === 'lullaby' || pattern === 'drone' ? 4
          : pattern === 'pads' || pattern === 'strings' ? 2
          : 1;
        if (deg >= 0 && inBar % stepGate === 0) {
          var keep = ((s * 2654435761) % 1000) / 1000;  // deterministic thinning
          if (keep < density || inBar === 0) {
            var dur = pattern === 'lullaby' ? beat * 2.6
              : pattern === 'drone' ? beat * 3.2
              : pattern === 'pads' || pattern === 'strings' ? beat * 1.9
              : beat * 1.15;
            note(degreeToMidi(deg, 1), when, dur, 'lead');
          }
        }
        /* --- sparkle layer --- */
        if (mood.sparkle && inBar % 4 === 2) {
          var roll = ((s * 40503) % 1000) / 1000;
          if (roll < mood.sparkle) {
            var sdeg = chord[Math.floor(roll * 97) % chord.length] + 7;
            note(degreeToMidi(sdeg, 1), when, beat * 1.6, 'sparkle');
          }
        }
      }

      function scheduler() {
        if (!playing || !ctx || !mood) return;
        /* Tab was hidden / timers throttled: never burst-schedule the
           missed steps in the past — just pick up from now. */
        if (nextStepTime < ctx.currentTime - 0.3) nextStepTime = ctx.currentTime + 0.06;
        var stepDur = (60 / mood.tempo) / 4;
        while (nextStepTime < ctx.currentTime + 0.28) {
          var when = nextStepTime;
          if (mood.swing && step % 2 === 1) when += stepDur * mood.swing;
          scheduleStep(step, when);
          nextStepTime += stepDur;
          step++;
        }
      }

      function stopVoices() {
        voices.forEach(function (v) { try { v.stop(); } catch (e) { /* done */ } });
        voices = [];
        stopTexture();
      }

      function play(nextMood, opts) {
        opts = opts || {};
        if (!nextMood || !nextMood.scale) return false;
        if (!ensureContext()) return false;
        if (ctx.state !== 'running' && ctx.resume) ctx.resume();
        var switching = playing && mood && mood.id !== nextMood.id;
        mood = nextMood;
        source = opts.source || source || 'card';
        if (opts.volume != null) setVolume(opts.volume, true);
        if (!playing || switching) {
          stopVoices();
          step = 0;
          nextStepTime = ctx.currentTime + 0.06;
          startTexture();
        }
        playing = true;
        if (!timer) timer = setInterval(scheduler, 90);
        scheduler();
        emit();
        return true;
      }

      function pause() {
        if (!playing) { emit(); return; }
        playing = false;
        if (timer) { clearInterval(timer); timer = null; }
        stopVoices();
        emit();
      }

      function toggle(nextMood, opts) {
        opts = opts || {};
        if (playing && mood && nextMood && mood.id === nextMood.id &&
            (opts.source == null || opts.source === source)) {
          pause();
          return false;
        }
        return play(nextMood, opts);
      }

      function setVolume(v, silent) {
        volume = clamp01(v);
        if (ctx && master) {
          var target = volume * volume * 0.9;
          if (master.gain.setTargetAtTime) {
            master.gain.setTargetAtTime(target, ctx.currentTime, 0.05);
          } else {
            master.gain.value = target;
          }
        }
        if (!silent) emit();
        return volume;
      }

      return {
        play: play,
        pause: pause,
        stop: pause,
        toggle: toggle,
        setVolume: setVolume,
        getVolume: function () { return volume; },
        isPlaying: function () { return playing; },
        currentMood: function () { return mood; },
        currentSource: function () { return source; },
        onStateChange: onStateChange,
        supported: function () {
          return !!(global.AudioContext || global.webkitAudioContext);
        }
      };
    }

    return { createPlayer: createPlayer };
  }

  var core = createPlayerCore(global);

  /* ================================================================
     Mood catalog. Melody arrays are scale-degree indices over a
     32-step (two-bar) loop; -1 is a rest. Chords are degree lists.
     ================================================================ */
  function mood(id, label, description, cfg) {
    var m = {
      id: id, label: label, description: description,
      root: 60, scale: [0, 2, 4, 5, 7, 9, 11], tempo: 76,
      waveform: 'triangle', padWave: 'sine', bassWave: 'sine',
      pattern: 'pads', chords: [[0, 2, 4], [5, 0, 2], [3, 5, 0], [4, 6, 1]],
      melody: [4, -1, 6, -1, 7, -1, 6, -1, 4, -1, 2, -1, 4, -1, -1, -1,
               5, -1, 7, -1, 9, -1, 7, -1, 6, -1, 4, -1, 2, -1, -1, -1],
      density: 0.8, attack: 0.015, decay: 1.6, filterFreq: 2600,
      filterQ: 0.6, gain: 1, sparkle: 0.12, shimmer: 0, detune: 0,
      swing: 0, texture: null
    };
    Object.keys(cfg || {}).forEach(function (k) { m[k] = cfg[k]; });
    return m;
  }

  var MAJOR = [0, 2, 4, 5, 7, 9, 11];
  var MINOR = [0, 2, 3, 5, 7, 8, 10];
  var PENTA = [0, 2, 4, 7, 9];
  var HIJAZ = [0, 1, 4, 5, 7, 8, 10];

  /* ---------- 15 wish-category moods ---------- */
  var CATEGORY_MOODS = {
    'love': mood('category-love', 'Warm Piano Love',
      'Warm piano-like pads in a tender major key, slow and close.', {
        root: 60, scale: MAJOR, tempo: 70, waveform: 'triangle', padWave: 'sine',
        pattern: 'pads', chords: [[0, 2, 4, 6], [5, 0, 2], [3, 5, 0], [4, 6, 1]],
        melody: [4, -1, -1, 6, -1, -1, 7, -1, 6, -1, 4, -1, 2, -1, -1, -1,
                 5, -1, -1, 7, -1, -1, 9, -1, 7, -1, 6, -1, 4, -1, -1, -1],
        density: 0.75, decay: 2.4, filterFreq: 2200, sparkle: 0.08, shimmer: 0.18
      }),
    'birthday': mood('category-birthday', 'Birthday Music Box',
      'Bright music-box arpeggios that bounce like party lights.', {
        root: 67, scale: MAJOR, tempo: 132, waveform: 'sine', padWave: 'triangle',
        pattern: 'musicbox', chords: [[0, 2, 4], [3, 5, 0], [4, 6, 1], [0, 2, 4]],
        melody: [7, 9, 11, 9, 7, 9, 11, 14, 11, 9, 7, 9, 6, 7, 9, -1,
                 7, 9, 11, 9, 12, 11, 9, 7, 9, 11, 9, 7, 4, 6, 7, -1],
        density: 0.95, decay: 0.9, filterFreq: 5200, sparkle: 0.3, shimmer: 0.35
      }),
    'anniversary': mood('category-anniversary', 'Romantic Strings',
      'Slow romantic string pads, like a first-dance waltz of the heart.', {
        root: 65, scale: MAJOR, tempo: 64, waveform: 'sawtooth', padWave: 'sawtooth',
        pattern: 'strings', chords: [[0, 2, 4], [5, 0, 2, 4], [1, 3, 5], [4, 6, 1]],
        melody: [7, -1, -1, -1, 9, -1, -1, -1, 11, -1, 9, -1, 7, -1, -1, -1,
                 6, -1, -1, -1, 7, -1, -1, -1, 9, -1, 7, -1, 4, -1, -1, -1],
        density: 0.7, attack: 0.35, decay: 3.2, filterFreq: 1500, sparkle: 0.05, detune: 6
      }),
    'friendship': mood('category-friendship', 'Sunny Friendship Plucks',
      'Cheerful ukulele-style plucks for laughing with your favourite people.', {
        root: 62, scale: PENTA, tempo: 100, waveform: 'triangle', padWave: 'sine',
        pattern: 'plucks', chords: [[0, 2, 3], [4, 0, 2], [3, 4, 1], [2, 3, 4]],
        melody: [5, 7, 5, 3, 5, -1, 7, 5, 8, 7, 5, 3, 2, 3, 5, -1,
                 5, 7, 8, 7, 5, 7, 5, 3, 2, 3, 2, 0, 2, -1, -1, -1],
        density: 0.9, decay: 0.8, filterFreq: 3800, sparkle: 0.14, swing: 0.08
      }),
    'work': mood('category-work', 'Focused Lo-Fi Chords',
      'Calm lo-fi chords with soft tape warmth — steady, focused, going places.', {
        root: 63, scale: [0, 2, 4, 5, 7, 9, 10], tempo: 76, waveform: 'triangle',
        padWave: 'triangle', pattern: 'lofi', texture: 'tape',
        chords: [[0, 2, 4, 6], [3, 5, 0, 2], [5, 0, 2, 4], [1, 3, 5, 0]],
        melody: [9, -1, -1, 7, -1, -1, 6, -1, 7, -1, -1, -1, 4, -1, -1, -1,
                 11, -1, -1, 9, -1, -1, 7, -1, 6, -1, 7, -1, 4, -1, -1, -1],
        density: 0.55, attack: 0.03, decay: 2.0, filterFreq: 1600, sparkle: 0.03,
        detune: -5, swing: 0.12
      }),
    'eid': mood('category-eid', 'Gentle Eid Plucks',
      'Respectful, gentle plucks in a hijaz-flavoured scale — peaceful and bright.', {
        root: 62, scale: HIJAZ, tempo: 84, waveform: 'triangle', padWave: 'sine',
        pattern: 'plucks', chords: [[0, 2, 4], [3, 5, 0], [5, 0, 2], [4, 6, 1]],
        melody: [7, -1, 8, 7, 4, -1, 5, 4, 2, -1, 4, 5, 4, -1, -1, -1,
                 7, -1, 9, 8, 7, -1, 5, 4, 5, -1, 4, 2, 0, -1, -1, -1],
        density: 0.8, decay: 1.5, filterFreq: 3000, sparkle: 0.1, shimmer: 0.12
      }),
    'congratulations': mood('category-congratulations', 'Celebration Fanfare',
      'A joyful little fanfare with sparkle — you did it!', {
        root: 60, scale: MAJOR, tempo: 122, waveform: 'square', padWave: 'triangle',
        pattern: 'fanfare', chords: [[0, 2, 4], [3, 5, 0], [4, 6, 1], [0, 2, 4, 7]],
        melody: [7, -1, 7, -1, 9, -1, 11, -1, 14, -1, 11, 9, 7, -1, -1, -1,
                 7, -1, 9, -1, 11, -1, 12, -1, 14, -1, -1, 11, 9, 7, -1, -1],
        density: 0.95, attack: 0.01, decay: 0.7, filterFreq: 3400, gain: 0.72, sparkle: 0.35
      }),
    'thank-you': mood('category-thank-you', 'Grateful Acoustic',
      'Warm acoustic-style arpeggios, soft as a heartfelt thank you.', {
        root: 57, scale: MAJOR, tempo: 80, waveform: 'triangle', padWave: 'sine',
        pattern: 'arpeggio', chords: [[0, 2, 4], [5, 0, 2], [3, 5, 0], [4, 6, 1]],
        melody: [7, 9, 11, 9, 7, 6, 7, -1, 5, 7, 9, 7, 4, -1, -1, -1,
                 7, 9, 12, 11, 9, 7, 9, -1, 6, 7, 4, 2, 0, -1, -1, -1],
        density: 0.85, decay: 1.4, filterFreq: 2800, sparkle: 0.08, shimmer: 0.1
      }),
    'good-luck': mood('category-good-luck', 'Hopeful Climb',
      'An ascending pentatonic climb — hopeful, brave, onward.', {
        root: 64, scale: PENTA, tempo: 106, waveform: 'triangle', padWave: 'sine',
        pattern: 'arpeggio', chords: [[0, 2, 3], [3, 4, 1], [4, 0, 2], [2, 3, 4]],
        melody: [0, 2, 3, 5, 7, 8, 10, 8, 7, 5, 7, 8, 10, -1, -1, -1,
                 5, 7, 8, 10, 12, 10, 8, 7, 8, 7, 5, 3, 5, -1, -1, -1],
        density: 0.92, decay: 1.0, filterFreq: 4200, sparkle: 0.2, shimmer: 0.15
      }),
    'get-well': mood('category-get-well', 'Healing Garden Pads',
      'Very soft, slow pads like morning light in a quiet garden.', {
        root: 58, scale: MAJOR, tempo: 58, waveform: 'sine', padWave: 'sine',
        pattern: 'pads', chords: [[0, 2, 4, 6], [3, 5, 0], [5, 0, 2], [1, 3, 5]],
        melody: [7, -1, -1, -1, 9, -1, -1, -1, 7, -1, -1, -1, 4, -1, -1, -1,
                 5, -1, -1, -1, 7, -1, -1, -1, 9, -1, 7, -1, 4, -1, -1, -1],
        density: 0.5, attack: 0.2, decay: 3.6, filterFreq: 1500, gain: 0.85, sparkle: 0.04
      }),
    'new-year': mood('category-new-year', 'Midnight Sparkle',
      'Sparkling celebration arpeggios under imaginary fireworks.', {
        root: 65, scale: MAJOR, tempo: 118, waveform: 'sine', padWave: 'triangle',
        pattern: 'musicbox', chords: [[0, 2, 4], [4, 6, 1], [5, 0, 2], [3, 5, 0]],
        melody: [11, 9, 7, 9, 11, 14, 11, 9, 12, 11, 9, 7, 9, -1, 7, -1,
                 14, 12, 11, 9, 11, 9, 7, 9, 7, 6, 7, 9, 11, -1, -1, -1],
        density: 0.95, decay: 1.1, filterFreq: 5600, sparkle: 0.45, shimmer: 0.4
      }),
    'apology': mood('category-apology', 'Tender Sorry',
      'A tender minor-key piano mood — honest, soft, asking forgiveness.', {
        root: 59, scale: MINOR, tempo: 62, waveform: 'triangle', padWave: 'sine',
        pattern: 'pads', chords: [[0, 2, 4], [5, 0, 2], [2, 4, 6], [4, 6, 1]],
        melody: [7, -1, -1, 6, -1, -1, 4, -1, 5, -1, 4, -1, 2, -1, -1, -1,
                 7, -1, -1, 9, -1, -1, 7, -1, 6, -1, 4, -1, 0, -1, -1, -1],
        density: 0.6, decay: 2.8, filterFreq: 1800, gain: 0.9, sparkle: 0.03
      }),
    'miss-you': mood('category-miss-you', 'Missing You, Minor',
      'A melancholic minor melody with long spaces between the notes.', {
        root: 57, scale: MINOR, tempo: 60, waveform: 'sine', padWave: 'triangle',
        pattern: 'plucks', chords: [[0, 2, 4], [3, 5, 0], [5, 0, 2], [6, 1, 3]],
        melody: [7, -1, -1, -1, 6, -1, -1, 4, -1, -1, 5, -1, 4, -1, -1, -1,
                 9, -1, -1, -1, 7, -1, -1, 6, -1, -1, 4, -1, 2, -1, -1, -1],
        density: 0.55, decay: 2.6, filterFreq: 1700, gain: 0.92, sparkle: 0.02, shimmer: 0.08
      }),
    'good-morning': mood('category-good-morning', 'Sunrise Plucks',
      'Fresh sunrise plucks in a bright pentatonic — a new day begins.', {
        root: 62, scale: PENTA, tempo: 94, waveform: 'triangle', padWave: 'sine',
        pattern: 'plucks', chords: [[0, 2, 3], [4, 0, 2], [2, 3, 4], [3, 4, 1]],
        melody: [5, 7, 8, 7, 5, 3, 5, -1, 7, 8, 10, 8, 7, -1, -1, -1,
                 8, 7, 5, 7, 8, 10, 12, 10, 8, 7, 5, 3, 2, -1, -1, -1],
        density: 0.88, decay: 1.0, filterFreq: 4000, sparkle: 0.18, shimmer: 0.14
      }),
    'good-night': mood('category-good-night', 'Slow Lullaby',
      'A slow, sparse lullaby — one soft note at a time, then sleep.', {
        root: 60, scale: PENTA, tempo: 52, waveform: 'sine', padWave: 'sine',
        pattern: 'lullaby', chords: [[0, 2, 3], [4, 0, 2], [3, 4, 1], [0, 2, 3]],
        melody: [5, -1, -1, -1, 3, -1, -1, -1, 2, -1, -1, -1, 3, -1, -1, -1,
                 5, -1, -1, -1, 7, -1, -1, -1, 5, -1, 3, -1, 0, -1, -1, -1],
        density: 0.85, attack: 0.03, decay: 3.4, filterFreq: 1400, gain: 0.8, sparkle: 0.02
      })
  };

  /* ---------- 6 theme moods (instrument / texture of the card) ---------- */
  var THEME_MOODS = {
    'dreamy-love': mood('theme-dreamy-love', 'Dreamy Love Pads',
      'Floating dream-pop pads with a soft sparkle on top.', {
        root: 62, scale: MAJOR, tempo: 68, waveform: 'sine', padWave: 'triangle',
        pattern: 'pads', chords: [[0, 2, 4, 6], [1, 3, 5], [5, 0, 2], [3, 5, 0]],
        melody: [9, -1, -1, 11, -1, -1, 9, -1, 7, -1, -1, 6, -1, -1, -1, -1,
                 7, -1, -1, 9, -1, -1, 12, -1, 11, -1, 9, -1, 7, -1, -1, -1],
        density: 0.65, attack: 0.25, decay: 3.4, filterFreq: 2000, sparkle: 0.22, shimmer: 0.25
      }),
    'birthday': mood('theme-birthday', 'Confetti Pop',
      'Bouncy confetti-pop arpeggios, pure party energy.', {
        root: 65, scale: MAJOR, tempo: 128, waveform: 'triangle', padWave: 'triangle',
        pattern: 'arpeggio', chords: [[0, 2, 4], [3, 5, 0], [4, 6, 1], [5, 0, 2]],
        melody: [7, 7, 9, 11, 9, 7, 9, 11, 14, 11, 9, 11, 9, 7, 6, 7,
                 7, 7, 9, 11, 12, 11, 9, 7, 9, 11, 14, 11, 9, 7, -1, -1],
        density: 0.96, decay: 0.75, filterFreq: 4600, sparkle: 0.32, shimmer: 0.2, swing: 0.05
      }),
    'vintage-letter': mood('theme-vintage-letter', 'Vinyl Waltz',
      'A warm vinyl waltz — bass, chord, chord, with gentle record hiss.', {
        root: 60, scale: MAJOR, tempo: 88, waveform: 'triangle', padWave: 'triangle',
        pattern: 'waltz', texture: 'vinyl',
        chords: [[0, 2, 4], [3, 5, 0], [4, 6, 1], [0, 2, 4]],
        melody: [7, -1, -1, -1, 9, -1, -1, -1, 7, -1, -1, -1, 6, -1, -1, -1,
                 7, -1, -1, -1, 11, -1, -1, -1, 9, -1, 7, -1, 4, -1, -1, -1],
        density: 0.8, decay: 1.7, filterFreq: 1900, gain: 0.95, sparkle: 0.02, detune: 4
      }),
    'sakura': mood('theme-sakura', 'Sakura Koto',
      'Koto-like pentatonic plucks, petals drifting on a spring breeze.', {
        root: 62, scale: [0, 1, 5, 7, 8], tempo: 76, waveform: 'triangle', padWave: 'sine',
        pattern: 'plucks', chords: [[0, 2, 3], [4, 0, 2], [2, 3, 4], [3, 4, 1]],
        melody: [5, -1, 6, 5, 3, -1, 2, -1, 3, -1, 5, -1, -1, -1, -1, -1,
                 7, -1, 6, 5, 6, -1, 5, 3, 2, -1, 0, -1, -1, -1, -1, -1],
        density: 0.72, attack: 0.006, decay: 1.9, filterFreq: 3400, sparkle: 0.09, shimmer: 0.3
      }),
    'cosmic': mood('theme-cosmic', 'Cosmic Drone',
      'A deep ambient synth drone with distant star-sparkles.', {
        root: 48, scale: [0, 2, 3, 7, 9], tempo: 56, waveform: 'sawtooth', padWave: 'sawtooth',
        pattern: 'drone', chords: [[0, 3, 4], [2, 4, 0], [1, 3, 4], [4, 0, 2]],
        melody: [10, -1, -1, -1, -1, -1, -1, -1, 8, -1, -1, -1, -1, -1, -1, -1,
                 12, -1, -1, -1, -1, -1, -1, -1, 10, -1, -1, -1, 5, -1, -1, -1],
        density: 0.9, attack: 0.6, decay: 5.5, filterFreq: 950, gain: 0.85,
        sparkle: 0.28, detune: 8
      }),
    'elegant-floral': mood('theme-elegant-floral', 'Floral Harp',
      'Graceful harp arpeggios, like light through garden leaves.', {
        root: 65, scale: MAJOR, tempo: 74, waveform: 'sine', padWave: 'sine',
        pattern: 'harp', chords: [[0, 2, 4, 6], [3, 5, 0], [5, 0, 2], [1, 3, 5]],
        melody: [11, 9, 7, 9, 11, -1, 9, -1, 7, 9, 6, 7, 9, -1, -1, -1,
                 12, 11, 9, 11, 14, -1, 11, -1, 9, 7, 6, 4, 7, -1, -1, -1],
        density: 0.8, attack: 0.008, decay: 2.2, filterFreq: 3600, sparkle: 0.14, shimmer: 0.32
      })
  };

  /* ---------- 8 occasion moods (harmony / feeling of the card) ---------- */
  var OCCASION_MOODS = {
    'birthday': mood('occasion-birthday', 'Birthday Cheer',
      'Cheerful major-key bounce for cake and candles.', {
        root: 64, scale: MAJOR, tempo: 124, waveform: 'triangle', padWave: 'triangle',
        pattern: 'arpeggio', chords: [[0, 2, 4], [4, 6, 1], [3, 5, 0], [0, 2, 4]],
        melody: [7, 9, 7, 9, 11, 9, 7, 9, 11, 14, 11, 9, 7, 6, 7, -1,
                 9, 11, 9, 11, 12, 11, 9, 7, 9, 7, 6, 4, 7, -1, -1, -1],
        density: 0.94, decay: 0.85, filterFreq: 4400, sparkle: 0.28, shimmer: 0.22
      }),
    'love': mood('occasion-love', 'Tender Love',
      'Tender and warm, a heartbeat-slow major key.', {
        root: 59, scale: MAJOR, tempo: 66, waveform: 'triangle', padWave: 'sine',
        pattern: 'pads', chords: [[0, 2, 4, 6], [3, 5, 0], [5, 0, 2, 4], [4, 6, 1]],
        melody: [7, -1, -1, 6, -1, -1, 4, -1, 6, -1, 7, -1, 9, -1, -1, -1,
                 11, -1, -1, 9, -1, -1, 7, -1, 6, -1, 4, -1, 2, -1, -1, -1],
        density: 0.7, decay: 2.9, filterFreq: 2050, sparkle: 0.07, shimmer: 0.2
      }),
    'friendship': mood('occasion-friendship', 'Friendship Sunshine',
      'Sunny and easy-going, like an afternoon with your best friend.', {
        root: 60, scale: PENTA, tempo: 98, waveform: 'triangle', padWave: 'sine',
        pattern: 'plucks', chords: [[0, 2, 3], [3, 4, 1], [4, 0, 2], [2, 3, 4]],
        melody: [5, 3, 5, 7, 5, 3, 2, 3, 5, 7, 8, 7, 5, -1, -1, -1,
                 7, 5, 7, 8, 10, 8, 7, 5, 3, 2, 3, 5, 2, -1, -1, -1],
        density: 0.88, decay: 0.95, filterFreq: 3600, sparkle: 0.12, swing: 0.06
      }),
    'anniversary': mood('occasion-anniversary', 'Anniversary Waltz-Heart',
      'Romantic and timeless, with a gentle three-heart sway.', {
        root: 63, scale: MAJOR, tempo: 72, waveform: 'sawtooth', padWave: 'sawtooth',
        pattern: 'strings', chords: [[0, 2, 4], [5, 0, 2], [1, 3, 5, 0], [4, 6, 1]],
        melody: [7, -1, -1, 9, -1, -1, 11, -1, 9, -1, 7, -1, 6, -1, -1, -1,
                 7, -1, -1, 9, -1, -1, 12, -1, 11, -1, 9, -1, 7, -1, -1, -1],
        density: 0.72, attack: 0.3, decay: 3.0, filterFreq: 1650, sparkle: 0.06, detune: 5
      }),
    'eid': mood('occasion-eid', 'Eid Peace',
      'Peaceful hijaz-flavoured plucks for a blessed celebration.', {
        root: 64, scale: HIJAZ, tempo: 80, waveform: 'triangle', padWave: 'sine',
        pattern: 'plucks', chords: [[0, 2, 4], [5, 0, 2], [3, 5, 0], [4, 6, 1]],
        melody: [4, -1, 5, 4, 7, -1, 8, 7, 5, -1, 4, 2, 4, -1, -1, -1,
                 9, -1, 8, 7, 8, -1, 7, 5, 4, -1, 2, 0, -1, -1, -1, -1],
        density: 0.78, decay: 1.7, filterFreq: 2900, sparkle: 0.09, shimmer: 0.14
      }),
    'congratulations': mood('occasion-congratulations', 'Proud Celebration',
      'Proud, bright and triumphant — a moment to shine.', {
        root: 62, scale: MAJOR, tempo: 116, waveform: 'square', padWave: 'triangle',
        pattern: 'fanfare', chords: [[0, 2, 4, 7], [3, 5, 0], [4, 6, 1], [0, 2, 4]],
        melody: [7, -1, 9, -1, 11, -1, 14, -1, 11, -1, 9, 7, 9, -1, -1, -1,
                 11, -1, 12, -1, 14, -1, 16, -1, 14, -1, 11, 9, 7, -1, -1, -1],
        density: 0.94, decay: 0.8, filterFreq: 3200, gain: 0.7, sparkle: 0.32
      }),
    'thank-you': mood('occasion-thank-you', 'Warm Gratitude',
      'Warm and sincere, gratitude in every note.', {
        root: 55, scale: MAJOR, tempo: 76, waveform: 'triangle', padWave: 'sine',
        pattern: 'arpeggio', chords: [[0, 2, 4], [3, 5, 0, 2], [5, 0, 2], [4, 6, 1]],
        melody: [7, 6, 7, 9, 7, 4, 6, -1, 5, 7, 9, 7, 4, -1, -1, -1,
                 9, 11, 9, 7, 9, 7, 6, 4, 2, 4, 0, -1, -1, -1, -1, -1],
        density: 0.82, decay: 1.6, filterFreq: 2600, sparkle: 0.06, shimmer: 0.12
      }),
    'good-luck': mood('occasion-good-luck', 'Brave Good Luck',
      'Brave and hopeful — go show them what you can do.', {
        root: 66, scale: PENTA, tempo: 110, waveform: 'triangle', padWave: 'sine',
        pattern: 'arpeggio', chords: [[0, 2, 3], [4, 0, 2], [3, 4, 1], [2, 3, 4]],
        melody: [3, 5, 7, 8, 10, 8, 7, 8, 10, 12, 10, 8, 7, -1, -1, -1,
                 5, 7, 8, 10, 12, 15, 12, 10, 8, 7, 5, 3, 5, -1, -1, -1],
        density: 0.93, decay: 0.95, filterFreq: 4300, sparkle: 0.22, shimmer: 0.16
      })
  };

  function clone(m) { return JSON.parse(JSON.stringify(m)); }
  function pickFrom(map, id, fallbackId) {
    return clone(map[id] || map[fallbackId] || map[Object.keys(map)[0]]);
  }
  function getCategoryMood(id) { return pickFrom(CATEGORY_MOODS, id, 'love'); }
  function getThemeMood(id) { return pickFrom(THEME_MOODS, id, 'dreamy-love'); }
  function getOccasionMood(id) { return pickFrom(OCCASION_MOODS, id, 'birthday'); }

  /* Card mood: theme = instrument/texture, occasion = harmony/feeling.
     mode: 'auto' (blend, default) | 'theme' | 'occasion'. */
  function resolveCardMood(themeId, occasionId, mode) {
    var theme = getThemeMood(themeId);
    var occasion = getOccasionMood(occasionId);
    if (mode === 'theme') return theme;
    if (mode === 'occasion') return occasion;
    var blended = clone(theme);
    blended.id = 'card-' + themeId + '-' + occasionId;
    blended.label = theme.label + ' × ' + occasion.label;
    blended.description = theme.description + ' ' + occasion.description;
    blended.root = occasion.root;
    blended.scale = clone(occasion.scale);
    blended.chords = clone(occasion.chords);
    blended.melody = clone(occasion.melody);
    blended.tempo = Math.round((theme.tempo + occasion.tempo) / 2);
    blended.density = Math.min(0.97, Math.max(0.4, (theme.density + occasion.density) / 2));
    blended.themeId = themeId;
    blended.occasionId = occasionId;
    return blended;
  }

  /* Self-contained script for an exported greeting: the exact player
     core above + this card's one mood + play/volume wiring.
     Wires #music-btn and #music-volume when present. No autoplay. */
  function standaloneScript(moodConfig, volume) {
    var v = Number(volume);
    if (!isFinite(v)) v = 0.7;
    v = Math.min(1, Math.max(0, v));
    var safeMood = JSON.stringify(moodConfig || getCategoryMood('love'))
      .replace(/</g, '\\u003c');
    return [
      'var WishlyMusicCore=(' + createPlayerCore.toString() + ')(window);',
      'var wishlyMood=' + safeMood + ';',
      'var wishlyPlayer=WishlyMusicCore.createPlayer({volume:' + v + '});',
      '(function(){',
      'var btn=document.getElementById("music-btn");',
      'var slider=document.getElementById("music-volume");',
      'function paint(s){if(!btn)return;',
      'btn.textContent=s.playing?"\\u23F8\\uFE0F Pause music":"\\uD83C\\uDFB5 Play music";',
      'btn.setAttribute("aria-pressed",s.playing?"true":"false");',
      'btn.classList.toggle("playing",s.playing);}',
      'wishlyPlayer.onStateChange(paint);',
      'if(btn){btn.addEventListener("click",function(){',
      'if(!wishlyPlayer.supported()){btn.textContent="Music unavailable here";btn.disabled=true;return;}',
      'wishlyPlayer.toggle(wishlyMood,{source:"card"});});}',
      'if(slider){slider.value=String(Math.round(wishlyPlayer.getVolume()*100));',
      'slider.addEventListener("input",function(){',
      'wishlyPlayer.setVolume(Number(slider.value)/100);});}',
      '})();'
    ].join('\n');
  }

  var player = core.createPlayer({ volume: 0.7 });

  var api = {
    CATEGORY_MOODS: CATEGORY_MOODS,
    THEME_MOODS: THEME_MOODS,
    OCCASION_MOODS: OCCASION_MOODS,
    MOODS: CATEGORY_MOODS,
    getCategoryMood: getCategoryMood,
    getThemeMood: getThemeMood,
    getOccasionMood: getOccasionMood,
    resolveCardMood: resolveCardMood,
    createPlayer: core.createPlayer,
    player: player,
    standaloneScript: standaloneScript
  };

  global.WishlyMusic = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* Wishly — themes & occasions (pure vanilla, no dependencies) */
(function (global) {
  'use strict';

  var THEMES = [
    {
      id: 'dreamy-love',
      name: 'Dreamy Love',
      free: true,
      premium: false,
      occasions: ['love', 'anniversary', 'friendship', 'thank-you'],
      colors: {
        bg: '#fff0f5', bg2: '#ffe0ec', accent: '#e75480', accent2: '#ff9ebb',
        text: '#4a2436', muted: '#9a6b7d', card: '#ffffff'
      },
      font: {
        heading: "Georgia, 'Times New Roman', serif",
        body: "'Segoe UI', system-ui, -apple-system, Arial, sans-serif",
        hand: "'Segoe Script', 'Brush Script MT', cursive"
      },
      particle: 'hearts',
      description: 'Soft pinks and floating hearts for someone you adore.',
      emoji: '💗'
    },
    {
      id: 'birthday',
      name: 'Birthday Bash',
      free: true,
      premium: false,
      occasions: ['birthday', 'congratulations', 'good-luck'],
      colors: {
        bg: '#fff8e6', bg2: '#ffe9c7', accent: '#f59e0b', accent2: '#ec4899',
        text: '#4a3419', muted: '#96794f', card: '#ffffff'
      },
      font: {
        heading: "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif",
        body: "'Segoe UI', system-ui, -apple-system, Arial, sans-serif",
        hand: "'Comic Sans MS', 'Segoe Print', cursive"
      },
      particle: 'mixed',
      description: 'Warm confetti colours and pure celebration energy.',
      emoji: '🎂'
    },
    {
      id: 'vintage-letter',
      name: 'Vintage Letter',
      free: true,
      premium: false,
      occasions: ['love', 'thank-you', 'friendship', 'anniversary'],
      colors: {
        bg: '#f7f0dd', bg2: '#efe3c2', accent: '#9a6b3f', accent2: '#c19a5b',
        text: '#3e2f1c', muted: '#8a7554', card: '#fffdf4'
      },
      font: {
        heading: "Georgia, 'Palatino Linotype', 'Book Antiqua', serif",
        body: "Georgia, 'Times New Roman', serif",
        hand: "'Segoe Script', 'Brush Script MT', cursive"
      },
      particle: 'petals',
      description: 'Aged paper, sepia ink — like a letter kept for years.',
      emoji: '✉️'
    },
    {
      id: 'sakura',
      name: 'Sakura',
      free: true,
      premium: false,
      occasions: ['love', 'friendship', 'good-luck', 'thank-you', 'birthday'],
      colors: {
        bg: '#fff5f7', bg2: '#ffe4ea', accent: '#d96c85', accent2: '#f7a8b8',
        text: '#4d2a33', muted: '#9c707c', card: '#ffffff'
      },
      font: {
        heading: "'Palatino Linotype', Georgia, serif",
        body: "'Segoe UI', system-ui, -apple-system, Arial, sans-serif",
        hand: "'Segoe Script', 'Brush Script MT', cursive"
      },
      particle: 'petals',
      description: 'Cherry-blossom petals drifting on a gentle spring breeze.',
      emoji: '🌸'
    },
    {
      id: 'cosmic',
      name: 'Cosmic',
      free: false,
      premium: true,
      occasions: ['birthday', 'good-luck', 'congratulations', 'anniversary', 'love'],
      colors: {
        bg: '#0b1026', bg2: '#1b2452', accent: '#8b7cf6', accent2: '#38bdf8',
        text: '#eef0ff', muted: '#a5a9d6', card: '#171d42'
      },
      font: {
        heading: "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif",
        body: "'Segoe UI', system-ui, -apple-system, Arial, sans-serif",
        hand: "'Segoe Script', 'Brush Script MT', cursive"
      },
      particle: 'stars',
      description: 'A deep-space night sky for wishes written in the stars.',
      emoji: '✨'
    },
    {
      id: 'elegant-floral',
      name: 'Elegant Floral',
      free: false,
      premium: true,
      occasions: ['anniversary', 'eid', 'thank-you', 'congratulations', 'love'],
      colors: {
        bg: '#f6f3ec', bg2: '#e9e2d0', accent: '#7d8c5c', accent2: '#c9a24b',
        text: '#33301f', muted: '#7c7663', card: '#fffef9'
      },
      font: {
        heading: "'Palatino Linotype', Georgia, serif",
        body: "'Segoe UI', system-ui, -apple-system, Arial, sans-serif",
        hand: "'Segoe Script', 'Brush Script MT', cursive"
      },
      particle: 'petals',
      description: 'Botanical greens and gold — quiet, graceful, timeless.',
      emoji: '🌿'
    }
  ];

  var OCCASIONS = [
    {
      id: 'birthday', label: 'Birthday', emoji: '🎂',
      defaultHeadline: 'Happy Birthday!',
      defaultMessage: 'Wishing you a day as wonderful as you are — filled with laughter, cake, and the people you love most. Here is to another beautiful year!'
    },
    {
      id: 'love', label: 'Love', emoji: '💗',
      defaultHeadline: 'For You, With Love',
      defaultMessage: 'Some people make the world softer just by being in it. You are one of them — and I am so grateful for you, today and always.'
    },
    {
      id: 'friendship', label: 'Friendship', emoji: '🤝',
      defaultHeadline: 'Thank You for Being You',
      defaultMessage: 'Good friends are rare, and you are one of the best. Thank you for every laugh, every late-night talk, and for always showing up.'
    },
    {
      id: 'anniversary', label: 'Anniversary', emoji: '💍',
      defaultHeadline: 'Happy Anniversary!',
      defaultMessage: 'Another year of us — of small moments, big dreams, and choosing each other every single day. I would choose you all over again.'
    },
    {
      id: 'eid', label: 'Eid', emoji: '🌙',
      defaultHeadline: 'Eid Mubarak!',
      defaultMessage: 'May this Eid bring peace to your heart, light to your home, and blessings to you and your family. Eid Mubarak!'
    },
    {
      id: 'congratulations', label: 'Congratulations', emoji: '🎉',
      defaultHeadline: 'Congratulations!',
      defaultMessage: 'You worked for this, you earned this, and you deserve every bit of it. So proud of you — congratulations!'
    },
    {
      id: 'thank-you', label: 'Thank You', emoji: '🙏',
      defaultHeadline: 'Thank You So Much',
      defaultMessage: 'Words feel small for how grateful I am, but thank you — for your kindness, your time, and your heart. It means more than you know.'
    },
    {
      id: 'good-luck', label: 'Good Luck', emoji: '🍀',
      defaultHeadline: 'Good Luck!',
      defaultMessage: 'You have got this. Trust your preparation, breathe, and go shine — I am cheering for you every step of the way. Good luck!'
    }
  ];

  function getTheme(id) {
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === id) return THEMES[i];
    }
    return THEMES[0];
  }

  function getOccasion(id) {
    for (var i = 0; i < OCCASIONS.length; i++) {
      if (OCCASIONS[i].id === id) return OCCASIONS[i];
    }
    return OCCASIONS[0];
  }

  global.WishlyThemes = {
    THEMES: THEMES,
    OCCASIONS: OCCASIONS,
    getTheme: getTheme,
    getOccasion: getOccasion
  };
})(typeof window !== 'undefined' ? window : globalThis);

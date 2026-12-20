/* Wishly by BenCraft-IO — random wish bank.
   Category-based wishes in English + Bangla, independent of the card
   occasion. Pure data + tiny picker helpers; no storage, no network.
   Exposes window.WishlyWishes (and module.exports under Node for tests). */
(function (global) {
  'use strict';

  var CATEGORIES = [
    { id: 'love', label: 'Love', bnLabel: 'ভালোবাসা', emoji: '💗' },
    { id: 'birthday', label: 'Birthday', bnLabel: 'জন্মদিন', emoji: '🎂' },
    { id: 'anniversary', label: 'Anniversary', bnLabel: 'বার্ষিকী', emoji: '💍' },
    { id: 'friendship', label: 'Friendship', bnLabel: 'বন্ধুত্ব', emoji: '🤝' },
    { id: 'work', label: 'Work & Career', bnLabel: 'কাজ ও ক্যারিয়ার', emoji: '💼' },
    { id: 'eid', label: 'Eid', bnLabel: 'ঈদ', emoji: '🌙' },
    { id: 'congratulations', label: 'Congratulations', bnLabel: 'অভিনন্দন', emoji: '🎉' },
    { id: 'thank-you', label: 'Thank You', bnLabel: 'ধন্যবাদ', emoji: '🙏' },
    { id: 'good-luck', label: 'Good Luck', bnLabel: 'শুভকামনা', emoji: '🍀' },
    { id: 'get-well', label: 'Get Well', bnLabel: 'সুস্থ হয়ে ওঠো', emoji: '🌷' },
    { id: 'new-year', label: 'New Year', bnLabel: 'নতুন বছর', emoji: '🎆' },
    { id: 'apology', label: 'Apology / Sorry', bnLabel: 'ক্ষমা চাই', emoji: '🕊️' },
    { id: 'miss-you', label: 'Miss You', bnLabel: 'মিস করি', emoji: '🥹' },
    { id: 'good-morning', label: 'Good Morning', bnLabel: 'সুপ্রভাত', emoji: '🌅' },
    { id: 'good-night', label: 'Good Night', bnLabel: 'শুভ রাত্রি', emoji: '🌙' }
  ];

  /* Every category: at least 8 English + 5 Bangla wishes. */
  var WISH_BANK = {
    love: { en: [
      'You are my favourite hello and my hardest goodbye. I love you — today, tomorrow, always. 💗',
      'In a world of billions, my heart found you, and it chooses you again every single day.',
      'Loving you is the easiest thing I have ever done, and the best decision I never had to think about.',
      'Home was never a place. It is the sound of your laugh and the calm of your hand in mine.',
      'If I had one wish, it would simply be more ordinary days with you — tea, talk, and your smile.',
      'You make my heart feel like it finally arrived somewhere it belongs.',
      'Whatever the future holds, I want to face it standing right beside you.',
      'Thank you for loving me in a way that makes me braver, softer, and more myself.'],
      bn: [
        'তুমি আমার প্রতিদিনের সবচেয়ে সুন্দর মুহূর্ত। ভালোবাসি তোমাকে — আজ, কাল, আজীবন। 💗',
        'কোটি মানুষের ভিড়ে আমার হৃদয় তোমাকেই বেছে নিয়েছে, আর প্রতিদিন নতুন করে বেছে নেয়।',
        'ঘর মানে কোনো জায়গা নয়; ঘর মানে তোমার হাসি আর পাশে থাকার শান্তি।',
        'ভবিষ্যতে যা-ই আসুক, আমি তোমার পাশেই থাকতে চাই — প্রতিটি দিনে, প্রতিটি ঝড়ে।',
        'তোমার ভালোবাসা আমাকে আরও সাহসী, আরও নরম, আরও নিজের মতো করে তুলেছে। ধন্যবাদ।'] },
    birthday: { en: [
      'May this year bring you closer to every dream you once whispered to the stars. Happy Birthday! 🎂',
      'Another year of you in the world — and the world is unmistakably better for it.',
      'Cake, laughter, and people who love you: may your day overflow with all three.',
      'You do not just grow older; you grow kinder, wiser, and more wonderful. Happy Birthday!',
      'Wishing you a year of open doors, good health, and reasons to smile for no reason at all.',
      'Today we celebrate the day someone truly special arrived. That someone is you.',
      'May your candles be many, your worries few, and your heart completely full.',
      'Here is to you — your courage, your laughter, and everything beautiful still ahead.'],
      bn: [
        'জন্মদিনের অনেক অনেক শুভেচ্ছা! তোমার জীবন হোক হাসি, সুখ আর সাফল্যে ভরা। 🎂',
        'আজকের দিনটা তোমার মতোই সুন্দর হোক। নতুন বছরটা নিয়ে আসুক সব স্বপ্নের পূরণ। শুভ জন্মদিন!',
        'তুমি পৃথিবীতে এসেছিলে বলেই পৃথিবীটা একটু বেশি সুন্দর। শুভ জন্মদিন! 💗',
        'বয়স বাড়ুক, কিন্তু মনের তারুণ্য আর হাসিটা থাকুক চিরদিন। জন্মদিন মোবারক!',
        'সুস্বাস্থ্য, শান্তি আর প্রিয়জনদের ভালোবাসায় ভরে উঠুক তোমার আগামী বছর।'] },
    anniversary: { en: [
      'Another year, another chapter of us — and I would still choose you in every lifetime. 💍',
      'Happy anniversary to the person who makes forever sound far too short.',
      'Our story is my favourite one. Thank you for writing it with me, day after day.',
      'Through every season, your hand is still the one I want to hold.',
      'Love is not just the big moments; it is a thousand small kindnesses. Thank you for every one.',
      'We have built something rare: a love that is both a fire and a home.',
      'Here is to the laughter behind us and all the beautiful years still to come.',
      'If I could relive any day, I would start with the day our story began — then do it all again with you.'],
      bn: [
        'আরেকটা বছর, আরেকটা অধ্যায় আমাদের গল্পের। প্রতিটি জন্মে তোমাকেই চাই। 💍',
        'শুভ বার্ষিকী! তুমি পাশে থাকলে চিরকালটাও ছোট মনে হয়।',
        'আমাদের গল্পটাই আমার সবচেয়ে প্রিয়। প্রতিদিন পাশে থাকার জন্য ধন্যবাদ।',
        'সব ঋতু পেরিয়ে আজও তোমার হাতটাই ধরতে চাই — আজীবন।',
        'পেছনের হাসি আর সামনের সুন্দর বছরগুলোর জন্য — শুভ বার্ষিকী, প্রিয়।'] },
    friendship: { en: [
      'Good friends are like stars: you do not always see them, but you know they are there. Thank you for always being there. 🤝',
      'Life gave me many things, but a friend like you is the best of them.',
      'Here is to the laughs we cannot explain and the memories we will never forget.',
      'You are the family I got to choose — and I would choose you every time.',
      'Thank you for listening without judging, helping without asking, and laughing without limits.',
      'Distance means so little when someone means so much. Grateful for you, always.',
      'A true friend walks in when the rest of the world walks out. You have always walked in.',
      'May our friendship keep growing older and stronger, just like the stories we tell.'],
      bn: [
        'বন্ধু মানে শুধু পাশে থাকা নয়, মন থেকে পাশে থাকা। তুমি ঠিক তেমনই একজন। 🤝',
        'জীবনে অনেক কিছু পেয়েছি, কিন্তু তোমার মতো বন্ধু পাওয়াটাই সবচেয়ে বড় পাওয়া।',
        'হাসি, আড্ডা আর অজস্র স্মৃতির জন্য ধন্যবাদ, বন্ধু।',
        'তুমি আমার বেছে নেওয়া পরিবার — প্রতিবার তোমাকেই বেছে নেব।',
        'দূরত্ব যতই হোক, মনের টান কখনো কমে না। সবসময় কৃতজ্ঞ তোমার কাছে।'] },
    work: { en: [
      'Wishing you success that matches your effort — and recognition that finally catches up with your talent. 💼',
      'May every door you knock on this year open a little wider than the last.',
      'Your hard work is building something real. Keep going; the results are on their way.',
      'Here is to new opportunities, fair rewards, and work that makes you proud.',
      'May your career grow as steadily as your courage — step by step, win by win.',
      'You bring skill, honesty, and heart to everything you do. Success looks good on you.',
      'Wishing you a mentor who believes in you, a team that values you, and a future that excites you.',
      'May this be the year your patience turns into promotion and your dreams into a plan.'],
      bn: [
        'তোমার পরিশ্রমের মতোই বড় হোক তোমার সাফল্য, আর মেধার যথার্থ স্বীকৃতি মিলুক। 💼',
        'এই বছর প্রতিটি দরজা তোমার জন্য আরও একটু বেশি খুলে যাক — এই শুভকামনা।',
        'তুমি সত্যিকারের কিছু গড়ছো। এগিয়ে যাও, ফল আসবেই।',
        'নতুন সুযোগ, ন্যায্য পুরস্কার আর গর্ব করার মতো কাজে ভরে উঠুক তোমার ক্যারিয়ার।',
        'ধৈর্য যেন এই বছর পদোন্নতিতে, আর স্বপ্ন যেন পরিকল্পনায় রূপ নেয়।'] },
    eid: { en: [
      'Eid Mubarak! May Allah fill your home with peace, your heart with gratitude, and your table with loved ones. 🌙',
      'Wishing you an Eid full of blessings, sweet moments, and answered duas.',
      'May the joy of Eid stay with you long after the crescent moon has set.',
      'May Allah accept your prayers and fasting, and reward you with health and happiness.',
      'Sending you Eid greetings wrapped in love — may your family always stay close and safe.',
      'On this blessed day, may forgiveness reach every heart and kindness reach every home.',
      'Eid Mubarak to you and your family. May your life be as sweet as the dates and sheer khurma.',
      'May this Eid bring new hope, renewed faith, and countless reasons to say Alhamdulillah.'],
      bn: [
        'ঈদ মোবারক! আল্লাহ তোমার জীবন ভরে দিন শান্তি, বরকত আর প্রিয়জনদের ভালোবাসায়। 🌙',
        'তোমার সব দোয়া কবুল হোক। ঈদের আনন্দ থাকুক সারা বছর জুড়ে। ঈদ মোবারক!',
        'চাঁদের হাসির মতোই উজ্জ্বল হোক তোমার ঈদ। ঈদ মোবারক!',
        'আল্লাহ তোমার নামাজ, রোজা ও সব ইবাদত কবুল করুন। সুস্থ ও সুখী থাকো সবসময়।',
        'পরিবারের সবার সাথে নিরাপদে ও আনন্দে কাটুক তোমার ঈদ। ঈদ মোবারক!'] },
    congratulations: { en: [
      'You did it — and you made it look easy. Congratulations on this amazing achievement! 🎉',
      'Hard work, heart, and courage: you brought all three. So proud of you!',
      'This is only the beginning. Congratulations, and onward to even greater things!',
      'You earned every bit of this moment. Enjoy it fully — you deserve the celebration.',
      'From dream to done: what a journey, and what a finish. Congratulations!',
      'Your success inspires everyone watching. Thank you for showing what is possible.',
      'May this achievement be the first of many doors opening for you.',
      'Well done! The world is noticing what we always knew about you.'],
      bn: [
        'অভিনন্দন! তোমার পরিশ্রম আর মেধার ফল আজ সবার সামনে। আমরা গর্বিত! 🎉',
        'তুমি পেরেছো! এই সাফল্য তোমার প্রাপ্য ছিল। অনেক অনেক অভিনন্দন।',
        'এটা তো শুধু শুরু — সামনে আরও বড় সাফল্য অপেক্ষা করছে। অভিনন্দন!',
        'স্বপ্ন থেকে সত্যি — কী অসাধারণ যাত্রা! মন থেকে অভিনন্দন।',
        'তোমার সাফল্য আমাদের অনুপ্রেরণা। এগিয়ে যাও আরও দূরে।'] },
    'thank-you': { en: [
      'Thank you — for your kindness, your time, and your heart. It meant more than you know. 🙏',
      'Some people make the world softer just by being in it. Thank you for being one of them.',
      'Words are small, but my gratitude is not. Thank you, truly.',
      'You helped without being asked and gave without keeping score. I will not forget it.',
      'Thank you for believing in me on the days I struggled to believe in myself.',
      'Your generosity turned a hard moment into a hopeful one. Thank you.',
      'I am grateful for you — not just for what you did, but for who you are.',
      'May the kindness you give so freely return to you a hundredfold.'],
      bn: [
        'ধন্যবাদ — তোমার দয়া, সময় আর আন্তরিকতার জন্য। এটা আমার কাছে অনেক বড়। 🙏',
        'কিছু মানুষ পৃথিবীটাকে নরম করে দেয় শুধু থাকলেই। তুমি তাদের একজন। ধন্যবাদ।',
        'কথা ছোট, কিন্তু কৃতজ্ঞতা অনেক বড়। মন থেকে ধন্যবাদ।',
        'না চাইতেই পাশে দাঁড়িয়েছো, হিসাব না রেখেই দিয়েছো — ভুলব না কখনো।',
        'তুমি যে ভালোবাসা ছড়াও, তা শতগুণ হয়ে ফিরে আসুক তোমার কাছেই।'] },
    'good-luck': { en: [
      'Good luck! You have prepared, you are ready — now go and shine. 🍀',
      'Luck favours the brave, and you are one of the bravest I know. You have got this!',
      'Sending you all my luck and belief. Go show them what you can do!',
      'May every question be kind, every step steady, and every result in your favour.',
      'You do not need luck — but take mine anyway, just for extra sparkle.',
      'Deep breath, clear mind, brave heart. This is your moment.',
      'Wishing you calm nerves, sharp focus, and a result worth celebrating.',
      'Whatever happens, I am proud of you for daring to try. Good luck!'],
      bn: [
        'শুভকামনা রইলো! তুমি প্রস্তুত, এখন শুধু নিজের সেরাটা দাও। 🍀',
        'ভাগ্য সাহসীদের পক্ষে থাকে — আর তুমি তাদেরই একজন। তুমি পারবেই!',
        'আমার সব শুভকামনা তোমার সাথে। এগিয়ে যাও, জয় তোমারই হবে!',
        'মন শান্ত থাকুক, মনোযোগ থাকুক তীক্ষ্ণ — ফল হোক উদ্‌যাপনের মতো।',
        'যা-ই হোক, চেষ্টা করার সাহসের জন্যই আমি তোমাকে নিয়ে গর্বিত।'] },
    'get-well': { en: [
      'Wishing you gentle rest, steady healing, and strength returning day by day. Get well soon! 🌷',
      'May each morning feel a little lighter than the last. We are all thinking of you.',
      'Take all the time you need — your only job right now is to heal.',
      'Sending you warmth, patience, and hope. Better days are already on their way.',
      'May good care, good food, and loving people surround you until you are fully well.',
      'Your smile is missed. Rest well and come back to us healthy and strong.',
      'Healing is not a race. Be kind to yourself, and let us carry the worry for a while.',
      'Praying for your complete recovery and many healthy, happy days ahead.'],
      bn: [
        'দ্রুত সুস্থ হয়ে ওঠো! প্রতিদিন একটু একটু করে শক্তি ফিরে আসুক তোমার। 🌷',
        'প্রতিটি সকাল আগের চেয়ে হালকা লাগুক — আমরা সবাই তোমার কথা ভাবছি।',
        'তাড়াহুড়ো নেই; এখন তোমার একমাত্র কাজ বিশ্রাম আর সুস্থ হওয়া।',
        'ভালো যত্ন, ভালো খাবার আর প্রিয়জনদের ভালোবাসায় ঘিরে থাকো।',
        'তোমার সম্পূর্ণ সুস্থতার জন্য দোয়া রইলো। হাসিমুখে ফিরে এসো আমাদের মাঝে।'] },
    'new-year': { en: [
      'Happy New Year! May the next twelve months be gentle with your heart and generous with your dreams. 🎆',
      'New year, new courage. Wishing you health, peace, and beautiful beginnings.',
      'May you leave behind what hurt you and carry forward only what healed you.',
      'Here is to fresh pages, brave plans, and people who make the journey worthwhile.',
      'Wishing you a year of answered prayers, unexpected blessings, and quiet joy.',
      'May this year surprise you in the best possible ways.',
      'Health first, happiness often, success steadily — that is my New Year wish for you.',
      'Cheers to new memories with the same beloved faces. Happy New Year!'],
      bn: [
        'শুভ নববর্ষ! আগামী বারো মাস তোমার মনের প্রতি কোমল আর স্বপ্নের প্রতি উদার হোক। 🎆',
        'নতুন বছর, নতুন সাহস। সুস্বাস্থ্য, শান্তি আর সুন্দর শুরুর শুভেচ্ছা।',
        'যা কষ্ট দিয়েছে তা পেছনে ফেলে, যা সারিয়ে তুলেছে তাই সাথে নিয়ে এগিয়ে যাও।',
        'নতুন পৃষ্ঠা, সাহসী পরিকল্পনা আর প্রিয় মানুষে ভরে উঠুক তোমার বছর।',
        'প্রথমে সুস্থতা, প্রায়ই সুখ, ধীরে ধীরে সাফল্য — এটাই তোমার জন্য আমার নববর্ষের শুভেচ্ছা।'] },
    apology: { en: [
      'I am truly sorry. You deserved better from me, and I am working to be better. 🕊️',
      'No excuses — just my sincere apology and a promise to listen more carefully.',
      'I hurt someone I care about, and that sits heavy on my heart. Please forgive me.',
      'Sorry for my words, my timing, and the pain they caused. You matter more than my pride.',
      'I cannot undo yesterday, but I can honour you with honesty and change from today.',
      'Please take all the time you need. I will be here, sorry and sincere, whenever you are ready.',
      'Our relationship is worth more than being right. I am sorry — can we start again?',
      'Thank you for telling me how you felt. I heard you, and I am sorry.'],
      bn: [
        'আমি সত্যিই দুঃখিত। তুমি আমার কাছে আরও ভালো আচরণের যোগ্য ছিলে। ক্ষমা করো। 🕊️',
        'কোনো অজুহাত নয় — শুধু আন্তরিক ক্ষমা চাই, আর আরও মন দিয়ে শোনার প্রতিশ্রুতি।',
        'প্রিয় মানুষকে কষ্ট দিয়েছি, এটা মনে ভার হয়ে আছে। দয়া করে ক্ষমা করো।',
        'আমার কথায় ও আচরণে যে কষ্ট পেয়েছো, তার জন্য দুঃখিত। অহংকারের চেয়ে তুমি বড়।',
        'গতকাল বদলাতে পারব না, কিন্তু আজ থেকে সততা আর পরিবর্তন দিয়ে তোমাকে সম্মান করতে পারি।'] },
    'miss-you': { en: [
      'I miss you in the small moments most — a song, a joke, a cup of tea that tastes like memories. 🥹',
      'Distance is doing its best, but it cannot touch how much you mean to me.',
      'Some people leave a space no one else can fill. That space is yours, and I miss you.',
      'Counting the days until your laugh is in the same room again.',
      'You are far away, yet somehow in everything I do. Miss you, always.',
      'If missing you were a place, I would be living there. Come back soon.',
      'The world feels a little quieter without you in it. I miss your voice.',
      'Until we meet again, know that someone here thinks of you every single day.'],
      bn: [
        'ছোট ছোট মুহূর্তেই তোমাকে সবচেয়ে বেশি মিস করি — একটা গান, একটা হাসি, এক কাপ চা। 🥹',
        'দূরত্ব যতই চেষ্টা করুক, তুমি আমার কাছে কতটা — তা বদলাতে পারবে না।',
        'কিছু মানুষের জায়গা কেউ নিতে পারে না। সেই জায়গাটা তোমারই। মিস করি তোমাকে।',
        'তোমার হাসি আবার একই ঘরে শোনার দিন গুনছি।',
        'আবার দেখা না হওয়া পর্যন্ত জেনে রেখো — এখানে কেউ প্রতিদিন তোমার কথা ভাবে।'] },
    'good-morning': { en: [
      'Good morning! May today be soft with you and generous with good news. 🌅',
      'Wake up, sunshine — the world is a little brighter because you are in it.',
      'Wishing you a calm mind, a warm cup of something lovely, and a day that treats you kindly.',
      'May your morning bring clarity, your afternoon bring progress, and your evening bring peace.',
      'A new day is a new page. I hope yours begins with a smile.',
      'Good morning to my favourite person. Go gently, shine brightly.',
      'May today give you one beautiful surprise and many small reasons to be grateful.',
      'Sending you morning light and quiet courage for whatever today holds.'],
      bn: [
        'সুপ্রভাত! আজকের দিনটা তোমার প্রতি কোমল হোক, আর সুসংবাদে ভরে উঠুক। 🌅',
        'ঘুম ভাঙুক হাসি দিয়ে — তুমি আছো বলেই পৃথিবীটা একটু বেশি উজ্জ্বল।',
        'শান্ত মন, এক কাপ প্রিয় পানীয় আর সদয় একটা দিনের শুভেচ্ছা রইলো।',
        'সকাল আনুক স্পষ্টতা, দুপুর আনুক অগ্রগতি, সন্ধ্যা আনুক শান্তি।',
        'নতুন দিন মানেই নতুন পৃষ্ঠা। তোমার পৃষ্ঠাটা শুরু হোক হাসি দিয়ে।'] },
    'good-night': { en: [
      'Good night. May your dreams be kind and tomorrow be even kinder. 🌙',
      'Rest now — you did enough today, and you are enough, always.',
      'Sending you quiet stars, soft pillows, and a heart free of worries.',
      'May sleep repair what the day tired, and morning return your strength.',
      'Close your eyes knowing you are loved more than words can hold.',
      'Good night to my favourite thought of the day. Sleep well.',
      'Let the night carry away every worry and leave only peace behind.',
      'Dream of beautiful places; wake to a day that feels like one.'],
      bn: [
        'শুভ রাত্রি। তোমার স্বপ্ন হোক কোমল, আর আগামীকাল হোক আরও সদয়। 🌙',
        'এবার বিশ্রাম নাও — আজ যথেষ্ট করেছো, আর তুমি সবসময়ই যথেষ্ট।',
        'নীরব তারা, নরম বালিশ আর দুশ্চিন্তামুক্ত মন নিয়ে ঘুমাও।',
        'ঘুম সারিয়ে তুলুক দিনের ক্লান্তি, সকাল ফিরিয়ে দিক শক্তি।',
        'জেনে ঘুমাও — তুমি কথার চেয়েও বেশি ভালোবাসা পাও। শুভ রাত্রি।'] }
  };

  function getCategory(id) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === id) return CATEGORIES[i];
    }
    return CATEGORIES[0];
  }

  /* Pick a wish. lang: 'en' | 'bn' | 'both'. avoidKey prevents an
     immediate repeat of the same category+language+index. */
  function pick(categoryId, lang, avoidKey, randomFn) {
    var rand = typeof randomFn === 'function' ? randomFn : Math.random;
    var cat = getCategory(categoryId);
    var bank = WISH_BANK[cat.id];
    function draw(list) {
      var idx = Math.min(list.length - 1, Math.max(0, Math.floor(rand() * list.length)));
      return { idx: idx, text: list[idx] };
    }
    if (lang === 'both') {
      var en = draw(bank.en), bn = draw(bank.bn);
      var key = cat.id + ':both:' + en.idx + '+' + bn.idx;
      if (key === avoidKey) {
        en = { idx: (en.idx + 1) % bank.en.length, text: bank.en[(en.idx + 1) % bank.en.length] };
        key = cat.id + ':both:' + en.idx + '+' + bn.idx;
      }
      return { category: cat.id, lang: 'both', text: en.text + '\n\n' + bn.text, key: key };
    }
    var useLang = lang === 'bn' ? 'bn' : 'en';
    var list = bank[useLang];
    var got = draw(list);
    var k = cat.id + ':' + useLang + ':' + got.idx;
    if (list.length > 1 && k === avoidKey) {
      got = { idx: (got.idx + 1) % list.length, text: list[(got.idx + 1) % list.length] };
      k = cat.id + ':' + useLang + ':' + got.idx;
    }
    return { category: cat.id, lang: useLang, text: got.text, key: k };
  }

  var api = {
    CATEGORIES: CATEGORIES,
    WISH_BANK: WISH_BANK,
    getCategory: getCategory,
    pick: pick
  };
  global.WishlyWishes = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

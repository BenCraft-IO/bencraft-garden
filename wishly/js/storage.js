/* Wishly — draft (localStorage) + images (IndexedDB) storage.
   Pure vanilla, no dependencies. Graceful in-memory fallback when
   localStorage / IndexedDB are unavailable (private mode, file://, Node). */
(function (global) {
  'use strict';

  var DRAFT_KEY = 'wishly-draft-v1';
  var DB_NAME = 'wishly-db';
  var STORE = 'images';

  /* ---------- draft (localStorage, images stripped) ---------- */

  var memoryDraft = null;
  var sessionOnly = false; // privacy mode: NO localStorage / IndexedDB writes at all

  function setSessionOnly(on) { sessionOnly = !!on; return sessionOnly; }
  function isSessionOnly() { return sessionOnly; }

  function stripImages(value) {
    if (Array.isArray(value)) {
      return value
        .filter(function (v) { return !(typeof v === 'string' && v.indexOf('data:image') === 0); })
        .map(stripImages);
    }
    if (value && typeof value === 'object') {
      var out = {};
      Object.keys(value).forEach(function (key) {
        if (key === 'images' || key === 'image' || key === 'dataUrl' ||
            key === 'photo' || key === 'photos') return;
        var v = value[key];
        if (typeof v === 'string' && v.indexOf('data:image') === 0) return;
        out[key] = stripImages(v);
      });
      return out;
    }
    return value;
  }

  function ls() {
    try {
      var s = global.localStorage;
      if (!s) return null;
      var probe = '__wishly_probe__';
      s.setItem(probe, '1');
      s.removeItem(probe);
      return s;
    } catch (e) { return null; }
  }

  function saveDraft(state) {
    var clean = stripImages(state || {});
    memoryDraft = clean;
    if (sessionOnly) return clean; // session-only: memory only, nothing persisted
    var s = ls();
    if (s) {
      try { s.setItem(DRAFT_KEY, JSON.stringify(clean)); } catch (e) { /* quota: keep memory copy */ }
    }
    return clean;
  }

  function loadDraft() {
    if (sessionOnly) return memoryDraft ? JSON.parse(JSON.stringify(memoryDraft)) : null;
    var s = ls();
    if (s) {
      try {
        var raw = s.getItem(DRAFT_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) { /* fall through to memory */ }
    }
    return memoryDraft ? JSON.parse(JSON.stringify(memoryDraft)) : null;
  }

  /* Clearing a draft means ALL of it: the localStorage text AND the
     IndexedDB photos. (Photos survive a browser cache/history clear —
     they are site data — so this is the reliable way to remove them.)
     Returns a promise that resolves once the photo store is cleared. */
  function clearDraft() {
    memoryDraft = null;
    [global.localStorage, global.sessionStorage].forEach(function (store) {
      if (!store) return;
      try {
        var keys = [];
        for (var i = 0; i < store.length; i++) {
          var k = store.key(i);
          if (k && k.indexOf('wishly') === 0) keys.push(k);
        }
        keys.forEach(function (k) { store.removeItem(k); });
      } catch (e) { /* storage unavailable */ }
    });
    return clearImages();
  }

  /* Remove every persisted copy (all wishly* localStorage keys +
     sessionStorage keys + IndexedDB photos) but KEEP the in-memory
     session copies. Used when privacy mode is switched on: current
     work stays on screen, nothing remains saved in the browser. */
  function clearPersisted() {
    [global.localStorage, global.sessionStorage].forEach(function (store) {
      if (!store) return;
      try {
        var keys = [];
        for (var i = 0; i < store.length; i++) {
          var k = store.key(i);
          if (k && k.indexOf('wishly') === 0) keys.push(k);
        }
        keys.forEach(function (k) { store.removeItem(k); });
      } catch (e) { /* storage unavailable */ }
    });
    return clearImages().then(function (ok) {
      // clearImages wiped memory too; caller re-saves session photos
      // into memory via saveImage (a no-write in session-only mode).
      return ok;
    });
  }

  /* RESET EVERYTHING: draft, settings, theme, photos, in-memory
     copies — and delete the whole IndexedDB database so no Wishly
     data remains saved in this browser. Resolves true only if the
     persisted copies really were removed. */
  function resetAll() {
    memoryDraft = null;
    memoryImages.clear();
    var lsOk = true;
    [global.localStorage, global.sessionStorage].forEach(function (store) {
      if (!store) return;
      try {
        var keys = [];
        for (var i = 0; i < store.length; i++) {
          var k = store.key(i);
          if (k && k.indexOf('wishly') === 0) keys.push(k);
        }
        keys.forEach(function (k) { store.removeItem(k); });
      } catch (e) { lsOk = false; }
    });
    return clearImages().then(function (photosOk) {
      return deleteDatabase().then(function (dbOk) {
        return lsOk && photosOk && dbOk;
      });
    });
  }

  function deleteDatabase() {
    if (!global.indexedDB || typeof global.indexedDB.deleteDatabase !== 'function') {
      return Promise.resolve(true); // store already cleared / no IDB
    }
    var closeFirst = dbPromise
      ? dbPromise.then(function (db) { try { db.close(); } catch (e) {} }).catch(function () {})
      : Promise.resolve();
    return closeFirst.then(function () {
      dbPromise = null;
      return new Promise(function (resolve) {
        var settled = false;
        var done = function (ok) { if (!settled) { settled = true; resolve(ok); } };
        try {
          var req = global.indexedDB.deleteDatabase(DB_NAME);
          req.onsuccess = function () { done(true); };
          req.onerror = function () { done(false); };
          req.onblocked = function () { /* another tab holds it; wait for success/timeout */ };
          setTimeout(function () { done(false); }, 3000);
        } catch (e) { done(false); }
      });
    });
  }

  /* ---------- images (IndexedDB, in-memory fallback) ---------- */

  var memoryImages = new Map(); // id -> {id, dataUrl, seq}
  var seqCounter = 0;
  var dbPromise = null;
  var idbBroken = false;

  function openDb() {
    if (idbBroken || !global.indexedDB) return Promise.reject(new Error('IndexedDB unavailable'));
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      var req;
      try { req = global.indexedDB.open(DB_NAME, 1); }
      catch (e) { idbBroken = true; reject(e); return; }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { idbBroken = true; dbPromise = null; reject(req.error); };
      req.onblocked = function () { idbBroken = true; dbPromise = null; reject(new Error('IndexedDB blocked')); };
    });
    return dbPromise;
  }

  function tx(mode, run) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(STORE, mode);
        var store = t.objectStore(STORE);
        var req = run(store);
        t.oncomplete = function () { resolve(req ? req.result : undefined); };
        t.onerror = function () { reject(t.error); };
        t.onabort = function () { reject(t.error || new Error('IndexedDB transaction aborted')); };
      });
    });
  }

  function toDataUrl(input) {
    if (typeof input === 'string') return Promise.resolve(input);
    if (input && typeof input === 'object') {
      // Blob / File
      if (typeof global.FileReader !== 'undefined' &&
          typeof Blob !== 'undefined' && input instanceof Blob) {
        return new Promise(function (resolve, reject) {
          var reader = new global.FileReader();
          reader.onload = function () { resolve(reader.result); };
          reader.onerror = function () { reject(reader.error); };
          reader.readAsDataURL(input);
        });
      }
      if (typeof input.arrayBuffer === 'function') {
        return input.arrayBuffer().then(function (buf) {
          var bytes = new Uint8Array(buf);
          var binary = '';
          var chunk = 0x8000;
          for (var i = 0; i < bytes.length; i += chunk) {
            binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
          }
          var type = input.type || 'image/png';
          return 'data:' + type + ';base64,' + global.btoa(binary);
        });
      }
      if (typeof input.dataUrl === 'string') return Promise.resolve(input.dataUrl);
    }
    return Promise.reject(new TypeError('saveImage: expected a Blob or data URL string'));
  }

  function saveImage(id, blobOrDataUrl) {
    var key = String(id);
    return toDataUrl(blobOrDataUrl).then(function (dataUrl) {
      var record = { id: key, dataUrl: dataUrl, seq: Date.now() * 1000 + (seqCounter++ % 1000) };
      memoryImages.set(key, record);
      if (sessionOnly) return { id: key, dataUrl: dataUrl }; // no IndexedDB write
      return tx('readwrite', function (store) { return store.put(record); })
        .then(function () { return { id: key, dataUrl: dataUrl }; })
        .catch(function () { return { id: key, dataUrl: dataUrl }; }); // memory fallback
    });
  }

  function sorted(records) {
    return records
      .slice()
      .sort(function (a, b) { return (a.seq || 0) - (b.seq || 0); })
      .map(function (r) { return { id: r.id, dataUrl: r.dataUrl }; });
  }

  function getImages() {
    if (sessionOnly) return Promise.resolve(sorted(Array.from(memoryImages.values())));
    return tx('readonly', function (store) { return store.getAll(); })
      .then(function (records) {
        // Merge: memory may hold newer fallback saves whose IDB put failed.
        var byId = {};
        (Array.isArray(records) ? records : []).forEach(function (r) { if (r && r.id != null) byId[r.id] = r; });
        memoryImages.forEach(function (r, id) { byId[id] = r; });
        return sorted(Object.keys(byId).map(function (k) { return byId[k]; }));
      })
      .catch(function () { return sorted(Array.from(memoryImages.values())); });
  }

  /* Resolve true only when the delete really landed: either the
     IndexedDB transaction completed, or IndexedDB is unavailable and
     the in-memory copy (already removed above) was the only copy. */
  function deleteLanded() { return !global.indexedDB || idbBroken; }

  function deleteImage(id) {
    var key = String(id);
    memoryImages.delete(key);
    return tx('readwrite', function (store) { return store.delete(key); })
      .then(function () { return true; })
      .catch(function () { return deleteLanded(); });
  }

  function clearImages() {
    memoryImages.clear();
    return tx('readwrite', function (store) { return store.clear(); })
      .then(function () { return true; })
      .catch(function () { return deleteLanded(); });
  }

  global.WishlyStorage = {
    saveDraft: saveDraft,
    loadDraft: loadDraft,
    clearDraft: clearDraft,
    clearAll: clearDraft,
    resetAll: resetAll,
    clearPersisted: clearPersisted,
    setSessionOnly: setSessionOnly,
    isSessionOnly: isSessionOnly,
    saveImage: saveImage,
    getImages: getImages,
    deleteImage: deleteImage,
    clearImages: clearImages,
    // exposed for tests / debugging
    DRAFT_KEY: DRAFT_KEY,
    DB_NAME: DB_NAME
  };
})(typeof window !== 'undefined' ? window : globalThis);

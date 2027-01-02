/* =========================================================
   MAI CITY SHINES — Service Worker
   Cache-first app-shell strategy so the app opens and works
   fully offline once it has been loaded one time.
   Bump CACHE_NAME whenever index.html/sw.js content changes
   so users get the new version instead of a stale cache.
   ========================================================= */

/* Same version string as index.html's APP_VERSION and the release zip
   filename (MCS+DD+MM+DAYLETTERS+3-digit serial, e.g. MCS0311TU125) — keep these three in sync
   on every release so it's always clear which files go together. */
const CACHE_NAME = 'mcs-cache-MCS#897';
/* 🌐 0312TH (مالک کا حکم — نئے پتے پر «This site can't be reached / ERR_FAILED»): Cloudflare Pages پر index.html → «/» موڑ (308)؛
   موڑا ہوا جواب صفحہ کھولنے (navigate) میں کروم رد کر دیتا ہے۔ یہاں ہر navigate جواب صاف (موڑ کے بغیر) اور خالی ہو تو سیدھا نیٹ — کبھی ERR_FAILED نہیں۔ */
try { (function () { const o = FetchEvent.prototype.respondWith; if (o.__pbtNav) return;
  const w = function (p) { const req = this.request; if (!req || req.mode !== 'navigate') return o.call(this, p);
    return o.call(this, Promise.resolve(p).then(async (r) => { if (!r) return fetch(req);
      if (r.redirected) return new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }); return r; }, () => fetch(req))); };
  w.__pbtNav = 1; FetchEvent.prototype.respondWith = w; })(); } catch (e) {}

/* MCS0311TU125: فونٹ (10-13MB) الگ مستقل کیش میں — ہر ورژن پر مٹتے نہیں تھے تو ہر اپڈیٹ کے بعد دوبارہ
   ڈاؤن لوڈ ہوتے اور تب تک نوری نستعلیق/کشیدہ نظر نہیں آتا تھا۔ */
const FONT_CACHE = 'mcs-fonts-v1';
/* MCS#877: فائربیس وغیرہ کی فائلوں کے پتے میں ورژن ہے، اس لیے ایک بار اتری تو ہر اپڈیٹ کے بعد بھی رہتی ہیں؛ پہلی انسٹال پر ہی محفوظ، تاکہ نیٹ کے بغیر بھی ایپ فوراً اور پوری کھلے۔ ورژن index.html والا ہی رکھیں */
const LIB_CACHE = 'mcs-lib-v1';
const LIBS = ['app', 'firestore', 'auth'].map((n) => 'https://www.gstatic.com/firebasejs/12.19.0/firebase-' + n + '.js');
const isLib = (url) => (url.hostname === 'www.gstatic.com' && /\/firebasejs\//.test(url.pathname)) || url.hostname === 'cdn.jsdelivr.net';
const SMALL_FONTS = ['./fonts/Selawik-Regular.woff2', './fonts/Selawik-Bold.woff2'];
const keepFonts = () => caches.open(FONT_CACHE).then((c) => Promise.all(SMALL_FONTS.map((u) => c.match(u).then((h) => h || c.add(u).catch(() => {})))));
const keepLibs = () => caches.open(LIB_CACHE).then((c) => Promise.all(LIBS.map((u) => c.match(u).then((h) => h || c.add(u).catch(() => {})))));
const isFontReq = (url) => /\.(ttf|otf|woff2?)$/i.test(url.pathname);
/* Font files (fonts/*.ttf) are intentionally NOT in APP_SHELL below —
   they are large (10-13MB each) and would slow down or risk failing the
   very first install. The generic fetch handler further down caches them
   automatically the first time the app actually loads/uses them, so they
   still work offline after that first run. */
const APP_SHELL = [
  './',
  './index.html',
  './list.html',
  './form.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512-maskable.png'
];

/* ---- Install: pre-cache the app shell ---- */
/* MCS0811SU241: index.html ہمیشہ سرور کی تازہ کاپی سے — نام کے ساتھ ورژن لگا کر مانگتے ہیں تاکہ درمیان کی کیش (CDN) پرانی فائل نہ دے؛
   اور اگر آئی ہوئی فائل میں یہی ورژن نہ ہو تو پرانی کو نیا کہہ کر محفوظ نہیں کرتے — دوبارہ کوشش، ناکام ہو تو پرانا ورژن چلتا رہے گا */
const SW_VERSION = CACHE_NAME.replace('mcs-cache-', '');
async function clean(r) {
  if (!r || !r.redirected) return r;
  const body = await r.blob();
  return new Response(body, { status: r.status, statusText: r.statusText, headers: r.headers });
}
async function freshIndex(cache) {
  let lastErr = null;
  for (let i = 0; i < 4; i++) {
    try {
      /* MCS0312TH757: نئے پتے (Cloudflare Pages) پر index.html → «/» موڑ (308) — موڑا ہوا جواب کروم کھولتا نہیں (ERR_FAILED)؛ اس لیے سیدھا «./» اور صاف نقل */
      const r = await clean(await fetch('./?v=' + encodeURIComponent(SW_VERSION) + '&t=' + Date.now() + '_' + i, { cache: 'reload' }));
      if (!r.ok) throw new Error('index http ' + r.status);
      const txt = await r.clone().text();
      if (txt.indexOf(SW_VERSION) < 0) throw new Error('stale index');
      await cache.put('./index.html', r.clone());
      await cache.put('./', r.clone());
      return;
    } catch (e) { lastErr = e; await new Promise((res) => setTimeout(res, 1500)); }
  }
  throw lastErr || new Error('index');
}
self.addEventListener('install', (event) => {
  event.waitUntil(Promise.race([Promise.all([keepLibs(), keepFonts()]), new Promise((r) => setTimeout(r, 6000))]).catch(() => {}));   /* نہ ملے تو انسٹال نہیں رکتی */
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) =>
        freshIndex(cache).then(() =>
          /* MCS2811SA706: آئیکن وغیرہ فون میں پہلے سے ہوں تو وہی کاپی — دوبارہ ڈاؤن لوڈ نہیں */
          Promise.all(APP_SHELL.filter((u) => u !== './' && u !== './index.html').map((u) =>
            (/\.png$/.test(u) ? caches.match(u) : Promise.resolve(null)).then((old) => old ? cache.put(u, old) : cache.add(new Request(u, { cache: 'reload' })))))
        )
      )
      .then(() => self.skipWaiting())
  );
});

/* ---- Activate: clean up old cache versions ---- */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => (key.startsWith('mcs-cache-') || key.startsWith('mcs-fonts-')) && key !== CACHE_NAME && key !== FONT_CACHE) /* 🛡️ صرف اپنے پرانے کیش */
            .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

/* ---- Fetch: cache-first, fall back to network, then cache the result ----
   This guarantees the app boots even with zero connectivity, while still
   picking up newer files opportunistically when online. */
self.addEventListener('fetch', (event) => {
  /* ہیلپ ڈیسک (#33): pbtcodelabs-pbt.github.io/help/ کی فائلیں (widget.js) کبھی کیش نہیں — ہر ایپ میں نیا بٹن فوراً */
  try { const _hd = new URL(event.request.url); if (_hd.hostname === 'pbtcodelabs-pbt.github.io' && _hd.pathname.startsWith('/help/')) return; } catch (_e) {}
  if (event.request.method !== 'GET') return;

  /* MCS29SEPTU0352AM: صرف اپنی سائٹ کی فائلیں اور گوگل کے فونٹ/فائربیس SDK کیش ہوں۔
     فائربیس کے لائیو ڈیٹا (firestore.googleapis.com)، واٹس ایپ وغیرہ کو ہاتھ نہ لگائیں —
     پہلے یہ بھی کیش ہو رہے تھے جس سے میموری بھرتی اور sync میں رکاوٹ کا خطرہ تھا۔ */
  const url = new URL(event.request.url);
  const allowed = url.origin === self.location.origin ||
                  url.hostname === 'www.gstatic.com' ||
                  url.hostname === 'fonts.googleapis.com' ||
                  url.hostname === 'fonts.gstatic.com' ||
                  /* MCS11OCTSU0913AM: بورڈ اسکین والی پڑھائی کی فائلیں ایک بار آ کر فون میں رہیں */
                  url.hostname === 'cdn.jsdelivr.net';
  if (!allowed) return;

  /* MCS#857: پالیسی اور اکاؤنٹ حذف والے صفحے ہمیشہ سیدھے سرور سے — پہلے ان کی جگہ ایپ کا ہوم کھل جاتا تھا */
  if (url.origin === self.location.origin && /\/(privacy|delete-account)(\.html)?$/.test(url.pathname)) return;

  if (isLib(url)) {
    event.respondWith(caches.open(LIB_CACHE).then((c) => c.match(event.request).then((hit) => hit || fetch(event.request).then((r) => { if (r && r.status === 200) c.put(event.request, r.clone()); return r; }))));
    return;
  }

  if (isFontReq(url)) {
    event.respondWith(
      caches.open(FONT_CACHE).then((cache) =>
        cache.match(event.request).then((hit) => hit || fetch(event.request).then((response) => {
          if (response && response.status === 200) cache.put(event.request, response.clone());
          return response;
        }))
      )
    );
    return;
  }

  /* MCS0312TH757: صفحہ کھولنا (navigate) — محفوظ صفحہ (سوالیہ حصے کے بغیر بھی) پہلے، ہمیشہ صاف (موڑ کے بغیر)؛ کچھ نہ ملے تو کبھی خالی جواب نہیں (ERR_FAILED) */
  if (event.request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const hit = (await cache.match(event.request, { ignoreSearch: true })) || (await cache.match('./')) || (await cache.match('./index.html'));
      if (hit) return clean(hit);   /* MCS#871: محفوظ صفحہ ہو تو ہر بار 5MB دوبارہ نہیں اترتا — نیا ورژن نیا sw.js خود لاتا ہے */
      const net = fetch(event.request).then(clean).then((r) => { if (r && r.status === 200 && /\/(index\.html)?$/.test(url.pathname)) cache.put('./', r.clone()); return r; });
      try { return await net; } catch (e) { return new Response('<meta charset="utf-8"><body style="font-family:sans-serif;padding:40px;text-align:center">⏳ Internet needed for first open — please try again.<script>setTimeout(function(){location.reload()},3000)</script>', { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }); }
    })());
    return;
  }

  event.respondWith(
    /* MCS#877: «icon-192.png?v=…» کی نقل «icon-192.png» کے نام سے محفوظ ہے — نیٹ کے بغیر ٹوٹی تصویر نہ آئے */
    caches.match(event.request).then((c0) => c0 || (url.origin === self.location.origin && /\/icons\//.test(url.pathname) ? caches.match(event.request, { ignoreSearch: true }) : c0)).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached || Response.error()); // offline and not cached: nothing more we can do

      return cached || networkFetch;
    })
  );
});

/* MCS2511WE674 (مالک کا حکم): فون کے اوپر اطلاع (Web Push) — سرور /mcsrem یاد دہانی کا وقت آنے پر بھیجتا ہے؛ ایپ بند ہو تب بھی */
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { t: 'My City Shines', b: event.data ? event.data.text() : '' }; }
  event.waitUntil(self.registration.showNotification(d.t || 'My City Shines', {
    body: d.b || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192-maskable.png', tag: d.tag || 'mcs', renotify: true, requireInteraction: d.k === 'rem', vibrate: d.k === 'rem' ? [500, 200, 500, 200, 500, 200, 800] : [200, 100, 200],
    data: { url: d.u || './' }
  }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if (c.url.startsWith(self.registration.scope) && 'focus' in c) { try { c.postMessage({ mnote: url }); } catch (e) {} return c.focus(); } }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});

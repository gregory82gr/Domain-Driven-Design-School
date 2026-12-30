/* Offline support: precache the whole app.
   The app shell (HTML/CSS/manifest and the scripts in index.html) is network-first, so an online
   visit always gets the latest deploy; the cache is the offline fallback. The scripts with the content
   of the pages open at once from the cache and are refreshed in the background. Icons are cache-first.
   Bump VERSION whenever you change any file so the precache is refreshed too. */
const VERSION = 'v1.13.0';
const CACHE = `ddd-${VERSION}`;
const SHELL = ['catalog', 'pages', 'loader', 'engine', 'search', 'progress', 'app'].map(n => new URL(`js/${n}.js`, self.location).pathname);
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/catalog.js',
  './js/dead-ends.js',
  './js/distinctions.js',
  './js/engine.js',
  './js/figures.js',
  './js/glossary.js',
  './js/help.js',
  './js/labs.js',
  './js/labs/bank-3.js',
  './js/labs/bank-4.js',
  './js/labs/bank-5.js',
  './js/labs/bank-6.js',
  './js/labs/bank.js',
  './js/labs/code-bank.js',
  './js/labs/code-nexus.js',
  './js/labs/nexus-4.js',
  './js/labs/nexus-5.js',
  './js/labs/nexus-6.js',
  './js/labs/nexus-7.js',
  './js/labs/nexus-8.js',
  './js/labs/nexus.js',
  './js/labs/overview.js',
  './js/lesson.js',
  './js/lessons/aggregate-roots.js',
  './js/lessons/aggregate-size.js',
  './js/lessons/agreements.js',
  './js/lessons/anti-corruption-layer.js',
  './js/lessons/application-services.js',
  './js/lessons/architecture-styles.js',
  './js/lessons/bounded-contexts.js',
  './js/lessons/concurrency.js',
  './js/lessons/context-map.js',
  './js/lessons/context-ownership.js',
  './js/lessons/context-relationships.js',
  './js/lessons/context-to-service.js',
  './js/lessons/contract-versions.js',
  './js/lessons/design-smells.js',
  './js/lessons/distillation.js',
  './js/lessons/domain-events.js',
  './js/lessons/domain-services.js',
  './js/lessons/ef-core.js',
  './js/lessons/entities.js',
  './js/lessons/event-sourcing.js',
  './js/lessons/event-storming.js',
  './js/lessons/eventual-consistency.js',
  './js/lessons/factories.js',
  './js/lessons/how-we-got-here.js',
  './js/lessons/inbox.js',
  './js/lessons/integration-events.js',
  './js/lessons/invariants.js',
  './js/lessons/large-scale-structure.js',
  './js/lessons/legacy.js',
  './js/lessons/messy-system.js',
  './js/lessons/model-driven-design.js',
  './js/lessons/modular-monolith.js',
  './js/lessons/modules.js',
  './js/lessons/not-a-luxury.js',
  './js/lessons/ood-and-ddd.js',
  './js/lessons/outbox.js',
  './js/lessons/own-system.js',
  './js/lessons/process-manager.js',
  './js/lessons/read-models.js',
  './js/lessons/repositories.js',
  './js/lessons/root-cause-case.js',
  './js/lessons/scattered-rules.js',
  './js/lessons/schema-or-context.js',
  './js/lessons/solution-structure.js',
  './js/lessons/specifications.js',
  './js/lessons/stay-or-split.js',
  './js/lessons/subdomains.js',
  './js/lessons/supple-design.js',
  './js/lessons/testing.js',
  './js/lessons/three-designs.js',
  './js/lessons/two-truths.js',
  './js/lessons/ubiquitous-language.js',
  './js/lessons/vague-request.js',
  './js/lessons/value-objects.js',
  './js/lessons/when-ddd.js',
  './js/lessons/whole-on-one-page.js',
  './js/loader.js',
  './js/origins.js',
  './js/pages.js',
  './js/pictures.js',
  './js/practice.js',
  './js/practice/aggregate-roots.js',
  './js/practice/aggregate-size.js',
  './js/practice/agreements.js',
  './js/practice/anti-corruption-layer.js',
  './js/practice/application-services.js',
  './js/practice/architecture-styles.js',
  './js/practice/bounded-contexts.js',
  './js/practice/concurrency.js',
  './js/practice/context-map.js',
  './js/practice/context-ownership.js',
  './js/practice/context-relationships.js',
  './js/practice/context-to-service.js',
  './js/practice/contract-versions.js',
  './js/practice/design-smells.js',
  './js/practice/distillation.js',
  './js/practice/domain-events.js',
  './js/practice/domain-services.js',
  './js/practice/ef-core.js',
  './js/practice/entities.js',
  './js/practice/event-sourcing.js',
  './js/practice/event-storming.js',
  './js/practice/eventual-consistency.js',
  './js/practice/factories.js',
  './js/practice/how-we-got-here.js',
  './js/practice/inbox.js',
  './js/practice/integration-events.js',
  './js/practice/invariants.js',
  './js/practice/large-scale-structure.js',
  './js/practice/legacy.js',
  './js/practice/messy-system.js',
  './js/practice/model-driven-design.js',
  './js/practice/modular-monolith.js',
  './js/practice/modules.js',
  './js/practice/not-a-luxury.js',
  './js/practice/ood-and-ddd.js',
  './js/practice/outbox.js',
  './js/practice/own-system.js',
  './js/practice/process-manager.js',
  './js/practice/read-models.js',
  './js/practice/repositories.js',
  './js/practice/root-cause-case.js',
  './js/practice/scattered-rules.js',
  './js/practice/schema-or-context.js',
  './js/practice/solution-structure.js',
  './js/practice/specifications.js',
  './js/practice/stay-or-split.js',
  './js/practice/subdomains.js',
  './js/practice/supple-design.js',
  './js/practice/testing.js',
  './js/practice/three-designs.js',
  './js/practice/two-truths.js',
  './js/practice/ubiquitous-language.js',
  './js/practice/vague-request.js',
  './js/practice/value-objects.js',
  './js/practice/when-ddd.js',
  './js/practice/whole-on-one-page.js',
  './js/progress.js',
  './js/search.js',
  './js/sources.js',
  './js/theory.js',
  './js/umlkit.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('ddd-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const fresh = req => fetch(req, { cache: 'no-cache' }).then(res => {
  if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // Navigations: latest index.html from the network, cached shell when offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch('./index.html', { cache: 'no-cache' })
        .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); } return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  // Content of the pages: from the cache at once, refreshed for the next time.
  if (url.pathname.endsWith('.js') && !SHELL.includes(url.pathname)) {
    event.respondWith(caches.match(req).then(cached => {
      const latest = fresh(req);
      if (cached) event.waitUntil(latest.catch(() => {}));
      return cached || latest;
    }));
    return;
  }
  // App shell: network-first so new deploys show up immediately.
  if (/\.(js|css|html|webmanifest)$/.test(url.pathname)) {
    event.respondWith(fresh(req).catch(() => caches.match(req)));
    return;
  }
  // Everything else (icons): cache-first with background refresh.
  event.respondWith(caches.match(req).then(cached => cached || fresh(req)));
});

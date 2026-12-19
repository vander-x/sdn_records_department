const CACHE_NAME = 'sdn-records-v53';
const CORE_ASSETS = [
    './',
    './index.html',
    './styles.css',
    './app.js',
    './manifest.webmanifest',
    './favicon.ico',
    './stats_catalog.js',
    './choice_catalog.js',
    './choice_nodes.js',
    './choice_node_keys.js',
    './choice_scene_images.js',
    './choice_node_scenes.js',
    './choice_global_stats.js',
    './trophy_catalog.js',
    './trophy_logic.js',
    './player_profile.js',
    './endgame.js',
    './ending_routes.js',
    './pt_game_texts.js',
    './pt_ui_texts.js',
    './pt_trophy_texts.js',
    './gvas_parser/sav_reader.js',
    './gvas_parser/sav_properties.js',
    './gvas_parser/permalink_map.js',
    './gvas_parser/choice_decoder.js',
    './gvas_parser/gameplay.js',
    './gvas_parser/personality.js',
    './assets/img/rob.webp',
    './assets/img/bb.webp',
    './assets/img/visi.webp',
    './assets/fonts/caveat-400.woff2',
    './assets/fonts/caveat-700.woff2',
    './assets/fonts/orbitron-400.woff2',
    './assets/fonts/orbitron-700.woff2',
    './assets/fonts/orbitron-900.woff2',
    './assets/fonts/share-tech-mono-400.woff2',
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(CORE_ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(event.request, { cache: 'no-cache' })
            .then(response => {
                if (response && response.status === 200) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => {});
                }
                return response;
            })
            .catch(async () => {
                const cached = await caches.match(event.request);
                if (cached) return cached;
                if (event.request.mode === 'navigate') return caches.match('./index.html');
                return new Response('Offline', { status: 503, statusText: 'Offline' });
            })
    );
});

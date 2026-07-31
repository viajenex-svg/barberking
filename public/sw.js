/* BarberKing PWA - Service Worker */
const CACHE_NAME = "barberking-v1";

const APP_SHELL = [
  "/",
  "/servicos",
  "/agendamento",
  "/login",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/logo.png",
];

// Instala: pré-cacheia o app shell para funcionar offline/inicialização rápida
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

// Ativa: limpa caches antigos
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Busca: estratégia stale-while-revalidate para navegação,
// cache-first para assets estáticos
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Só lida com GET
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Não intercepta chamadas de API
  if (url.pathname.startsWith("/api/")) return;

  // Navegação (HTML): network-first com fallback ao cache
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/")))
    );
    return;
  }

  // Assets estáticos: stale-while-revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});

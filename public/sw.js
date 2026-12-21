// Service worker de Mi Plata.
// Regla de seguridad: NO guarda en caché saldos, claves, cotizaciones ni ninguna respuesta de /api.
// Solo guarda la página «Sin conexión» y el icono, para mostrar un aviso claro cuando no hay internet.
const CACHE = "mi-plata-v1";
const SIN_CONEXION = "/sin-conexion.html";
const ARCHIVOS = [SIN_CONEXION, "/iconos/icono-192.png"];

self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nombres) => Promise.all(nombres.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Solo se intercepta la apertura de páginas. Todo lo demás (incluida /api) va directo a la red, sin caché.
self.addEventListener("fetch", (evento) => {
  if (evento.request.mode !== "navigate") return;
  evento.respondWith(fetch(evento.request).catch(() => caches.match(SIN_CONEXION)));
});

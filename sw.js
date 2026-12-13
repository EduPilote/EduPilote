// Garde l'application en mémoire pour qu'elle s'ouvre sans Internet.
// Si vous modifiez index.html, changez le numéro de VERSION pour forcer la mise à jour.
const VERSION = "edupilote-v15";
const KEEP = ["edupilote-fiches"]; // fiches téléchargées par l'utilisateur : ne jamais les effacer
// Seulement l'indispensable : si un fichier de cette liste manque, l'installation entière échoue.
// Les captures d'écran du manifeste ne servent qu'à la fenêtre d'installation : elles ne sont pas mises en cache ici.
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./favicon-32.png", "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png", "./icon-maskable-192.png", "./icon-maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSION && !KEEP.includes(n)).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // polices Google : réseau seulement, l'application a des polices de secours
  // Paquets de fiches (extraits par morceaux) : on laisse passer, l'application les range elle-même
  if (req.headers.has("range") || url.pathname.endsWith(".bin")) return;
  e.respondWith(
    fetch(req).then(res => { if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)).catch(() => {}); } return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("./index.html")))
  );
});

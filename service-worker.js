// Bump this version whenever you publish changes to the cached files.
const version = "v1";
const app = self.registration.scope;
const prefix = "griffins-color-lab:" + app + ":";
const cacheName = prefix + version;
const page = new URL("index.html", app).href;
const voice = new URL("back-to-the-beginning.mp3", app).href;

const files = [
    "index.html",
    "main.css",
    "script.js",
    "spectral.min.js",
    "favicon.svg",
    "manifest.webmanifest",
    "icons/apple-touch-icon-167.png",
    "icons/apple-touch-icon-180.png",
    "icons/icon-192.png",
    "icons/icon-512.png"
].map(file => new URL(file, app).href);

async function installLab() {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map(url => new Request(url, { cache: "reload" })));

    // The private recording is optional. Only store a complete audio file.
    try {
        const response = await fetch(voice, { cache: "reload" });
        const type = response.headers.get("Content-Type") || "";
        if (response.status === 200 && type.startsWith("audio/")) {
            await cache.put(voice, response);
        }
    } catch (error) {
        console.warn("Reset audio unavailable offline.", error);
    }
}

self.addEventListener("install", event => {
    event.waitUntil(installLab());
});

async function activateLab() {
    const names = await caches.keys();
    await Promise.all(names
        .filter(name => name.startsWith(prefix) && name !== cacheName)
        .map(name => caches.delete(name)));
    await self.clients.claim();
}

self.addEventListener("activate", event => {
    event.waitUntil(activateLab());
});

// Safari and Chrome can request only part of an MP3.
async function audioRange(response, range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match || (!match[1] && !match[2])) return response;

    const audio = await response.blob();
    const size = audio.size;
    const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
    if (start > end) {
        return new Response(null, {
            status: 416,
            headers: { "Content-Range": "bytes */" + size }
        });
    }
    return new Response(audio.slice(start, end + 1), {
        status: 206,
        headers: {
            "Content-Type": audio.type,
            "Accept-Ranges": "bytes",
            "Content-Length": String(end - start + 1),
            "Content-Range": `bytes ${start}-${end}/${size}`
        }
    });
}

async function loadFile(request, url) {
    const cache = await caches.open(cacheName);
    const saved = await cache.match(url);
    if (!saved) return fetch(request);

    const range = request.headers.get("Range");
    if (url === voice && range) return audioRange(saved, range);
    return saved;
}

self.addEventListener("fetch", event => {
    const request = event.request;
    if (request.method !== "GET") return;

    const url = new URL(request.url);
    url.search = "";
    url.hash = "";
    const key = url.href === app ? page : url.href;
    if (files.includes(key) || key === voice) {
        event.respondWith(loadFile(request, key));
    }
});

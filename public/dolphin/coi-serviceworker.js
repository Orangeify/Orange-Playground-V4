"use strict";

self.addEventListener("install", event => {
    event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
    const requestUrl = new URL(event.request.url);
    const scopePath = new URL("./", self.location.href).pathname;
    if (event.request.mode !== "navigate" ||
        requestUrl.origin !== self.location.origin ||
        ![scopePath, `${scopePath}index.html`].includes(requestUrl.pathname)) {
        return;
    }

    event.respondWith((async () => {
        const requestHeaders = new Headers(event.request.headers);
        requestHeaders.delete("if-none-match");
        requestHeaders.delete("if-modified-since");
        const response = await fetch(new Request(event.request, {
            headers: requestHeaders,
            cache: "no-store"
        }));
        const headers = new Headers(response.headers);
        headers.set("Cross-Origin-Opener-Policy", "same-origin");
        headers.set("Cross-Origin-Embedder-Policy", "require-corp");
        headers.set("Cross-Origin-Resource-Policy", "same-origin");
        headers.set("Cache-Control", "no-store");
        for (const name of ["content-length", "content-encoding", "transfer-encoding", "connection", "keep-alive"]) {
            headers.delete(name);
        }

        return new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers
        });
    })());
});

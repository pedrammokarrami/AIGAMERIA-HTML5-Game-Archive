# COOP / COEP and SharedArrayBuffer

Some browser emulator cores require `SharedArrayBuffer` (for example threaded WASM cores). Browsers expose it only in a cross-origin-isolated document.

Required headers for a hosted player:

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Resource-Policy: same-origin
```

The repository contains `_headers` for hosts that support header files (Netlify, Cloudflare Pages). **GitHub Pages does not support custom response headers**. If AIGAMERIA or a future player is hosted on GitHub Pages, SharedArrayBuffer-dependent cores may not initialize; use a reverse proxy, Cloudflare Pages, or a same-origin server with the headers above.

Do not pretend that a core works under GitHub Pages if it depends on SharedArrayBuffer. Test the deployed host, not only localhost.

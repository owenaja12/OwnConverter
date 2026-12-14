const VERSION = "1.1.0";

const json = (body, status = 200, extra = {}) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...extra }
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return json({ ok: false, error: "Method not allowed" }, 405, { Allow: "GET, HEAD" });
      }
      return json({
        ok: true,
        service: "OWEN Converter API",
        version: VERSION,
        timestamp: new Date().toISOString()
      });
    }

    // Endpoint /api/* lain: balas JSON 404, bukan halaman HTML.
    if (url.pathname.startsWith("/api/")) {
      return json({ ok: false, error: "Not found" }, 404);
    }

    // File statis dilayani oleh Workers Static Assets.
    return env.ASSETS.fetch(request);
  }
};

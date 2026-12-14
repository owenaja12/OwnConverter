export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        ok: true,
        service: "OWEN Converter API",
        version: "1.0.0",
        timestamp: new Date().toISOString()
      }, {
        headers: { "Cache-Control": "no-store" }
      });
    }

    // Static app files are served by Cloudflare Workers Assets.
    return env.ASSETS.fetch(request);
  }
};

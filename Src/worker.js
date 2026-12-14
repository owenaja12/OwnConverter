
export default {
  async fetch(request, env) {
    return new Response("OWEN Converter Worker is running!", {
      headers: {
        "content-type": "text/plain; charset=utf-8"
      }
    });
  }
};

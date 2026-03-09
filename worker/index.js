export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/counter" && request.method === "GET") {
      const count = await env.COUNTER.get("total") || "0";
      return new Response(JSON.stringify({ count: parseInt(count) }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    if (url.pathname === "/api/counter" && request.method === "POST") {
      const current = parseInt(await env.COUNTER.get("total") || "0");
      await env.COUNTER.put("total", String(current + 1));
      return new Response(JSON.stringify({ count: current + 1 }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response("Not Found", { status: 404 });
  }
};

// Optional D1-backed library sync.
// Protect the entire site/API with Cloudflare Access before enabling this endpoint.
// Access must inject the authenticated-user email header.
export async function onRequest({ request, env }) {
  if (!env.DB) return Response.json({ error: "D1 database binding DB is missing." }, { status: 503 });
  const email = request.headers.get("Cf-Access-Authenticated-User-Email");
  if (!email) return Response.json({ error: "Sign in through the configured Cloudflare Access application." }, { status: 401 });
  if (request.method === "GET") {
    const rows = await env.DB.prepare("SELECT kind, video_id, data_json FROM library WHERE user_email = ? ORDER BY updated_at DESC").bind(email).all();
    return Response.json({ items: rows.results || [] });
  }
  if (request.method === "POST") {
    const body = await request.json();
    const kind = ["history", "later", "liked", "playlist"].includes(body.kind) ? body.kind : null;
    const video = body.video;
    if (!kind || !video?.id || typeof video.id !== "string") return Response.json({ error: "A valid kind and video are required." }, { status: 400 });
    await env.DB.prepare("INSERT INTO library (user_email, kind, video_id, data_json, updated_at) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP) ON CONFLICT(user_email, kind, video_id) DO UPDATE SET data_json=excluded.data_json, updated_at=CURRENT_TIMESTAMP")
      .bind(email, kind, video.id, JSON.stringify(video)).run();
    return Response.json({ ok: true });
  }
  if (request.method === "DELETE") {
    const body = await request.json();
    if (!body.kind || !body.video_id) return Response.json({ error: "kind and video_id are required." }, { status: 400 });
    await env.DB.prepare("DELETE FROM library WHERE user_email = ? AND kind = ? AND video_id = ?").bind(email, body.kind, body.video_id).run();
    return Response.json({ ok: true });
  }
  return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, POST, DELETE" } });
}
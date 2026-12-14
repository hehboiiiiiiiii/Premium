export async function onRequestGet({ request, env }) {
  const key = env.YOUTUBE_API_KEY;
  if (!key) return Response.json({ error: "YouTube API key is not configured." }, { status: 503 });
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "popular videos").slice(0, 100);
  const api = new URL("https://www.googleapis.com/youtube/v3/search");
  api.searchParams.set("part", "snippet");
  api.searchParams.set("type", "video");
  api.searchParams.set("maxResults", "24");
  api.searchParams.set("q", q);
  api.searchParams.set("safeSearch", "moderate");
  api.searchParams.set("key", key);
  try {
    const upstream = await fetch(api.toString());
    const body = await upstream.json();
    if (!upstream.ok) {
      return Response.json({ error: body.error?.message || "YouTube API request failed." }, { status: upstream.status });
    }
    const items = (body.items || []).filter(x => x.id?.videoId).map(x => ({
      id: x.id.videoId,
      title: x.snippet?.title || "",
      channelTitle: x.snippet?.channelTitle || "",
      publishedAt: x.snippet?.publishedAt || "",
      thumbnail: x.snippet?.thumbnails?.high?.url || x.snippet?.thumbnails?.medium?.url || ""
    }));
    return Response.json({ items }, { headers: { "Cache-Control": "public, max-age=60" } });
  } catch {
    return Response.json({ error: "Could not reach YouTube. Try again." }, { status: 502 });
  }
}
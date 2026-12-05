// Read-only, version-specific delivery of approved signed PLAY80 module envelopes.
// The publishable app key is public; the private bucket is read with the server-only role key.
const APP_KEY = "sb_publishable_8VvDZLfwAeztWeDS2EqNBQ_nlYFwFyK";
const BUCKET = "play80-game-bundles";
const LIMIT = 4 * 1024 * 1024;
const SHELL_HEADER = "x-play80-shell-version";

Deno.serve(async (req: Request) => {
  if (req.method !== "GET") return new Response("Method not allowed", { status: 405 });
  if (req.headers.get("apikey") !== APP_KEY) return new Response("Unauthorized", { status: 401 });

  // No default release: each APK must request its exact installed shell build.
  const shell = req.headers.get(SHELL_HEADER) ?? "";
  if (!/^[1-9][0-9]{2,5}$/.test(shell) || !Number.isSafeInteger(Number(shell))) {
    return new Response("Invalid shell version", { status: 400 });
  }

  const base = Deno.env.get("SUPABASE_URL");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!base || !service) return new Response("Unavailable", { status: 503 });

  const objectPath = `releases/production-${shell}.p8b`;
  const headers = new Headers({ apikey: service, Authorization: "Bearer " + service, Accept: "application/octet-stream" });
  const tag = req.headers.get("if-none-match");
  if (tag && tag.length < 200) headers.set("if-none-match", tag);

  try {
    const result = await fetch(`${base}/storage/v1/object/authenticated/${BUCKET}/${objectPath}`, {
      method: "GET", headers, redirect: "error", signal: AbortSignal.timeout(10000),
    });
    if (result.status === 304) return new Response(null, { status: 304, headers: { "X-PLAY80-Shell-Version": shell } });
    if (result.status === 404 || result.status === 400) return new Response("No release for this shell version", { status: 404 });
    if (!result.ok || !result.body) return new Response("Unavailable", { status: 503 });

    const rawLength = result.headers.get("content-length");
    const length = rawLength === null ? NaN : Number(rawLength);
    if (!Number.isSafeInteger(length) || length <= 0 || length > LIMIT) {
      await result.body.cancel();
      return new Response("Invalid bundle", { status: 503 });
    }
    const responseHeaders = new Headers({
      "Content-Type": "application/octet-stream",
      "Cache-Control": "private, max-age=0, must-revalidate",
      "X-Content-Type-Options": "nosniff",
      "X-PLAY80-Shell-Version": shell,
    });
    const etag = result.headers.get("etag");
    if (etag) responseHeaders.set("ETag", etag);
    return new Response(result.body, { status: 200, headers: responseHeaders });
  } catch { return new Response("Unavailable", { status: 503 }); }
});

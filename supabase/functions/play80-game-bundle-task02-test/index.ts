// Isolated Task 02 test delivery. This endpoint never reads or changes releases/current.p8b.
const APP_KEY = "sb_publishable_8VvDZLfwAeztWeDS2EqNBQ_nlYFwFyK";
const BUCKET = "play80-game-bundles";
const PHASE = "test" as const; // Switch to "rollback" only during the rollback acceptance test.
const LIMIT = 4 * 1024 * 1024;

Deno.serve(async (req: Request) => {
  if (req.method !== "GET") {
    return new Response("Method not allowed", { status: 405 });
  }
  if (req.headers.get("apikey") !== APP_KEY) {
    return new Response("Unauthorized", { status: 401 });
  }

  const url = new URL(req.url);
  if ([...url.searchParams.keys()].some((key) => key !== "shell")) {
    return new Response("Invalid query", { status: 400 });
  }
  const shell = url.searchParams.get("shell") ?? "";
  if (!/^[1-9][0-9]{2,5}$/.test(shell)) {
    return new Response("Invalid shell version", { status: 400 });
  }

  const base = Deno.env.get("SUPABASE_URL");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!base || !service) return new Response("Unavailable", { status: 503 });

  const objectPath = `releases/task02-${PHASE}-${shell}.p8b`;
  const headers = new Headers({
    apikey: service,
    Authorization: "Bearer " + service,
    Accept: "application/octet-stream",
  });
  const etag = req.headers.get("if-none-match");
  if (etag && etag.length < 200) headers.set("if-none-match", etag);

  try {
    const result = await fetch(
      `${base}/storage/v1/object/authenticated/${BUCKET}/${objectPath}`,
      {
        method: "GET",
        headers,
        redirect: "error",
        signal: AbortSignal.timeout(10000),
      },
    );
    if (result.status === 304) return new Response(null, { status: 304 });
    if (result.status === 404 || result.status === 400) {
      return new Response("Test package not uploaded", { status: 404 });
    }
    if (!result.ok || !result.body) return new Response("Unavailable", { status: 503 });

    const rawLength = result.headers.get("content-length");
    const length = rawLength === null ? NaN : Number(rawLength);
    if (!Number.isSafeInteger(length) || length <= 0 || length > LIMIT) {
      await result.body.cancel();
      return new Response("Invalid package size", { status: 503 });
    }

    const responseHeaders = new Headers({
      "Content-Type": "application/octet-stream",
      "Content-Length": String(length),
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "X-PLAY80-Test-Phase": PHASE,
    });
    const objectEtag = result.headers.get("etag");
    if (objectEtag) responseHeaders.set("ETag", objectEtag);
    return new Response(result.body, { status: 200, headers: responseHeaders });
  } catch {
    return new Response("Unavailable", { status: 503 });
  }
});

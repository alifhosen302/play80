// Read-only delivery of the single approved signed module envelope.
// The public app key is not a secret or user authentication. This endpoint exposes
// only public client code; the bucket remains private and no object path is accepted.
const APP_KEY="sb_publishable_8VvDZLfwAeztWeDS2EqNBQ_nlYFwFyK";
const LIMIT=4*1024*1024;
Deno.serve(async (req) => {
  if(req.method!=="GET") return new Response("Method not allowed",{status:405});
  if(req.headers.get("apikey")!==APP_KEY) return new Response("Unauthorized",{status:401});
  const base=Deno.env.get("SUPABASE_URL"), service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!base||!service) return new Response("Unavailable",{status:503});
  const headers=new Headers({apikey:service,Authorization:"Bearer "+service});
  const tag=req.headers.get("if-none-match");
  if(tag&&tag.length<200)headers.set("if-none-match",tag);
  try {
    const result=await fetch(base+"/storage/v1/object/authenticated/play80-game-bundles/releases/current.p8b",
      {method:"GET",headers,redirect:"error",signal:AbortSignal.timeout(10000)});
    if(result.status===304)return new Response(null,{status:304});
    if(result.status===404||result.status===400)return new Response("No release",{status:404});
    if(!result.ok||!result.body)return new Response("Unavailable",{status:503});
    const rawLength=result.headers.get("content-length");
    const length=rawLength===null?NaN:Number(rawLength);
    if(!Number.isSafeInteger(length)||length<=0||length>LIMIT){
      await result.body.cancel();return new Response("Invalid bundle",{status:503});
    }
    const responseHeaders=new Headers({"Content-Type":"application/octet-stream","Cache-Control":"private, max-age=0, must-revalidate","X-Content-Type-Options":"nosniff"});
    const etag=result.headers.get("etag");if(etag)responseHeaders.set("ETag",etag);
    return new Response(result.body,{status:200,headers:responseHeaders});
  } catch {return new Response("Unavailable",{status:503});}
});

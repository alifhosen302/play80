const apk = 'https://github.com/alifhosen302/play80/releases/download/qa-v5.2-unified-login-20261125/PLAY80.apk';
Deno.serve(async req => {
  if (!['HEAD','GET'].includes(req.method)) return new Response(null,{status:405});
  const file = await fetch(apk,{method:req.method});
  if (!file.ok) return new Response('PLAY80 ডাউনলোড এখন পাওয়া যাচ্ছে না।',{status:503});
  const headers = new Headers({'content-type':'application/vnd.android.package-archive','content-disposition':'attachment; filename="PLAY80.apk"'});
  const length=file.headers.get('content-length');
  if(length)headers.set('content-length',length);
  return new Response(file.body,{headers});
});

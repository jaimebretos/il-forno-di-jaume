// Cada laboratorio sirve solo el cuento y sus recursos estáticos.
export async function onRequest({request,env}) {
  const path=new URL(request.url).pathname;
  const headers={'X-Robots-Tag':'noindex, nofollow'};
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers});
  if(!['/','/index.html','/historia.js','/historia.css','/favicon.svg','/assets/cartoon/logo-forno.svg'].includes(path))
    return new Response(null,{status:404,headers});
  const asset=await env.ASSETS.fetch(request);
  const out=new Response(asset.body,asset);
  out.headers.set('X-Robots-Tag',headers['X-Robots-Tag']);
  out.headers.set('Cache-Control','no-cache, must-revalidate');
  return out;
}

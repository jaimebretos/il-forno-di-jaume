// Vista previa aislada, sin reservas ni escrituras en D1.
export async function onRequest({request,env}) {
  const {pathname}=new URL(request.url);
  const headers={'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'};
  if(!['GET','HEAD'].includes(request.method))return Response.json({ok:false,error:'Versión de prueba'},{status:405,headers});
  if(pathname.startsWith('/api/')){
    if(!['/api/menu-settings','/api/dates'].includes(pathname))return Response.json({ok:false,error:'Solo en la web principal'},{status:403,headers});
    const response=await fetch('https://fornodijaume.com'+pathname);
    return new Response(response.body,{status:response.status,headers:{...headers,'Content-Type':'application/json'}});
  }
  if(/^\/(bottega|fattoria|legal|patata|auth)(\/|$)/.test(pathname))return Response.redirect('https://fornodijaume.com'+pathname,302);
  const asset=await env.ASSETS.fetch(request);
  const out=new Response(asset.body,asset);
  out.headers.set('X-Robots-Tag',headers['X-Robots-Tag']);
  return out;
}

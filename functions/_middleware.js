import {checkout,enabled} from './_stripe.js';
// El laboratorio solo sirve la carta y los recursos de la demo.
export async function onRequest({request,env,next}) {
  const url=new URL(request.url);
  if(url.hostname!=='recoger.fornodijaume.com')return next();
  const path=url.pathname;
  const headers={'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'};
  if(path==='/recoger/checkout')return checkout(request,env,headers);
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers});
  if(path==='/patata/'||path==='/patata')return Response.redirect(url.origin+'/recoger/?editor',302);
  if(path==='/recoger/menu'){
    const data=await fetch('https://fornodijaume.com/api/menu-settings');
    if(!data.ok)return new Response(null,{status:503,headers});
    const {ok,featured_pizzas,custom_ingredients,disabled_ingredients}=await data.json();
    return Response.json({ok,stripeTest:enabled(env),featured_pizzas,custom_ingredients,disabled_ingredients},{headers});
  }
  if(path==='/')url.pathname='/recoger/';
  else if(!/^\/(recoger\/(index\.html|[\w-]+\.(js|css))?|assets\/cartoon\/[\w-]+\.svg|patata\/(editor|qr-share)\.js|menu-config\.js|favicon\.svg)$/.test(path))
    return new Response('No disponible',{status:404,headers});
  const asset=await env.ASSETS.fetch(new Request(url,request));
  const result=new Response(asset.body,asset);
  result.headers.set('X-Robots-Tag',headers['X-Robots-Tag']);
  if(!path.startsWith('/assets/'))result.headers.set('Cache-Control','no-cache, must-revalidate');
  return result;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { onRequest } from '../functions/api/_middleware.js';
import '../public/menu-config.js';

const root='https://fornodijaume.com/';
const dir=new URL('../public/',import.meta.url);
const read=file=>readFileSync(new URL(file,dir),'utf8');
const files=readdirSync(dir,{recursive:true}).filter(f=>f.endsWith('.html'));
const sitemap=read('sitemap.xml');
const llms=read('llms.txt');
const urls=[...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([\d-]+)<\/lastmod>\s*<\/url>/g)];
const structured=html=>[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
test('Un grupo de robots, rutas técnicas, Bing y tipos MIME',()=>{
  const robots=read('robots.txt').trim().split(/\n+/);
  const agents=['*','Googlebot','Bingbot','Applebot','OAI-SearchBot','ChatGPT-User','PerplexityBot','Claude-SearchBot','ClaudeBot'];
  assert.deepEqual(robots.slice(0,agents.length),agents.map(a=>'User-agent: '+a));
  assert.deepEqual(robots.slice(agents.length),['Allow: /','Disallow: /patata/','Disallow: /patata$','Disallow: /api/','Disallow: /api$','Disallow: /auth/callback','Sitemap: '+root+'sitemap.xml']);
  assert.match(read('BingSiteAuth.xml'),/<users>\s*<user>[^<]+<\/user>\s*<\/users>/);
  const headers=read('_headers');
  for(const name of ['llms.txt','robots.txt','sitemap.xml']){
    const mime=name.endsWith('xml')?'application/xml':'text/plain';
    assert.ok(headers.includes('/'+name+'\n  Content-Type: '+mime+'; charset=utf-8'));
  }
  for(const route of ['/patata/*','/api/*','/auth/callback/*','https://il-forno-di-jaume.pages.dev/*','https://:preview.il-forno-di-jaume.pages.dev/*'])
    assert.ok(headers.includes(route+'\n  X-Robots-Tag: noindex, nofollow'));
});
test('Sitemap, URLs canónicas, H1, metadatos y archivos de imagen',()=>{
  assert.match(sitemap,/^<\?xml version="1.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/);
  assert.match(sitemap,/<\/urlset>\s*$/);
  assert.equal(urls.length,6);
  assert.equal((sitemap.match(/<loc>/g)||[]).length,urls.length);
  const expected=new Set(files.filter(f=>!f.startsWith('patata/')&&!f.startsWith('auth/')));
  for(const [,url,date] of urls){
    assert.equal(new Date(date).toISOString().slice(0,10),date);
    assert.ok(url.startsWith(root)&&!/(patata|api\/|auth\/|[?#]|\.html)/.test(url));
    const file=url.slice(root.length)+(url.endsWith('/')?'index.html':'.html');
    assert.ok(expected.delete(file),file);
    const html=read(file);
    assert.ok(llms.includes('('+url+')'));
    assert.equal(html.match(/<h1\b/g)?.length,1);
    assert.match(html,/<h1[^>]*>[^<]+<\/h1>/);
    assert.equal(html.match(/rel="canonical"/g)?.length,1);
    assert.ok(html.includes('rel="canonical" href="'+url+'"'));
    assert.ok(html.includes('property="og:url" content="'+url+'"'));
    assert.match(html,/<title>[^<]+<\/title>/);
    for(const key of ['description','og:title','og:description','twitter:card'])
      assert.match(html,new RegExp('"'+key+'" content="[^"]+"'));
    assert.doesNotMatch(html,/<meta name="robots" content="noindex/);
    const og=html.match(/property="og:image" content="([^"]+)"/)[1];
    assert.ok(og.startsWith(root));
    const png=readFileSync(new URL(og.slice(root.length),dir));
    assert.equal(png.toString('ascii',1,4),'PNG');
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
    assert.match(read(html.match(/rel="icon" href="\/([^"]+)"/)[1]),/<svg/);
    assert.ok(structured(html).length);
  }
  assert.equal(expected.size,0);
});
test('JSON-LD y HTML sin datos ficticios, carta y preguntas sincronizadas',()=>{
  for(const file of [...files,'../index.html','llms.txt']){
    const html=read(file);
    assert.doesNotMatch(html,/\[COMPLETAR|34600000000/i);
    for(const item of structured(html)) assert.equal(item['@context'],'https://schema.org');
  }
  const [restaurant,site,faq]=structured(read('index.html'));
  assert.equal(restaurant['@type'],'Restaurant');
  assert.equal(restaurant.telephone,'+34711295901');
  assert.equal(restaurant.address.addressLocality,'Pamplona');
  assert.equal(site['@type'],'WebSite');
  assert.equal(faq['@type'],'FAQPage');
  assert.ok(faq.mainEntity.length>=5);
  for(const q of faq.mainEntity)assert.ok(llms.includes(q.name+' '+q.acceptedAnswer.text));
  assert.match(llms,/^# Il Forno di Jaume\n\n> /);
  assert.match(llms,/trazas/);
  const items=restaurant.hasMenu.hasMenuSection[0].hasMenuItem;
  assert.equal(items.length,globalThis.IFJ_MENU.CLASSICS.filter(p=>p.active!==false).length);
  for(const p of items)assert.ok(llms.includes(p.name+' · '+p.offers.price.toFixed(2).replace('.',',')+' €'));
  const recipes=structured(read('bottega/index.html'))[1]['@graph'];
  assert.ok(recipes.length>=4);
  for(const recipe of recipes){
    assert.ok(recipe.recipeIngredient.length&&recipe.recipeInstructions.length);
    assert.match(read(recipe.image.slice(root.length)),/<svg/);
  }
  execFileSync(process.execPath,['scripts/seo.mjs','--check'],{cwd:new URL('../',import.meta.url),stdio:'pipe'});
});
test('La API conserva cuerpo, estado y cookie de sesión con noindex',async()=>{
  const res=await onRequest({next:async()=>new Response('{"ok":false}',{status:401,headers:{'Set-Cookie':'demo=1; HttpOnly','Cache-Control':'no-store'}})});
  assert.equal(res.headers.get('x-robots-tag'),'noindex, nofollow');
  assert.equal(res.headers.get('set-cookie'),'demo=1; HttpOnly');
  assert.equal(res.headers.get('cache-control'),'no-store');
  assert.equal(res.status,401);
  assert.deepEqual(await res.json(),{ok:false});
});

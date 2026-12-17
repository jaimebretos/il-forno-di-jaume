import {localProgress,localScene} from './local.js';
import {createCasa,casaCSS} from './casa.js';
import {fornoArt,shopScene} from './forno-art.js';
import {campaign} from './campaign.js';
import {enterForno} from './entrance.js';
import {prison, gamePage, startGame} from './fuga.js';
// Señuelo independiente de Pages. Sin bindings, formularios, scripts de cliente ni peticiones externas.
const bricks = Array.from({length:10},(_,i)=>Array.from({length:8},(_,j)=>{
  const x = j*84-65+(i%2)*42, y=i*43;
  return '<rect x="'+x+'" y="'+y+'" width="80" height="39" rx="6" fill="'+['#513532','#493133','#583936','#462f30'][(i*3+j*5+i*j)%4]+'"/>';
}).join('')).join('');
const dust = Array.from({length:22},(_,i)=>'<circle cx="'+(100+i*131%310)+'" cy="'+(80+i*47%294)+'" r="'+(1+i%3/2)+'" fill="#ffda86" opacity=".44" style="animation-delay:-'+i*0.43+'s"/>').join('');
const html = `<!doctype html>
<html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<title>El calabozo del Forno · Il Forno di Jaume</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#1a141c;color:#fff2d6;font:600 16px/1.35 ui-rounded,'Trebuchet MS',system-ui,sans-serif}
main{width:min(100%,590px);min-height:100svh;margin:auto;text-align:center;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:clamp(16px,4svh,48px) 16px calc(22px + env(safe-area-inset-bottom))}
.brand{display:flex;align-items:center;gap:12px;letter-spacing:3px;text-transform:uppercase;font-size:12px;color:#ffcc71}
.brand:before,.brand:after{content:'';width:30px;height:2px;background:#a86a46}
h1{font:900 clamp(34px,8.5vw,54px)/1 Georgia,serif;letter-spacing:-.045em;margin:12px 0 0;text-wrap:balance}
.scene{width:min(100%,59svh);margin:8px auto 0;overflow:visible}
p{margin:5px 0 18px;font-size:clamp(15px,4vw,17px);color:#e9cbb8;text-wrap:balance}
strong{font-size:clamp(18px,5.85vw,30px);letter-spacing:-.04em}
a,label{font-weight:800;border-radius:32px;text-decoration:none;min-height:48px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
a{background:#ffcb54;color:#271822;padding:0 24px;box-shadow:0 5px #a35929;border:2px solid #ffdc92}
a:active{transform:translateY(3px);box-shadow:none}
label{color:#e9cbb8;font-size:14px;gap:7px;margin-top:8px}
input{position:absolute;width:1px;height:1px;opacity:0}
a:focus-visible,input:focus-visible~label{outline:3px solid white;outline-offset:4px}
.on,input:checked~label .off{display:none}
input:checked~label .on{display:inline}
input:checked~svg .light{opacity:0;animation:none}
input:checked~svg .dark{opacity:.79}
.dark{opacity:0;transition:opacity .32s}
.swing{transform-origin:250px 12px;animation:swing 5s ease-in-out infinite alternate}
.chef{transform-origin:250px 360px;animation:breathe 3s ease-in-out infinite alternate}
.blink{transform-origin:250px 251px;animation:blink 4.7s infinite}
.look{animation:look 6s ease infinite}
.dust circle{animation:float 7s linear infinite}
.sign{transform-origin:424px 94px;animation:rock 3.8s ease-in-out infinite alternate}
.spider{animation:drop 8s ease-in-out infinite}
@keyframes swing{from{transform:rotate(-4deg)}to{transform:rotate(5deg)}}
@keyframes rock{from{transform:rotate(6deg)}to{transform:rotate(12deg)}}
@keyframes breathe{to{transform:translateY(4px) scale(1.012,.975)}}
@keyframes blink{0%,44%,48%,100%{transform:scaleY(1)}46%{transform:scaleY(.04)}}
@keyframes look{0%,26%,100%{transform:translateX(-4px)}33%,70%{transform:translateX(5px)}}
@keyframes drop{0%,15%,100%{transform:translateY(-28px)}50%,80%{transform:translateY(14px)}}
@keyframes float{from{opacity:0;transform:translateY(14px)}45%{opacity:.7}to{opacity:0;transform:translate(12px,-56px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style>
<main>
<div class="brand">Il Forno di Jaume</div>
<h1>El calabozo del Forno</h1>
<input id="switch" type="checkbox" aria-label="Apagar la luz">
<svg class="scene" viewBox="0 0 500 452" role="img" aria-label="En la pizzería clausurada, un pizzero con bigote mira de reojo una porción de pizza con piña desde detrás de los barrotes.">
<defs>
<clipPath id="wall"><path d="M8 398V133Q8 76 72 76H104V43H185V12H303V43H404V76H441Q492 76 492 132V398Z"/></clipPath>
<linearGradient id="glow" x2="0" y2="1"><stop stop-color="#ffbf48" stop-opacity=".48"/><stop offset="1" stop-color="#ffa945" stop-opacity=".04"/></linearGradient>
<radialGradient id="vignette"><stop offset=".54" stop-color="#1a141c" stop-opacity="0"/><stop offset="1" stop-color="#1a141c"/></radialGradient>
<g id="bar" stroke="#1b131b" stroke-width="5"><rect x="-9" y="101" width="18" height="278" rx="7" fill="#47404a"/><path d="M-3 110V362" stroke="#847071" stroke-width="3"/></g>
<g id="hand" stroke="#29161b" stroke-width="4" fill="#ec9a67"><rect x="-16" y="-13" width="33" height="38" rx="12"/><rect x="-16" y="-21" width="33" height="15" rx="8"/><path d="M-13 6H5M-12 16H2"/></g>
</defs>
<g clip-path="url(#wall)"><rect width="500" height="408" fill="#35202a"/>${bricks}<rect width="500" height="425" fill="url(#vignette)"/></g>
<g fill="none" stroke="#a58271" stroke-width="2" opacity=".58"><path d="M39 94L140 137M39 94L69 214M39 94L102 174M79 111Q66 117 67 129Q55 129 51 142M108 123Q89 131 88 155Q68 153 60 178"/></g>
<g stroke="#1a1119" stroke-linejoin="round" stroke-linecap="round" stroke-width="5">
<rect x="84" y="89" width="332" height="295" rx="37" fill="#88604e"/>
<rect x="98" y="101" width="304" height="271" rx="24" fill="#211823"/>
<path d="M134 222l-6 28m17-28-6 28m17-28-6 28m17-28-6 28m-37-23 45 14" stroke="#674644" stroke-width="3"/>
<g class="chef">
<path d="M132 367Q145 309 214 307H284Q350 308 368 369" fill="#fff1d2"/>
<path d="M198 312L249 339 302 312 278 370H220Z" fill="#cf432a"/>
<path d="M238 326l25 23-25 16 15-26" fill="#ff6332"/>
<g fill="#e99761"><circle cx="181" cy="268" r="20"/><circle cx="319" cy="268" r="20"/>
<rect x="180" y="185" width="140" height="143" rx="62" fill="#ffbf82"/></g>
<path d="M182 255q-17-35 4-50h128q21 15 4 50l-15-33H198Z" fill="#462127"/>
<path d="M186 211l-6-21c-48-2-36-71 15-57 12-45 82-44 97-3 51-20 78 52 28 62l-6 22Z" fill="#ffedc7"/>
<path d="M192 182q71-14 120 0l1 28q-72-10-126 1Z" fill="#f3d9b7"/>
<path d="M206 169l-6-13m82 11 5-15" stroke="#cfac88"/>
<path d="M204 224q14 1 24-9m44 0q8 9 23 9" fill="none" stroke-width="8"/>
<g class="blink" fill="#fff6da"><ellipse cx="222" cy="251" rx="18" ry="22"/><ellipse cx="278" cy="251" rx="18" ry="22"/>
<g class="look" fill="#20141a"><ellipse cx="222" cy="254" rx="5" ry="8"/><ellipse cx="278" cy="254" rx="5" ry="8"/></g></g>
<path d="M238 307q12-9 24 0" fill="none"/>
<g fill="#ef7958" stroke="none"><ellipse cx="198" cy="271" rx="12" ry="8"/><ellipse cx="302" cy="271" rx="12" ry="8"/></g>
<path d="M250 277c-29-21-26 21-55 1 5 26 40 25 55 10 15 15 50 16 55-10-29 20-26-22-55-1Z" fill="#45202a"/>
<ellipse cx="250" cy="269" rx="21" ry="15" fill="#ff9867"/>
</g>
<use href="#bar" x="125"/><use href="#bar" x="171"/><use href="#bar" x="329"/><use href="#bar" x="375"/>
<use href="#hand" x="171" y="301"/><use href="#hand" x="329" y="301"/>
<rect x="85" y="84" width="330" height="28" rx="9" fill="#51434a"/>
<rect x="70" y="359" width="360" height="31" rx="8" fill="#56474e"/>
<path d="M85 366H410M101 91H383" stroke-width="3" stroke="#9e8170"/>
<path d="M119 98h1m259 0h1m-279 250h1m294 0h1" stroke-width="10"/>
<g class="sign"><path d="M354 129l70-35 56 40" fill="none" stroke-width="3"/><rect x="341" y="124" width="152" height="43" rx="6" fill="#bf3927"/>
<text x="417" y="152" text-anchor="middle" stroke="none" fill="#fff5ce" font-family="sans-serif" font-weight="900" font-size="18">CLAUSURADO</text></g>
<g class="spider"><path d="M57 121v130" stroke="#85746d" stroke-width="2"/><path d="M43 248l-8 7m10 3-10 9m35-19 8 7m-9 3 10 9"/><circle cx="57" cy="256" r="13"/><path d="M52 255h1m7 0h1" stroke="#fff1d2"/></g>
<path d="M29 393H471L491 417H9Z" fill="#523239"/>
<g class="lock" transform="translate(239 373) rotate(-8)"><path d="M7 14V-4a14 14 0 0 1 28 0v18" stroke="#171118" stroke-width="14" fill="none"/><path d="M7 14V-4a14 14 0 0 1 28 0v18" stroke="#ac8a69" stroke-width="6" fill="none"/><rect width="42" height="34" y="6" rx="7" fill="#efaa32"/><path d="M21 21v8" stroke-width="7"/></g>
<g transform="translate(322 378) rotate(6)"><path d="M0 26L84-6 102 37Z" fill="#ffca48"/><path d="M84-6Q105 1 103 36" fill="none" stroke-width="19"/><path d="M84-6Q105 1 103 36" fill="none" stroke="#dc7c39" stroke-width="10"/><path d="M30 22l13-6 4 9-14 4ZM62 11l14-6 5 10-14 6Z" fill="#ffe576" stroke-width="3" stroke="#924216"/><circle cx="69" cy="29" r="7" fill="#c92f1a" stroke-width="2"/></g>
</g>
<g class="swing"><path d="M250 5V55" stroke="#0f0d13" stroke-width="7"/>
<path class="light" fill="url(#glow)" d="M209 76h82L478 410H22Z"/>
<circle cx="250" cy="74" r="16" fill="#8b5831"/>
<circle class="light" cx="250" cy="74" r="16" fill="#ffefab"/>
<path d="M196 74L232 43H268L304 74Z" fill="#c4492e" stroke="#1c1219" stroke-width="6" stroke-linejoin="round"/>
<path d="M218 65h61" stroke="#ff9663" stroke-width="4"/></g>
<g class="light dust">${dust}</g>
<rect class="dark" opacity="0" x="0" y="0" width="500" height="442" fill="#1a141c"/>
<g class="dark" fill="#fff4d7"><circle cx="221" cy="253" r="8"/><circle cx="278" cy="253" r="8"/><g class="look" fill="#1a141c"><circle cx="221" cy="253" r="4"/><circle cx="278" cy="253" r="4"/></g></g>
</svg>
<strong>Delito 404 · Piña de contrabando</strong>
<p>El pizzero cumple condena.<br>Le han caído 48 horas de fermentación.</p>
<a href="/fuga/#entrada">Iniciar la fuga&nbsp; →</a>
<a style="background:none;color:#f9ddba;border:none;box-shadow:none;font-size:14px" href="https://fornodijaume.com/">Volver a la pizzería</a>
<label for="switch"><span class="off">☾ &nbsp;Apagar la luz</span><span class="on">☀ &nbsp;Encender la luz</span></label>
</main></html>`;

// Compartir la misma ilustración evita una segunda descarga al iniciar.
// El árbol de sombra aísla estilos e identificadores de ambos SVG.
const menuCopy=html.slice(html.indexOf('<style>'),html.indexOf('</main>')+7)
  .replace('body{',':host{').replace('main{','main{background:#1a141c;');
const intro='<div id="entrada" style="display:none"></div><template id="menu-copy">'+menuCopy+'</template>';
const playPage=gamePage.replace('</style>',casaCSS+'</style>').replace('<script src=',intro+'<script src=');

export default {
  fetch(request) {
    const {hostname,pathname}=new URL(request.url);
    const headers={
      'Content-Type':'text/html; charset=utf-8',
      'Cache-Control':'no-store',
      'X-Robots-Tag':'noindex, nofollow',
      'Referrer-Policy':'no-referrer',
      'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      'X-Content-Type-Options':'nosniff',
      'Strict-Transport-Security':'max-age=2592000'
    };
    if(hostname!=='jail.fornodijaume.com')return new Response(null,{status:404,headers});
    if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}});
    if(pathname==='/fuga')return Response.redirect('https://jail.fornodijaume.com/fuga/',302);
    if(pathname==='/fuga/' || pathname==='/fuga/game.js'){
      const js=pathname.endsWith('.js');
      headers['Content-Security-Policy']+="; script-src 'self'";
      if(js)headers['Content-Type']='application/javascript; charset=utf-8';
      const asset=js ? [campaign,prison,fornoArt,shopScene,enterForno,localProgress,localScene,createCasa].map(fn=>fn.toString()).join('\n')+'\n('+startGame.toString()+')();' : playPage;
      return new Response(request.method==='HEAD'?null:asset,{headers});
    }
    if(pathname==='/robots.txt')return new Response(request.method==='GET'?'User-agent: *\nDisallow: /\n':null,{headers:{...headers,'Content-Type':'text/plain'}});
    return new Response(request.method==='GET'?html:null,{status:pathname==='/'?200:404,headers});
  }
};

// Páginas públicas que un buscador puede leer sin JavaScript. El Cuaderno vive
// detrás de «#» y para un buscador es una sola dirección. Aquí cada receta tiene
// la suya, generada desde el mismo catálogo.
import {existsSync} from 'node:fs';
import {mkdir,readdir,rm,writeFile} from 'node:fs/promises';
import {platos} from '../public/ediciones/recetas-01.js';
import {sueltas} from '../public/ediciones/recetas-sueltas.js';
import {library,protocols} from '../public/bottega/biblioteca-data.js';
import {capitulos,capituloDe,ordenar} from '../public/bottega/capitulos.js';
import {duration,origin} from '../public/bottega/indexer.js';
import {calculateDough,fuerzas,secreto} from '../public/bottega/calculator.js';

const web='https://fornodijaume.com';
const publico=new URL('../public/',import.meta.url);
// Direcciones y títulos de búsqueda del Ricettario. Una dirección publicada no se cambia.
const ricettario={
  'REC-01':{slug:'masa-pizza-24-horas',title:'Masa de pizza directa de 24 horas al 66 %',raciones:'4 bolas de 260 g'},
  'REC-02':{slug:'masa-pizza-contemporanea-48-horas',title:'Masa de pizza contemporánea de 48 horas al 70 %',raciones:'4 bolas de 265 g'},
  'REC-05':{slug:'pizza-bianca',title:'Pizza bianca, bases blancas sin tomate',raciones:'1 pizza de 30 cm'}
};
const fijas=['/','/bottega/','/recetas/','/calculadora/','/sobre-mi/','/universo/','/fattoria/','/pizzas/',
  '/legal/privacidad','/legal/aviso-legal','/legal/cookies'];

export const direccion=texto=>texto.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const e=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const json=dato=>`<script type="application/ld+json">${JSON.stringify(dato).replaceAll('<','\\u003c')}</script>`;
const g=n=>n.toLocaleString('es-ES',{maximumFractionDigits:n<10?1:0})+' g';
const autor={'@type':'Person',name:'Jaume',url:web+'/sobre-mi/'};

function formula(id,hydration,pieces=4){
  const p=protocols[id];
  return calculateDough({pieces,weight:p.weight,hydration,salt:p.salt,oil:0,roomHours:p.roomHours,
    coldHours:p.coldHours,ferment:'fresh',yeastPct:p.fresh});
}
function delRicettario(ficha){
  const p=protocols[ficha.id], extra=ricettario[ficha.id];
  if(!extra)throw Error('Falta la dirección pública de '+ficha.id+' en scripts/paginas.mjs');
  let ingredientes=['1 bola de masa ya fermentada','60–75 g de base (ricotta batida, calabaza asada o fior di latte)','80–90 g de fior di latte o provola, escurridos','Acabados al salir del horno, según la combinación'];
  if(p){
    const m=formula(ficha.id,p.hydration);
    ingredientes=[g(m.flour)+' de harina',g(m.water)+' de agua',g(m.salt)+' de sal',
      `${g(m.ferment)} de levadura fresca (o ${(m.totalFlour*p.dry/100).toLocaleString('es-ES',{maximumFractionDigits:2})} g de seca instantánea)`];
  }
  return {...extra,id:ficha.id,source:'italia',tags:ficha.tags,resumen:ficha.summary,ingredientes,pasos:ficha.steps,clave:ficha.check,
    minutes:p?(p.roomHours+p.coldHours)*60:ficha.minutes,table:ficha.table,sections:ficha.sections,cuaderno:'/bottega/#'+ficha.id,masa:Boolean(p)};
}
export function catalogo(){
  const lista=[...library.filter(f=>f.group==='ricettario'&&f.state==='published').map(delRicettario),
    ...[...platos,...sueltas].map(p=>({...p,slug:p.slug||direccion(p.title),cuaderno:'/bottega/#quaderno/'+p.id}))];
  const vistas=new Set();
  for(const r of lista){
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.slug)||vistas.has(r.slug))throw Error('Dirección repetida o no válida en '+r.id+': '+r.slug);
    vistas.add(r.slug);
    r.url=web+'/recetas/'+r.slug+'/';
    // Foto real del plato, la misma que sale del vídeo. Sin foto no se declara ninguna.
    const foto='recetas/fotos/'+r.slug+'.jpg';
    if(existsSync(new URL(foto,publico)))r.foto='/'+foto;
  }
  return ordenar(lista);
}

function corta(texto,max){
  if(texto.length<=max)return texto;
  return texto.slice(0,max-1).replace(/\s+\S*$/,'').replace(/[.,;:]$/,'')+'…';
}
function pagina({ruta,title,description,cuerpo,datos=[],imagen='/assets/cartoon/og-forno.png',tipo='website',guion='',robots=''}){
  const url=web+ruta;
  return `<!doctype html>
<!-- Generado con npm run prepare. Edita scripts/paginas.mjs o el catálogo de recetas. -->
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  ${robots?`<meta name="robots" content="${robots}">`:`<script>if(location.hostname.endsWith('.pages.dev')){const meta=document.createElement('meta');meta.name='robots';meta.content='noindex, nofollow';document.head.append(meta)}</script>`}
  <title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  ${robots?'':`<link rel="canonical" href="${url}">
  <meta property="og:type" content="${tipo}">
  <meta property="og:locale" content="es_ES">
  <meta property="og:site_name" content="Il Forno di Jaume">
  <meta property="og:title" content="${e(title.split(' | ')[0])}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${web+imagen}">
  <meta name="twitter:card" content="summary_large_image">
  `}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/nunito-latin-v32.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/fonts/forno.css">
  <link rel="stylesheet" href="/bottega/bottega.css?v=2">
  <link rel="stylesheet" href="/bottega/cuaderno.css?v=9">
  <link rel="stylesheet" href="/navegacion/cabecera.css">
  <link rel="stylesheet" href="/recetas/recetas.css?v=1">
  ${datos.map(json).join('\n  ')}
</head>
<body>
  <a class="skip" href="#contenido">Saltar al contenido</a>
  <header id="cabecera"><a class="marca-fija" href="/">Il Forno di Jaume</a></header>
  <main id="contenido" class="wrap publica" tabindex="-1">
${cuerpo}
  </main>
  <footer class="wrap"><a href="/">Il Forno di Jaume</a>
    <nav aria-label="Más en la web"><a href="/recetas/">Recetas</a><a href="/calculadora/">Calculadora</a><a href="/sobre-mi/">Sobre mí</a><a href="/legal/privacidad">Privacidad</a></nav>
  </footer>
  <script type="module">import {montarCabecera} from '/navegacion/cabecera.js';montarCabecera(document.getElementById('cabecera'),'cuaderno')</script>${guion}
</body>
</html>
`;
}
const migas=lista=>`    <nav class="crumbs" aria-label="Ruta">${lista.map(([t,u],i)=>i===lista.length-1?`<span aria-current="page">${e(t)}</span>`:`<a href="${u}">${e(t)}</a> /`).join(' ')}</nav>`;
const migasDatos=lista=>({'@context':'https://schema.org','@type':'BreadcrumbList',
  itemListElement:lista.map(([name,u],i)=>({'@type':'ListItem',position:i+1,name,item:web+u}))});
const fila=r=>`<li><a class="plato" href="/recetas/${r.slug}/"><b>${e(r.title)}</b><span class="tiempo">${r.minutes==null?'':duration(r.minutes)}</span><small>${e(origin(r))}</small></a></li>`;

function receta(r,todas){
  const capitulo=capituloDe(r), ruta='/recetas/'+r.slug+'/';
  const vecinas=todas.filter(o=>o!==r&&(r.cromo?o.cromo===r.cromo:capituloDe(o)===capitulo)).slice(0,4);
  const tiempo=r.minutes==null?'':duration(r.minutes);
  const description=corta([`${r.title}. ${r.raciones}${tiempo?', '+tiempo:''}.`,r.resumen||r.clave].join(' '),155);
  const camino=[['Inicio','/'],['Recetas','/recetas/'],[r.title,ruta]];
  const datos={'@context':'https://schema.org','@type':'Recipe',name:r.title,url:r.url,description,inLanguage:'es-ES',author:autor,
    ...(r.foto?{image:[web+r.foto]}:{}),
    recipeYield:r.raciones,recipeCategory:capitulo.titulo,recipeCuisine:origin(r),keywords:[...r.tags,origin(r)].join(', '),
    ...(r.minutes==null?{}:{totalTime:`PT${r.minutes}M`}),
    recipeIngredient:r.ingredientes,
    recipeInstructions:r.pasos.map((text,i)=>({'@type':'HowToStep',position:i+1,text,url:`${r.url}#paso-${i+1}`}))};
  const tabla=r.table?`      <div class="tabla"><table>${r.table.map((f,i)=>`<tr>${f.map(c=>i?`<td>${e(c)}</td>`:`<th scope="col">${e(c)}</th>`).join('')}</tr>`).join('')}</table></div>\n`:'';
  const cuerpo=`${migas(camino)}
    <article class="edicion">
      <small>${e(origin(r))} · ${e(capitulo.titulo)}</small>
      <h1>${e(r.title)}</h1>
      <p>${e(r.raciones)}${tiempo?` · ${tiempo} en total, aprox.`:''}</p>
      ${r.resumen?`<p class="entradilla">${e(r.resumen)}</p>`:''}
      ${r.foto?`<img class="foto" src="${r.foto}" alt="${e(r.title)}">`:''}
      <div class="elaboracion">
        <section><h2>Ingredientes</h2>${r.ingredientes.map(i=>`<label><input type="checkbox">${e(i)}</label>`).join('')}</section>
        <section><h2>Paso a paso</h2><ol>${r.pasos.map((p,i)=>`<li id="paso-${i+1}">${e(p)}</li>`).join('')}</ol>
          <aside><strong>Cómo saber si va bien</strong> ${e(r.clave)}</aside></section>
      </div>
${tabla}${(r.sections||[]).map(([t,p])=>`      <h2>${e(t)}</h2><p>${e(p)}</p>\n`).join('')}      <p class="acciones">${r.masa?'<a class="boton" href="/calculadora/">Calcular para más pizzas</a>':''}<a class="boton claro" href="${r.cuaderno}">Abrir en el Cuaderno</a></p>
      ${vecinas.length?`<h2>${r.cromo?'En la misma mesa':'Más de '+e(capitulo.titulo.toLowerCase())}</h2>
      <ul class="platos">${vecinas.map(fila).join('')}</ul>`:''}
    </article>`;
  return pagina({ruta,title:`${r.title} | Il Forno di Jaume`,description,cuerpo,datos:[datos,migasDatos(camino)],imagen:r.foto,tipo:'article'});
}

function indice(todas){
  const ruta='/recetas/', camino=[['Inicio','/'],['Recetas',ruta]];
  const description=`${todas.length} recetas con medidas en gramos, tiempos y el detalle para saber si van bien. Masas de pizza, focaccia, pasta, sopas y dulces de Italia, Francia y China.`;
  const cuerpo=`${migas(camino)}
    <section class="edicion"><h1>Recetas de pizza, pan y cocina de casa</h1>
      <p class="entradilla">Todas llevan las medidas en gramos, el tiempo total y una señal para saber si van bien. Empieza por la masa o ve directo al capítulo que te apetezca.</p></section>
${capitulos.map(c=>[c,todas.filter(r=>capituloDe(r)===c)]).filter(([,l])=>l.length).map(([c,l])=>`    <section class="capitulo"><header><svg class="vineta" width="56" height="56" aria-hidden="true"><use href="/bottega/platos.svg?v=2#${c.dibujo}"/></svg><h2 id="${c.id}">${e(c.titulo)}</h2><small>${l.length===1?'1 receta':l.length+' recetas'}</small></header>
      <ul class="platos" aria-labelledby="${c.id}">${l.map(fila).join('')}</ul></section>`).join('\n')}
    <p class="acciones"><a class="boton" href="/bottega/#quaderno">Buscar por cocina o tiempo en el Cuaderno</a></p>`;
  return pagina({ruta,title:'Recetas de pizza, pan y pasta con medidas | Il Forno di Jaume',description,cuerpo,datos:[
    {'@context':'https://schema.org','@type':'CollectionPage',name:'Recetas de Il Forno di Jaume',url:web+ruta,description,inLanguage:'es-ES',
      mainEntity:{'@type':'ItemList',numberOfItems:todas.length,itemListElement:todas.map((r,i)=>({'@type':'ListItem',position:i+1,name:r.title,url:r.url}))}},migasDatos(camino)]});
}

function calculadora(){
  const ruta='/calculadora/', camino=[['Inicio','/'],['Calculadora de masa de pizza',ruta]];
  const description='Calcula cuánta harina, agua, sal y levadura necesitas para 1, 2, 4 o más pizzas. Fórmulas de 24 y 48 horas, con la fuerza de harina según tu horno.';
  const tabla=(id,hidratacion)=>`<div class="tabla"><table><tr>${['Pizzas','Harina','Agua','Sal','Levadura fresca'].map(t=>`<th scope="col">${t}</th>`).join('')}</tr>${[1,2,3,4,6,8].map(n=>{
    const m=formula(id,hidratacion,n);
    return `<tr><td>${n}</td><td>${g(m.flour)}</td><td>${g(m.water)}</td><td>${g(m.salt)}</td><td>${g(m.ferment)}</td></tr>`}).join('')}</table></div>`;
  const cuerpo=`${migas(camino)}
    <article class="edicion">
      <h1>Calculadora de masa de pizza</h1>
      <p class="entradilla">Di cuántas pizzas quieres y te doy los gramos. Las dos fórmulas son las del Cuaderno.</p>
      <form id="masa" class="masa" data-formulas="${e(JSON.stringify(protocols))}">
        <label>Fórmula<select name="id"><option value="REC-01">24 horas al 66 %</option><option value="REC-02">48 horas al 70 %</option></select></label>
        <label>Pizzas<input name="pieces" type="number" min="1" max="100" step="1" value="4" inputmode="numeric"></label>
        <label>Gramos por bola<input name="weight" type="number" min="150" max="400" step="5" value="260" inputmode="numeric"></label>
        <label>Levadura<select name="ferment"><option value="fresh">Fresca</option><option value="dry">Seca instantánea</option></select></label>
        <output aria-live="polite"></output>
      </form>
      <h2>Masa de 24 horas al 66 %</h2>
      <p>Bolas de ${protocols['REC-01'].weight} g para pizzas de unos 30 cm. <a href="/recetas/masa-pizza-24-horas/">Ver el paso a paso</a>.</p>
      ${tabla('REC-01',66)}
      <h2>Masa de 48 horas al 70 %</h2>
      <p>Bolas de ${protocols['REC-02'].weight} g, para un borde más alto. <a href="/recetas/masa-pizza-contemporanea-48-horas/">Ver el paso a paso</a>.</p>
      ${tabla('REC-02',70)}
      <h2>Qué fuerza de harina usar</h2>
      <ul>${fuerzas.map(f=>`<li><b>${f.w}</b> para ${f.horno.toLowerCase()} (${f.alcance}).</li>`).join('')}</ul>
      <p>${secreto}</p>
      <h2>Cómo se calcula</h2>
      <p>La harina es siempre el 100 %. El agua, la sal y la levadura se expresan como porcentaje de esa harina. Con un 66 % de hidratación, cada 1.000 g de harina llevan 660 g de agua. Para saber la harina, divide el peso total de las bolas entre la suma de los porcentajes.</p>
      <p class="acciones"><a class="boton" href="/bottega/#TOOL-02">Ajustar horas, temperatura y masa madre</a><a class="boton claro" href="/recetas/">Ver las recetas</a></p>
    </article>`;
  return pagina({ruta,title:'Calculadora de masa de pizza: harina, agua y levadura | Il Forno di Jaume',description,cuerpo,
    datos:[{'@context':'https://schema.org','@type':'WebApplication',name:'Calculadora de masa de pizza',url:web+ruta,description,inLanguage:'es-ES',
      applicationCategory:'UtilitiesApplication',operatingSystem:'Web',author:autor,offers:{'@type':'Offer',price:'0',priceCurrency:'EUR'}},migasDatos(camino)],
    guion:'\n  <script type="module" src="/recetas/calculadora.js?v=1"></script>'});
}
const perdida=()=>pagina({ruta:'/404.html',robots:'noindex',title:'Página no encontrada | Il Forno di Jaume',description:'Esta página no existe.',
  cuerpo:`    <article class="edicion"><h1>Aquí no hay nada en el horno</h1><p class="entradilla">La dirección no existe o ha cambiado.</p>
      <p class="acciones"><a class="boton" href="/recetas/">Ver las recetas</a><a class="boton claro" href="/">Volver al inicio</a></p></article>`});

const mapa=todas=>`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...fijas.map(r=>web+r),...todas.map(r=>r.url)].map(u=>`  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`;

export function paginas(){
  const todas=catalogo();
  return new Map([['recetas/index.html',indice(todas)],['calculadora/index.html',calculadora()],['404.html',perdida()],['sitemap.xml',mapa(todas)],
    ...todas.map(r=>[`recetas/${r.slug}/index.html`,receta(r,todas)])]);
}

if(import.meta.main){
  const nuevas=paginas();
  const carpeta=new URL('recetas/',publico);
  await mkdir(carpeta,{recursive:true});
  for(const d of await readdir(carpeta,{withFileTypes:true}))
    if(d.isDirectory()&&d.name!=='fotos'&&!nuevas.has(`recetas/${d.name}/index.html`))await rm(new URL(d.name,carpeta),{recursive:true});
  for(const [archivo,texto] of nuevas){
    const destino=new URL(archivo,publico);
    await mkdir(new URL('.',destino),{recursive:true});
    await writeFile(destino,texto);
  }
}

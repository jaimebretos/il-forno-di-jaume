// node scripts/seo.mjs [--check] — genera los fragmentos estáticos sin bundler.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { KNOWLEDGE } from '../public/bottega/bottega-data.js';
import '../public/menu-config.js';

const path = name => new URL('../public/'+name, import.meta.url);
const read = name => readFileSync(path(name),'utf8');
const c = runInNewContext(read('config.js')+'\nCONFIG', {window:{location:{origin:'https://fornodijaume.com'}}});
const root = 'https://fornodijaume.com/';
const brand = 'Il Forno di Jaume';
const image = root+'assets/cartoon/og-forno.png';
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const json = obj => '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...obj}).replaceAll('<','\\u003c')+'</script>';
function save(file, content) {
  if (existsSync(path(file)) && read(file)===content) return;
  if (process.argv.includes('--check')) throw Error('Regenera '+file+' con node scripts/seo.mjs');
  writeFileSync(path(file), content);
}
function inject(html,key,value) {
  const pattern = new RegExp('<!-- '+key+' -->[\\s\\S]*?<!-- /'+key+' -->');
  if (!pattern.test(html)) throw Error('Falta el bloque '+key);
  return html.replace(pattern,()=> '<!-- '+key+' -->\n'+value+'\n<!-- /'+key+' -->');
}
const phone = '+'+c.whatsapp;
const display = phone.replace(/^(\+34)(...)(...)(...)$/, '$1 $2 $3 $4');
const pickup = c.direccion+' · '+c.horarios;
const pizzas = globalThis.IFJ_MENU.CLASSICS.filter(p=>p.active!==false);
const price = p => c.SHOW_PRICES ? p.price.toFixed(2).replace('.',',')+' €' : '';
const cards = pizzas.map(p=>`<article class="apple-card p-3">
  <h3 class="font-display font-bold">${esc(p.name)}</h3>
  <p class="text-sm">${esc(p.desc)}</p>
  <p class="font-bold">${[p.tags.join(', '),price(p)].filter(Boolean).map(esc).join(' · ')}</p>
</article>`).join('\n');
let home = inject(read('index.html'),'carta',cards);
home = inject(home,'recogida',`<span data-field="direccion">${esc(c.direccion)}</span> · <span data-field="horarios">${esc(c.horarios)}</span><br>
<a class="inline-flex items-center min-h-[44px] underline font-bold" href="https://wa.me/${c.whatsapp}">WhatsApp ${display}</a><br>
<a class="inline-flex items-center min-h-[44px] underline font-bold" href="mailto:${esc(c.legal.email)}">${esc(c.legal.email)}</a>
<span class="block">${esc(c.legal.titular)}</span>`);
const questions = [];
const plain = html => html.replace(/<[^>]+>/g,'').trim().replace(/\s+/g,' ').replace(/\s*\+$/,'').replaceAll('&amp;','&');
const faq = home.split('<!-- 4. Preguntas frecuentes')[1].split('</article>')[0];
for (const [,attrs,body] of faq.matchAll(/<details([^>]*)>([\s\S]*?)<\/details>/g)) {
  const field = body.match(/data-field="([^"]+)"/)?.[1];
  if (attrs.includes('hidden') && !c[field]) continue;
  const name = plain(body.match(/<summary[^>]*>(.*?)<\/summary>/s)[1]);
  const text = field ? c[field] : plain(body.match(/<p[^>]*>(.*?)<\/p>/s)[1]);
  questions.push({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}});
}
const r=c.recogida;
const sameAs=Object.values(c.perfiles).filter(Boolean);
const restaurant={
  '@type':'Restaurant','@id':root+'#restaurante',name:brand,url:root,image,telephone:phone,legalName:c.legal.titular,email:c.legal.email,
  description:'Pizza artesanal por encargo en Pamplona. Masa madre de 48 horas, horno de piedra a 450 °C y recogida con invitación y reserva confirmada.',
  servesCuisine:['Italiana','Pizza artesanal'],...(c.SHOW_PRICES && {priceRange:'€€'}),
  ...(sameAs.length && {sameAs}),
  address:{'@type':'PostalAddress',streetAddress:r.calle,postalCode:r.cp,addressLocality:r.ciudad,addressCountry:'ES'},
  openingHoursSpecification:{'@type':'OpeningHoursSpecification',dayOfWeek:r.dias.map(d=>'https://schema.org/'+d),opens:r.inicio,closes:r.fin},
  hasMenu:{'@type':'Menu',url:root+'#menu-cards',name:'Carta de Il Forno di Jaume',
    hasMenuSection:[{'@type':'MenuSection',name:'Pizzas destacadas',hasMenuItem:pizzas.map(p=>({
      '@type':'MenuItem',name:p.name,description:p.desc,...(c.SHOW_PRICES && {offers:{'@type':'Offer',price:p.price,priceCurrency:'EUR'}})
    }))}]}
};
const site={'@type':'WebSite','@id':root+'#web',url:root,name:brand,inLanguage:'es-ES',publisher:{'@id':restaurant['@id']}};
save('index.html',inject(home,'datos',[json(restaurant),json(site),json({'@type':'FAQPage',mainEntity:questions})].join('\n')));
const pages={
  'fattoria/index.html':'',
  'legal/privacidad.html':'Cómo se tratan los datos de las reservas, las cuentas y las alergias en Il Forno di Jaume.',
  'legal/cookies.html':'Qué cookies utiliza Il Forno di Jaume y cómo gestionar tus preferencias.',
  'legal/aviso-legal.html':'Información sobre el sitio web de Il Forno di Jaume y sus condiciones de uso.'
};
for(const [file,desc] of Object.entries(pages)){
  const html=read(file);
  const title=html.match(/<title>(.*?)<\/title>/)[1];
  const description=desc || html.match(/name="description" content="(.*?)"/)[1];
  const url=html.match(/rel="canonical" href="(.*?)"/)[1];
  const tags = [
    ...(desc?['<meta name="description" content="'+esc(desc)+'">']:[]),
    ...Object.entries({type:'website',locale:'es_ES',site_name:brand,title,description,url,image,'image:width':1200,'image:height':630})
      .map(([k,v])=>'<meta property="og:'+k+'" content="'+esc(v)+'">'),
    '<meta name="twitter:card" content="summary_large_image">',
    json({'@type':'WebPage',name:title,url,description,inLanguage:'es-ES',isPartOf:{'@id':site['@id']}})
  ];
  save(file,inject(html,'datos',tags.join('\n')));
}
const recipes=KNOWLEDGE.filter(e=>e.ingredients&&e.steps);
const graph=recipes.map(e=>({
  '@type':'Recipe','@id':root+'bottega/#'+e.id,url:root+'bottega/#'+e.id,name:e.title,description:e.summary,
  image:new URL(e.image,root).href,inLanguage:'es-ES',recipeCategory:'Preparaciones de obrador',
  recipeYield:e.recipeYield,prepTime:e.prepTime,cookTime:e.cookTime,recipeIngredient:e.ingredients,
  recipeInstructions:e.steps.map(text=>({'@type':'HowToStep',text}))
}));
const list=items=>items.map(x=>'<li>'+esc(x)+'</li>').join('');
const staticRecipes=recipes.map(e=>`<details class="knowledge-card" id="${esc(e.id)}"><summary>${esc(e.title)}</summary>
<p>${esc(e.summary)}</p><ul>${list(e.ingredients)}</ul><ol>${list(e.steps)}</ol>
${e.sections.map(([k,v])=>'<p><strong>'+esc(k)+'</strong> '+esc(v)+'</p>').join('')}</details>`).join('\n');
save('bottega/index.html',inject(inject(read('bottega/index.html'),'recetas',staticRecipes),'datos',json({'@graph':graph})));
save('llms.txt',`# ${brand}

> ${restaurant.description}

## Pedidos y recogida

Titular comercial: ${c.legal.titular}. Contacto: ${c.legal.email}. Cualquier persona puede solicitar una invitación. Solo recogida, sin reparto.

- [Carta y reservas](${root}#pedido). Elige tu pizza, introduce el código de invitación y selecciona una fecha y una franja disponibles. Jaume revisa el pedido y confirma la reserva.
- ${pickup}. El horario no garantiza disponibilidad.
- [WhatsApp ${display}](https://wa.me/${c.whatsapp})

## Carta de referencia

${pizzas.map(p=>'- '+[p.name,price(p),p.tags.join(', '),p.desc].filter(Boolean).join(' · ')).join('\n')}

También puedes crear tu pizza. Hay masa sin gluten, pero se manipula harina de trigo y puede haber trazas. Comprueba los precios y la disponibilidad en el [configurador](${root}#pedido).

## Preguntas frecuentes

${questions.map(q=>'- '+q.name+' '+q.acceptedAnswer.text).join('\n')}

## Secciones públicas

- [Il Forno di Jaume](${root}) — Pizzería artesanal en Pamplona.
- [La Bottega](${root}bottega/) — Recetas y calculadora de masas.
- [La Fattoria](${root}fattoria/) — Juego de granja con pizzas virtuales.
- [Aviso legal](${root}legal/aviso-legal)
- [Privacidad](${root}legal/privacidad)
- [Cookies](${root}legal/cookies)
`);

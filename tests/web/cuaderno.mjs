import test from 'node:test';
import assert from 'node:assert/strict';
import {forno,asia,visita} from './entorno.mjs';
import {recipes} from '../../public/bottega/recetas-publicas.js';
import {capitulos,ordenar} from '../../public/bottega/capitulos.js';
import {findRecipes} from '../../public/bottega/indexer.js';

const cuaderno='/bottega/#quaderno';
const sushi=recipes.find(r=>r.id==='sushi');

test('El Cuaderno evita el índice antiguo en caché y comparte la precarga del buscador',async t=>{
  const {page}=await visita(t,{width:360});
  const requests=[];
  await page.route(url=>url.pathname==='/bottega/indexer.js',route=>{
    const url=new URL(route.request().url());
    requests.push(url.search);
    if(url.searchParams.get('v'))return route.fallback();
    return route.fulfill({contentType:'text/javascript',body:'export function find(){};export function annotate(){}'});
  });
  await page.goto(cuaderno,{waitUntil:'networkidle'});
  await page.getByRole('searchbox',{name:'Buscar recetas'}).waitFor();
  assert.equal(requests.length,1);
  assert.match(requests[0],/[?&]v=.+/);
});

test('Portada y buscador general enlazan la misma ficha pública sin cargar Asia',async t=>{
  const {page}=await visita(t,{width:1440});
  await page.goto('/',{waitUntil:'networkidle'});
  await page.getByRole('button',{name:'Rechazar',exact:true}).click();
  for(const recipe of [recipes.find(r=>r.id==='REC-01'),sushi]){
    const link=page.locator('.seleccion a').filter({hasText:recipe.title});
    assert.equal(await link.getAttribute('href'),recipe.url);
    if(recipe===sushi){
      assert.match(await link.getAttribute('rel'),/noreferrer/);
      assert.ok((await link.innerText()).includes(recipe.minutes+' min'));
    }else assert.match(await link.innerText(),/pendiente de confirmar/);
  }
  await page.getByRole('link',{name:'Abrir el Cuaderno'}).click();
  await page.locator('#search').fill('sushi');
  const hit=page.locator('#matches a');
  assert.equal(await hit.getAttribute('href'),sushi.url);
  assert.match(await hit.getAttribute('rel'),/noreferrer/);
  for(const [id,type] of [['REC-01','Receta'],['GUI-01','Técnica'],['00-media','Ingrediente'],['REC-03','Ensayo']]){
    await page.locator('#search').fill(id);
    assert.ok((await page.locator('#matches a[href="#'+id+'"] small').textContent()).startsWith(type));
  }
});

for(const width of [360,768,1440]){
  test('Cuaderno a '+width+' px · teclado, foco, movimiento reducido, filtros y estado vacío',async t=>{
    const {page}=await visita(t,{width});
    await page.goto(cuaderno,{waitUntil:'networkidle'});
    const form=page.getByRole('search',{name:'Recetas'});
    const input=form.getByRole('searchbox'), time=form.getByRole('combobox');
    const cards=page.locator('.plato');
    assert.ok(await page.locator('.cocinas button').evaluateAll(botones=>botones.every(b=>{
      const r=document.createRange();
      r.selectNodeContents(b);
      return r.getClientRects().length===1 && b.scrollWidth<=b.clientWidth;
    })));
    assert.deepEqual(await cards.evaluateAll(links=>links.map(a=>a.getAttribute('href'))),ordenar(recipes).map(r=>r.url));
    assert.deepEqual(await page.locator('.cuaderno-enlaces a').evaluateAll(links=>links.map(a=>a.hash)),
      ['#ricettario','#guias','#glosario','#despensa','#ensayos','#estanteria']);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.ok(await page.locator('#cuaderno :is(input,button,select,a),.cuaderno-enlaces a')
      .evaluateAll(els=>els.every(el=>el.offsetWidth>=44 && el.offsetHeight>=44)));
    assert.ok(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !document.querySelector('#cuaderno').getAnimations({subtree:true}).some(a=>a.playState==='running')));
    await input.fill('SÚSHI');
    assert.equal(await cards.getAttribute('href'),sushi.url);
    await input.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    assert.equal(await form.getByRole('button',{name:'Italia'}).getAttribute('aria-pressed'),'true');
    assert.equal(await form.getByRole('status').innerText(),'Sin resultados');
    assert.ok(await page.locator('#cuaderno .note').isVisible());
    await form.getByRole('button',{name:'Limpiar filtros'}).press('Enter');
    assert.ok(await input.evaluate(el=>document.activeElement===el));
    assert.equal(await cards.count(),recipes.length);
    // La opción solo se ofrece si queda alguna receta sin tiempo.
    assert.equal(await time.locator('option[value=unknown]').count(),recipes.some(r=>r.minutes==null)?1:0);
    await time.selectOption('30');
    assert.ok(await cards.count()>0);
    assert.match(await page.locator('[data-key="italia:REC-05"]').innerText(),/12 min/);
    assert.equal(await page.locator('[data-key="italia:REC-01"]').count(),0);
    await form.getByRole('button',{name:'Limpiar filtros'}).click();
    assert.equal(await time.inputValue(),'');
    assert.equal(await cards.count(),recipes.length);
  });
}

test('Enlace antiguo, 48 h, ficha y vuelta al Cuaderno sin perder la selección',async t=>{
  const {page}=await visita(t);
  await page.goto('/bottega/#biblioteca');
  const input=page.getByRole('searchbox',{name:'Buscar recetas'});
  await input.fill('48 h');
  await page.locator('[data-kitchen=italia]').click();
  await input.press('Enter');
  const hit=page.locator('[data-key="italia:REC-02"]');
  assert.ok(await hit.evaluate(el=>el.matches(':focus-visible') && getComputedStyle(el).outlineStyle!=='none'));
  await page.keyboard.press('Enter');
  await page.locator('.sheet h1').filter({hasText:'Contemporánea'}).waitFor();
  assert.equal(page.url(),forno+'/bottega/#REC-02');
  assert.match(await page.locator('.sheet .note').first().innerText(),/Pendiente de confirmar/);
  await page.getByRole('link',{name:'Volver al Cuaderno'}).click();
  assert.equal(await input.inputValue(),'48 h');
  assert.equal(await page.locator('[data-kitchen=italia]').getAttribute('aria-pressed'),'true');
  assert.ok(await hit.evaluate(el=>document.activeElement===el));
  await hit.press('Enter');
  await page.locator('.sheet h1').waitFor();
  await page.goBack();
  assert.equal(await input.inputValue(),'48 h');
  assert.ok(await hit.evaluate(el=>document.activeElement===el));
  await page.goto('/bottega/#recetas');
  await page.locator('#page h1').filter({hasText:'Ricettario'}).waitFor();
  assert.equal(await page.locator('#page .tile').count(),3);
  await page.locator('#page a[href="#REC-03"]').click();
  await page.locator('#notebook').waitFor();
  assert.equal(page.url(),forno+'/bottega/#REC-03');
});

test('El detalle de Asia abre en otro origen y Atrás recupera filtros, posición y foco',async t=>{
  const {page}=await visita(t);
  let request;
  // El navegador conserva el fragmento al redirigir al sitio preparado en el segundo puerto.
  await page.route('https://asia.fornodijaume.com/**',async route=>{
    request={url:route.request().url(),headers:await route.request().allHeaders()};
    await route.fulfill({status:302,headers:{location:asia+'/'}});
  });
  await page.goto(cuaderno,{waitUntil:'networkidle'});
  await page.evaluate(()=>sessionStorage.setItem('sesion','ejemplo-local'));
  const input=page.getByRole('searchbox',{name:'Buscar recetas'});
  const time=page.locator('#cuaderno select'), filter=page.locator('[data-kitchen=asia]');
  await input.fill('a');
  await filter.click();
  await time.selectOption('60');
  const link=page.locator('.plato').last();
  const url=await link.getAttribute('href');
  const {title}=recipes.find(r=>r.url===url);
  await link.evaluate(el=>el.scrollIntoView({block:'center'}));
  await link.focus();
  const y=await page.evaluate(()=>scrollY);
  assert.ok(y>800);
  await page.keyboard.press('Enter');
  await page.locator('main h1').filter({hasText:title}).waitFor();
  assert.equal(request.url,'https://asia.fornodijaume.com/');
  for(const name of ['referer','authorization','cookie'])assert.equal(request.headers[name],undefined);
  assert.equal(page.url(),asia+'/'+new URL(url).hash);
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('sesion')),null);
  await page.goBack({waitUntil:'networkidle'});
  assert.equal(page.url(),forno+cuaderno);
  assert.equal(await input.inputValue(),'a');
  assert.equal(await time.inputValue(),'60');
  assert.equal(await filter.getAttribute('aria-pressed'),'true');
  assert.equal(await link.getAttribute('href'),url);
  assert.ok(await link.evaluate(el=>document.activeElement===el));
  const restored=await page.evaluate(()=>scrollY);
  assert.ok(Math.abs(restored-y)<3,'Posición '+y+' → '+restored);
});

test('Edición 01 · filtros y Atrás, directorio y las 30 fichas con teclado',async t=>{
  const {page}=await visita(t,{width:360});
  await page.goto(cuaderno,{waitUntil:'networkidle'});
  await page.locator('[data-kitchen=china]').press('Enter');
  assert.equal(await page.locator('.plato').count(),findRecipes({kitchen:'china'}).length);
  const link=page.locator('[data-key="china:M01-06"]');
  await link.press('Enter');
  await page.locator('.elaboracion').waitFor();
  await page.goBack();
  await page.locator('[data-key="china:M01-06"]:focus').waitFor();
  assert.equal(await page.locator('.plato').count(),findRecipes({kitchen:'china'}).length);
  await page.locator('.edicion-portada').press('Enter');
  await page.locator('.mesas article').first().waitFor();
  assert.equal(await page.locator('.mesas article a').count(),30);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  for(const p of recipes.filter(p=>p.cromo)){
    await page.goto(p.url);
    await page.locator('.edicion h1',{hasText:p.title}).waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.id);
    const ingrediente=page.locator('.elaboracion input').first();
    await ingrediente.press('Space');
    assert.ok(await ingrediente.isChecked());
  }
});

for(const width of [360,1440]){
  test('Capítulos a '+width+' px · índice, salto, recuento con filtros y vuelta',async t=>{
    const {page}=await visita(t,{width});
    await page.goto(cuaderno,{waitUntil:'networkidle'});
    const indice=page.locator('.indice'), botones=indice.locator('button');
    assert.deepEqual(await page.locator('.capitulo h2').allInnerTexts(),capitulos.map(c=>c.titulo));
    const suma=async()=>(await botones.locator('small').allInnerTexts()).reduce((n,s)=>n+Number(s),0);
    assert.equal(await suma(),recipes.length);
    assert.ok(await botones.locator('span').evaluateAll(els=>els.every(el=>el.scrollWidth<=el.clientWidth)));
    await indice.getByRole('button',{name:/^Arroces/}).press('Enter');
    const titulo=page.locator('#cap-arroces');
    assert.ok(await titulo.evaluate(el=>document.activeElement===el));
    // La cabecera fija no tapa el título.
    const {alto,arriba}=await titulo.evaluate(el=>({arriba:el.getBoundingClientRect().top,
      alto:document.querySelector('.mast').getBoundingClientRect().bottom}));
    assert.ok(arriba>=alto&&arriba<alto+80,arriba+' bajo '+alto);
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('.capitulo:has(#cap-arroces) .plato').first().evaluate(el=>document.activeElement===el));
    await page.locator('[data-kitchen=china]').click();
    assert.equal(await suma(),findRecipes({kitchen:'china'}).length);
    assert.ok(await botones.filter({hasText:'Pizza'}).isDisabled());
    await page.getByRole('searchbox',{name:'Buscar recetas'}).fill('huevo');
    assert.ok(await indice.isHidden());
  });
}

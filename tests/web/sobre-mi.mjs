import test from 'node:test';
import assert from 'node:assert/strict';
import {visita,forno,asia} from './entorno.mjs';
import {stages,hitos} from '../../public/sobre-mi/relato.js';

for(const width of [360,768,1440]){
  test('Sobre mí a '+width+' px · portada, teclado, cronología y navegación hacia atrás',async t=>{
    const {page}=await visita(t,{width});
    await page.goto('/',{waitUntil:'networkidle'});
    await page.getByRole('button',{name:'Rechazar',exact:true}).click();
    await page.locator('.accesos a[href="/sobre-mi/"]').press('Enter');
    await page.locator('.journey').waitFor();
    assert.equal(page.url(),forno+'/sobre-mi/');
    assert.equal(await page.locator('main h1').innerText(),'Sobre mí');
    assert.equal(await page.locator('.ifj-cabecera [aria-current=page]').getAttribute('href'),'/sobre-mi/');
    assert.equal(await page.locator('.ifj-cuenta').getAttribute('href'),'/#cuenta');
    assert.deepEqual(await page.locator('.journey h3').allTextContents(),stages.map(s=>s[1]));
    assert.deepEqual(await page.locator('.hitos h3').allTextContents(),hitos.map(h=>h.titulo));
    assert.ok(await page.locator('.hitos svg').evaluateAll(nodes=>nodes.every(el=>el.getBBox().width>0)));
    await page.locator('.indice-personal a').first().focus();
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('.indice-personal a').last().evaluate(a=>a.matches(':focus-visible')));
    await page.keyboard.press('Enter');
    await page.waitForURL(forno+'/sobre-mi/#crecimiento');
    assert.ok(await page.locator('#crecimiento').evaluate(node=>node.getBoundingClientRect().top<innerHeight/2));
    await page.locator('.fechas summary').press('Enter');
    assert.equal(await page.locator('.fechas tbody tr').count(),6);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
      !document.querySelector('main').getAnimations({subtree:true}).length));
    await page.goBack();
    assert.equal(page.url(),forno+'/sobre-mi/');
    await page.goBack();
    await page.locator('.accesos').waitFor();
    assert.equal(page.url(),forno+'/');
  });
}

test('El buscador y el fragmento anteriores conservan la misma carta y las cuatro etapas',async t=>{
  const {page}=await visita(t,{width:1440});
  await page.goto('/bottega/');
  const search=page.locator('#search');
  for(const name of ['Taller','Jaume','sobre mi','L’Ingegnere','ingeniero','mi historia']){
    await search.fill(name);
    assert.equal(await page.locator('#matches a').first().getAttribute('href'),name==='Taller'?'#taller':'#ingegnere');
  }
  await search.press('Enter');
  await page.locator('.story').waitFor();
  assert.equal(page.url(),forno+'/bottega/#ingegnere');
  assert.equal(await page.locator('.story h1').innerText(),'L’Ingegnere');
  const original=await page.locator('.letter').textContent();
  await page.locator('.story a[href="/sobre-mi/"]').click();
  await page.waitForURL(forno+'/sobre-mi/');
  assert.equal(await page.locator('.letter').textContent(),original);
  await page.goBack();
  await page.locator('.story').waitFor();
  assert.equal(page.url(),forno+'/bottega/#ingegnere');
  assert.equal(await page.locator('.journey li').count(),4);
});

test('Enlaces vivos de los cinco hitos, portal sin sesión e historia de la pizza en siete pasos',async t=>{
  const {page}=await visita(t);
  await page.route('https://asia.fornodijaume.com/**',r=>r.fulfill({status:302,headers:{location:asia+'/'}}));
  const links=[
    ['/pizzas/','#menu-cards article'],['/bottega/','.covers'],['/bottega/#CAD-01','.reading'],
    ['/bottega/accademia/','.book-cover'],['https://asia.fornodijaume.com/#portal','#indice'],
    ['/juegos/','.ifj-pelicula']
  ];
  await page.goto('/sobre-mi/#crecimiento',{waitUntil:'networkidle'});
  assert.deepEqual(await page.locator('.hitos a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),links.map(([href])=>href));
  assert.ok(await page.locator('#crecimiento').evaluate(node=>node.getBoundingClientRect().top<innerHeight/2));
  for(const [href,selector] of links){
    const link=page.locator('.hitos a[href="'+href+'"]');
    if(href.startsWith('https:'))assert.match(await link.getAttribute('rel'),/noreferrer/);
    await link.click();
    await page.locator(selector).first().waitFor({state:'attached'});
    await page.waitForLoadState('networkidle');
    assert.equal(page.url(),href.startsWith('https:')?asia+'/#inicio':forno+href);
    await page.goBack({waitUntil:'domcontentloaded'});
    await page.locator('.hitos').waitFor();
    assert.equal(page.url(),forno+'/sobre-mi/#crecimiento');
  }
  await page.locator('.story a[href="/historia/"]').click();
  await page.locator('.story-cards article').first().waitFor();
  assert.equal(await page.locator('.story-cards article').count(),7);
  assert.equal(await page.locator('.chapters button').count(),7);
  assert.equal(page.url(),forno+'/historia/');
});

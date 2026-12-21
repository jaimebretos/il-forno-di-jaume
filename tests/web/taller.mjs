import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {visita,forno} from './entorno.mjs';
import {fromHash} from '../../public/bottega/officina.js';
import {stl,scad} from '../../public/bottega/indicador.js';

const taller='/bottega/#taller';
const texto=async download=>readFile(await download.path(),'utf8');

for(const width of [360,768,1440]){
  test('Taller a '+width+' px · tareas, foco y movimiento reducido',async t=>{
    const {page}=await visita(t,{width});
    await page.goto(taller,{waitUntil:'networkidle'});
    const tareas=page.locator('.tareas a');
    assert.deepEqual(await tareas.evaluateAll(links=>links.map(a=>a.hash)),
      ['#calculadora','#ensayos','#ensayos/medir','#CAD-01']);
    assert.ok(await tareas.evaluateAll(links=>links.every(a=>a.offsetHeight>=44 && a.querySelector('svg').getBBox().width>0)));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
      !document.querySelector('#page').getAnimations({subtree:true}).length));
    assert.deepEqual(await page.locator('.volumenes h2 a').evaluateAll(as=>as.map(a=>a.hash)),['#laboratorio','#officina']);
    for(const id of ['REC-03','REC-04','CAD-02']){
      const link=page.locator('.pendientes a[href="#'+id+'"]');
      assert.match(await link.innerText(),id==='CAD-02'?/boceto sin archivo/i:/fórmula en pruebas/i);
    }
    await tareas.first().focus();
    await page.keyboard.press('Tab');
    assert.ok(await tareas.nth(1).evaluate(a=>a.matches(':focus-visible') && parseFloat(getComputedStyle(a).outlineWidth)>=3));
    await page.keyboard.press('Enter');
    await page.locator('#page h1').filter({hasText:'Registro de ensayos'}).waitFor();
    await page.goBack();
    await page.locator('.tareas').waitFor();
    await tareas.first().click();
    await page.locator('#presets').waitFor();
    assert.equal(page.url(),forno+'/bottega/#calculadora');
  });
}

test('REC-02 · conserva escala, foco y punto de lectura al volver de la calculadora y del CAD',async t=>{
  const {page}=await visita(t);
  await page.goto(taller);
  await page.locator('.practica').click();
  const piezas=page.locator('#tool [name=pieces]');
  await piezas.fill('7');
  await page.locator('#tool [name=weight]').fill('265');
  await page.locator('#tool [name=hydration]').fill('72');
  for(const [selector,hash] of [['#tool a[href="#TOOL-02/REC-02"]','#TOOL-02/REC-02'],['.con-nivel','#CAD-01']]){
    const link=page.locator(selector);
    await link.evaluate(a=>a.scrollIntoView({block:'center'}));
    const top=await link.evaluate(a=>a.getBoundingClientRect().top);
    await link.press('Enter');
    await page.locator('.volver-lectura').waitFor();
    assert.equal(new URL(page.url()).hash,hash);
    if(hash==='#CAD-01'){
      const fondo=page.locator('input[name=fondo]');
      await fondo.fill('6');
      await fondo.press('Tab');
      assert.equal(new URL(page.url()).hash,'#CAD-01/6-30-50');
      await page.locator('.volver-lectura').click();
    }else{
      assert.equal(await page.locator('#presets').inputValue(),'REC-02');
      assert.equal(await piezas.inputValue(),'7');
      assert.equal(await page.locator('input[name=hydration]').inputValue(),'72');
      await page.goBack();
    }
    await link.waitFor();
    assert.equal(new URL(page.url()).hash,'#REC-02');
    assert.equal(await piezas.inputValue(),'7');
    assert.ok(await link.evaluate(a=>a===document.activeElement));
    assert.ok(Math.abs((await link.evaluate(a=>a.getBoundingClientRect().top))-top)<3);
  }
  await page.locator('#page a[href="#TOOL-02/ddt"]').first().click();
  await page.locator('#tool a[href="#TOOL-02/ddt"][aria-current=true]').waitFor();
  await page.locator('.volver-lectura').click();
  await page.locator('.con-nivel').waitFor();
});

test('El registro de mediciones conserva la clave anterior y exporta la foto local',async t=>{
  const {page}=await visita(t);
  await page.goto(taller);
  const clave='ifj_bottega_LOG-003';
  await page.evaluate(key=>localStorage.setItem(key,JSON.stringify([{origen:'LOG-003',fecha:'día de prueba',variable:'Control anterior'}])),clave);
  await page.locator('.tareas a[href="#ensayos/medir"]').click();
  await page.locator('.elegir-ensayo a[href="#LOG-003/medir"]').press('Enter');
  const log=page.locator('.log');
  await log.waitFor();
  assert.ok(await log.evaluate(el=>el.parentElement.open && document.activeElement===el.parentElement.querySelector('summary')));
  const datos={hipotesis:'Muestra local',control:'Misma caja',variable:'Agua <b>prueba</b>',datos:'38 mm y 70 mm',conclusion:'Repetir'};
  for(const [name,value] of Object.entries(datos))await log.locator('[name='+name+']').fill(value);
  const png=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=1200;canvas.height=600;
    canvas.getContext('2d').fillRect(12,12,100,100);
    return canvas.toDataURL().split(',')[1];
  });
  await log.locator('input').setInputFiles({name:'prueba.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await log.locator('button').click();
  await page.locator('#notebook [role=status]').filter({hasText:'Prueba guardada'}).waitFor();
  await page.reload({waitUntil:'networkidle'});
  const summaries=page.locator('.records summary');
  assert.equal(await summaries.count(),2);
  assert.match(await summaries.last().innerText(),/Control anterior/);
  assert.equal(await summaries.first().locator('b').count(),0);
  await summaries.first().click();
  const img=page.locator('.records img');
  assert.deepEqual(await img.evaluate(async el=>{await el.decode();return [el.naturalWidth,el.naturalHeight]}),[900,450]);
  const pending=page.waitForEvent('download');
  await page.getByText('Exportar JSON',{exact:true}).first().click();
  const record=JSON.parse(await texto(await pending));
  for(const [name,value] of Object.entries(datos))assert.equal(record[name],value);
  assert.equal(record.origen,'LOG-003');
  assert.match(record.foto,/^data:image\/jpeg;base64,/);
  assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key))[0].foto,clave),record.foto);
});

test('CAD compartido · marcas, plano, A4, STL y OpenSCAD. El boceto no descarga archivos',async t=>{
  const {page}=await visita(t,{width:1440});
  const variante='6-32-100',m=fromHash(variante);
  await page.goto('/bottega/#CAD-01/'+variante,{waitUntil:'networkidle'});
  assert.equal(await page.locator('.volver-lectura').count(),0);
  assert.match(await page.locator('.reading').innerText(),/38 mm.*70 mm/);
  await page.getByRole('button',{name:'Plano',exact:true}).click();
  assert.match(await page.locator('.drawing').textContent(),/70 mm/);
  for(const [ext,generate] of [['stl',stl],['scad',scad]]){
    const pending=page.waitForEvent('download');
    await page.locator('[data-format='+ext+']').press('Enter');
    const download=await pending;
    assert.equal(download.suggestedFilename(),'Il-Forno-CAD-01-'+variante+'.'+ext);
    assert.equal(await texto(download),generate(m));
  }
  await page.evaluate(()=>{window.print=()=>window.impreso=true});
  await page.getByRole('button',{name:'Imprimir ficha'}).click();
  assert.equal(await page.evaluate(()=>window.impreso),true);
  await page.emulateMedia({media:'print'});
  assert.ok(await page.locator('.paper').isVisible());
  assert.equal(await page.locator('.paper svg').count(),2);
  assert.ok(await page.locator('.settings').isHidden());
  const pdf=(await page.pdf({preferCSSPageSize:true})).toString('latin1');
  assert.equal(pdf.match(/\/Type\s*\/Page\b/g)?.length,1);
  const [,w,h]=pdf.match(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)/);
  assert.ok(Math.abs(Number(w)-595)<2 && Math.abs(Number(h)-842)<2);
  await page.emulateMedia({media:'screen'});
  await page.goto('/bottega/#CAD-01/2-31-77');
  await page.locator('.reading').filter({hasText:'56,87'}).waitFor();
  await page.goto('/bottega/#CAD-02');
  await page.locator('.sheet .state.soon').waitFor();
  assert.match(await page.locator('.sheet').innerText(),/Sin archivo publicado/);
  assert.equal(await page.locator('.downloads').count(),0);
});

test('Dos importaciones lentas no desplazan la última navegación',{timeout:15000},async t=>{
  const {page}=await visita(t);
  const tareas=Promise.withResolvers(),bio=Promise.withResolvers(),soltar=Promise.withResolvers();
  for(const [path,started] of [['taller.js',tareas],['ingegnere.js',bio]]){
    await page.route(url=>url.pathname==='/bottega/'+path,async route=>{
      started.resolve();
      await soltar.promise;
      await route.continue();
    });
  }
  await page.goto('/bottega/#laboratorio');
  await page.locator('#page h1').waitFor();
  await page.evaluate(()=>{location.hash='taller'});
  await tareas.promise;
  await page.evaluate(()=>{location.hash='ingegnere'});
  await bio.promise;
  await page.evaluate(()=>{location.hash='CAD-01/6-32-100'});
  await page.locator('.reading').waitFor();
  const recibidas=['taller.js','ingegnere.js'].map(file=>page.waitForResponse(r=>new URL(r.url()).pathname==='/bottega/'+file));
  soltar.resolve();
  for(const response of await Promise.all(recibidas))await response.finished();
  await page.waitForLoadState('networkidle');
  assert.match(await page.locator('.reading').innerText(),/38 mm.*70 mm/);
  assert.equal(await page.locator('#page').getAttribute('aria-busy'),null);
  assert.equal(await page.locator('[role=alert]').count(),0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {horno,carrera,mision,celda} from '../public/universo/senales.js';
import {finish,prologue} from '../public/bottega/accademia-rules.js';
import {normalize,route} from '../public/viaje.js';

function observar(t) {
  const events=[];
  globalThis.window=new EventTarget();
  t.after(()=>delete globalThis.window);
  window.addEventListener('forno:senal', e=>events.push(e.detail));
  return events;
}

test('Horno · solo la confirmación de una recogida en la revisión siguiente', t=>{
  const events=observar(t);
  horno('oven_start',8,9);
  horno('mill_collect',8,9);
  horno('oven_collect',8,8);
  horno('oven_collect',8,10);
  horno('oven_collect',8);
  assert.deepEqual(events,[]);
  horno('oven_collect',8,9);
  assert.deepEqual(events,['oven_collect']);
});

test('Vicolo y celda · sin invitaciones ni contenido del caso en la señal', t=>{
  const events=observar(t);
  carrera(false);
  carrera({});
  carrera(true);
  celda();
  assert.deepEqual(events,['vicolo_result','cell']);
});

test('La primera misión exige avance del juego, excluye prólogo, visita, repaso y siguientes paradas', t=>{
  const events=observar(t);
  const state=normalize();
  const completar=(i,finished=true)=>{
    const avance=finish(state,route,i,{finished});
    const snapshot=structuredClone(state);
    mision(avance,route[i].id);
    assert.deepEqual(state,snapshot);
  };
  for(let i=0;i<prologue;i++)completar(i);
  completar(prologue,false);
  mision(false,route[prologue].id);
  assert.deepEqual(events,[]);
  completar(prologue);
  completar(prologue);
  completar(prologue+1);
  assert.deepEqual(events,['first_mission']);
});

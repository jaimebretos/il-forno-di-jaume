import test from 'node:test';
import assert from 'node:assert/strict';
import { bookingCutoff, isDateBookable } from '../functions/api/_utils.js';
import { onRequestGet, onRequestPost } from '../functions/api/dates.js';

const label = '20:30 - 21:00';
const slots = JSON.stringify([{label, max_pizzas:6}]);
const days = ['2026-12-27','2026-12-28','2026-12-29','2026-12-30','2027-01-02','2027-01-03','2027-01-04'];
const url = 'https://forno.example.invalid/api/dates';

test('La última plaza cierra a las 08:30 de Pamplona, también al cambiar de año', t => {
  for (const day of days) {
    for (const raw of [slots, JSON.stringify([label])]) {
      assert.equal(bookingCutoff(day, 12, raw), Date.parse(day + 'T07:30:00Z'));
    }
  }
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-27T07:29:59.999Z')});
  assert.equal(isDateBookable(days[0],12,slots),true);
  t.mock.timers.tick(1);
  assert.equal(isDateBookable(days[0],12,slots),false);
  assert.equal(isDateBookable(days[1],12,slots),true);
});

test('El cierre usa la primera franja local y las horas transcurridas en ambos cambios de hora', () => {
  const cutoff = (day,hours,raw=slots) => new Date(bookingCutoff(day,hours,raw)).toISOString();
  assert.equal(cutoff('2027-06-05',12),'2027-06-05T06:30:00.000Z');
  assert.equal(cutoff('2027-01-02',12,'["22:00",{"slot":"19:15"}]'),'2027-01-02T06:15:00.000Z');
  assert.equal(cutoff('2027-03-28',24),'2027-03-27T18:30:00.000Z');
  assert.equal(cutoff('2027-10-31',24),'2027-10-30T19:30:00.000Z');
  assert.equal(cutoff('2027-10-31',0,'["02:30"]'),'2027-10-31T00:30:00.000Z');
  assert.ok(Number.isNaN(bookingCutoff('2027-03-28',0,'["02:30"]')));
  for (const invalid of ['null','{','["25:00"]','["20:60"]']) {
    assert.equal(isDateBookable('2099-12-10',12,invalid),false);
  }
  assert.equal(isDateBookable('2099-02-29',12,slots),false);
});

test('Fechas públicas · seis pizzas por día, cupo efectivo, agotadas y cierre exacto', async t => {
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-27T07:29:59Z')});
  const rows = days.map((service_date,id)=>({
    service_date,id,max_pizzas:6,booked_pizzas:id === 1 ? 6 : 0,slots_json:slots,cutoff_hours:12
  }));
  const env = {DB:{prepare(sql){
    return {bind(){
      return {async all(){return {results:sql.includes('available_dates')?rows:[
        {service_date:days[2],pickup_slot:label,booked:4}
      ]}}};
    }};
  }}};
  const get = async () => (await onRequestGet({env,request:new Request(url)})).json();
  const {dates} = await get();
  assert.deepEqual(dates.map(d=>d.service_date),days);
  assert.equal(dates[0].cutoff_at,'2026-12-27T07:30:00.000Z');
  assert.equal(dates[0].slots.length,1);
  assert.equal(dates[0].slots[0].remaining_pizzas,6);
  assert.equal(dates[1].bookable,false);
  assert.equal(dates[2].slots[0].remaining_pizzas,2);
  t.mock.timers.tick(1000);
  assert.deepEqual((await get()).dates.map(d=>d.service_date),days.slice(1));
});

test('Patata puede añadir otro día con las mismas condiciones o definir varias franjas', async () => {
  const writes = [];
  const env = {ADMIN_SECRET:'prueba-local',DB:{prepare(sql){
    return {bind(...args){return {
      first:async()=>({value_json:'2'}),
      run:async()=>{if(sql.includes('available_dates'))writes.push(args)}
    }}};
  }}};
  const post = (slots,auth=true) => onRequestPost({env,request:new Request(url,{
    method:'POST',headers:auth?{Authorization:'Bearer prueba-local'}:{},
    body:JSON.stringify({service_date:'2027-01-09',cutoff_hours:12,max_pizzas:6,pizzas_per_slot:6,slots})
  })});
  assert.equal((await post([label],false)).status,401);
  assert.equal((await post(['25:30'])).status,400);
  assert.equal((await post([label])).status,200);
  assert.deepEqual(writes,[['2027-01-09',6,12,slots,'']]);
  assert.equal((await post(['18:00',label])).status,200);
  assert.equal(JSON.parse(writes[1][3]).length,2);
});

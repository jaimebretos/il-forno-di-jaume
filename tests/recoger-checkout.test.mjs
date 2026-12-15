import test from 'node:test';
import assert from 'node:assert/strict';
import { checkout } from '../functions/_stripe.js';

test('Recoger solo acepta pruebas y recalcula los precios sin enviar datos del formulario',async t=>{
  const origin='https://recoger.fornodijaume.com';
  const send=(data,key='sk_test_mock')=>checkout(new Request(origin+'/recoger/checkout',{
    method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(data)
  }),{STRIPE_TEST_SECRET_KEY:key},{});
  const data={attempt:crypto.randomUUID(),lines:[{id:'pizza',quantity:1},{id:'agua',quantity:2}],cents:1400,allergy:'privado'};
  const id='cs_test_aaaaaaaaaaaaaaaa';
  let calls=0;
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    if(url.endsWith('/menu-settings'))return Response.json({ok:true,featured_pizzas:[{id:'pizza',name:'Pizza',price:10}]});
    if(url.endsWith('/'+id))return Response.json({metadata:{source:'recoger_lab'},currency:'eur',status:'complete',payment_status:'paid',livemode:false,amount_total:1400});
    calls++;
    assert.equal(opts.body.get('line_items[0][price_data][unit_amount]'),'1000');
    assert.equal(opts.body.get('line_items[1][quantity]'),'2');
    assert.ok(!opts.body.toString().includes('privado'));
    return Response.json({id,livemode:false,url:'https://checkout.stripe.com/test'});
  });
  assert.equal((await send(data,'sk_live_mock')).status,503);
  assert.equal((await send({...data,cents:1})).status,409);
  assert.equal((await send({...data,lines:[{id:'otro',quantity:1}]})).status,400);
  assert.equal(calls,0);
  assert.equal((await send(data)).status,200);
  assert.equal(calls,1);
  assert.deepEqual(await (await send({id})).json(),{paid:true,cents:1400});
});

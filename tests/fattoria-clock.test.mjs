import test from 'node:test';
import assert from 'node:assert/strict';
import { nextTick } from '../public/fattoria/clock.js';

const farm = { plots:[null,{ready:0}], mills:[], ovens:[], prizes:[] };
const config = { ticketCooldownSeconds:10, prizeSpacingDays:1 };

test('La granja en reposo espera al cambio de día o a la caducidad de un premio', () => {
  assert.equal(nextTick(farm, 'garden', 100, config, 8000), 8000);
  const prizes = [{at:0, expiresAt:2100}, {demo:true, expiresAt:300}];
  assert.equal(nextTick({...farm, prizes}, 'pass', 100, config, 8000), 2100);
});

test('El reloj sigue la cuenta visible y despierta a tiempo para los avisos de otras zonas', () => {
  const growing = {...farm, plots:[{ready:4000}], mills:[{ready:3000}], nextWoodAt:1500};
  assert.equal(nextTick(growing, 'garden', 1000, config, 8000), 1500);
  assert.equal(nextTick(growing, 'garden', 1000, {...config, lab:true}, 8000), 1120);
  assert.equal(nextTick(growing, 'shop', 1000, config, 8000), 3000);
  assert.equal(nextTick(growing, 'workshop', 1450, config, 8000), 1500);
  assert.equal(nextTick(growing, 'garden', 3950, config, 8000), 4000);
  assert.equal(nextTick({...farm, lastTicketAt:0}, 'tickets', 9900, config, 18000), 10000);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {track, bonuses} from '../public/vicolo/pista.js';

test('La ruta de premios se puede seguir cambiando un solo carril por tramo',()=>{
  for(let i=0;i<500;i++){
    let safe=0,previous=0;
    const rows=track();
    for(const row of rows){
      assert.ok(Math.abs(row.safe-safe)<=1);
      assert.ok(row.t-previous>=1.54);
      assert.equal(row.items.length,3);
      assert.ok(bonuses.includes(row.items[row.safe+1]));
      assert.ok(row.items.some(item=>item && !bonuses.includes(item)));
      safe=row.safe;
      previous=row.t;
    }
    assert.ok(previous>80);
  }
});

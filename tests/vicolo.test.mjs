import test from 'node:test';
import assert from 'node:assert/strict';
import {track,journey,speed,bonuses,hazards,project,lookAhead,passY,laneWidth} from '../public/vicolo/pista.js';

test('500 trazados jugables con al menos un segundo por decisión incluso en turbo',()=>{
  let prev;
  for(let i=0;i<500;i++){
    const route=journey();
    assert.notEqual(prev,route.name);
    prev=route.name;
    const rows=track(route);
    assert.equal(rows[0].items[1],'tomate');
    let safe=0,previous=0;
    for(const row of rows){
      assert.ok(Math.abs(row.safe-safe)<=1);
      assert.ok(row.t-previous>=speed(45,false,true));
      assert.equal(row.items.length,3);
      assert.ok(bonuses.includes(row.items[row.safe+1]));
      assert.equal(row.items.filter(id=>bonuses.includes(id)).length,1);
      assert.ok(row.items.some(item=>hazards.includes(item)));
      safe=row.safe;
      previous=row.t;
    }
    assert.ok(previous>86);
    for(let j=0;j+3<rows.length;j+=4){
      const prizes=rows.slice(j,j+4).map(row=>row.items[row.safe+1]);
      assert.deepEqual(new Set(prizes),new Set(bonuses));
    }
  }
});

test('El premio y el obstáculo se acercan sin saltos ni solaparse en carriles contiguos',()=>{
  assert.equal(project(lookAhead).alpha,0);
  assert.equal(project(0).y,passY);
  assert.equal(project(0).alpha,1);
  assert.equal(project(-2).alpha,0);
  let previous=project(lookAhead);
  for(let t=lookAhead-.01;t>=-2;t-=.01){
    const p=project(t);
    assert.ok(p.y>previous.y && p.scale>previous.scale);
    assert.ok(Math.abs(p.alpha-previous.alpha)<.04);
    assert.ok(108*p.scale<p.width);
    assert.equal(p.width,laneWidth(p.y));
    previous=p;
  }
  // With 1.44 units per second at peak speed, warning signs must already be
  // legible a second before crossing. The previous projection was ~25 px.
  assert.ok(project(1.44).scale*102>=65);
  assert.equal(project(1.44).alpha,1);
});

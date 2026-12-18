import test from 'node:test';
import assert from 'node:assert/strict';
import {game,deal,solved,shelf} from '../public/bottega/estanteria.js';
import {bindings,validBindings,spine} from '../public/bottega/estanteria-art.js';

const ordered=[1,2,3,4,5,6,0];
const start=[1,2,3,0,4,5,6];
const create=row=>game({row,covers:bindings()});
const go=(g,to)=>{while(g.s.cursor!==to)g.move(Math.sign(to-g.s.cursor))};

test('Reparto de siete libros, seis colores distintos y uno siempre rojo',()=>{
  let previous=[];
  for(let i=0;i<200;i++){
    const {row,covers}=deal(previous);
    assert.deepEqual([...row].sort(),[0,1,2,3,4,5,6]);
    assert.notDeepEqual(row,previous);
    assert.notEqual(row[6],0);
    assert.equal(solved(row),false);
    assert.ok(validBindings(covers));
    assert.equal(covers[0].color,0);
    assert.equal(new Set(covers.map(c=>c.color)).size,7);
    assert.equal(new Set(covers.map(c=>c.shape)).size,4);
    assert.equal(new Set(covers.map(c=>c.height)).size,7);
    for(const [n,c] of covers.entries()){
      const svg=spine(n,c);
      assert.equal(svg.includes('#ac1f31'),n===0);
      assert.doesNotMatch(svg,/undefined|NaN/);
    }
    previous=row;
  }
  assert.equal(validBindings([{},null]),false);
  assert.match(shelf(),/lib-ribbon/);
});

test('El rojo intercalado o al principio no completa la fila. Se gana al dejarlo sobre la cinta',()=>{
  assert.equal(solved(start),false);
  assert.equal(solved([0,1,2,3,4,5,6]),false);
  const g=create(start);
  go(g,3);
  assert.equal(g.action(),'take');
  go(g,6);
  assert.deepEqual(g.s.row,ordered);
  assert.equal(g.s.held,3);
  assert.equal(g.action(),'win');
  assert.equal(g.action(),'open');
  g.shuffle();
  assert.equal(solved(g.s.row),false);
  assert.notEqual(g.s.row[6],0);
  assert.equal(g.s.held,null);
  assert.equal(g.s.cursor,0);
});

test('Todos los libros, incluido el rojo, se pueden colocar, dejar y devolver a su sitio',()=>{
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){
    const g=create(start);
    go(g,i);g.action();go(g,j);
    assert.equal(g.s.row[j],start[i]);
    g.cancel();
    assert.deepEqual(g.s.row,start);
    assert.equal(g.s.cursor,i);
    g.action();go(g,j);
    const expected=[...start];
    expected.splice(j,0,expected.splice(i,1)[0]);
    assert.equal(g.action(),solved(expected)?'win':'drop');
    assert.deepEqual(g.s.row,expected);
    assert.equal(g.s.held,null);
  }
});

test('Cada una de las 5040 posiciones iniciales tiene solución sin saltar huecos',()=>{
  let count=0;
  function check(prefix,rest){
    if(rest.length){
      for(const n of rest)check([...prefix,n],rest.filter(m=>m!==n));
      return;
    }
    const g=create(prefix);
    for(let i=0;i<6;i++){
      if(g.s.row[i]===i+1)continue;
      go(g,g.s.row.indexOf(i+1));g.action();go(g,i);
      assert.equal(g.action(),solved(g.s.row)?'win':'drop');
    }
    assert.deepEqual(g.s.row,ordered);
    count++;
  }
  check([],ordered);
  assert.equal(count,5040);
});

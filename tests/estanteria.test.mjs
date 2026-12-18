import test from 'node:test';
import assert from 'node:assert/strict';
import {game} from '../public/bottega/estanteria.js';

const ordered=[1,2,3,0,4,5,6];
test('La primera partida tiene solución en dos movimientos y permite repetir',()=>{
  const {s,move,action}=game();
  assert.equal(action(),'take');
  move(1); move(1);
  assert.equal(action(),'drop');
  move(1); move(1);
  action(); move(1); move(1);
  assert.equal(action(),'win');
  assert.deepEqual(s.row,ordered);
  assert.equal(action(),'shuffle');
  assert.notDeepEqual(s.row,ordered);
  assert.equal(s.row[3],0);
});
test('El secreto está accesible al entrar y tras ganar, sin consumir el libro',()=>{
  for(const row of [undefined,ordered]){
    const {s,move,action}=game(row);
    const original=[...s.row];
    for(let i=0;i<3;i++)move(1);
    assert.equal(action(),'red');
    assert.equal(s.held,null);
    assert.deepEqual(s.row,original);
  }
});
test('Al mover un tomo se respeta el hueco rojo y se puede deshacer desde cualquier posición',()=>{
  for(const start of [0,1,2,4,5,6]){
    for(const dir of [-1,1]){
      const {s,move,action,cancel}=game();
      const original=[...s.row];
      for(let i=0;i<start;i++)move(1);
      action();
      for(let n=0;n<8;n++){
        move(dir);
        assert.equal(s.row[3],0);
        assert.equal(s.row[s.cursor],original[start]);
        assert.deepEqual([...s.row].sort(),[0,1,2,3,4,5,6]);
      }
      cancel();
      assert.deepEqual(s.row,original);
      assert.equal(s.cursor,start);
    }
  }
});

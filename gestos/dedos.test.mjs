import test from 'node:test';
import assert from 'node:assert/strict';
import {handOrder,selector} from './dedos.mjs';

test('distingue los trompos del retroceso y conserva el giro mientras dura el gesto',()=>{
  assert.equal(handOrder([8,12],false),2);
  const choose=selector();
  for(const [fingers,thumb,key,t] of [[[8,20],false,'l',0],[[20],true,'r',7000]]){
    const order=handOrder(fingers,thumb);
    assert.equal(choose(order,t),'x');
    assert.equal(choose(order,t+300),key);
    assert.equal(choose(order,t+6000),key);
  }
  assert.equal(choose(-1,14000),'x');
});

test('cambiar de dirección exige un gesto estable durante 300 ms',()=>{
  const choose=selector();
  for(const [count,key] of [[1,'w'],[2,'s'],[3,'q'],[4,'e']]){
    const t=count*500;
    assert.equal(choose(count,t),'x');
    assert.equal(choose(count,t+299),'x');
    assert.equal(choose(count,t+300),key);
  }
});

test('puño, palma y pérdida de mano frenan sin demora',()=>{
  for(const stop of [0,5,-1]){
    const choose=selector();
    choose(1,0);
    assert.equal(choose(1,350),'w');
    assert.equal(choose(stop,360),'x');
    assert.equal(choose(1,400),'x');
  }
});

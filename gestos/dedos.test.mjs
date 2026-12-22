import test from 'node:test';
import assert from 'node:assert/strict';
import {selector} from './dedos.mjs';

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

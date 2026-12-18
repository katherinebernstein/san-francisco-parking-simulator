import {test} from 'node:test'
import assert from 'node:assert/strict'
import {drive,spawn,setSignal} from '../src/drive.js'

const flat={grade:()=>0}
function step(p,steer,ticks,braking=false){
  for(let i=0;i<ticks;i++){
    const input={gas:+!braking,brake:+braking,steer,lockSteer:true,assisted:true}
    assert.equal(drive(p,input,1/60,flat),undefined)
  }
}
for(const dir of [-1,1]){
  test('signal '+dir+' waits for a matching turn and cancels on return through center',()=>{
    const p=spawn(38)
    setSignal(p,dir)
    step(p,0,120,true)
    step(p,dir*.16,10)
    step(p,0,10)
    step(p,-dir,14)
    step(p,0,15)
    assert.equal(p.signal,dir)
    step(p,dir,27)
    step(p,dir,30,true)
    assert.equal(p.signal,dir)
    step(p,-dir,8,true)
    assert.equal(p.signal,dir)
    step(p,-dir,24,true)
    assert.equal(p.signal,0)
  })
  test('changing or reactivating signal '+dir+' discards the previous turn',()=>{
    const p=spawn(38)
    setSignal(p,dir)
    step(p,dir,24)
    setSignal(p,-dir)
    step(p,0,28)
    assert.equal(p.signal,-dir)
    setSignal(p,0)
    setSignal(p,dir)
    step(p,0,10)
    assert.equal(p.signal,dir)
    step(p,dir,14)
    step(p,0,18)
    assert.equal(p.signal,0)
  })
}

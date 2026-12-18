import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {drive,bounds,collision} from '../src/drive.js'
import {createDistrict} from '../src/district.js'
import {createTraffic} from '../src/traffic.js'
import {parkingPaper} from '../src/report.js'
import {parkingReplay} from '../src/replay.js'

test('Watch a park uses a normal space and sign, with no permit Easter egg',()=>{
  const data=['union','district'].map(s=>JSON.parse(readFileSync(new URL('../public/data/'+s+'.json',import.meta.url))))
  const road=createDistrict(...data)
  const replay=parkingReplay(road),p=replay.player
  const traffic=createTraffic(road,42,replay)
  road.cars=traffic.cars
  const reserved=traffic.slots.filter(replay.reserve)
  assert.equal(reserved.length,1)
  const [slot]=reserved
  assert.equal(slot.post,undefined)
  const signs=new Set(),signals=new Set()
  let reversed=false
  const dt=1/60
  for(let tick=0;tick<1500;tick++){
    const input=replay.controls(dt)
    if(!input)break
    assert.equal(drive(p,input,dt,road),undefined)
    traffic.step(p,dt)
    if(p.v<0)reversed=true
    signals.add(p.signal)
    if(replay.sign)signs.add(replay.sign)
  }
  assert.ok(reversed)
  assert.deepEqual([...signals],[0,1])
  assert.equal(p.signal,0)
  assert.equal(p.v,0)
  assert.equal(p.bumps,0)
  assert.equal(collision(p,0,road),null)
  const {block,local,gaps}=road.frame(p)
  const b=bounds(local)
  assert.equal(block,slot.lane.block)
  assert.ok(Math.abs(b.x-slot.s)<.25)
  assert.ok(block.sides.find(k=>k.side===gaps.side).zones.some(k=>k.kind==='general'&&b.x0>k.x0&&b.x1<k.x1))
  assert.equal(signs.size,1)
  const [sign]=signs
  assert.ok(block.signs.includes(sign)&&sign.side===gaps.side)
  assert.equal(sign.kind,'permit')
  assert.equal(sign.stack,false)
  const result=road.verdict(p,road.cars)
  assert.equal(result.title,'Parked.')
  assert.equal(result.gary,false)
  assert.equal(result.permitName,undefined)
  const paper=parkingPaper(result,p)
  assert.equal(paper.kind,'receipt')
  assert.doesNotMatch(paper.html,/Patterson|id="bonus"/)
  // A whole second accumulated at 60 Hz can be just shy of the boundary.
  for(const [seconds,label] of [[45,'45s'],[60,'1m 0s'],[90,'1m 30s'],[135,'2m 15s']]){
    let time=0
    for(let i=0;i<seconds*60;i++)time+=1/60
    const {html}=parkingPaper(result,{...p,time})
    assert.ok(html.includes('Time to park · '+label+'<'))
    assert.ok(html.includes('-'+String(seconds).padStart(3,'0')+'<'))
  }
})

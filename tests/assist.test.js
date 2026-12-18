import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assistPedals,resetPedals,assistedSpeed} from '../src/assist.js'
import {terrain,spawn,drive,inspect,crashReport} from '../src/drive.js'
import {parkingPaper} from '../src/report.js'
import {plateNumber} from '../src/cars.js'

const data=JSON.parse(readFileSync(new URL('../public/data/union.json',import.meta.url)))
const hill=terrain(data.profile)
function controller(p,hz=60){
  return (seconds,gas=0,steer=0,brake=0,lockSteer=false)=>{
    for(let i=0;i<Math.round(seconds*hz);i++){
      const input={gas,steer,brake,lockSteer}
      assistPedals(p,input,1/hz)
      assert.equal(drive(p,input,1/hz,hill),undefined)
    }
  }
}

test('one tap moves about four inches in either gear or direction and the brake stays set',()=>{
  for(const a of [0,Math.PI])for(const gear of [1,-1]){
    const p={...spawn(65),gear,a}
    const run=controller(p)
    run(.1,1)
    run(.5)
    assert.ok(Math.abs((p.x-65)*gear*Math.cos(a)-.1)<.01)
    const x=p.x
    run(.2,0,0,1)
    run(6)
    assert.equal(p.v,0)
    assert.equal(p.x,x)
    run(.05,1)
    resetPedals(p)
    run(.5)
    assert.ok(Math.abs(p.x-x)<.01)
  }
})
test('keyboard and drag steering hold the same angle through release, braking and a nudge',()=>{
  const positions=[]
  for(const drag of [false,true]){
    const p=spawn(65),run=controller(p)
    const target=7*1.12/60
    run(7/60,0,drag?target/.625:1,0,drag)
    run(1,1)
    assert.ok(Math.abs(p.steer-target)<1e-9)
    assert.equal(p.v,1.15)
    const start=p.x
    run(2)
    assert.ok(p.x-start<.14)
    assert.equal(p.v,0)
    positions.push(p.z)
    run(.5,0,0,0,true)
    assert.equal(p.steer,0)
  }
  assert.ok(Math.abs(positions[0]-positions[1])<1e-9)
})
test('straight driving builds speed gradually and braking overrides gas',()=>{
  const p=spawn(65),run=controller(p)
  run(5,1)
  assert.equal(p.v,8.94)
  const x=p.x
  run(1.25,1,0,1)
  assert.equal(p.v,0)
  assert.ok(p.x-x<5.4)
})
test('a small correction or resuming gas at speed does not engage parking crawl',()=>{
  const p=spawn(32)
  const step=(gas,steer)=>{const input={gas,steer,brake:0};assistPedals(p,input,1/60);p.steer=steer;p.v=assistedSpeed(p,input,1/60)}
  for(let i=0;i<300;i++)step(1,.06)
  assert.equal(p.v,8.94)
  step(0,.06)
  const coast=p.v
  step(1,.06)
  assert.ok(p.v>coast)
  for(let i=0;i<160;i++)step(1,.625)
  assert.ok(p.v<1.6)
})
for(const hz of [60,120])test('assisted parking with all steering done at rest at '+hz+' Hz',()=>{
  const p=spawn(),run=controller(p,hz)
  run(8.47,1)
  run(2.1)
  assert.equal(p.v,0)
  p.gear=-1
  for(const steer of [1,-1]){
    run(1.3,0,steer)
    run(3.4,1)
    run(1)
    assert.equal(p.v,0)
  }
  assert.deepEqual(inspect(p,data).issues,['Turn wheels toward the curb downhill'])
  run(1.3,0,1)
  const v=inspect(p,data)
  assert.ok(v.success&&v.gary&&v.inches<=18)
  assert.equal(v.score,Object.values(v.points).reduce((sum,item)=>sum+item,0))
})
test('each end paper shows its own run details and dinner outcome',()=>{
  for(const [x,kind] of [[42,'citation'],[25.14,'impound'],[64.89,'receipt'],[93.35,'receipt'],[8,'incident']]){
    const p={...spawn(x-1.26),z:5.05,steer:.5,time:95}
    const report=kind==='incident'?crashReport():inspect(p,data)
    const paper=parkingPaper(report,p)
    assert.equal(paper.kind,kind)
    assert.ok(paper.html.includes(report.title))
    for(const line of report.lines)assert.ok(paper.html.includes(line))
    if(kind!=='receipt')assert.ok(paper.html.includes(plateNumber(92)))
    assert.equal(paper.html.includes('No dinner'),kind==='incident')
    assert.equal(paper.html.includes('id="bonus"'),x===64.89)
    if(x===64.89)assert.ok(paper.html.includes('Nice try G. Patterson.'))
    if(kind==='impound')assert.equal(paper.html.match(/0251-095/g).length,2)
    if(kind==='receipt')assert.ok(paper.html.includes(report.score+' / 1,000'))
  }
})

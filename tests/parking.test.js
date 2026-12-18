import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawn, center, inspect, dinner, collision, drive, terrain, curbSections, isRed, neighborKnocks, crashReport } from '../src/drive.js'
import { sense, distanceLabel } from '../src/sensors.js'

const street=JSON.parse(readFileSync(new URL('../public/data/union.json',import.meta.url)))
const hill=terrain(street.profile)
test('every successful park has its own one-in-three chance of a knock',()=>{
  const rolls=[0, .32, 1/3, .92, .1]
  const results=Array.from({length:5},()=>neighborKnocks({success:true},false,()=>rolls.shift()))
  assert.deepEqual(results,[true,true,false,false,true])
  assert.equal(rolls.length,0)
})
test('demos, tickets, tows and crashes never roll for the neighbor',()=>{
  const unexpected=()=>assert.fail('Unexpected knock roll')
  assert.equal(neighborKnocks({success:true},true,unexpected),false)
  for(const result of [inspect(pose(132,5),street),inspect(pose(25,5),street),crashReport()]){
    assert.equal(neighborKnocks(result,false,unexpected),false)
  }
})

function pose(x,z,angle=0){
  const p={...spawn(0),a:angle,z:0,steer:0}
  const offset=center(p)
  return {...p,x:x-offset.x,z:z-offset.z}
}

test('angled car at Mason gets the red curb citation along with angle and clearance',()=>{
  const p={...pose(132,3.82,.32),steer:.3}
  assert.equal(collision(p),null)
  const result=inspect(p,street)
  assert.equal(result.title,'Ticketed.')
  assert.deepEqual(result.issues,['Red curb · no parking','Not parallel with the curb','More than 18 inches from the curb'])
  assert.ok(!inspect(pose(132,1.48),street).issues.some(text=>text.includes('Red curb')))
})
test('all painted corner extensions count, even if only the bumper overlaps',()=>{
  for(const side of [-1,1]){
    const sections=curbSections(street,side)
    for(const segment of sections.filter(k=>isRed(k.kind))){
      const x=(segment.x0+segment.x1)/2
      const result=inspect(pose(x,side===1?5.02:-6.35),street)
      assert.ok(result.issues.some(text=>text.startsWith('Red curb')),JSON.stringify(segment))
    }
  }
  const check=x=>inspect({...pose(x,5.05),steer:.4},street)
  assert.equal(check(70.34-2.16-.01).success,true)
  assert.equal(check(70.34-2.16+.01).issues[0],'Red curb · no parking')
})
test('click steering can hold a selected angle or straighten at a standstill',()=>{
  const p=spawn()
  const input={steer:1,gas:0,brake:1,lockSteer:true}
  for(let i=0;i<45;i++)drive(p,input,1/60,hill)
  assert.equal(p.steer,.625)
  input.steer=0
  for(let i=0;i<45;i++)drive(p,input,1/60,hill)
  assert.equal(p.steer,0)
  assert.equal(p.x,6.65)
})

test('parking sensors locate all eight sectors and give true bumper gaps',()=>{
  const p=pose(0,0)
  for(const [x,z,zone] of [[0,2,'right'],[0,-2,'left'],[5,0,'front'],[-5,0,'rear'],
    [5,-2,'front left'],[5,2,'front right'],[-5,-2,'rear left'],[-5,2,'rear right']]){
    const report=sense(p,[{x,z}])
    assert.equal(report.zone,zone)
    assert.ok(report.lights[zone])
    assert.equal(report.beep,0)
    assert.ok(Math.abs(report.gap-Math.hypot(x?.605:0,z?.2:0))<1e-8)
  }
  const reverse=sense(p,[{x:7,z:0},{x:-5,z:0}])
  assert.equal(reverse.zone,'rear')
  assert.equal(reverse.other,'front · '+distanceLabel(7-4.395))
})
test('rear and front warnings accelerate when closing and stop when moving away',()=>{
  for(const dir of [-1,1]){
    const p={...pose(0,0),v:dir,gear:dir}
    const far=sense(p,[{x:6*dir,z:0}])
    const close=sense(p,[{x:4.65*dir,z:0}])
    assert.ok(close.beep>0&&close.beep<far.beep)
    assert.equal(sense(p,[{x:-4.65*dir,z:0}]).beep,0)
    assert.equal(sense({...p,gear:-dir},[{x:4.65*dir,z:0}]).beep,close.beep)
  }
})
test('parallel clearance lights up silently until the wheel angles into the car',()=>{
  const p={...pose(0,0),v:1}
  const cars=[{x:1,z:2.25}]
  assert.ok(sense(p,cars).lights.right)
  assert.equal(sense(p,cars).beep,0)
  assert.ok(sense({...p,steer:.55},cars).beep>0)
  assert.equal(sense({...p,steer:-.55},cars).beep,0)
})
test('front corner swinging out while reversing warns about a car ahead',()=>{
  const p={...spawn(0),z:0,gear:-1,v:-1,steer:.62}
  const result=sense(p,[{x:4,z:-2}])
  assert.equal(result.zone,'front left')
  assert.ok(result.beep>0)
})
test('an angled bumper gap is measured from the body, not the rear axle',()=>{
  const angle=Math.PI/4
  const p=pose(0,0,angle)
  const edge=(2.16+.9)*Math.SQRT1_2
  const result=sense(p,[{x:edge+2.235+.32,z:.85}])
  assert.ok(Math.abs(result.gap-.32)<1e-6)
  assert.equal(result.zone,'front left')
})
test('a slight angle at Gary’s spot keeps the car behind in the distance display',()=>{
  const report=sense(pose(64.87,5.08,.0094))
  assert.equal(report.zone,'rear')
  assert.ok(report.gap>2.9&&report.gap<3.1)
  assert.equal(report.beep,0)
})
test('dinner includes walking time and the meal changes at 3, 6 and 10 minutes',()=>{
  const legal=inspect({...pose(64.89,5.05),steer:.4},street,{walkDistance:227})
  const at=seconds=>dinner(legal,seconds-legal.walkSeconds)
  assert.match(at(179).text,/bruschetta/)
  assert.match(at(180).text,/entrées/)
  assert.match(at(360).text,/pasta/)
  assert.match(at(600).text,/plate/)
  assert.equal(at(180).time,'6:55 PM at Original Joe’s')
  const closer=inspect({...pose(93.35,5.05),steer:.4},street,{walkDistance:199})
  assert.match(dinner(legal,15).text,/entrées/)
  assert.match(dinner(closer,15).text,/bruschetta/)
})
test('even a late ticket or tow follows dinner, but a crash misses it',()=>{
  const ticket=dinner(inspect(pose(132,5),street),742)
  const tow=dinner(inspect(pose(25,5),street),742)
  assert.match(ticket.text,/plate.*ticket/)
  assert.match(tow.text,/plate.*impound/)
  assert.match(dinner({crash:true},4).text,/missed dinner/)
})

test('detection of a distant bumper is rotation invariant on every street',()=>{
  for(let i=0;i<16;i++){
    const a=Math.PI*i/8,p=pose(0,0,a)
    for(const dir of [-1,1]){
      const at=d=>({x:d*dir*Math.cos(a),z:d*dir*Math.sin(a),a,parked:true})
      const result=sense(p,[at(8.8)])
      assert.equal(result.zone,dir>0?'front':'rear')
      assert.ok(Math.abs(result.gap-4.405)<1e-6)
      assert.equal(sense(p,[at(9.01)]).zone,'')
    }
  }
})

test('a moving car pulling away stays quiet, even within the close corner check',()=>{
  for(const v of [1,4.47]){
    const p={...pose(0,0),v}
    for(const gap of [.26,1.21,3.1]){
      const car={x:4.395+gap,z:0,a:0,speed:v+.83,parked:false}
      const report=sense(p,[car])
      assert.equal(report.zone,'front')
      assert.equal(report.beep,0)
      if(gap<1.8)assert.ok(report.lights.front)
      assert.equal(sense(p,[{...car,speed:v}]).beep,0)
      if(gap<1.21)assert.ok(sense(p,[{...car,speed:.2}]).beep>0)
    }
  }
})

test('rear traffic lights stay on without relabeling a closer front swing',()=>{
  const p={...spawn(68.74),z:2.6,gear:-1,v:-1,steer:-.62}
  const front={x:72.7,z:4.81,a:0,parked:true}
  const rear={x:62,z:1.48,a:0,speed:4,parked:false}
  assert.ok(sense(p,[rear]).incoming)
  for(const order of [[front,rear],[rear,front]]){
    const report=sense(p,order)
    assert.equal(report.incoming,false)
    assert.equal(report.zone,'front right')
    assert.equal(distanceLabel(report.gap),'16 in')
    assert.equal(report.other,'rear · 11 ft 10 in')
    assert.ok(report.lights.rear&&report.lights['front right']&&report.beep>0)
  }
})

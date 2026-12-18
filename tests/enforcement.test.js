import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3} from 'three'
import {parkedCar} from '../src/cars.js'
import {
  spawn, drive, center, collision, inspect, dinner, crashReport, terrain, curbSections, curbGaps,
  halfLength, halfWidth, wheelbase, rearOffset, parked, parkedLength, wheelDegrees
} from '../src/drive.js'
import {dashboardTime, restrictedDuringStay, signs, stayMinutes} from '../src/schedule.js'

const data=JSON.parse(readFileSync(new URL('../public/data/union.json',import.meta.url)))
const hill=terrain(data.profile)
const pose=(x,z=5.05,a=0,steer=.5,time=0)=>({
  ...spawn(x-1.26*Math.cos(a)),z:z-1.26*Math.sin(a),a,steer,time
})
const driveway='Blocking a driveway', red='Red curb · no parking'
const transit='Red curb · transit stop', permit='Active moving permit'
const over='More than 18 inches from the curb', crooked='Not parallel with the curb'
const uphill='Turn wheels away from the curb uphill', downhill='Turn wheels toward the curb downhill'
function verify(p,title,issues=[],tows=[]){
  assert.equal(collision(p),null)
  const r=inspect(p,data)
  assert.equal(r.title,title)
  assert.deepEqual(r.issues,issues)
  assert.deepEqual(r.towReasons,tows)
  assert.equal(r.lines.length,new Set(r.lines).size)
  assert.equal(r.lines.length,issues.length)
  assert.equal(r.success,title==='Parked.')
  assert.equal(r.success,r.score>0)
  assert.equal(r.success,!r.issues.length)
  if(!r.success)assert.equal(r.gary,false)
  const {text}=dinner(r,p.time)
  assert.equal(text.includes('impound'),title==='Towed.')
  assert.equal(text.includes('ticket'),title==='Ticketed.')
  return r
}

// All inputs start at the title-screen spawn. Durations are in sixtieths of
// a second. Run the same maneuver with both one and two physics steps per tick.
function route(sub){
  const p=spawn()
  const run=(n,gas,steer,lockSteer=false)=>{
    for(let i=0;i<n*sub;i++){
      const event=drive(p,{gas,brake:1-gas,steer,lockSteer},1/(60*sub),hill)
      assert.equal(event,undefined)
    }
  }
  return {p,run}
}
for(const sub of [1,2]){
  test('nine end-to-end downhill parking maneuvers at '+60*sub+' Hz',()=>{
    for(const [forward,reverse,title,reasons,tow=[],gary=false] of [
      [230,100,'Towed.',[permit],[permit]],
      [330,98,'Ticketed.',[driveway]],
      [318,98,'Towed.',[driveway],[driveway]],
      [497,97,'Parked.',[],[],true],
      [688,96,'Parked.',[]],
      [695,96,'Ticketed.',[red]],
      [800,97,'Ticketed.',[transit]],
      [829,96,'Towed.',[driveway,transit],[driveway]],
      [918,93,'Ticketed.',[red,transit]]
    ]){
      const {p,run}=route(sub)
      run(forward,1,0)
      run(100,0,0)
      assert.equal(p.v,0)
      p.gear=-1
      run(40,0,1)
      run(reverse,1,1)
      run(95,1,-1)
      run(100,0,1)
      run(20,0,0)
      assert.equal(p.v,0)
      assert.equal(verify(p,title,reasons,tow).gary,gary)
    }
  })
  test('turn around, reverse uphill into the north gap and correct the wheels at '+60*sub+' Hz',()=>{
    const {p,run}=route(sub)
    for(const [steer,n] of [[0,813],[1,67],[-1,173],[0,399],[1,-81],[-1,-84],[0,45]]){
      assert.equal(p.v,0)
      p.gear=Math.sign(n)
      run(70,0,steer,true)
      run(Math.abs(n),1,steer,true)
      run(100,0,steer,true)
    }
    assert.ok(Math.abs(center(p).x-98.23)<.02)
    assert.equal(p.v,0)
    verify(p,'Ticketed.',[uphill])
    run(40,0,-1)
    verify(p,'Parked.')
  })
}

test('all 43 source sections, corner extensions, signs and unoccupied gaps agree',()=>{
  assert.equal(data.curbs.length,43)
  for(const side of [1,-1]){
    const zones=curbSections(data,side)
    assert.equal(zones[0].x0,7.7)
    assert.equal(zones.at(-1).x1,139.3)
    zones.forEach((k,i)=>{
      assert.ok(k.x1>k.x0)
      if(i)assert.equal(k.x0,zones[i-1].x1)
    })
    for(const {x} of parked.filter(car=>car.side===side)){
      assert.ok(zones.some(k=>k.kind==='permit'&&k.x0<=x-parkedLength&&k.x1>=x+parkedLength))
    }
    if(side===1)for(const post of signs){
      assert.ok(Math.abs(post.end-post.start-20*.3048)<1e-8)
      assert.ok(zones.some(k=>k.kind==='permit'&&k.x0<=post.start&&k.x1>=post.end))
    }
  }
  // Confirm that staging the moving space does not change the source data.
  assert.equal(data.curbs.find(k=>k.side===1&&k.x0===23.26).x1,27.26)
})

test('every centimetre along both curbs has the expected available parking windows',()=>{
  for(const side of [1,-1]){
    const windows=[]
    for(let cm=200;cm<=13700;cm++){
      const p=side===1?pose(cm/100):pose(cm/100,-6.37,Math.PI,-.5)
      if(collision(p)||!inspect(p,data).success)continue
      if(windows.at(-1)?.[1]===cm-1)windows.at(-1)[1]=cm
      else windows.push([cm,cm])
    }
    assert.deepEqual(windows,side===1?[[6185,6818],[9151,9424]]:[[9672,10030]])
  }
})

test('the playable exterior matches bumper ends and axle locations used for parking',()=>{
  const frontWheels=[]
  const model=parkedCar(92,{type:2,frontWheels})
  model.updateMatrixWorld(true)
  const box=new Box3().setFromObject(model.getObjectByName('Trim and wheels'),true)
  assert.ok(Math.abs(box.min.z+halfLength)<.003 && Math.abs(box.max.z-halfLength)<.003)
  assert.equal(frontWheels.length,2)
  for(const wheel of frontWheels){
    const tire=new Box3().setFromObject(wheel,true)
    assert.ok(Math.abs(tire.min.z+tire.max.z+2*(wheelbase-rearOffset))<.001)
    assert.ok(Math.abs(Math.max(-tire.min.x,tire.max.x)-halfWidth)<.006)
  }
})

test('90-minute stay, actual dates, midnight, and start/end instants agree with the clock',()=>{
  assert.equal(stayMinutes,90)
  assert.equal(dashboardTime(0),'Sat Sep 12   6:52 PM')
  assert.equal(dashboardTime(7680),'Sat Sep 12   9:00 PM')
  assert.equal(dashboardTime(18480),'Sun Sep 13   12:00 AM')
  const [today,expired,tomorrow]=signs
  for(const post of signs){
    assert.equal(post.hours,'5 PM – 9 PM')
    assert.equal(restrictedDuringStay(post,post.begins-5400),false)
    assert.equal(restrictedDuringStay(post,post.begins-5399.9),true)
    assert.equal(restrictedDuringStay(post,post.expires-.1),true)
    assert.equal(restrictedDuringStay(post,post.expires),false)
  }
  const at=(post,t)=>({...pose(post.x),time:t})
  verify(at(today,7679.99),'Towed.',[permit],[permit])
  verify(at(today,7680),'Parked.')
  verify(at(tomorrow,74280),'Parked.')
  verify(at(tomorrow,74281),'Towed.',[permit],[permit])
  verify(at(tomorrow,86400),'Towed.',[permit],[permit])
  assert.ok(verify(at(expired,0),'Parked.').gary)
  verify(pose(21),'Towed.',[permit,driveway],[permit,driveway])
  verify({...pose(21),time:7680},'Towed.',[driveway],[driveway])
})

test('which wheel is too far, tiny overages, skew and a flush bumper',()=>{
  for(const [p,label] of [[pose(65,4.84,.102),'Front 9 in · Rear 20 in'],
    [pose(64.89,4.88,-.104),'Front 19 in · Rear 8 in'],
    [pose(65,4.74),'Front 19 in · Rear 19 in']]){
    const report=verify(p,'Ticketed.',[over])
    assert.equal(curbGaps(p).label,label)
    assert.ok(report.lines[0].includes(label))
  }
  verify(pose(65,4.91,6*Math.PI/180),'Parked.')
  verify(pose(65,4.91,6.01*Math.PI/180),'Ticketed.',[crooked])
  verify(pose(89.35+2.16),'Parked.')
  verify(pose(89.35+2.16-.001),'Ticketed.',[driveway])
  verify(pose(70.34-2.16),'Parked.')
  verify(pose(70.34-2.16+.001),'Ticketed.',[red])
  assert.equal(collision(pose(65,5.24)),'curb')
  assert.equal(inspect(pose(65,5.24),data).success,false)
})

test('hill direction uses the same steering as both displays and skips level road',()=>{
  for(const steer of [.125,.236,.24,.625]){
    verify(pose(65,5.05,0,steer),'Parked.')
    verify(pose(65,5.05,0,-steer),'Ticketed.',[downhill])
    verify(pose(98,-6.37,Math.PI,-steer),'Parked.')
    verify(pose(98,-6.37,Math.PI,steer),'Ticketed.',[uphill])
  }
  assert.equal(wheelDegrees(.236),wheelDegrees(.24))
  verify(pose(2,5,0,0),'Ticketed.',['Blocking the intersection'])
  verify(pose(65,5.05,Math.PI,.5),'Ticketed.',['Facing against traffic'])
})

test('crossings use the exact stripes, distinct from intersections and ramp cuts',()=>{
  verify(pose(134.2),'Ticketed.',[red])
  verify(pose(136.9-2.16),'Ticketed.',[red])
  verify(pose(136.9-2.16+.001),'Ticketed.',[red,'Blocking a crosswalk'])
  verify(pose(12.2,-6.35,Math.PI,-.5),'Ticketed.',[red,'Blocking a crosswalk'])
  verify(pose(10.5),'Ticketed.',['Blocking a curb ramp',red,'Blocking a crosswalk'])
})

test('stopping beside another car or across the lane cannot claim an empty space',()=>{
  verify(pose(16,2.95),'Towed.',['Double parked',over],['Double parked'])
  verify(pose(64,1.48),'Towed.',['Blocking a travel lane',over],['Blocking a travel lane'])
  verify(pose(65,1.7,Math.PI/2),'Towed.',['Blocking a travel lane',crooked,over],['Blocking a travel lane'])
})

test('first collision and speed at impact decide a crash, including a grazing corner',()=>{
  for(const [initial,gas,steer,expected] of [
    [{...spawn(10.37),z:3.51,a:.55,v:5},1,0,'crash'],
    [{...spawn(10.37),z:3.544,a:.55,v:5},1,0,'curb'],
    [{...spawn(10.3449),z:5,v:1},1,0,'car'],
    [{...spawn(10.3449),z:5,v:1.12},0,0,'crash'],
    [{...spawn(10.32),z:3.25,v:5,steer:-.625},1,-1,'crash'],
    [{...spawn(10.0932),z:3.9308,a:-.1669,v:8.94,steer:-.5259},1,-.5259/.625,'crash'],
    [{...spawn(10.32),z:3.25,v:8.94,steer:-.625},1,-1,'crash']
  ])for(const sub of [1,2,100]){
    const p={...initial,gas,brake:1-gas,hold:0}
    assert.equal(collision(p),null)
    let event
    for(let i=0;i<sub&&!event;i++)event=drive(p,{gas,brake:1-gas,steer},1/(60*sub),hill)
    assert.equal(event,expected)
    assert.equal(collision(p),null)
    assert.equal(p.bumps,expected==='car'?1:0)
  }
})

test('from spawn, braking changes a crash with no dinner to a single bumper tap',()=>{
  for(const sub of [1,2])for(const braking of [false,true]){
    const p=spawn(),events=[]
    for(let i=0;i<186*sub;i++){
      const brake=Number(braking&&i>=86*sub)
      const event=drive(p,{gas:1-brake,brake,steer:Number(i<28*sub)},1/(60*sub),hill)
      if(event)events.push(event)
      if(event==='crash')break
    }
    assert.equal(collision(p),null)
    if(braking){
      assert.deepEqual(events,['car'])
      assert.equal(p.bumps,1)
      assert.equal(p.v,0)
    }else{
      assert.deepEqual(events,['crash'])
      const report=crashReport()
      assert.equal(report.title,'Crashed.')
      assert.deepEqual(report.towReasons,[])
      assert.deepEqual(report.lines,['You hit a parked car on Union Street.'])
      assert.equal(dinner(report,p.time).time,'No dinner')
    }
  }
})

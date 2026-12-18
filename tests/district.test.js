import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createDistrict} from '../src/district.js'
import {turnGuide,centerLane} from '../src/junctions.js'
import {spawn,drive,center,carContact,collision,rearOffset,curbZ} from '../src/drive.js'
import {assistPedals} from '../src/assist.js'
import {createTraffic} from '../src/traffic.js'
import {sense} from '../src/sensors.js'
import {checkArrival,atRestaurant,destination} from '../src/destination.js'

const data=['union','district'].map(s=>JSON.parse(readFileSync(new URL('../public/data/'+s+'.json',import.meta.url))))
const district=()=>createDistrict(...data)
const dt=1/60
function assistedTick(p,guide,road,controls={}){
  const input={gas:0,steer:0,brake:0,...controls}
  guide.update(p,input,true)
  if(p.cruise)input.limit=guide.cruiseLimit(p)
  centerLane(road,p,input)
  assistPedals(p,input,dt)
  assert.equal(drive(p,input,dt,road),undefined)
}
test('cruise follows the chosen loop without the gas pedal and brake cancels it',()=>{
  const road=district()
  for(const cruise of [5,10,15]){
    const p={...spawn(destination.startX),cruise},guide=turnGuide(road),visits=[]
    let peak=0
    for(let i=0;i<60*200&&visits.length<5;i++){
      assistedTick(p,guide,road)
      peak=Math.max(peak,p.v)
      const name=road.at(p).name
      if(visits.at(-1)!==name)visits.push(name)
    }
    assert.deepEqual(visits,['Union','Stockton','Green','Powell','Union'])
    assert.equal(peak,cruise*.44704)
    assistedTick(p,guide,road,{brake:1})
    assert.equal(p.cruise,0)
    for(let i=0;i<120;i++)assistedTick(p,guide,road)
    assert.equal(p.v,0)
  }
})
test('cruise waits for traffic in the lane and resumes once clear',()=>{
  const road=district(),guide=turnGuide(road),p={...spawn(35),cruise:15}
  road.cars=[{x:60,z:1.48,a:0,parked:false}]
  for(let i=0;i<480;i++)assistedTick(p,guide,road)
  assert.ok(p.x>50&&p.x<55)
  assert.equal(p.v,0)
  road.cars=[]
  for(let i=0;i<180;i++)assistedTick(p,guide,road)
  assert.ok(p.x>60)
})
test('letting go of steering recovers the lane at speed and preserves parking angles',()=>{
  const road=district()
  for(const steer of [-1,1]){
    const p={...spawn(35),v:8.94},guide=turnGuide(road)
    for(let i=0;i<360;i++){
      assistedTick(p,guide,road,{gas:1,steer:i<30?steer:0})
      assert.ok(Math.abs(center(p).z-1.48)<.6)
      if(i===29)assert.ok(steer*p.a>.04)
    }
    assert.ok(Math.abs(p.z-1.48)<.01&&Math.abs(p.a)<.001&&Math.abs(p.steer)<.001)
  }
  for(const patch of [{v:1},{v:-2,gear:-1},{v:2,z:4.9}]){
    const input={steer:0}
    centerLane(road,{...spawn(35),steer:.35,...patch},input)
    assert.deepEqual(input,{steer:0})
  }
})
test('the dates on all eleven posted spaces match the parking decision on both sides',()=>{
  const road=district()
  assert.equal(road.posts.length,11)
  for(const block of road.blocks)for(const post of block.posts){
    const lane=block.lanes[(post.side??1)>0?0:1]
    const s=lane.dir===1?post.x:block.length-post.x
    const p={...spawn(),...lane.point(s-rearOffset,Math.abs(curbZ(lane.dir))-1.13),a:lane.a}
    p.steer=-.35*Math.sign(road.grade(p))
    const result=road.verdict(p),active=post.dates==='SEP 12, 2026'
    assert.deepEqual(result.issues,active?['Active moving permit']:[],post.name)
    assert.equal(result.title==='Towed.',active)
  }
})
test('dinner rush rarely starts with a legal opening nearby, with alternatives on every drive',()=>{
  const road=district()
  let lucky=0
  for(let seed=0;seed<100;seed++){
    const sim=createTraffic(road,Math.imul(seed,2654435761))
    const occupied=new Set(sim.cars.map(c=>c.slot))
    const gaps=sim.slots.filter(q=>!occupied.has(q))
    if(gaps.some(q=>road.walk(q)<100))lucky++
    assert.ok(gaps.some(q=>q.post))
    assert.ok(gaps.filter(q=>road.walk(q)>285).length>=3)
  }
  assert.ok(lucky<10)
})
function advance(p,guide,road,option){
  const input={steer:0,gas:1,brake:0}
  guide.update(p,input,true)
  if(option&&guide.lane&&!guide.locked)guide.select(option.turn)
  assistPedals(p,input,dt)
  const prev={...p}
  assert.equal(drive(p,input,dt,road),undefined)
  assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<=8.95*dt)
}
test('all 75 directed exits clear the curb and hand back a straight wheel',()=>{
  const road=district()
  let count=0
  for(const lane of road.lanes)for(const option of lane.options){
    const g=turnGuide(road), next=option.lane
    const p={...spawn(),...lane.point(lane.block.length-28),a:lane.a,v:8.94}
    for(let i=0;i<1500;i++){
      advance(p,g,road,option)
      if(road.at(p)===next.block&&next.along(p)>25)break
    }
    assert.equal(road.at(p),next.block)
    assert.equal(p.signal,0)
    assert.ok(Math.cos(p.a-next.a)>.99999&&Math.abs(p.steer)<.0001)
    assert.ok(Math.abs(next.block.local(p).z*next.dir-next.offset)<.15)
    count++
  }
  assert.equal(count,75)
})
test('a new drive opens alongside the restaurant and announces arrival before any input',()=>{
  const p=spawn(destination.startX)
  assert.equal(checkArrival(p,center(p)),true)
  assert.equal(checkArrival(p,center(p)),false)
  assert.ok(center(p).x>=destination.door.x-destination.frontage)
  assert.equal(atRestaurant({...center(p),x:destination.door.x-destination.frontage-.1}),false)
})
test('approaching from farther west, arrival plays once beside the Union storefront and never on a second lap',()=>{
  const road=district(),p=spawn(362),g=turnGuide(road)
  for(const point of [center(p),{x:64.89,z:5.05},{x:147,z:12},{x:147,z:-105}])assert.equal(checkArrival(p,point),false)
  const visits=[]
  let arrivals=0
  for(let i=0;i<60*510;i++){
    advance(p,g,road)
    const pos=center(p),name=road.at(pos).name
    if(visits.at(-1)!==name)visits.push(name)
    if(checkArrival(p,pos)){
      arrivals++
      assert.equal(name,'Union')
      assert.ok(atRestaurant(pos)&&road.walk(pos)<26)
    }
  }
  assert.equal(arrivals,1)
  assert.deepEqual(visits.slice(0,9),['Union','Stockton','Green','Powell','Union','Stockton','Green','Powell','Union'])
  assert.equal(road.walk(destination.door),0)
})
test('manual driving stops at a wrong-way entry onto Grant and can reverse back out',()=>{
  const road=district(),block=road.blocks.find(b=>b.name==='Grant'&&b.z===0)
  const wrong=block.lanes[0],p={...spawn(),...wrong.point(3),a:wrong.a,v:2}
  const input={steer:0,gas:1,brake:0}
  let event
  for(let i=0;i<180&&!event;i++)event=drive(p,input,dt,road)
  assert.equal(event,'oneWay')
  const stopped=p.z
  p.gear=-1
  for(let i=0;i<50;i++)assert.equal(drive(p,input,dt,road),undefined)
  assert.ok(p.z<stopped-.5)
})
test('each randomized space has legal geometry and uses the local hill direction',()=>{
  const road=district(),a=createTraffic(road,15),b=createTraffic(road,17)
  const layout=sim=>sim.cars.filter(c=>c.parked&&c.block.index===0).map(c=>c.x)
  assert.notDeepEqual(layout(a),layout(b))
  for(const {lane,s,offset,side} of a.slots){
    const p={...spawn(),...lane.point(s-rearOffset,offset),a:lane.a}
    p.steer=-.3*Math.sign(road.grade(p))*side*lane.dir
    const verdict=road.verdict(p,[])
    assert.deepEqual(verdict.issues,[])
    assert.equal(verdict.street,lane.block.name+(lane.block.name==='Grant'?' Ave':' St'))
    if(Math.abs(road.grade(p))>.03){
      p.steer=-p.steer
      assert.match(road.verdict(p,[]).issues.join(),/Turn wheels/)
    }
  }
})
test('drivers leave and occupy spaces on continuous paths without touching each other',()=>{
  const road=district(),sim=createTraffic(road,2),p=spawn(66)
  let arrivals=0,departures=0
  for(let i=0;i<60*90;i++){
    const was=sim.cars.map(c=>c.parked)
    sim.step(p,dt)
    sim.cars.forEach((c,j)=>{
      if(c.parked&&!was[j])arrivals++
      if(!c.parked&&was[j])departures++
      if(c.parked||i%10)return
      assert.ok(!sim.cars.some(o=>o!==c&&carContact(c,c,o)))
      const u=Math.abs(Math.cos(c.a)),v=Math.abs(Math.sin(c.a))
      const dx=u*2.235+v*.9,dz=v*2.235+u*.9
      assert.equal(road.boundary(c,{x:c.x,z:c.z,x0:c.x-dx,x1:c.x+dx,z0:c.z-dz,z1:c.z+dz}),null)
    })
  }
  assert.ok(arrivals>0&&departures>0)
})
test('reverse sensors and collision agree on a car coming from behind on Mason',()=>{
  const road=district(),lane=road.blocks[5].lanes[1]
  const p={...spawn(),...lane.point(55),a:lane.a,gear:-1}
  const car={...lane.point(49),speed:4,a:lane.a,parked:false}
  road.cars=[car]
  assert.equal(sense(p,road.cars).incoming,true)
  assert.ok(sense(p,road.cars).beep)
  assert.equal(collision(p,0,road),null)
  let event
  for(let i=0;i<250&&!event;i++)event=drive(p,{gas:1,brake:0,steer:0,assisted:true},dt,road)
  assert.equal(event,'trafficCrash')
})

test('parking turn keeps its heading after release on either side of the street, including near the corner',()=>{
  const road=district()
  for(const dir of [1,-1])for(const s of [32,124]){
    const lane=road.blocks[0].lanes[dir===1?0:1]
    const p={...spawn(),...lane.point(s),a:lane.a,v:2.235}
    const guide=turnGuide(road)
    for(let i=0;i<32;i++)assistedTick(p,guide,road,{gas:1,steer:1})
    assert.ok(p.parking)
    for(let i=0;i<45;i++)assistedTick(p,guide,road,{gas:1})
    const angle=p.a
    assert.ok(angle-lane.a>.15)
    for(let i=0;i<110;i++)assistedTick(p,guide,road,{gas:1})
    assert.equal(p.a,angle)
    assert.equal(p.steer,0)
    assert.ok(lane.block.local(center(p)).z*dir>lane.offset+1.45)
    assert.ok(p.v>5*.44704,'holding gas should accelerate along the chosen heading')
    assert.equal(guide.locked,false)
  }
})
test('accelerating after reversing works before rejoining a lane, then recovers the guide',()=>{
  const road=district()
  for(const dir of [1,-1]){
    const lane=road.blocks[0].lanes[dir===1?0:1]
    const p={...spawn(),...lane.point(43,lane.offset+1),a:lane.a,gear:-1},guide=turnGuide(road)
    for(let i=0;i<36;i++)assistedTick(p,guide,road,{gas:1})
    for(let i=0;i<36;i++)assistedTick(p,guide,road)
    assert.equal(p.v,0)
    p.gear=1
    for(let i=0;i<150;i++)assistedTick(p,guide,road,{gas:1})
    assert.ok(p.parking&&p.v>5*.44704)
    for(let i=0;i<270;i++)assistedTick(p,guide,road,{gas:1})
    assert.equal(p.parking,null)
    assert.ok(Math.abs(lane.block.local(p).z*dir-lane.offset)<.1)
    assert.equal(p.v,8.94)
  }
})
test('gas overrides 5 mph cruise, releasing it resumes cruise and braking cancels it',()=>{
  const road=district(),guide=turnGuide(road),p={...spawn(35),cruise:5}
  for(let i=0;i<120;i++)assistedTick(p,guide,road)
  assert.equal(p.v,5*.44704)
  for(let i=0;i<180;i++)assistedTick(p,guide,road,{gas:1})
  assert.equal(p.v,8.94)
  assert.ok(p.gasTime>0)
  for(let i=0;i<100;i++)assistedTick(p,guide,road)
  assert.equal(p.gasTime,0)
  assert.equal(p.v,5*.44704)
  assistedTick(p,guide,road,{brake:1})
  assert.equal(p.cruise,0)
})
test('a deliberate move cancels cruise, and countersteering or stopping does not reactivate centering',()=>{
  const road=district(),guide=turnGuide(road)
  const p={...spawn(40),v:4.47,cruise:10}
  for(let i=0;i<60;i++)assistedTick(p,guide,road,{steer:1})
  assert.ok(p.parking)
  assert.equal(p.cruise,0)
  for(let i=0;i<60;i++)assistedTick(p,guide,road)
  assert.equal(p.v,0)
  p.gear=-1
  for(let i=0;i<70;i++)assistedTick(p,guide,road,{steer:-1})
  assert.equal(p.steer,-.625)
  p.gear=1
  for(let i=0;i<100;i++)assistedTick(p,guide,road,{gas:1})
  assert.ok(p.parking)
  assert.equal(p.steer,-.625)
})
test('lane centering catches the car when pulling back into traffic',()=>{
  const road=district(),guide=turnGuide(road)
  const p={...spawn(36),z:4.9,a:-.31,gear:-1}
  assistedTick(p,guide,road,{steer:-1})
  p.gear=1;p.steer=0
  for(let i=0;i<420;i++)assistedTick(p,guide,road,{gas:1})
  assert.equal(p.parking,null)
  assert.ok(Math.abs(p.z-1.48)<.03&&Math.abs(p.a)<.01)
  assert.ok(p.v>8)
})
test('a driver can pull in, straighten and park legally while assist stays on',()=>{
  const road=district(),guide=turnGuide(road),lane=road.blocks[19].lanes[0]
  const p={...spawn(),...lane.point(39),a:lane.a,v:2.235}
  // Release and reapply the pedal to approach slowly now that holding
  // full throttle continues accelerating throughout the maneuver.
  const approach=Array.from({length:3},()=>[[45,0,0],[140,0,1]]).flat()
  for(const [ticks,steer,gas] of [[32,1,1],[32,0,1],...approach,[24,-1,1],[36,0,1],[75,0,0],[30,1,0]]){
    for(let i=0;i<ticks;i++)assistedTick(p,guide,road,{steer,gas})
  }
  assert.equal(p.v,0)
  assert.ok(p.parking)
  assert.equal(road.verdict(p).title,'Parked.')
})

test('a late signal cannot contradict a guided turn or choose the following exit',()=>{
  const road=district(),guide=turnGuide(road),p={...spawn(destination.startX),cruise:15}
  for(let i=0;i<280;i++)assistedTick(p,guide,road)
  assert.equal(guide.locked,true)
  assert.equal(guide.choice.lane.block.name,'Stockton')
  assert.equal(p.signal,1)
  assert.equal(guide.signal(p,-1,true),false)
  assert.equal(guide.signal(p,1,true),false)
  assert.equal(p.signal,1)
  while(guide.locked&&p.time<14)assistedTick(p,guide,road)
  assert.equal(p.signal,0)
  while(!guide.lane&&p.time<40)assistedTick(p,guide,road)
  assert.equal(guide.choice.lane.block.name,'Green')
  assert.equal(guide.choice.lane.dir,-1)
  assert.equal(guide.signal(p,-1,true),true)
  assert.equal(guide.choice.lane.dir,1)
  assert.equal(p.signal,-1)
  assert.equal(guide.signal(p,-1,false),true)
  assert.equal(p.signal,0)
})

test('a brief steering correction keeps an explicitly selected straight exit',()=>{
  const road=district(),guide=turnGuide(road),p={...spawn(destination.startX),cruise:15}
  for(let i=0;i<135;i++)assistedTick(p,guide,road)
  assert.equal(guide.select(0),true)
  for(let i=135;i<540;i++){
    assistedTick(p,guide,road,{steer:i>=180&&i<183?-1:0})
    if(i===183)assert.equal(guide.choice.turn,0)
  }
  assert.equal(road.at(p).name,'Union')
  assert.ok(p.x>460&&Math.abs(p.z-1.48)<.1)
})

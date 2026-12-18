import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createDistrict} from '../src/district.js'
import {chapters,chapterData,checkArrival} from '../src/destination.js'
import {createTraffic} from '../src/traffic.js'
import {turnGuide,centerLane,bend} from '../src/junctions.js'
import {spawn,center,rearOffset,curbZ,collision,carContact,drive,dinner} from '../src/drive.js'
import {assistPedals} from '../src/assist.js'
import {clock,postedHours} from '../src/schedule.js'
import {mapView} from '../src/gps.js'

const [data,extra,maps]=['union','district','neighborhoods'].map(name=>JSON.parse(
  readFileSync(new URL('../public/data/'+name+'.json',import.meta.url))))
const dt=1/60
for(const {id,name,offset} of chapters){
  const road=createDistrict(data,extra,chapterData(id,maps)),d=road.destination
  const start=()=>({...spawn(d.startX),...d.origin})
  test(name+' · walking distance ends at the modeled entrance',()=>{
    assert.ok(road.walk(d.door)<1e-6)
    const b=road.blocks[d.block],q=b.local(d.door)
    assert.ok(Math.abs(road.walk(b.world(q.x))-Math.abs(q.z))<1e-6)
    if(id===1||id===4){
      const other=id===1?{x:441,z:d.door.z}:{x:d.door.x,z:210}
      assert.equal(road.at(other).name,id===1?'Stockton':'Greenwich')
      assert.ok(Math.abs(road.walk(other)-Math.hypot(d.door.x-other.x,d.door.z-other.z))<1e-6)
    }
  })
  test(name+' · walk distance stays continuous across intersections on both curbs',()=>{
    for(const {world,length} of road.blocks)for(const offset of [-6.37,-2.45,1.48,5.05]){
      for(const end of [0,length])for(let i=0;i<=10;i++){
        const along=end?end-i:i
        const point=world(along,offset),distance=road.walk(point)
        assert.ok(distance+1e-7>=Math.abs(point.x-d.door.x)+Math.abs(point.z-d.door.z))
        assert.ok(Math.abs(distance-road.walk(world(along+(end?-.5:.5),offset)))<=.500001)
      }
    }
  })
  test(name+' · GPS, traffic and meal use this reservation',()=>{
    assert.equal(clock(offset),['','6:52 PM','11:00 AM','5:00 PM','6:30 PM','8:00 PM'][id])
    const p=start()
    assert.ok(checkArrival(p,center(p),d))
    assert.ok(!checkArrival(p,center(p),d))
    assert.ok(road.walk(center(p))<27)
    assert.equal(road.at(center(p)).name,['','Union','Mission','Divisadero','Fillmore','Waverly'][id])
    assert.equal(dinner({success:true,walkSeconds:0},0,d).time,clock(offset)+' at '+name)
    assert.equal(dinner({crash:true},0,d).time,id===2?'No brunch':'No dinner')
    for(const seed of [17,144,215]){
      const {cars,slots}=createTraffic(road,seed)
      assert.ok(cars.some(c=>!c.parked))
      assert.ok(slots.length>cars.filter(c=>c.parked).length)
      assert.ok(!collision(p,0,{boundary:road.boundary,cars}))
    }
    for(const lane of road.lanes){
      const pt=lane.point(12)
      assert.ok(Number.isFinite(road.walk(pt)))
      for(const heading of [false,true]){
        const map=mapView(pt,lane.a,d.door,heading,true)
        for(const {x,y} of [map,map.pin])assert.ok(x>10&&x<530&&y>40&&y<320)
      }
    }
  })
  test(name+' · passing traffic starts nearby with room to react and stays on legal lanes',()=>{
    const p=start()
    for(const seed of [17,144,215]){
      const sim=createTraffic(road,seed),moving=sim.cars.filter(c=>!c.parked)
      const gaps=moving.map(c=>Math.hypot(c.x-p.x,c.z-p.z))
      assert.ok(moving.length>=12&&moving.length<=16)
      assert.ok(Math.min(...gaps)>22)
      assert.ok(gaps.some(g=>g<105)&&gaps.filter(g=>g<105).length<=4)
      for(const car of moving){
        assert.ok(road.lanes.includes(car.lane))
        assert.ok(!sim.cars.some(c=>c!==car&&carContact(car,car,c)))
      }
    }
  })
  test(name+' · fresh starts change both open spaces and parked car spacing on the first block',()=>{
    const first=road.at(start())
    function layout(seed){
      const {slots,cars}=createTraffic(road,seed)
      const occupied=new Set(cars.filter(c=>c.parked).map(c=>c.slot))
      return {
        vacancies:slots.flatMap((slot,i)=>occupied.has(slot)?[]:[i]),
        positions:slots.filter(s=>s.lane.block===first&&occupied.has(s)).map(s=>s.s)
      }
    }
    const a=layout(17),b=layout(144)
    assert.deepEqual(layout(17),a)
    assert.notDeepEqual(a.vacancies,b.vacancies)
    assert.notDeepEqual(a.positions,b.positions)
  })
  test(name+' · three and four plates all prohibit the actual 90-minute stay',()=>{
    const designs=new Set()
    for(const block of road.blocks)for(const {side,zones} of block.sides)for(const z of zones){
      if(z.kind!=='evening')continue
      const sign=block.signs.find(k=>k.stack&&k.side===side&&k.at>z.x0&&k.at<z.x1)
      const {boards}=sign
      designs.add(sign.label)
      assert.equal(boards.length,z.rules.extra?4:3)
      assert.equal(boards.find(b=>b.layout==='tow').lines[2],postedHours(z.rules.tow))
      assert.ok(Math.abs(sign.size-sign.panelHeight-(boards.length-1)*sign.pitch)<1e-6)
      const lane=block.lanes[(block.oneWay||side)>0?0:1]
      const mid=(z.x0+z.x1)/2,s=lane.dir===1?mid:block.length-mid
      const p={...spawn(),...lane.point(s-rearOffset,(curbZ(side)-side*1.13)*lane.dir),a:lane.a}
      p.steer=-.35*Math.sign(road.grade(p))*side*lane.dir
      for(const time of [0,600,3600]){
        p.time=time
        const verdict=road.verdict(p)
        assert.deepEqual(verdict.issues,['Posted no stopping'],block.label+' '+block.index+' at '+mid+' '+verdict.lines)
        assert.equal(verdict.title,'Towed.')
        assert.ok(verdict.lines[0].includes(postedHours(z.rules.tow,'–')))
      }
    }
    assert.equal(designs.size,4)
  })
  test(name+' · every directed exit clears the curbs and leads back',()=>{
    const seen=new Set([road.lanes[0]]),back=new Map(road.lanes.map(l=>[l,[]]))
    for(const lane of seen){
      assert.ok(lane.options.length>0)
      for(const option of lane.options){
        const next=option.lane
        seen.add(next);back.get(next).push(lane)
        assert.deepEqual(lane.to,next.from)
        assert.equal(lane.block.y(lane.dir===1?lane.block.length:0),next.block.y(next.dir===1?0:next.block.length))
        const path=bend(lane,option)
        for(let t=-3;t<path.length+3;t+=.65){
          const p={...spawn(),...path.point(t)}
          assert.ok(!collision(p,0,road),lane.block.index+' '+lane.block.label+' → '+next.block.index+' '+t)
        }
      }
    }
    assert.equal(seen.size,road.lanes.length)
    const returns=new Set([road.lanes[0]])
    for(const lane of returns)for(const prev of back.get(lane))returns.add(prev)
    assert.equal(returns.size,road.lanes.length)
  })
  test(name+' · a player holding only the gas completes a lap',()=>{
    const p=start(),guide=turnGuide(road)
    const first=road.at(p)
    let away=false
    for(let tick=0;tick<60*400;tick++){
      const input={gas:1,brake:0,steer:0}
      guide.update(p,input,true,dt)
      centerLane(road,p,input)
      assistPedals(p,input,dt)
      const event=drive(p,input,dt,road)
      assert.equal(event,undefined,road.at(p).label+' '+p.x+','+p.z+' '+event)
      if(road.at(p)!==first)away=true
      else if(away&&Math.hypot(p.x-start().x,p.z-start().z)<4)return
    }
    assert.fail('did not return to the restaurant')
  })
}

test('all bays, including the left side of a one-way street, agree with enforcement',()=>{
  let left=0
  for(const {id} of chapters){
    const road=createDistrict(data,extra,chapterData(id,maps))
    const {slots}=createTraffic(road,17)
    for(const {lane,offset,s,side} of slots){
      if(side!==lane.dir){
        assert.equal(lane.block.oneWay,lane.dir)
        assert.ok(offset<0)
        left++
      }
      const p={...spawn(),...lane.point(s-rearOffset,offset),a:lane.a}
      p.steer=-.35*Math.sign(road.grade(p))*side*lane.dir
      assert.deepEqual(road.verdict(p).issues,[])
    }
    for(const b of road.blocks){
      for(const sign of b.signs){
        if(sign.kind==='permit'){
          assert.ok(sign.at-2.16>b.walks[0].x1)
          assert.ok(sign.at+2.16<b.walks[1].x0)
        }
        if(b.oneWay)assert.equal(Math.sign(Math.sin(sign.angle)),-b.oneWay)
      }
    }
  }
  assert.ok(left>500)
})

test('cruise yields before the crosswalk for committed turns at Hayes and resumes',()=>{
  // The walking catchment affects which spaces are filled and thus traffic.
  // Both fixtures put a left-turning driver from block 2 into block 65.
  for(const seed of [12,32]){
    const road=createDistrict(data,extra,chapterData(3,maps))
    const p={...spawn(),...road.destination.origin,cruise:15}
    const guide=turnGuide(road),traffic=createTraffic(road,seed)
    road.cars=traffic.cars
    let yielded=false
    for(let i=0;i<60*17;i++){
      const input={gas:0,brake:0,steer:0}
      guide.update(p,input,true,dt)
      input.limit=guide.cruiseLimit(p)
      centerLane(road,p,input)
      assistPedals(p,input,dt)
      assert.equal(drive(p,input,dt,road),undefined)
      traffic.step(p,dt)
      if(!p.v&&p.z>210){
        assert.ok(center(p).z>222.9)
        if(!yielded)assert.ok(traffic.cars.some(c=>c.crossing&&c.path.from.block.index===2&&c.path.to.block.index===65))
        yielded=true
      }
    }
    assert.equal(yielded,true)
    assert.equal(road.at(p).name,'Hayes')
    assert.ok(p.x>20&&p.v>6)
  }
})

test('opposing straight traffic does not reserve the player’s lane',()=>{
  const road=createDistrict(data,extra,chapterData(4,maps))
  const lane=road.blocks[0].lanes[0]
  const other=road.blocks[14].lanes[1]
  assert.deepEqual(other.to,lane.to)
  const crossingPath=bend(other,other.options.find(o=>o.turn===0))
  road.cars=[{...crossingPath.point(0),crossing:other.to,crossingPath}]
  const guide=turnGuide(road)
  const p={...spawn(),...lane.point(lane.block.length-15),a:lane.a,cruise:15}
  guide.update(p,{gas:0,steer:0,brake:0},true,dt)
  assert.equal(guide.select(0),true)
  assert.equal(guide.cruiseLimit(p),Infinity)
})

test('departing traffic completes the merge instead of freezing beside a parked neighbor',()=>{
  const road=createDistrict(data,extra,chapterData(3,maps))
  const p={...spawn(),...road.destination.origin}
  const traffic=createTraffic(road,6)
  let leaving
  for(let i=0;i<60*62;i++){
    traffic.step(p,dt)
    leaving??=traffic.cars.find(c=>c.job?.leaving)
  }
  assert.ok(leaving)
  assert.equal(leaving.parked,false)
  assert.equal(leaving.job,null)
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createDistrict} from '../src/district.js'
import {chapterData} from '../src/destination.js'
import {streetSupports} from '../src/network.js'
import {halfLength,halfWidth,rearOffset,spawn} from '../src/drive.js'
import {boundaryPark} from '../src/scenery-garden.js'
import {baySign,nearbySign} from '../src/signs.js'

const [union,district,chapters]=['union','district','neighborhoods'].map(name=>
  JSON.parse(readFileSync(new URL('../public/data/'+name+'.json',import.meta.url))))
const roads=[1,2,3,4,5].map(id=>createDistrict(union,district,chapterData(id,chapters)))
const hill=roads[4]

test('no rendered park frontage has a garage cut',()=>{
  const parks=new Set()
  for(const road of roads)for(const block of road.blocks)for(const {side,zones} of block.sides){
    const park=boundaryPark(road,block,side)
    if(!park)continue
    parks.add(park.name)
    assert.ok(!zones.some(z=>z.kind==='driveway'),park.name+' on '+block.name)
  }
  assert.deepEqual(parks,new Set(['Washington Square','Alamo Square','Patricia’s Green','Huntington Park']))
})

test('park entrances preserve red paint, ramps, accessible bays and legal curb across from real garages',()=>{
  const red='Red curb · no parking'
  for(const [road,index,side,at,kind,issues] of [
    [roads[0],17,1,71.5,'noParking',[red]],
    [createDistrict(union,district),17,1,71.5,'noParking',[red]],
    [roads[0],17,1,64,'general',[]],
    [roads[2],4,-1,91.8,'noParking',[red]],
    [roads[2],4,1,54.19,'driveway',['Blocking a driveway']],
    [roads[2],7,-1,86.13,'permit',[]],
    [roads[2],7,-1,91.38,'ramp',['Blocking a curb ramp']],
    [hill,8,-1,91.7,'ramp',['Blocking a curb ramp',red]],
    [hill,8,-1,85.5,'accessible',['Accessible space · placard required']]
  ]){
    const block=road.blocks[index],curb=block.sides.find(s=>s.side===side)
    assert.equal(curb.zones.find(z=>z.x0<at&&at<z.x1).kind,kind)
    const axle=block.world(at-side*rearOffset,curb.z-side*(halfWidth+.2))
    const p={...spawn(),...axle,a:block.angle+(side<0?Math.PI:0),steer:block.slope(at)*side>0?-.35:.35}
    const verdict=road.verdict(p)
    assert.deepEqual(verdict.issues,issues)
    assert.equal(verdict.title,issues.length?'Ticketed.':'Parked.')
  }
})

test('Sign checks the occupied space before looking ahead, including a notice just off the monitor',()=>{
  for(const [x,z,a,kind,reason] of [
    [142.03,128.64,Math.PI/2,'evening','Posted no stopping'],
    [6.29,64.86,1.5*Math.PI,'passenger','Passenger loading zone'],
    [-5.07733093445,66.54354969312,4.813618077,'moving','Active moving permit']
  ]){
    const p={...spawn(),x,z,a,steer:-.35}
    const sign=nearbySign(hill,p)
    assert.equal(sign.kind,kind)
    assert.equal(baySign(hill.frame(p)),sign)
    assert.deepEqual(hill.verdict(p).issues,[reason])
  }
  const p={...spawn(),x:145.52,z:131.64,a:Math.PI/2} // through lane on Taylor
  assert.equal(baySign(hill.frame(p)),undefined)
  assert.equal(nearbySign(hill,p).kind,'permit')
})

test('Waverly stays the reference curb at the Sacramento ramp and crosswalk',()=>{
  for(const z of [190.45,190.46]){
    const p={...spawn(),x:688.29,z,a:Math.PI/2}
    const {block,gaps}=hill.frame(p)
    assert.equal(block.name,'Waverly')
    assert.equal(gaps.label,'Front 9 in · Rear 9 in')
    assert.deepEqual(hill.verdict(p).issues,['Blocking a curb ramp','Blocking a crosswalk','Blocking the intersection'])
  }
  assert.equal(hill.frame({...spawn(),x:688.29,z:194,a:Math.PI/2}).block.name,'Sacramento')
})

test('every car-length loading zone has a readable sign, including both ends of long runs',()=>{
  for(const {blocks} of roads)for(const block of blocks)for(const {side,zones} of block.sides){
    for(const {kind,x0,x1} of zones){
      if(!['loading','passenger'].includes(kind)||x1-x0<2*halfLength)continue
      const posts=block.signs.filter(s=>s.kind===kind&&s.side===side&&s.start===x0&&s.end===x1)
      assert.ok(posts.length)
      for(let x=x0;x<=x1;x+=.5)assert.ok(posts.some(s=>Math.abs(x-s.at)<9))
    }
  }
})

test('utility poles and Do Not Enter posts stand clear of every driveway and curb ramp',()=>{
  for(const road of roads)for(const block of road.blocks){
    const {entry,anchors}=streetSupports(block,road.destination)
    assert.ok(anchors.length>=2)
    const check=(side,x)=>{
      const {zones}=block.sides.find(s=>s.side===side)
      assert.ok(Number.isFinite(x)&&x>=block.lo&&x<=block.hi)
      assert.ok(!zones.some(z=>['driveway','ramp'].includes(z.kind)&&x>=z.x0&&x<=z.x1))
      assert.ok(!block.signs.some(s=>s.side===side&&Math.abs(s.at-x)<.999))
    }
    for(const span of anchors)for(const [x,,z] of span)check(Math.sign(z),x)
    if(block.oneWay)check(-block.oneWay,entry)
  }
})

test('a turning bumper on the Pierce crosswalk counts even while measuring the Hayes curb',()=>{
  const road=roads[2]
  for(const [z,expected] of [[214,0],[215,1]]){
    const p={...spawn(),x:291,z,a:Math.PI/9}
    assert.equal(road.frame(p).block.name,'Hayes')
    assert.equal(road.verdict(p).issues.filter(i=>i==='Blocking a crosswalk').length,expected)
  }
})

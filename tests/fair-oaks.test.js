import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group} from 'three'
import {createDistrict} from '../src/district.js'
import {chapterData} from '../src/destination.js'
import {bounds,halfLength,rearOffset,spawn} from '../src/drive.js'
import {createTraffic} from '../src/traffic.js'
import {footprintRow,lotPlan,roofHeight} from '../src/lot-plan.js'
import {missionAlley,sidewalkWidth} from '../src/network.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {missionCorner,missionStreet} from '../src/mission-streets.js'
import {fairOaksEnd,fairOaksLimit} from '../src/fair-oaks.js'
import {guerreroPlan} from '../src/guerrero.js'

const [data,extra,maps]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(data,extra,chapterData(2,maps)),b=road.blocks
const alleys=b.filter(missionAlley)

function build(render){
  const root=new Group(),{world,finish}=sceneryBatch(root,{})
  render(world)
  finish()
  assert.ok(root.children.length)
  for(const mesh of root.children){
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
    if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    if(mesh.name==='Streetscape missionSigns')assert.ok(mesh.geometry.attributes.uv.array.every(x=>x>=0&&x<=1))
  }
  return new Box3().setFromObject(root)
}

test('Ames and Quane end against the same four curbs in the scene and in collision checks',()=>{
  assert.deepEqual(alleys.map(t=>t.index),[35,36,37,41,42])
  const ends=alleys.flatMap(t=>t.lanes.filter(l=>l.endCurb))
  assert.deepEqual(ends.map(l=>[l.block.index,l.dir]),[[35,-1],[37,1],[41,-1],[42,1]])
  for(const l of ends){
    const {block,dir,endCurb}=l
    const p=overshoot=>({...spawn(),...block.world(endCurb.edge+dir*(overshoot-halfLength-rearOffset)),a:l.a})
    for(const d of [-.04,.04]){
      const car=p(d)
      assert.equal(road.boundary(car,bounds(car)),d<0?null:'curb')
    }
    assert.deepEqual(l.options.map(o=>o.turn),[-1,1])
    assert.ok(Math.abs((endCurb.back-endCurb.edge)*dir-sidewalkWidth)<1e-6)
    const shape=build(world=>fairOaksEnd(world,l))
    assert.ok(shape.max.z<sidewalkWidth&&shape.min.x< -10&&shape.max.x>10)
  }
  assert.ok(!road.lanes.includes(b[41].lanes[1]))
  assert.ok(road.lanes.includes(b[42].lanes[1]))
  assert.ok(!createTraffic(road,271).slots.some(s=>missionAlley(s.lane.block)))
})

test('the 23rd St ramps by St. James and Central Cleaners do not trigger driveway tows',()=>{
  function park(index,side,at){
    const p={...spawn(),...b[index].world(at-rearOffset*side,side===1?4.98:-6.34),
      a:side===1?0:Math.PI,steer:.52*side,offset:road.destination.offset}
    return road.verdict(p)
  }
  const church=park(106,-1,35),cleaners=park(107,1,13.35)
  assert.deepEqual(church.issues,['Blocking a curb ramp'])
  assert.deepEqual(cleaners.issues,['Blocking a curb ramp','Red curb · no parking'])
  assert.deepEqual(cleaners.towReasons,[])
  assert.deepEqual(park(106,-1,29.64).issues,['Accessible space · placard required'])
  assert.deepEqual(park(107,1,35.47).issues,['Blocking a driveway'])
})

test('school and church span 23rd without encroaching on any of the three bordering streets',()=>{
  for(const [index,west,east] of [[104,36,39],[106,42,46]]){
    const block=b[index],limit=fairOaksLimit(west,-1)
    assert.equal(block.name,'23rd')
    assert.equal(b[west].x,block.x)
    assert.equal(b[east].x,block.x+block.length)
    assert.equal(b[west].z+limit,b[east].z+fairOaksLimit(east,1))
    const shape=build(world=>missionCorner(world,block,road))
    assert.ok(shape.min.x>block.lo&&shape.max.x<block.hi&&shape.max.z<sidewalkWidth)
    const north=limit-b[west].hi+sidewalkWidth
    assert.ok(Math.abs(shape.min.z-north)<.64)
    const height=shape.max.y-block.y(block.length*.5)
    assert.ok(index===104?height>11&&height<13:height>30&&height<34)
  }
})

test('entire alley rows fit the grades and the market and cleaners face the correct corners',()=>{
  const corners=[]
  for(const block of [...alleys,b[46],b[47]])for(const {side,zones} of block.sides){
    const i=block.index,limit=fairOaksLimit(i,side)
    const start=block.lo+sidewalkWidth,end=limit??block.hi-sidewalkWidth
    const row=footprintRow(2,i,side)
    const plan=guerreroPlan(lotPlan(row,start,end),i,side)
    let left=start
    for(const {a,b} of plan){
      assert.equal(left,a)
      left=b
      const center=(a+b)/2,grade=x=>block.y(center-side*x)+.154
      const corner=a===start||b===end&&!limit?{side:a===start?side:-side,grade}:null
      if(!missionAlley(block)&&!(corner&&((i===46&&corner.side===1&&side===-1)||(i===47&&a===start))))continue
      const cut=zones.find(z=>z.kind==='driveway'&&Math.min(z.x1,b)-Math.max(z.x0,a)>1.178)
      const driveway=cut?side*(center-(Math.max(a,cut.x0)+Math.min(b,cut.x1))/2):null
      const width=b-a-.026,depth=!missionAlley(block)&&side===-1?15.43:9.49
      const ctx={block,grade,id:2,a,b,center,seed:Math.round(center),side,width,depth,corner,driveway,height:roofHeight(row,a,b)}
      const shape=build(world=>assert.equal(missionStreet(world,ctx),true))
      assert.ok(shape.max.z<sidewalkWidth)
      if(corner){
        const out=corner.side===1?shape.max.x:-shape.min.x
        assert.ok(out<width/2+sidewalkWidth)
      }
      if(!missionAlley(block))corners.push([i,side,a,b])
    }
    assert.equal(left,end)
  }
  assert.deepEqual(corners,[[46,-1,42.72,77.92],[47,1,9.76,34.8],[47,-1,9.76,16.41]])
})

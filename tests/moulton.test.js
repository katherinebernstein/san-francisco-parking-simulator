import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group,MeshBasicMaterial} from 'three'
import {createDistrict} from '../src/district.js'
import {chapterData} from '../src/destination.js'
import {bounds,curbZ,rearOffset,spawn} from '../src/drive.js'
import {approaching,travelLane} from '../src/junctions.js'
import {createTraffic} from '../src/traffic.js'
import {streetSupports,sidewalkWidth} from '../src/network.js'
import {footprintRow,lotPlan,roofHeight} from '../src/lot-plan.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {moultonCars,moultonPlan,moultonStreet} from '../src/moulton.js'
import {cowStreet} from '../src/cow-streets.js'

const [data,extra,maps]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(data,extra,chapterData(4,maps)),b=road.blocks
const street=b[50]
function car(at,dir,z){
  return {...spawn(),...street.world(at-dir*rearOffset,z),a:dir===1?0:Math.PI}
}

test('Moulton has westbound through traffic and a two-way approach to Lombard Garage',()=>{
  assert.deepEqual([street.name,street.fromStreet,street.toStreet],['Moulton','Fillmore','Webster'])
  assert.equal(street.oneWay,-1)
  assert.ok(street.sides.find(row=>row.side===-1).zones.some(z=>
    z.kind==='driveway'&&z.x0===street.oneWayEnd&&z.x1===104.41))
  assert.ok(streetSupports(street,road.destination).entry<15)
  assert.deepEqual(b[49].lanes[0].options.map(q=>q.turn),[-1,1])
  assert.ok(b[51].lanes[1].options.some(q=>q.lane===street.lanes[1]))
  assert.ok(road.lanes.includes(street.lanes[1]))
  assert.ok(!road.lanes.includes(street.lanes[0]))
  for(const at of [20,92.485,92.495,126]){
    const east=car(at,1,1.48),west=car(at,-1,-2.45)
    assert.equal(road.boundary(east,bounds(east)),at<92.49?'oneWay':null)
    assert.equal(road.boundary(west,bounds(west)),null)
    assert.equal(travelLane(road,west)?.lane,street.lanes[1])
  }
  assert.equal(travelLane(road,car(23,1,1.48)),null)
  assert.equal(travelLane(road,car(124,1,1.48))?.lane,street.lanes[0])
  assert.equal(approaching(road,car(126,1,1.48)),street.lanes[0])
})

test('curbside cars and parking reports agree on both sides of the direction change',()=>{
  const traffic=createTraffic(road,897)
  const slots=traffic.slots.filter(s=>s.lane.block===street)
  assert.ok(slots.length)
  for(const slot of slots){
    assert.equal(slot.lane.dir,-1)
    assert.equal(slot.side,1)
    assert.ok(street.local(slot).x<street.oneWayEnd)
  }
  const parked=(at,dir)=>road.verdict(car(at,dir,curbZ(1)-1.14)).issues
  assert.deepEqual(parked(31,-1),[])
  assert.deepEqual(parked(31,1),['Facing against traffic'])
  assert.deepEqual(parked(118,1),['Red curb · no parking'])
  assert.deepEqual(parked(118,-1),['Red curb · no parking','Facing against traffic'])
})

test('Moulton private lot is behind the north sidewalk and separate from the road fleet',()=>{
  const cars=moultonCars(road,7)
  assert.equal(cars.length,6)
  assert.notDeepEqual(cars,moultonCars(road,8))
  assert.deepEqual(moultonCars({chapter:{id:3}},1),[])
  for(const c of cars){
    const {x,z}=b[51].local(c)
    assert.ok(x>35.93&&x<59.45)
    assert.ok(z+2.24<curbZ(-1)-sidewalkWidth)
    assert.equal(road.at(c),b[51])
    assert.equal(c.parked,true)
  }
})

function row(index,side){
  const block=b[index],survey=footprintRow(4,index,side)
  const margin=sidewalkWidth+(block.vertical?0:9.49)
  const start=block.lo+margin,end=block.hi-margin
  const plan=moultonPlan(lotPlan(survey,start,end),index,side,start,end)
  assert.equal(plan[0].a,start)
  assert.equal(plan.at(-1).b,end)
  for(let i=1;i<plan.length;i++)assert.equal(plan[i-1].b,plan[i].a)
  return plan.map(({a,b})=>{
    const center=(a+b)/2,grade=x=>block.y(center-side*x)+.154
    const cuts=block.sides.find(s=>s.side===side).zones.filter(z=>z.kind==='driveway'&&z.x0<b&&z.x1>a)
    const cut=cuts.sort((s,t)=>(t.x1-t.x0)-(s.x1-s.x0))[0]
    const driveway=cut?side*(center-(Math.max(a,cut.x0)+Math.min(b,cut.x1))/2):null
    return {id:4,block,side,a,b,center,grade,driveway,depth:9.49,width:b-a-.026,height:roofHeight(survey,a,b),
      corner:block.vertical&&(a===start||b===end)?{side:a===start?side:-side,grade}:null}
  })
}

test('garage occupies one surveyed footprint on both streets, opposite the schoolyard',()=>{
  const garage=row(50,-1)[1],mail=row(47,1)[1],yard=row(50,1)[3]
  assert.deepEqual([garage.a,garage.b,garage.height],[39.49,106.78,12.45])
  assert.deepEqual([mail.a,mail.b,mail.height],[39.11,107.25,12.45])
  assert.deepEqual([yard.a,yard.b,yard.height],[50.38,95.47,undefined])
  assert.equal(row(53,-1).find(l=>l.a===50.31).height,3.91)
  assert.equal(row(23,-1).length,1)
  assert.equal(row(23,1).length,1)
})

test('custom elevations are finite and leave the roadway clear',()=>{
  let count=0
  for(const index of [12,13,22,23,47,49,50,51,53])for(const side of [-1,1]){
    for(const ctx of row(index,side)){
      const root=new Group(),material=new MeshBasicMaterial()
      const batch=sceneryBatch(root,new Proxy({},{get:()=>material}))
      assert.ok(!moultonStreet(batch.world,{...ctx,id:5}))
      if(!cowStreet(batch.world,ctx))continue
      count++
      batch.finish()
      root.updateMatrixWorld(true)
      const box=new Box3().setFromObject(root)
      assert.ok(!box.isEmpty())
      assert.ok(box.max.z<sidewalkWidth,ctx.block.index+' at '+ctx.a)
      for(const mesh of root.children){
        if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
        for(const attr of Object.values(mesh.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
        if(mesh.name.endsWith('moultonType'))assert.ok(mesh.geometry.attributes.uv.array.every(v=>v>=0&&v<=1))
      }
    }
  }
  assert.ok(count>=35)
})

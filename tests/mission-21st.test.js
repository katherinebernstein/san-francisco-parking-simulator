import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,Box3} from 'three'
import {createDistrict} from '../src/district.js'
import {chapterData} from '../src/destination.js'
import {footprintRow,lotPlan,roofHeight} from '../src/lot-plan.js'
import {sidewalkWidth} from '../src/network.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {missionStreet} from '../src/mission-streets.js'

const data=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(data[0],data[1],chapterData(2,data[2]))
const block=road.blocks[0],returnStreet=road.blocks[73]
const start=block.lo+sidewalkWidth
const door=road.destination

function spans(side){
  const row=footprintRow(2,0,side)
  const end=side===1?door.at-door.width/2:block.hi-sidewalkWidth
  return lotPlan(row,start,end).filter(({a})=>a<56.21).map(({a,b})=>{
    const center=(a+b)/2,grade=x=>block.y(center-side*x)+.154
    const depth=9.49
    const corner=a===start&&side===1?{
      side,grade:x=>returnStreet.y(returnStreet.hi-sidewalkWidth-depth/2-x)+.154
    }:null
    return {block,side,a,b,id:2,center,grade,corner,width:b-a-.026,depth,
      height:roofHeight(row,a,b),driveway:null,setback:.31}
  })
}

function build(ctx){
  const group=new Group(),{world,finish}=sceneryBatch(group,{})
  const lot=world.local(0,0,ctx.corner?0:-ctx.setback)
  if(ctx.corner)ctx={...ctx,setback:0}
  assert.equal(missionStreet(lot,ctx),true)
  finish()
  for(const mesh of group.children){
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
    if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    if(mesh.name.endsWith('missionPrints')||mesh.name.endsWith('missionSigns'))
      assert.ok(mesh.geometry.attributes.uv.array.every(t=>t>=0&&t<=1))
  }
  return new Box3().setFromObject(group)
}

test('the two rows end at the cinema and 2531, leaving both curbs available',()=>{
  for(const side of [-1,1]){
    const lots=spans(side),{zones}=block.sides.find(s=>s.side===side)
    assert.equal(lots.length,5)
    assert.equal(lots.at(-1).b,side===1?door.at-door.width/2:56.21)
    for(const ctx of lots){
      assert.ok(!zones.some(z=>z.kind==='driveway'&&z.x0<ctx.b&&z.x1>ctx.a))
      assert.equal(missionStreet(null,{...ctx,driveway:0}),false)
      const box=build(ctx)
      if(side===-1&&ctx.b===29.12){
        assert.ok(box.isEmpty(),'the bank is drawn only once')
        continue
      }
      assert.ok(box.max.z<sidewalkWidth&&box.min.y<=ctx.grade(0))
      if(side===-1&&ctx.a===start)assert.ok(Math.abs(box.max.x+ctx.center-29.12)<.1)
      if(side===1&&ctx.corner)assert.ok(box.max.x<ctx.width/2+sidewalkWidth)
      if(side===-1&&ctx.b===56.21){
        assert.equal(ctx.height,undefined)
        assert.ok(box.max.y-ctx.grade(0)<8,'the missing building stays open')
      }
    }
  }
})

test('the former bank wraps down 21st and stops before the driveway',()=>{
  const [corner]=spans(1)
  const box=build(corner)
  const end=returnStreet.hi-sidewalkWidth
  assert.ok(Math.abs(end+box.min.z-55.48)<.3)
  const row=footprintRow(2,73,1)
  const {zones}=returnStreet.sides.find(s=>s.side===1)
  assert.ok(!zones.some(z=>z.kind==='driveway'&&z.x1>55.48))
  const lots=lotPlan(row,returnStreet.lo+sidewalkWidth+9.49,end-9.49)
  for(const {a,b} of lots){
    const ctx={id:2,block:returnStreet,side:1,a,b}
    assert.equal(missionStreet(null,ctx),a>=55.48)
    assert.equal(missionStreet(null,{...ctx,driveway:0}),false)
  }
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group} from 'three'
import {createDistrict} from '../src/district.js'
import {chapterData} from '../src/destination.js'
import {sidewalkWidth} from '../src/network.js'
import {footprintRow,lotPlan,roofHeight} from '../src/lot-plan.js'
import {sacramentoPlan} from '../src/waverly.js'
import {chinatownStreet} from '../src/chinatown-streets.js'
import {sceneryBatch} from '../src/scenery-mesh.js'

const [union,district,maps]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const {blocks}=createDistrict(union,district,chapterData(5,maps))
const block=blocks[25],side=-1
const start=block.lo+sidewalkWidth,end=block.hi-sidewalkWidth
const row=footprintRow(5,block.index,side)
const lots=sacramentoPlan(lotPlan(row,start,end),25,side,start,end)

test('Clay to Sacramento retains four surveyed roof heights and a low shop row',()=>{
  assert.equal(block.name,'Stockton')
  assert.deepEqual(lots.map(({a,b})=>roofHeight(row,a,b)),[14.6,14.34,7.44,18.9])
  assert.deepEqual(lots.map(({a})=>a),[start,31.33,51.865,72.32])
  assert.equal(lots.at(-1).b,end)
  const zones=block.sides.find(s=>s.side===side).zones
  for(const z of zones.filter(z=>z.kind==='driveway'))assert.ok(z.x0>=end-.33)
  // Keep the existing subdivisions on the west side.
  const plan=lotPlan(footprintRow(5,25,1),start,end)
  assert.deepEqual(sacramentoPlan(structuredClone(plan),25,1,start,end),plan)
})

test('Both returns follow the cross street without placing signs, displays or steps in the road',()=>{
  for(const {a,b} of lots){
    const depth=a===start||b===end?9.49:11
    const direction=a===start?-1:b===end?1:0
    const cross=blocks[direction===-1?49:59]
    const width=b-a-.026,grade=x=>block.y((a+b)/2+x)+.154
    const corner=direction?{side:direction,grade:x=>cross.y(11.08+depth/2+direction*x)+.154}:null
    const ctx={id:5,block,side,a,b,width,grade,corner,depth,height:roofHeight(row,a,b)}
    const root=new Group(),{world,finish}=sceneryBatch(root,{})
    assert.equal(chinatownStreet(world,ctx),true)
    finish()
    assert.ok(root.getObjectByName('Streetscape stocktonShops'))
    assert.ok(root.getObjectByName('Streetscape glass'))
    for(const mesh of root.children){
      for(const attr of Object.values(mesh.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
      if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
      if(mesh.name==='Streetscape stocktonShops')
        assert.ok(mesh.geometry.attributes.uv.array.every(v=>v>=0&&v<=1))
    }
    const box=new Box3().setFromObject(root)
    assert.ok(box.max.z<sidewalkWidth&&box.min.z>=-depth-.15)
    assert.ok(box.min.x>-width/2-(direction===-1?sidewalkWidth:.25))
    assert.ok(box.max.x<width/2+(direction===1?sidewalkWidth:.25))
    const contact=root.getObjectByName('Streetscape contact').geometry.attributes.position
    for(let i=0;i<contact.count;i++){
      const x=contact.getX(i),z=contact.getZ(i)
      const expected=corner&&i>=contact.count-4?corner.grade(-direction*(z+depth/2)):grade(x)
      assert.ok(Math.abs(contact.getY(i)-expected-.026)<.001)
    }
    for(const extra of [{side:1},{id:1},{driveway:0},{block:blocks[24]}]){
      assert.equal(chinatownStreet(null,{...ctx,...extra}),false)
    }
  }
})

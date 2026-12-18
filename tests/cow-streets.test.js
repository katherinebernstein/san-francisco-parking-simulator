import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,MeshStandardMaterial} from 'three'
import {createDistrict} from '../src/district.js'
import {chapterData} from '../src/destination.js'
import {footprintRow,lotPlan} from '../src/lot-plan.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {cowProfile,cowStreet} from '../src/cow-streets.js'

const [union,district,chapters]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(union,district,chapterData(4,chapters))
const rows=new Map()
const lots=[]
for(const block of road.blocks.filter(b=>b.name==='Fillmore')){
  for(const {side,zones} of block.sides){
    const start=block.lo+3.66+(block.index===road.destination.block&&side===road.destination.side?road.destination.width:0)
    const end=block.hi-3.66
    const names=[]
    for(const {a,b} of lotPlan(footprintRow(4,block.index,side),start,end)||[]){
      const center=(a+b)/2
      const grade=x=>block.y(center-x*side)+.154
      const driveway=zones.some(z=>z.kind==='driveway'&&Math.min(b,z.x1)-Math.max(a,z.x0)>1.178)?0:null
      const edge=a===start?side:b===end?-side:0
      const corner=edge?{side:edge,grade:x=>grade(edge*(b-a)/2)+.062*(4.745+x*edge)}:null
      const lot={block,side,id:4,center,width:b-a-.026,depth:9.49,grade,corner,driveway}
      const profile=cowProfile(lot)
      if(profile){
        names.push(profile.name)
        lots.push(lot)
      }
    }
    if(names.length)rows.set(block.index+'/'+side,names)
  }
}

test('Fillmore corner landmarks keep the Balboa lot, street sides and vehicle entrances clear',()=>{
  assert.equal(road.destination.address,'3199 Fillmore St')
  assert.deepEqual(rows.get('0/1'),['Good Life','Turtle Tower'])
  assert.deepEqual(rows.get('0/-1'),['Wilder','Wilder annex','White Rabbit','Mixt'])
  assert.deepEqual(rows.get('13/1'),['FedEx Office','Wine display','PlumpJack'])
  const market=lots.find(lot=>cowProfile(lot).name==='Dad & Sons')
  assert.equal(market.block.fromStreet,'Moulton')
  assert.equal(market.corner.side,-1)
  assert.equal(market.side,-1)
  assert.deepEqual(rows.get('14/1'),['Crenn','Tacko','Comet','Sugar Swede'])
  assert.deepEqual(rows.get('15/1'),['Paint','Hardware','Hardware annex'])
  assert.equal(lots.length,28)
  for(const lot of lots){
    assert.equal(cowStreet(null,{...lot,driveway:0}),false)
    assert.equal(cowStreet(null,{...lot,id:3}),false)
    assert.equal(cowProfile({...lot,block:{...lot.block,name:'Union'}}),undefined)
  }
})

test('3109 and 3111 have distinct storefronts within one shared building',()=>{
  const lot=lots.find(l=>cowProfile(l).name==='Comet')
  const {world}=sceneryBatch(new Group(),{})
  cowStreet(world,lot)
  const {xyz,uv}=world.batch.faces.cowLettering
  assert.equal(xyz.length,24)
  const [left,right]=[xyz.slice(0,12),xyz.slice(12)].map(points=>points.filter((_,i)=>i%3===0))
  assert.ok(Math.max(...left)<Math.min(...right))
  assert.ok(Math.min(...left)>-lot.width/2&&Math.max(...right)<lot.width/2)
  assert.notDeepEqual(uv.slice(0,8),uv.slice(8))
})

test('Fillmore three-dimensional facades produce finite geometry at sidewalk elevations',()=>{
  const mats=Object.fromEntries(['trim','post','light','glass','stone','globe','leaf','contact','cowRoom','cowLettering']
    .map(k=>[k,new MeshStandardMaterial()]))
  for(const lot of lots){
    const root=new Group()
    const batch=sceneryBatch(root,mats)
    assert.equal(cowStreet(batch.world,lot),true)
    batch.finish()
    assert.ok(root.children.some(m=>m.name.endsWith('glass')))
    for(const m of root.children){
      for(const attr of Object.values(m.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
      if(m.instanceMatrix)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
      if(m.name.endsWith('cowLettering'))assert.ok(m.geometry.attributes.uv.array.every(v=>v>=0&&v<=1))
    }
  }
})

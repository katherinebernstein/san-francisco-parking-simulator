import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group,MeshStandardMaterial} from 'three'
import {chapterData} from '../src/destination.js'
import {createDistrict} from '../src/district.js'
import {footprintRow,roofHeight} from '../src/lot-plan.js'
import {sidewalkWidth} from '../src/network.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {cowStreet,cowProfile} from '../src/cow-streets.js'

const [union,district,chapters]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(union,district,chapterData(4,chapters))
const block=road.blocks[15]
const start=block.lo+sidewalkWidth,end=block.hi-sidewalkWidth

// City footprints on this block share edges up to small survey gaps.
// The two large east corner parcels keep their full measured frontage.
function row(side){
  const survey=footprintRow(4,15,side)
  const cuts=[start,...survey.slice(0,-1).map(([,b],i)=>{
    const a=survey[i+1][0]
    return Math.abs(a-b)<.78?(a+b)/2:b
  }),end]
  return cuts.slice(1).map((b,i)=>{
    const a=cuts[i],center=(a+b)/2,grade=x=>block.y(center-side*x)+.154
    const zone=block.sides.find(s=>s.side===side).zones.find(z=>z.kind==='driveway'&&z.x0<b&&z.x1>a)
    const driveway=zone?side*(center-(zone.x0+zone.x1)/2):null
    const edge=a===start?side:b===end?-side:0
    const cross=road.blocks[(a===start?58:61)+(side<0?1:0)]
    const corner=edge?{side:edge,grade:x=>{
      const offset=(side===1?9.76:11.08)+4.745+x*edge
      return cross.y(side===1?cross.length-offset:offset)+.154
    }}:null
    return {id:4,block,center,width:b-a-.026,depth:9.49,a,b,side,driveway,grade,corner,height:roofHeight(survey,a,b)}
  })
}
const east=row(-1),west=row(1)
function make(lot){
  const root=new Group(),mat=new MeshStandardMaterial()
  const batch=sceneryBatch(root,new Proxy({},{get:()=>mat}))
  assert.equal(cowStreet(batch.world,lot),true)
  batch.finish()
  root.updateMatrixWorld(true)
  return {root,...batch.world.batch}
}

test('Filbert to Union has continuous custom frontage on both sides, clear of the travel lanes',()=>{
  assert.deepEqual([block.name,block.fromStreet,block.toStreet],['Fillmore','Filbert','Union'])
  assert.deepEqual([east.length,west.length],[8,10])
  for(const lot of [...east,...west]){
    const {root,faces}=make(lot)
    const {world}=sceneryBatch(new Group(),{})
    assert.equal(cowStreet(world,{...lot,id:2}),false)
    if(lot.driveway==null)assert.equal(cowStreet(world,{...lot,driveway:0}),false)
    assert.deepEqual(world.batch,{instances:{},faces:{}})
    assert.ok(faces.glass)
    const box=new Box3().setFromObject(root)
    assert.ok(box.max.z<sidewalkWidth)
    assert.ok(box.min.y<lot.grade(0)&&box.max.y>lot.grade(0)+5)
    for(const mesh of root.children){
      if(mesh.instanceMatrix)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
      for(const attr of Object.values(mesh.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
      if(mesh.name.includes('fillmore'))assert.ok(mesh.geometry.attributes.uv.array.every(v=>v>=0&&v<=1))
    }
  }
})

test('3060 Fillmore has a recessed patio, a single wraparound parapet and two street signs',()=>{
  const lot=east[0]
  assert.equal(lot.b,26.7)
  assert.equal(lot.height,6.27)
  const {faces,instances}=make(lot)
  const trim=instances.trim.matrices
  let parapets=0
  for(let i=0;i<trim.length;i+=16){
    if(Math.abs(trim[i]-lot.width)<.001&&Math.abs(trim[i+10]-lot.depth)<.001&&trim[i+5]>2)parapets++
  }
  assert.equal(parapets,1)
  const back=faces.fillmoreRoom.xyz.filter((v,i)=>i%3===2)
  assert.ok(Math.min(...back)<-6)
  const words=faces.fillmoreType.xyz
  assert.ok(words.some((v,i)=>i%3===0&&v< -lot.width/2))
  assert.ok(words.some((v,i)=>i%3===2&&v>0))
})

test('3047 Fillmore garage sits on the curb cut below the paint store and the two hardware frontages',()=>{
  const garage=west.filter(lot=>lot.driveway!=null)
  assert.equal(garage.length,1)
  const [lot]=garage
  assert.equal(lot.a,28.34)
  assert.equal(cowProfile(lot),undefined)
  assert.deepEqual(west.slice(3,6).map(l=>cowProfile(l).name),['Paint','Hardware','Hardware annex'])
  const {instances}=make(lot)
  const panels=instances.trim.matrices
  let found=false
  for(let i=0;i<panels.length;i+=16){
    if(Math.abs(panels[i+12]-lot.driveway)>.001||panels[i]<3||panels[i+5]<2)continue
    const base=panels[i+13]-panels[i+5]/2
    if(Math.abs(base-lot.grade(lot.driveway))<.05)found=true
  }
  assert.ok(found)
})

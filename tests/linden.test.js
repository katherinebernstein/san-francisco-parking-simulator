import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createDistrict} from '../src/district.js'
import {chapterData,walkingRoutes} from '../src/destination.js'
import {footprintRow,lotPlan,roofHeight} from '../src/lot-plan.js'
import {boundaryPark} from '../src/scenery-garden.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {sidewalkWidth,streetSupports} from '../src/network.js'
import {lindenStreet,lindenPlan,lindenGarden,biergarten} from '../src/linden.js'
import {patriciasGreen} from '../src/patricias-green.js'

const [union,district,maps]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(union,district,chapterData(3,maps)),b=road.blocks
const near=(v,target)=>assert.ok(Math.abs(v-target)<.0001,v+' ≠ '+target)

function build(add){
  const root=new Group(),material=new MeshBasicMaterial()
  const batch=sceneryBatch(root,new Proxy({},{get:()=>material}))
  add(batch.world)
  batch.finish()
  root.updateMatrixWorld(true)
  assert.ok(root.children.length)
  for(const mesh of root.children){
    if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    for(const attr of Object.values(mesh.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
  }
  return root
}

function row(index,side,start,end){
  const block=b[index],profile=footprintRow(3,index,side)
  const plan=lotPlan(profile,start,end)
  lindenPlan(plan,index,side)
  return plan.map(({a,b})=>({
    id:3,road,block,a,b,side,width:b-a-.026,depth:9.49,height:roofHeight(profile,a,b),
    grade:x=>block.y((a+b)/2-side*x)+.154,
    corner:block.vertical&&(a===start||b===end)?{side:a===start?side:-side}:null
  }))
}

function facade(ctx){
  const root=build(p=>{
    assert.equal(lindenStreet(p,{...ctx,id:2}),false)
    assert.equal(lindenStreet(p,ctx),true,ctx.block.index+' at '+ctx.a)
  })
  const box=new Box3().setFromObject(root)
  assert.ok(box.max.z<sidewalkWidth)
  assert.ok(box.min.x>-ctx.width/2-sidewalkWidth&&box.max.x<ctx.width/2+sidewalkWidth)
  return root
}

test('the full living alley follows surveyed parcels and keeps every shop on its side of Linden',()=>{
  const block=b[78]
  assert.equal(block.name,'Linden')
  assert.equal(block.oneWay,1)
  near(block.y(0)-block.y(block.length),1.322)
  for(const side of [1,-1]){
    const lots=row(78,side,side===1?20.57:11.08,123.75)
    // Storefront lettering occurs at these premises only, including the
    // Octavia containers and the four addresses from the city inventory.
    const marked=lots.filter(ctx=>facade(ctx).getObjectByName('Streetscape lindenType'))
    const addresses=side===1?[87.18,99.3,105]:[24.25,64.82]
    assert.equal(marked.length,addresses.length)
    addresses.forEach((x,i)=>assert.ok(marked[i].a<x&&marked[i].b>x))
    for(const [i,lot] of lots.entries())if(i)near(lot.a,lots[i-1].b)
  }
})

test('the two sides of the plaza and the corner returns at Gough fit behind their curbs',()=>{
  facade(row(72,1,20.57,141.24).at(-1))
  facade(row(73,1,11.08,123.75)[0])
  facade(row(77,-1,20.57,141.24).at(-1))
  facade(row(77,1,20.57,131.75).at(-1))
  facade(row(87,-1,20.57,131.75).at(-1))
  const patio=build(p=>biergarten(p,b[32]))
  assert.ok(new Box3().setFromObject(patio).max.z<sidewalkWidth)
  for(const side of [1,-1]){
    const lots=row(36,side,9.76,40.92)
    facade(lots.at(-1))
    assert.ok(facade(lots[1]).getObjectByName('Streetscape lindenType'))
    facade(row(37,side,9.76,41.92)[0])
  }
  for(const lot of row(79,-1,20.57,126.75).slice(0,2))facade(lot)
})

test('Linden stone seats and flower beds clear all driveways, signs and streetlights',()=>{
  const block=b[78]
  for(const {side,zones} of block.sides){
    const root=build(p=>lindenGarden(p,block,side,()=>.52))
    const mesh=root.getObjectByName('Streetscape trim')
    const poles=streetSupports(block,road.destination).anchors.flat().filter(([, ,z])=>Math.sign(z)===side)
    const sites=[...poles.map(([x])=>x),...block.signs.filter(s=>s.side===side).map(s=>s.at)]
    for(let i=0;i<mesh.count;i++){
      const m=mesh.instanceMatrix.array.subarray(i*16,i*16+16)
      const x=-side*m[12],r=m[0]/2
      assert.ok(m[14]+m[10]/2<sidewalkWidth)
      for(const site of sites)assert.ok(Math.abs(site-x)>r+.12)
      for(const {kind,x0,x1} of zones)if(kind==='driveway')assert.ok(x+r<x0||x-r>x1)
    }
  }
})

test('the green is built once, has a continuous sloped walk and no through traffic',()=>{
  const north=b[31],south=b[32]
  const edges=b.flatMap(t=>[1,-1].filter(s=>boundaryPark(road,t,s)?.name==='Patricia’s Green').map(s=>[t.index,s]))
  assert.deepEqual(edges,[[32,1]])
  const start=north.lanes[0],end=south.lanes[1]
  for(const lane of [start,end])assert.ok(lane.endCurb.park&&lane.options.every(o=>o.turn))
  const walk=walkingRoutes(b,{id:3,block:31,door:start.to})
  near(walk(end.to,south),Math.hypot(52,.621))
  const ground=build(p=>patriciasGreen(p,road,()=>.57)).getObjectByName('Streetscape ground')
  const ray=new Raycaster()
  for(let i=0;i<60;i++){
    const t=(i+.5)/60,z=219.76+t*31.16
    ray.set(new Vector3(1187,50,z),new Vector3(0,-1,0))
    near(ray.intersectObject(ground)[0].point.y,18.492+.1585-t*.621)
  }
})

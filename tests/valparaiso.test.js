import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createDistrict} from '../src/district.js'
import {chapterData} from '../src/destination.js'
import {spawn,collision,halfLength,rearOffset} from '../src/drive.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {valparaisoEnd,valparaisoStreet} from '../src/valparaiso.js'

const [union,district,chapters]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(union,district,chapterData(1,chapters))
const [roach,west,east]=[37,77,78].map(i=>road.blocks[i])
const close=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' ≠ '+b)
const draw=build=>{
  const root=new Group(),plain=new MeshBasicMaterial()
  const batch=sceneryBatch(root,new Proxy({},{get:()=>plain}))
  build(batch.world)
  batch.finish()
  root.updateMatrixWorld(true)
  for(const mesh of root.children){
    if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    for(const attribute of Object.values(mesh.geometry.attributes))assert.ok(attribute.array.every(Number.isFinite))
  }
  return root
}

test('six alley approaches have a real curb and only offer the connected roads',()=>{
  for(const [block,expected] of [
    [west,[['Roach'],['Jones','Jones']]],
    [roach,[['Valparaiso'],['Greenwich','Greenwich']]],
    [east,[['Mason','Mason'],['Taylor','Taylor']]]
  ])for(const [i,lane] of block.lanes.entries()){
    const {dir,endCurb:{edge}}=lane
    assert.ok(!lane.continues)
    assert.deepEqual(lane.options.map(o=>o.lane.block.name),expected[i])
    const pose=gap=>({...spawn(),...block.world(edge-dir*(rearOffset+halfLength+gap),dir*lane.offset),a:lane.a})
    assert.equal(collision(pose(.01),0,road),null)
    assert.equal(collision(pose(-.01),0,road),'curb')
    const row=draw(p=>valparaisoEnd(p,road,lane))
    // Stairway covers both facing ends, built once with the west block.
    assert.equal(row.children.length===0,block===east&&dir===-1)
  }
})

test('walking from Roach can use the steps, but this route is never drivable',()=>{
  const a=west.lanes[0].to,b=east.lanes[1].to
  close(road.walk(a)-road.walk(b),Math.hypot(41,2.848))
  assert.equal(collision({...spawn(),x:-22,z:-157},0,road),'curb')
  assert.equal(west.lanes[0].options[0].turn,-1)
  assert.equal(roach.lanes[0].options[0].turn,1)
})

test('public passage is open and climbs from the Taylor walk to the Roach walk',()=>{
  const root=draw(p=>valparaisoEnd(p,road,west.lanes[0]))
  const ray=new Raycaster()
  for(const z of [-156.68,-157.66,-158.64]){
    let last=-Infinity,steps=0
    for(let i=0;i<200;i++){
      ray.set(new Vector3(-9.8-i*.1,0,z),new Vector3(0,-1,0))
      const {point:{y}}=ray.intersectObject(root)[0]
      assert.ok(y>=last-.015)
      if(i===0)assert.ok(Math.abs(y-east.y(0)-.1585)<.01)
      else if(y-last>.1)steps++
      last=y
    }
    close(last,west.y(west.length)+.1585)
    assert.equal(steps,13)
  }
})

test('custom houses face the surveyed corners and leave a clear curb lane',()=>{
  for(const [i,side] of [[33,-1],[34,-1],[37,-1],[37,1],[40,-1],[41,-1],[41,1],[44,1],[45,1]]){
    const block=road.blocks[i],end=[33,40,44].includes(i)
    const a=end?33.5:9.76,b=end?41.92:20.15
    const grade=x=>block.y((a+b)/2-side*x)+.154
    const ctx={block,id:1,side,a,b,width:b-a-.026,depth:9.49,grade,
      height:12.7,corner:{side:end?-side:side,grade},driveway:i===41&&side===-1?-2.65:null}
    const group=draw(p=>{
      assert.equal(valparaisoStreet(p,{...ctx,id:5}),false)
      assert.equal(valparaisoStreet(p,ctx),true)
    })
    for(const mesh of group.children){
      if(mesh.isInstancedMesh)mesh.computeBoundingBox()
      else mesh.geometry.computeBoundingBox()
      const bb=mesh.boundingBox??mesh.geometry.boundingBox
      assert.ok(bb.max.z<3.66)
    }
  }
})

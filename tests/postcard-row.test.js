import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DoubleSide,Group,MeshStandardMaterial,Raycaster,Vector3} from 'three'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {postcardRow} from '../src/postcard-row.js'
import {footprintRow} from '../src/lot-plan.js'
import {chapterData} from '../src/destination.js'
import {createDistrict} from '../src/district.js'
import {sidewalkWidth} from '../src/network.js'

const [u,d,n]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(u,d,chapterData(3,n)),block=road.blocks[8]
const root=new Group(),mat=new MeshStandardMaterial({side:DoubleSide})
const {world,finish}=sceneryBatch(root,new Proxy({},{get:()=>mat}))
postcardRow(world,block,road.blocks[53])
finish()
root.updateMatrixWorld()
const level=x=>block.y(x)+.154
const lots=footprintRow(3,8,-1).slice(0,7)
function hit(name,x,y,z,dir){
  const ray=new Raycaster(new Vector3(x,y,z),new Vector3(...dir))
  return ray.intersectObject(root.getObjectByName('Streetscape '+name))[0]?.point
}

test('the Grove hip and six distinct Steiner gables rise to their measured peaks',()=>{
  let last=-Infinity
  for(const [i,[a,b,h]] of lots.entries()){
    const center=i?(a+b)/2:12.985
    const x=center+(i?.015:-.51)
    const top=hit('stone',x,88,i?-5.78:-4.918,[0,-1,0])
    assert.ok(Math.abs(top.y-level(center)-h)<.038)
    if(i>1)assert.ok(top.y>last)
    last=top.y
    if(i){
      const cheek=hit('stone',center+2,88,-5.78,[0,-1,0])
      assert.ok(top.y-cheek.y>1.36)
      const chimney=hit('trim',center+2.401,top.y-1.8,-9.653,[0,1,0])
      assert.ok(chimney.y>top.y-.03)
      const bottom=hit('trim',center+2.401,top.y-2.52,-9.653,[0,1,0])
      const roof=hit('stone',center+2.401,88,-9.653,[0,-1,0])
      assert.ok(bottom.y<roof.y)
    }
  }
  for(const m of root.children){
    if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
    for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
  }
})

test('each garage faces its own curb cut and leaves a passable sidewalk in front of the steps',()=>{
  const cuts=block.sides.find(s=>s.side===-1).zones.filter(z=>z.kind==='driveway'&&z.x0<61.75)
  assert.equal(cuts.length,6)
  for(const {x0,x1} of cuts){
    const center=(x0+x1)/2
    for(const x of [center-.81,center,center+.81]){
      const apron=hit('ground',x,81,.722,[0,-1,0])
      assert.ok(apron&&apron.y>level(x))
      const garage=hit('trim',x,level(x)+1.25,4,[0,0,-1])
      assert.ok(garage.z< -2.04&&garage.z> -2.37)
    }
  }
  for(let x=10;x<61.75;x+=.28){
    const wall=hit('trim',x,level(x)+.23,sidewalkWidth,[0,0,-1])
    if(wall)assert.ok(sidewalkWidth-wall.z>1.665)
  }
})

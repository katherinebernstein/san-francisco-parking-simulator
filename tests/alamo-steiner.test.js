import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,MeshStandardMaterial,Raycaster,Vector3,DoubleSide} from 'three'
import {chapterData} from '../src/destination.js'
import {createDistrict} from '../src/district.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {steinerNorth,hayesEast} from '../src/alamo-steiner.js'
import {sidewalkWidth} from '../src/network.js'

const [union,extra,maps]=['union','district','neighborhoods'].map(name=>
  JSON.parse(readFileSync(new URL('../public/data/'+name+'.json',import.meta.url))))
const road=createDistrict(union,extra,chapterData(3,maps))

function model(i,side,draw){
  const block=road.blocks[i],curb=block.sides.find(k=>k.side===side)
  const group=new Group(),mat=new MeshStandardMaterial({side:DoubleSide})
  const {world,finish}=sceneryBatch(group,new Proxy({},{get:()=>mat}))
  const o=block.world(0,curb.z+side*sidewalkWidth)
  draw(world.local(o.x,0,o.z,-block.angle+(side===1?Math.PI:0)),block,road)
  finish()
  group.updateMatrixWorld()
  const hits=(at,back,tag)=>{
    const q=block.world(at,curb.z+side*back)
    const ray=new Raycaster(new Vector3(q.x,110,q.z),new Vector3(0,-1,0))
    return ray.intersectObjects(group.children.filter(m=>m.name==='Streetscape '+tag))
  }
  return {hits,block,curb}
}

test('Steiner has two conical turrets on the downhill side, open lots, then the Grove gables',()=>{
  const {hits,block}=model(7,-1,steinerNorth)
  for(const [at,setback] of [[32.136,4.4],[35.98,3.639]]){
    const cap=hits(at,sidewalkWidth+setback-.525,'stone')[0]
    assert.ok(cap.point.y-block.y(at)>13)
  }
  for(const at of [52,57,66,74]){
    for(const back of [5,9,15])assert.equal(hits(at,back,'trim').length,0)
  }
  for(const depth of [2.917,10.662]){
    const gable=hits(89.78,sidewalkWidth+depth,'trim')[0]
    assert.ok(gable.point.y-block.y(83.4)>11)
  }
})

test('the five garage ramps opposite the lawn follow driveway cuts on the building side',()=>{
  for(const [index,side,draw,centers] of [
    [7,-1,steinerNorth,[19.97,28.85,37.28]],
    [67,1,hayesEast,[87.07,105.88]]
  ]){
    const {hits,block,curb}=model(index,side,draw)
    for(const x of centers)for(const at of [x-.95,x,x+.95]){
      assert.ok(curb.zones.some(k=>k.kind==='driveway'&&at>k.x0&&at<k.x1))
      const ramps=hits(at,2.91,'ground')
      assert.equal(ramps.length,1,block.name+' at '+at)
      assert.ok(ramps[0].point.y>block.y(at)+.158)
    }
  }
})

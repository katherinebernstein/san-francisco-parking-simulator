import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DoubleSide,Group,MeshStandardMaterial,Raycaster,Vector3} from 'three'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {fultonRow,fultonApartments} from '../src/alamo-fulton.js'
import {chapterData} from '../src/destination.js'
import {createDistrict} from '../src/district.js'
import {sidewalkWidth,streetSupports} from '../src/network.js'

const [u,d,n]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(u,d,chapterData(3,n))
function frame(block,draw){
  const group=new Group(),mat=new MeshStandardMaterial({side:DoubleSide})
  const {world,finish}=sceneryBatch(group,new Proxy({},{get:()=>mat}))
  draw(world,block)
  finish()
  group.updateMatrixWorld()
  const level=x=>block.y(x)+.154
  function hit(name,x,y,z,dir){
    const ray=new Raycaster(new Vector3(x,y,z),new Vector3(...dir))
    return ray.intersectObject(group.getObjectByName('Streetscape '+name))[0]?.point
  }
  const at=(x,z,name='trim')=>hit(name,x,101,z,[0,-1,0])?.y-level(x)
  return {block,group,level,hit,at}
}
const row=frame(road.blocks[44],fultonRow),apartments=frame(road.blocks[43],fultonApartments)

test('the Scott approach has one freestanding tower on the northeast corner, opposite the apartment block',()=>{
  assert.ok(row.at(13.726,-6.232)>23)
  assert.ok(row.at(13.726,-5.41,'stone')>20)
  assert.ok(row.at(13.726,-4.41,'stone')<20)
  assert.ok(apartments.at(113,-5)>23)
  assert.ok(apartments.at(136,-5)>22)
  // Both the Fulton and Scott elevations have glazed, projecting bays.
  const y=row.level(15.05)+4.42
  assert.ok(row.hit('glass',13.57,y,0,[0,0,-1]).z> -2.68)
  assert.ok(row.hit('glass',0,y,-16.356,[1,0,0]).x<9.6)
})

test('the central mansard is higher than its wings and the open end of Pierce has a descending surface',()=>{
  assert.ok(row.at(265.655,-7)>row.at(258,-10)+.62)
  for(const x of [141,145,150]){
    let previous=Infinity
    for(let z=-2;z>=-62;z-=2){
      const y=row.at(x,z,'ground')
      assert.ok(Number.isFinite(y)&&y<=previous+.001)
      previous=y
    }
    assert.ok(previous< -2)
  }
  for(const {group} of [row,apartments])for(const mesh of group.children){
    if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
  }
})

test('every surveyed Fulton garage cut in the modeled row lines up with an apron and a clear entrance',()=>{
  for(const {block,hit,at,level} of [apartments,row]){
    const cuts=block.sides.find(s=>s.side===-1).zones.filter(z=>z.kind==='driveway'&&(block===row.block||z.x0>=98.7))
    for(const {x0,x1} of cuts){
      const centers=x1-x0>7?[x0+2,x1-2]:[(x0+x1)/2]
      for(const x of centers){
        const door=hit('trim',x,level(x)+1.04,sidewalkWidth,[0,0,-1])
        assert.ok(door&&door.z<0,'open sidewalk at '+x)
        const apron=at(x,x>240?-1:.27,'ground')
        assert.ok(apron>.001&&apron<.18,'garage ramp at '+x)
      }
    }
  }
})

test('the new tree wells stay clear of driveways, street poles and parking signs',()=>{
  const {block,at}=row
  const cuts=block.sides.find(s=>s.side===-1).zones.filter(z=>z.kind==='driveway')
  const poles=streetSupports(block,road.destination).anchors.flat().filter(a=>a[2]<0)
  let wells=0,inside=false
  for(let x=11;x<282;x+=.1){
    const planted=Number.isFinite(at(x,2.543,'ground'))
    if(planted&&!inside)wells++
    inside=planted
    if(!inside)continue
    assert.ok(!cuts.some(z=>x>z.x0&&x<z.x1))
    assert.ok(!block.signs.some(s=>s.side===-1&&Math.abs(s.at-x)<1.5))
    assert.ok(!poles.some(p=>Math.abs(p[0]-x)<.2))
  }
  assert.equal(wells,15)
})

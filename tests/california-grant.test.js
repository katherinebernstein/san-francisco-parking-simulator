import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,DoubleSide,Group,Matrix4,MeshStandardMaterial,Raycaster,Vector3} from 'three'
import {createDistrict} from '../src/district.js'
import {chapterData} from '../src/destination.js'
import {californiaGrant} from '../src/california-grant.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {streetSupports} from '../src/network.js'

const [u,d,n]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(u,d,chapterData(5,n))
const cal=road.blocks[67],grant=road.blocks[31]
const group=new Group(),mat=new MeshStandardMaterial({side:DoubleSide})
const {world,finish}=sceneryBatch(group,new Proxy({},{get:()=>mat}))
const origin=new Vector3(cal.x+cal.length,cal.y(cal.length)+.154,cal.z)
californiaGrant(world,cal,grant)
finish()
group.updateMatrixWorld()
function ray(name,x,y,z,dx,dy,dz){
  const from=new Vector3(x,y,z).add(origin)
  const mesh=group.getObjectByName('Streetscape '+name)
  return new Raycaster(from,new Vector3(dx,dy,dz)).intersectObject(mesh)[0]?.point.sub(origin)
}

test('the two distinct pagodas flank California and the church clock faces both streets',()=>{
  assert.equal(cal.toStreet,grant.name)
  assert.equal(grant.toStreet,cal.name)
  assert.deepEqual(cal.world(cal.length),grant.world(grant.length))
  assert.equal(cal.y(cal.length),grant.y(grant.length))
  const north=ray('stone',-12.51,32,-13.54,0,-1,0)
  const south=ray('stone',-12.89,32,12.579,0,-1,0)
  assert.ok(north.y>22&&north.y<24)
  assert.ok(south.y>north.y+1.5)
  assert.ok(ray('grantDetails',24.1,19.23,0,0,0,-1).z< -10)
  assert.ok(ray('grantDetails',0,19.23,-14.41,1,0,0).x>20)
  for(const z of [-27,26])assert.ok(ray('light',2,43,z,1,0,0).x>47)
})

test('California façades meet the uphill lots and clear the active junction',()=>{
  const ramp=cal.sides.find(s=>s.side===1).zones.find(z=>z.kind==='driveway')
  const x=(ramp.x0+ramp.x1)/2
  const wall=ray('trim',x-cal.length,cal.y(x)-cal.y(cal.length)+1.5,0,0,0,1)
  assert.ok(Math.abs(wall.z-9.76)<.2)
  for(const m of group.children){
    for(const attr of Object.values(m.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
    if(!m.isInstancedMesh)continue
    assert.ok(m.instanceMatrix.array.every(Number.isFinite))
    m.geometry.computeBoundingBox()
    const transform=new Matrix4()
    const box=new Box3()
    for(let i=0;i<m.count;i++){
      m.getMatrixAt(i,transform)
      box.copy(m.geometry.boundingBox).applyMatrix4(transform)
      box.min.sub(origin);box.max.sub(origin)
      // The driveable arms go north and west. Follow each grade and
      // include the whole parked car, allowing for tree limbs above it.
      const clear=(block,start,end)=>end< -block.length||start>10.6||
        box.min.y>Math.max(block.y(block.length+start),block.y(block.length+end))-origin.y+2.5||
        box.max.y<Math.min(block.y(block.length+start),block.y(block.length+end))-origin.y
      const clearGrant=box.min.x>=7.42||box.max.x<=-6.1||clear(grant,box.min.z,box.max.z)
      const clearCalifornia=box.min.z>=6.1||box.max.z<=-7.42||clear(cal,box.min.x,box.max.x)
      assert.ok(clearGrant&&clearCalifornia,m.name+' '+i+' '+JSON.stringify(box))
    }
  }
})

test('Fulton utility poles stand beside the opening at Pierce',()=>{
  const area=createDistrict(u,d,chapterData(3,n))
  const {anchors}=streetSupports(area.blocks[44],area.destination)
  for(const [x,,z] of anchors.flat())if(z<0)assert.ok(x<=139.717||x>=151.874)
})

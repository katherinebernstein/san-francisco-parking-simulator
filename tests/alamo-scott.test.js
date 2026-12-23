import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DoubleSide,Group,MeshStandardMaterial,Raycaster,Vector3} from 'three'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {scottWest} from '../src/alamo-scott.js'
import {chapterData} from '../src/destination.js'
import {createDistrict} from '../src/district.js'

const [u,d,n]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(u,d,chapterData(3,n))
const material=new MeshStandardMaterial({side:DoubleSide})
const rows=[3,4].map(i=>{
  const block=road.blocks[i],group=new Group()
  const {world,finish}=sceneryBatch(group,new Proxy({},{get:()=>material}))
  scottWest(world,block,road)
  finish()
  group.updateMatrixWorld()
  const level=at=>block.y(at)+.154
  const hit=(mesh,from,dir)=>new Raycaster(new Vector3(...from),new Vector3(...dir))
    .intersectObject(group.getObjectByName('Streetscape '+mesh))[0]?.point
  return {block,group,level,hit}
})

test('both Scott rows have finite geometry and continuous frontage up to the reserved cross-street lots',()=>{
  for(const {group} of rows)for(const mesh of group.children){
    if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
  }
  for(const [i,cross,dir,start] of [[0,43,1,103.18],[0,52,-1,113.48],[1,52,1,108.71],[1,65,-1,119.26]]){
    const {hit,block}=rows[i]
    for(let x=start+.33;x<135;x+=1.57){
      const y=road.blocks[cross].y(x)+3.68
      const wall=hit('trim',[dir>0?0:-105,y,x-block.x+9.76],[-dir,0,0])
      assert.ok(wall&&Math.abs(wall.x-(dir>0?-9.76:-93.92))<1.22,cross+' at '+x)
    }
  }
})

test('the two Scott turrets frame a dormer and the white apartment building spans four projecting bays',()=>{
  const [north,south]=rows
  for(const x of [65.41,80.32]){
    const tip=north.hit('stone',[-x,90,-3.695],[0,-1,0])
    assert.ok(tip.y>north.level(x)+12.83)
  }
  const dormer=north.hit('glass',[-72, north.level(71.35)+10.49,1],[0,0,-1])
  assert.ok(dormer)
  for(const x of [52.45,58.44,63.62,69.62]){
    const top=south.hit('trim',[-x,94,-2],[0,-1,0])
    assert.ok(Math.abs(top.y-south.level(61.03)-23.33)<.1)
    const window=south.hit('glass',[-x,south.level(61.03)+14.3,3.5],[0,0,-1])
    assert.ok(window&&window.z>.65)
  }
})

test('every Scott driveway has an apron and the extra tree wells avoid all cuts and plates',()=>{
  for(const {block,hit,level} of rows){
    const zones=block.sides.find(s=>s.side===1).zones
    for(const zone of zones.filter(q=>q.kind==='driveway')){
      const x=(zone.x0+zone.x1)/2
      const apron=hit('ground',[-x,level(x)+1,.707],[0,-1,0])
      assert.ok(apron&&apron.y>level(x),'cut at '+x)
    }
    for(let at=10;at<94;at+=.15){
      const tree=hit('ground',[-at,level(at)+1,2.6],[0,-1,0])
      if(!tree)continue
      assert.ok(!zones.some(q=>q.kind==='driveway'&&at>=q.x0&&at<=q.x1))
      assert.ok(!block.signs.some(s=>s.side===1&&Math.abs(s.at-at)<1.5))
    }
  }
})

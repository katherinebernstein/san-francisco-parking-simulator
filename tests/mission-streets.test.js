import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,Box3} from 'three'
import {createDistrict} from '../src/district.js'
import {chapterData} from '../src/destination.js'
import {footprintRow,lotPlan,roofHeight} from '../src/lot-plan.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {missionSite,missionStreet} from '../src/mission-streets.js'

const data=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(data[0],data[1],chapterData(2,data[2]))
const d=road.destination, lots=[]
for(const index of [0,54,118,119]){
  const block=road.blocks[index]
  for(const {side,zones} of block.sides){
    const inset=3.66+(block.vertical?0:9.49)
    const lo=block.lo+inset,hi=block.hi-inset,profile=footprintRow(2,index,side)
    const spans=d.block===index&&d.side===side?[[lo,d.at-d.width/2],[d.at+d.width/2,hi]]:[[lo,hi]]
    for(const [start,end] of spans)for(const {a,b} of lotPlan(profile,start,end)||[]){
      const center=(a+b)/2,site=missionSite(index,side,center)
      if(!site)continue
      const driveway=zones.some(z=>z.kind==='driveway'&&Math.min(z.x1,b)-Math.max(z.x0,a)>1.178)?0:null
      lots.push({id:2,site,block,side,center,driveway,width:b-a-.026,depth:10.55,
        grade:x=>block.y(center-side*x)+.154,height:roofHeight(profile,a,b)})
    }
  }
}

test('Mission fronts leave the Foreign Cinema entrance, corners and vehicle access intact',()=>{
  assert.equal(d.address,'2534 Mission St')
  assert.equal(missionSite(d.block,d.side,d.at),undefined)
  assert.equal(lots.length,21)
  const sites=(index,side)=>lots.filter(l=>l.block.index===index&&l.side===side).map(l=>l.site)
  assert.deepEqual(sites(0,1),['arcana','lolinda','purple','workshop','annex','newMission','vida','vida','vida','vida'])
  assert.deepEqual(sites(0,-1),['arches','evergreen'])
  assert.deepEqual(sites(54,-1),['bikes','sushi','cycleSale'])
  assert.deepEqual(sites(118,1),['bakery','chocolate'])
  assert.deepEqual(sites(119,1),['books','skin'])
  for(const lot of lots){
    assert.equal(lot.driveway,null)
    for(const invalid of [{id:1},{corner:{}},{driveway:0},{block:{...lot.block,name:'Union'}}])
      assert.equal(missionStreet(null,{...lot,...invalid}),false)
  }
})

test('all custom Mission storefronts fit the sidewalk and use valid texture cells',()=>{
  for(const lot of lots){
    const group=new Group(),{world,finish}=sceneryBatch(group,{})
    assert.equal(missionStreet(world,lot),true,lot.site)
    finish()
    const bounds=new Box3().setFromObject(group)
    assert.ok(bounds.max.z<3.66,lot.site)
    assert.ok(bounds.min.y<=lot.grade(0)&&bounds.max.y>lot.grade(0)+4,lot.site)
    const signs=group.getObjectByName('Streetscape missionSigns')
    if(signs)assert.ok(signs.geometry.attributes.uv.array.every(a=>a>=0&&a<=1),lot.site)
    if(lot.site==='sushi'||lot.site==='cycleSale'){
      const uv=signs.geometry.attributes.uv
      for(let i=0;i<uv.count;i++)assert.ok(uv.getY(i)>.25,'shop sign overlaps theater letters')
    }
    if(lot.site==='newMission'){
      const lights=group.getObjectByName('Streetscape globe')
      const y=lot.grade(0)
      const corners=[0,0]
      for(let i=0;i<lights.count;i++){
        const [x,elevation,z]=lights.instanceMatrix.array.subarray(i*16+12,i*16+15)
        if(z<0)continue
        assert.ok(elevation>y+3,'marquee bulbs obstruct the entrance')
        if(elevation>y+4.4)corners[Number(x>0)]++
      }
      assert.deepEqual(corners,[19,19])
    }
    for(const mesh of group.children){
      assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
      if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    }
  }
})

test('Guerrero uses distinct half-block surveys and keeps the wide 22nd Street corner together',()=>{
  for(const index of [43,45,47])for(const side of [-1,1]){
    const first=footprintRow(2,index,side),second=footprintRow(2,index+1,side)
    assert.notDeepEqual(first,second)
    for(const [a,b] of [...first,...second])assert.ok(a>=0&&b<=89)
  }
  const block=road.blocks[45],side=1
  assert.equal(block.name,'Guerrero')
  const [,end,height]=footprintRow(2,45,side)[0]
  const start=block.lo+3.66,center=(start+end)/2
  assert.ok(end-start>18)
  assert.equal(missionSite(45,side,center),'plainJane')
  assert.equal(missionSite(46,side,center),undefined)
  assert.equal(missionSite(45,-side,center),undefined)
  assert.ok(!block.sides.find(s=>s.side===side).zones.some(z=>z.kind==='driveway'&&z.x0<end&&z.x1>start))
  const group=new Group(),{world,finish}=sceneryBatch(group,{})
  const ctx={id:2,block,center,side,grade:x=>block.y(center-x)+.154,
    width:end-start-.026,depth:9.49,corner:{side:1},height,driveway:null}
  assert.ok(missionStreet(world,ctx))
  finish()
  const box=new Box3().setFromObject(group)
  assert.ok(box.max.y>ctx.grade(0)+height+1.5)
  assert.ok(box.max.z<3.66&&box.max.x<ctx.width/2+3.66)
  assert.equal(group.getObjectByName('Streetscape missionSigns').geometry.attributes.uv.count,8)
})

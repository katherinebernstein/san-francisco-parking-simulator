import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,MeshStandardMaterial,Raycaster,Vector3,DoubleSide} from 'three'
import {chapterData} from '../src/destination.js'
import {createDistrict} from '../src/district.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {parkGround,surveyHeight} from '../src/alamo-square.js'
import {hayesTerrace,terraceRise} from '../src/hayes-terrace.js'
import {wellsSchool,pierceApartments,steinerApartments,steinerBrickFlats} from '../src/hayes.js'

const [data,extra,maps]=['union','district','neighborhoods'].map(name=>
  JSON.parse(readFileSync(new URL('../public/data/'+name+'.json',import.meta.url))))
const road=createDistrict(data,extra,chapterData(3,maps)),b=road.blocks
const mat=new MeshStandardMaterial({side:DoubleSide})
function model(draw){
  const group=new Group()
  const {world,finish}=sceneryBatch(group,new Proxy({},{get:()=>mat}))
  draw(world,road,()=>.51)
  finish()
  group.updateMatrixWorld()
  return (name,from,direction)=>new Raycaster(new Vector3(...from),new Vector3(...direction))
    .intersectObjects(group.children.filter(m=>m.name==='Streetscape '+name))
}
const down=[0,-1,0]

test('Hayes retaining walls follow the high edge of the park while the road stays below',()=>{
  const lawn=parkGround(road)
  for(const side of [-1,1]){
    const hit=model(world=>hayesTerrace(world,b[66],side,()=>.42))
    for(const x of [27,55,68,84,97,109]){
      const level=hit('ground',[149+x,90,210+(side<0?-10.89:9.59)],down)[0].point.y
      assert.ok(Math.abs(level-b[66].y(x)-terraceRise(x,side)-.19)<.05)
      if(side<0){
        assert.ok(Math.abs(level-lawn(x,198.92))<.14)
        assert.ok(Math.abs(level-surveyHeight(x,198))<.63)
      }
      assert.equal(hit('ground',[149+x,90,210+side*4],down).length,0)
    }
  }
})

test('the school entrance faces Hayes and the ramp from Pierce climbs continuously into the yard',()=>{
  const hit=model(wellsSchool)
  const sign=hit('wells',[328.42,b[67].y(0)+7.39,210],[0,0,1])[0]
  assert.ok(sign.point.z>227&&sign.point.z<228)
  for(const z of [224,227.49,232]){
    let previous=-Infinity
    for(let x=307.2;x<316.8;x+=.31){
      const levels=hit('ground',[x,89,z],down)
      assert.equal(levels.length,1)
      const y=levels[0].point.y
      assert.ok(y>previous)
      previous=y
    }
  }
  const shelter=hit('hayesStop',[317.12,b[67].y(21.12)+2.42,210],[0,0,1])[0]
  assert.ok(shelter.point.z>216.1&&shelter.point.z<219.76)
})

test('the three apartment buildings have a single sloped apron for each garage, over actual curb cuts',()=>{
  const garages=[
    [pierceApartments,6,1,[11.73,13.93,22.94,26.57]],
    [steinerApartments,8,-1,[65.99]],
    [steinerApartments,68,-1,[14.3]],
    [steinerBrickFlats,9,1,[22.84,25.8,30.22]],
    [steinerBrickFlats,67,1,[115.89,119.88,126.6,129.83,133.06]]
  ]
  for(const [draw,i,side,centers] of garages){
    const hit=model(draw)
    const {zones,z}=b[i].sides.find(s=>s.side===side)
    for(const x of centers){
      for(const along of [x-.84,x,x+.84]){
        assert.ok(zones.some(k=>k.kind==='driveway'&&k.x0<along&&along<k.x1))
        const point=b[i].world(along,z+side*2.91)
        const ramps=hit('ground',[point.x,92,point.z],down)
        assert.equal(ramps.length,1,i+' at '+along)
        assert.ok(ramps[0].point.y>b[i].y(along)+.158)
      }
    }
  }
})

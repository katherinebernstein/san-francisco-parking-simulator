import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {createDistrict} from '../src/district.js'
import {chapterData} from '../src/destination.js'
import {surveyHeight,parkGround} from '../src/alamo-square.js'
import {spawn,collision,halfLength,rearOffset} from '../src/drive.js'
import {filbertChurch} from '../src/north-beach.js'
import {building} from '../src/scenery-fronts.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import scan from '../src/alamo-elevation.json' with {type:'json'}
import trees from '../src/street-trees.json' with {type:'json'}

const [union,district,maps]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const roads=[null,...[1,2,3,4,5].map(id=>createDistrict(union,district,chapterData(id,maps)))]
const road=roads[3],ground=parkGround(road)
const near=(v,target)=>assert.ok(Math.abs(v-target)<1e-5,v+' ≠ '+target)

test('the landscaped hill has the measured rise, open east lawn and mature canopy',()=>{
  assert.equal(scan.ground.length,71)
  assert.ok(scan.ground.every(row=>row.length===98))
  for(let z=18;z<188;z+=3)for(let x=21;x<275;x+=3){
    near(ground(x,z),scan.ground[z/3][x/3]*.1)
  }
  assert.ok(ground(149,171)>ground(279,98)+19)
  assert.ok(scan.crowns.some(([,,h])=>h>30))
  assert.ok(scan.crowns.every(([x,z,h])=>x>11&&x<283.24&&z>9.76&&z<198.92&&h>0))
  assert.ok(scan.crowns.filter(([x,z])=>x>250&&z>=115&&z<=155).length<=3)
})
test('the lawn clears the intersecting pavement slabs, including near Steiner and Hayes',()=>{
  const b=road.blocks
  for(const i of [0,1])for(const j of [0,1]){
    for(let u=0;u<=2.34;u+=.1)for(let v=0;v<=2.34;v+=.1){
      const x=i?283.24-u:11.08+u,z=j?198.92-v:9.76+v
      const y=Math.max(b[(i?7:3)+j].y(z-j*105),j?b[66+i].y(x-i*147):b[44].y(x))
      assert.ok(ground(x,z)>y+.15)
    }
    for(let d=0;d<8;d+=.15){
      const x=i?283.24-d:11.08+d,z=j?198.92-d:9.76+d
      assert.ok(Math.abs(ground(x-.001,z)-ground(x+.001,z))<.01)
    }
  }
  near(ground(11.08,75),b[3].y(75)+.26)
  near(ground(283.24,140),b[8].y(35)+.26)
  near(ground(112,9.76),b[44].y(112)+.26)
  near(ground(222,198.92),b[67].y(75)+.26)
})
test('Grove, Pierce and Octavia meet continuous park sidewalks with only left and right turns',()=>{
  const stops=[]
  for(const lane of road.lanes){
    if(!lane.endCurb)continue
    const {block,dir,endCurb:{edge,back}}=lane
    assert.equal(lane.continues,false)
    assert.deepEqual(lane.options.map(o=>o.turn),[-1,1])
    const {x,z}=block.world(back,0)
    stops.push([block.name,+x.toFixed(2),+z.toFixed(2)])
    const atCurb=gap=>({...spawn(),...block.world(edge-dir*(rearOffset+halfLength+gap),dir*lane.offset),a:lane.a})
    assert.equal(collision(atCurb(.01),0,road),null)
    assert.equal(collision(atCurb(-.01),0,road),'curb')
  }
  assert.deepEqual(stops,[['Pierce',296,198.92],['Octavia',1180,219.76],['Octavia',1180,250.92],
    ['Grove',160.08,105],['Grove',432.24,105]])
  for(const lane of road.lanes.filter(l=>l.block.name==='Scott'&&l.to.z===105)){
    assert.deepEqual(lane.options.map(o=>o.lane.block.name).sort(),['Grove','Scott'])
    assert.ok(lane.options.every(o=>o.lane.to.x<=149))
  }
})
test('the visible side wall clears the building core from street level to the upper stories',()=>{
  const group=new Group()
  const {world,finish}=sceneryBatch(group,{})
  building(world,{width:8,depth:11,grade:()=>0,seed:3,id:3,source:'hayes',slot:0})
  finish()
  for(const side of [-1,1])for(const height of [1.5,5]){
    const ray=new Raycaster(new Vector3(12*side,height,-4),new Vector3(-side,0,0))
    const hits=ray.intersectObjects(group.children)
    assert.equal(hits[0].object.name,'Streetscape stone')
    const core=hits.find(hit=>hit.object.name==='Streetscape trim')
    assert.ok(core.distance-hits[0].distance>.01)
  }
})
test('street tree inventory projects onto the local longitudinal axes of all five districts',()=>{
  const counts=[0,0,0,0,0,0]
  for(const [key,row] of Object.entries(trees)){
    const [id,index,side]=key.split('/').map(Number)
    const block=roads[id].blocks[index]
    assert.ok(block&&block.sides.some(s=>s.side===side),key)
    for(const [d,kind,dbh] of row){
      assert.ok(d>0&&d<block.length+.1,key+' '+d+'/'+block.length)
      assert.ok('cpwadb'.includes(kind)&&dbh>=3&&dbh<=42)
      counts[id]++
    }
  }
  assert.ok(counts.slice(1).every(n=>n>400))
})
test('the twin towers stay inside the six reserved lots across from Washington Square',()=>{
  const group=new Group(),block=roads[1].blocks[17]
  assert.equal(block.name,'Filbert')
  filbertChurch(group,block,{})
  const box=new Box3().setFromObject(group)
  assert.ok(box.max.z<block.z-7.42-2.1)
  assert.ok(box.min.x>block.x+43.85&&box.max.x<block.x+94.7)
  assert.ok(box.max.y>block.y(69)+57)
  for(const o of group.children){
    assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
    if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  }
})

test('both ends of Pleasant meet the actual Jones and Taylor curbs, with only westbound travel',()=>{
  const hill=roads[5],block=hill.blocks[52]
  assert.equal(block.name,'Pleasant')
  assert.deepEqual(hill.lanes.filter(l=>l.block===block).map(l=>l.dir),[-1])
  for(const lane of block.lanes){
    const {dir,endCurb:{edge,back}}=lane
    const west=dir===-1
    near(edge,west?-6.1:154.42)
    near(back,west?-9.76:158.08)
    assert.ok(lane.options.length)
    assert.ok(lane.options.every(o=>o.lane.block.name===(west?'Jones':'Taylor')))
    const atCurb=gap=>({...spawn(),...block.world(edge-dir*(rearOffset+halfLength+gap),dir*lane.offset),a:lane.a})
    assert.equal(collision(atCurb(.01),0,hill),null)
    assert.equal(collision(atCurb(-.01),0,hill),'curb')
  }
})

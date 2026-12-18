import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group} from 'three'
import {createDistrict} from '../src/district.js'
import {chapterData} from '../src/destination.js'
import {spawn,bounds,halfLength,rearOffset} from '../src/drive.js'
import {sidewalkWidth} from '../src/network.js'
import {footprintRow,lotPlan} from '../src/lot-plan.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {chinatownStreet,chinatownEnd} from '../src/chinatown-streets.js'
import {sacramentoPlan} from '../src/waverly.js'
import {navigation} from '../src/navigation.js'

const [union,district,maps]=['union','district','neighborhoods'].map(k=>
  JSON.parse(readFileSync(new URL('../public/data/'+k+'.json',import.meta.url))))
const road=createDistrict(union,district,chapterData(5,maps))
const blocks=road.blocks

function draw(build){
  const root=new Group(),{world,finish}=sceneryBatch(root,{})
  build(world)
  finish()
  assert.ok(root.children.length)
  for(const mesh of root.children){
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
    if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    if(mesh.name==='Streetscape chinatownLetters')
      assert.ok(mesh.geometry.attributes.uv.array.every(n=>n>=0&&n<=1))
  }
  const box=new Box3().setFromObject(root)
  assert.ok(box.max.z<sidewalkWidth)
  return {root,box}
}

test('The Waverly and Spofford T junctions end at the same curbs in the scene and in the collision model',()=>{
  const ends=road.blocks.filter(b=>['Waverly','Spofford'].includes(b.name)).flatMap(b=>b.lanes.filter(l=>l.endCurb))
  assert.deepEqual(ends.map(l=>[l.block.index,l.dir]),[[0,1],[27,1],[28,-1]])
  assert.ok(!blocks[27].lanes[1].endCurb) // Old Chinatown Lane across Washington
  for(const lane of ends){
    const {block,dir,endCurb:{edge,back}}=lane
    assert.ok(Math.abs((back-edge)*dir-sidewalkWidth)<1e-6)
    for(const delta of [-.04,.04]){
      const car={...spawn(),...block.world(edge+dir*(delta-halfLength-rearOffset)),a:lane.a}
      assert.equal(road.boundary(car,bounds(car)),delta<0?null:'curb')
    }
    const {box}=draw(p=>chinatownEnd(p,lane,road))
    if(block.index===0){
      // Across Waverly the shops meet 809 Sacramento and the YMCA.
      assert.ok(Math.abs(20.26-(.66-box.min.x))<.06)
      assert.ok(Math.abs(77.78-(95+.66-box.max.x))<.06)
    }else{
      assert.ok(box.min.x<=-10&&box.max.x>=10)
      assert.ok(box.min.x> -10.54&&box.max.x<10.54)
    }
  }
  assert.deepEqual(blocks[0].lanes[0].options.map(o=>o.lane.block.index),[59])
})

test('The yard replaces all four infill lots, facing the YMCA across the incline',()=>{
  const block=blocks[59]
  for(const side of [-1,1]){
    const north=side===-1
    const a=north?34.74:51.77,b=north?75.75:77.78
    const plan=sacramentoPlan(null,59,side,north?20.57:11.08,b)
    assert.deepEqual(plan.at(-1),{a,b})
    const grade=x=>block.y((a+b)/2-side*x)+.154
    const {root,box}=draw(p=>assert.ok(chinatownStreet(p,{id:5,block,a,b,side,width:b-a-.026,grade})))
    assert.ok(root.getObjectByName('Streetscape chinatownLetters'))
    assert.equal(!!root.getObjectByName('Streetscape chinatownFence'),north)
    assert.ok(box.max.x<(b-a)/2+.42&&box.min.x>-(b-a)/2-.42)
    assert.ok(north?box.min.z< -30:box.min.z> -14)
    assert.ok(block.y(a)-block.y(b)>3.9)
  }
  const hall=blocks[60]
  draw(p=>assert.ok(chinatownStreet(p,{id:5,block:hall,side:1,a:20.26,b:27.75,width:7.464,grade:x=>hall.y(24-x)+.154})))
})

test('Both sides of each Sacramento corner meet without consuming an extra Waverly or Grant lot',()=>{
  for(const [index,side,a,b,depth,cross] of [
    [0,1,69.27,87.92,9.49,59],[0,-1,75.59,87.92,9.49,60],
    [30,1,69,87.92,16.644,60],[31,1,9.76,26.1,9.49,60]
  ]){
    const block=blocks[index],other=blocks[cross]
    const start=index===0&&side===-1?59.06:9.76,end=block.hi-sidewalkWidth
    const plan=sacramentoPlan(lotPlan(footprintRow(5,index,side),start,end),index,side,start,end)
    assert.deepEqual(index===31?plan[0]:plan.at(-1),{a,b})
    const cornerSide=index===31?1:-side
    const corner={side:cornerSide,grade:x=>{
      const distance=(side===1?9.76:11.08)+depth/2+cornerSide*x
      return other.y(side===1?other.length-distance:distance)+.154
    }}
    const grade=x=>block.y((a+b)/2-side*x)+.154
    const {box}=draw(p=>assert.ok(chinatownStreet(p,{id:5,block,a,b,side,width:b-a-.026,grade,depth,corner})))
    assert.ok(box.min.z>=-depth-.5)
    assert.ok(box.max.x<(b-a)/2+sidewalkWidth&&box.min.x>-(b-a)/2-sidewalkWidth)
  }
  assert.ok(Math.abs(11.08+9.49+16.644+9.76-blocks[60].length)<.03)
})

test('Cruise only asks for a route when there is a choice',t=>{
  const banner={},options={children:[],append(b){this.children.push(b)},replaceChildren(){this.children=[]}}
  const bar={querySelector:s=>s==='small'?banner:options}
  const old=globalThis.document
  t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
  globalThis.document={querySelector:()=>bar,createElement:()=>({append(){},setAttribute(){},querySelector:()=>({})})}
  const guide={locked:false},paint=navigation(guide,()=>{})
  for(const i of [0,28]){
    guide.lane=blocks[i].lanes[0]
    guide.choice=guide.lane.options[0]
    paint({gear:1,v:5,cruise:15},true,true)
    assert.equal(options.children.length,i===0?1:2)
    assert.equal(banner.textContent.includes('Choose a route'),i===28)
  }
})

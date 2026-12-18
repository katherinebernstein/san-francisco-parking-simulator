import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,Vector3} from 'three'
import {center,curbZ,halfLength,rearOffset,spawn} from '../src/drive.js'
import {createDistrict} from '../src/district.js'
import {pickSign} from '../src/signs.js'

const road=createDistrict(...['union','district'].map(name=>JSON.parse(
  readFileSync(new URL('../public/data/'+name+'.json',import.meta.url)))))

function parked(block,side,at,time=0){
  const dir=block.oneWay||side,lane=block.lanes[dir===1?0:1]
  const s=dir===1?at:block.length-at
  const offset=(curbZ(side)-side*1.13)*dir
  const p={...spawn(),...lane.point(s-rearOffset,offset),a:lane.a,time}
  p.steer=-.35*Math.sign(road.grade(p))*side*dir
  assert.ok(Math.abs(block.local(center(p)).x-at)<.001)
  return p
}

test('there is a stack on each leg of the first suggested loop',()=>{
  const stacks=road.signs.filter(sign=>sign.stack)
  assert.equal(stacks.length,11)
  for(const [name,x,z,side] of [['Union',294,0,1],['Stockton',441,0,1],['Green',294,105,-1],['Powell',294,0,-1]]){
    const block=road.blocks.find(b=>b.name===name&&b.x===x&&b.z===z)
    assert.ok(block.signs.some(k=>k.stack&&k.side===side))
  }
  assert.deepEqual(new Set(stacks.map(s=>s.label)).size,4)
  assert.ok(stacks.some(s=>s.boards.length===4))
  for(const sign of stacks){
    const {side,at}=sign
    const block=road.at(sign)
    const zone=block.sides.find(k=>k.side===side).zones.find(k=>k.x0<at&&at<k.x1)
    assert.equal(zone.kind,'evening')
    assert.ok([3,4].includes(sign.boards.length))
    assert.equal(sign.boards.filter(b=>b.color==='red').length,sign.boards.length-1)
    assert.match(sign.label,/TOW-AWAY, NO STOPPING, [67] PM TO 1[01] PM, EXCEPT SUNDAY/)
    assert.match(sign.label,/NO PARKING, 7 AM TO 9 AM, [A-Z]+, STREET CLEANING/)
    assert.match(sign.label,/[24] HOUR, PARKING, 8 AM TO [67] PM, MON - SAT, EXCEPT VEHICLES WITH, AREA A PERMITS/)
  }
})
test('every ordinary permit sign allows dinner and every stack produces the posted tow alone',()=>{
  for(const block of road.blocks)for(const sign of block.signs){
    if(sign.kind!=='permit'&&!sign.stack)continue
    const result=road.verdict(parked(block,sign.side,sign.at))
    assert.deepEqual(result.issues,sign.stack?['Posted no stopping']:[],block.name+' '+sign.at)
    assert.deepEqual(result.towReasons,result.issues)
    assert.equal(result.title,sign.stack?'Towed.':'Parked.')
    if(sign.stack)assert.ok(result.lines[0].includes(sign.boards.find(b=>b.layout==='tow').lines[2].replace(' TO ','–')))
  }
})
test('posted limits apply to the entire stay, including exact changes of hour and day',()=>{
  const sign=road.signs.find(k=>k.stack&&k.label.includes('TUESDAY'))
  const at=time=>road.verdict(parked(road.at(sign),sign.side,sign.at,time))
  const seven=8*60,ten=seven+3*3600,day=86400
  assert.equal(at(seven-90*60).title,'Parked.')
  assert.equal(at(seven-90*60+1).title,'Towed.')
  assert.equal(at(seven).title,'Towed.')
  assert.equal(at(ten-.01).title,'Towed.')
  assert.equal(at(ten).title,'Parked.')
  assert.equal(at(day+seven).title,'Parked.') // Sunday
  assert.equal(at(2*day+seven).title,'Towed.') // Monday
  const tuesday=3*day+seven-12*3600
  assert.equal(at(tuesday-90*60).title,'Parked.')
  assert.deepEqual(at(tuesday).issues,['Street cleaning'])
  assert.equal(at(tuesday+3600).title,'Ticketed.')
  assert.equal(at(tuesday+7200).title,'Parked.')
})
test('either bumper entering a posted area counts, touching the line does not',()=>{
  for(const block of road.blocks)for(const {side,zones} of block.sides){
    for(const zone of zones.filter(k=>k.kind==='evening')){
      const towed=at=>road.verdict(parked(block,side,at)).towReasons.includes('Posted no stopping')
      assert.equal(towed(zone.x0-halfLength),false)
      assert.equal(towed(zone.x0-halfLength+.01),true)
      assert.equal(towed(zone.x1+halfLength-.01),true)
      assert.equal(towed(zone.x1+halfLength),false)
      assert.equal(road.verdict(parked(block,-side,(zone.x0+zone.x1)/2)).towReasons.includes('Posted no stopping'),false)
    }
  }
})
test('each parking sign and all boards of a stack can be selected from either approach',()=>{
  const camera=new PerspectiveCamera(60,16/9,.01,600)
  for(const sign of road.signs){
    const point=new Vector3(sign.x,sign.height,sign.z)
    const normal=new Vector3(Math.sin(sign.yaw),0,Math.cos(sign.yaw))
    camera.position.copy(point).addScaledVector(normal,10)
    camera.lookAt(point);camera.updateMatrixWorld()
    for(const i of sign.stack?sign.boards.map((_,i)=>i-(sign.boards.length-1)/2):[0]){
      const {x,y}=point.clone().add(new Vector3(0,i*sign.pitch,0)).project(camera)
      assert.equal(pickSign(road.signs,camera,x,y,700),sign)
    }
    camera.lookAt(camera.position.clone().add(normal));camera.updateMatrixWorld()
    assert.equal(pickSign([sign],camera,0,0,700),undefined)
  }
})

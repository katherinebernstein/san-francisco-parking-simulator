import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mapView,onCompass,walkLabel} from '../src/gps.js'
import {destination} from '../src/destination.js'

const door=destination.door
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7)
test('the GPS and curb monitor share five-foot rounding at parking speed',()=>{
  assert.equal(walkLabel(127.25),'415 ft walk')
  assert.equal(walkLabel(19.136),'65 ft walk')
  assert.equal(walkLabel(19.005),'60 ft walk')
})
test('the pin points at the door while its head clears the arrow on every approach',()=>{
  for(const radius of [0,8,21,45,220,1300])for(let i=0;i<64;i++){
    const angle=i*Math.PI/32
    const pos={x:door.x+radius*Math.cos(angle),z:door.z+radius*Math.sin(angle)}
    for(const up of [true,false]){
      const {pin,x,y,marker:m}=mapView(pos,angle/2,door,up,true)
      assert.ok(Math.hypot(x-m.x,y-m.y)>50)
      assert.ok(m.x>17&&m.x<523&&m.y>17&&m.y<320)
      near(m.x-m.length*Math.cos(m.angle),pin.x)
      near(m.y-m.length*Math.sin(m.angle),pin.y)
    }
  }
})
test('north up keeps the grid still and turns the car icon',()=>{
  const pos={x:414,z:1.48}
  const first=mapView(pos,0,door,false)
  for(const a of [Math.PI/2,Math.PI,-Math.PI/2,1.12]){
    const view=mapView(pos,a,door,false)
    assert.deepEqual(view.pin,first.pin)
    near(view.arrow,a)
    near(view.rotation,0)
    near(view.project({x:414,z:-105}).x,view.x)
    assert.ok(view.project({x:414,z:-105}).y<view.y)
  }
})

test('heading up puts the road ahead above the car and keeps the restaurant in view on every turn',()=>{
  for(const pos of [{x:0,z:-105},{x:588,z:105},{x:414,z:1.48},door]){
    for(let i=-64;i<=64;i++){
      const a=i*Math.PI/32
      const view=mapView(pos,a,door,true)
      const ahead=view.project({x:pos.x+Math.cos(a),z:pos.z+Math.sin(a)})
      near(view.arrow,-Math.PI/2)
      near(ahead.x,view.x)
      assert.ok(ahead.y<view.y)
      const north=view.project({x:pos.x,z:pos.z-1})
      const scale=Math.hypot(north.x-view.x,north.y-view.y)
      near((north.x-view.x)/scale,Math.sin(view.rotation))
      near((view.y-north.y)/scale,Math.cos(view.rotation))
      for(const {x,y} of [view,view.pin]){
        assert.ok(x>=24&&x<=516&&y>=60&&y<=310)
      }
    }
  }
})
test('only a tap inside the GPS compass toggles map orientation',()=>{
  assert.ok(onCompass({x:680/820,y:1-272/418}))
  for(const [x,y] of [[.23,.54],[.7,.75],[.85,.12]])assert.equal(onCompass({x,y}),false)
})

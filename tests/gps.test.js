import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mapView,onCompass} from '../src/gps.js'
import {destination} from '../src/destination.js'

const door=destination.door
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7)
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

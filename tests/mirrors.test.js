import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mirrorResolution} from '../src/cabin.js'

test('the rearview feed resolves the enlarged glass on a high-density laptop screen',()=>{
  const width=1312,ratio=1980/width
  const feed=(scale,big)=>mirrorResolution('middle',width*scale,width*scale/3.68,ratio,big)
  const [small]=feed(.23,false)
  const [w,h]=feed(.60,true)
  assert.ok(w>=width*.60*ratio&&h>=width*.60*ratio/3.68)
  assert.ok(w>2*small)
  assert.ok(Math.abs(w/3.68-h)<=.5)
})

test('mirror buffers follow the display scale and cap work on large screens',()=>{
  for(const [kind,aspect,cap] of [['middle',3.68,1664],['left',1.68,1152],['right',1.68,1152]]){
    const feed=(width,scale)=>mirrorResolution(kind,width,width/aspect,scale,true)
    assert.ok(feed(540,1.5)[0]>feed(540,1)[0])
    const [w,h]=feed(2400,2)
    assert.ok(w<=cap)
    assert.ok(Math.abs(w/aspect-h)<=.5)
  }
})

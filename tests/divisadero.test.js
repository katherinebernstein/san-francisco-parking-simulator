import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera} from 'three'
import {frontages,tenants} from '../src/divisadero.js'
import {millNote,millMessage} from '../src/mill.js'
import {pickSign} from '../src/signs.js'
import {createDistrict} from '../src/district.js'
import {chapterData} from '../src/destination.js'
const data=['union','district','neighborhoods'].map(n=>JSON.parse(readFileSync(new URL('../public/data/'+n+'.json',import.meta.url))))
const chapter=id=>createDistrict(data[0],data[1],chapterData(id,data[2]))
const road=chapter(3)

test('Divisadero frontage order, curb side and the dedicated Nopa corner stay consistent',()=>{
  const used=new Set()
  for(const b of road.blocks.filter(b=>b.name==='Divisadero')){
    for(const side of [-1,1]){
      const start=b.lo+3.66+(b.index===road.destination.block&&side===road.destination.side?16:0)
      const end=b.hi-3.66
      const plan=frontages(b,side,start,end)
      let at=start,previous=Infinity
      for(const {a,b:end,address} of plan){
        assert.equal(a,at)
        assert.ok(end-a>4)
        at=end
        if(!address)continue
        assert.ok(previous>address)
        previous=address
        assert.equal(address%2,side===-1?0:1)
        assert.ok(!used.has(address));used.add(address)
        assert.ok(tenants[address]||address===736)
        assert.equal(Math.floor(address/100),7-b.z/105)
      }
      assert.equal(at,end)
    }
  }
  assert.ok(used.has(616)&&used.has(736))
  for(const n of Object.keys(tenants).map(Number))assert.ok(used.has(n)||[608,624].includes(n))
  assert.equal(road.destination.address,'560 Divisadero St')
})

test('The Mill window card is readable from the road and separate from regulatory signs',()=>{
  const note=millNote(road)
  assert.equal(note.kind,'bakery')
  assert.equal(millMessage.join(' '),'Back Summer 2027 We’ve missed you, The Mill. ♥ Your neighbors')
  assert.ok(note.width<.8)
  assert.equal(note.z,48.63)
  assert.ok(note.x>10.9&&note.x<11.1)
  assert.ok(!road.signs.some(s=>s.kind==='bakery'))
  const camera=new PerspectiveCamera(51,1.65,.02,100)
  for(const [x,expected] of [[2.5,note],[15,undefined],[-22,undefined]]){
    camera.position.set(x,note.height,note.z+4)
    camera.lookAt(note.x,note.height,note.z)
    camera.updateMatrixWorld()
    assert.equal(pickSign([note],camera,0,0,768),expected)
  }
  for(const id of [1,2,4,5])assert.equal(millNote(chapter(id)),undefined)
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chapters} from '../src/destination.js'
import {createTour} from '../src/tour.js'

function savedTour(seed){
  let saved=seed
  return {getItem:()=>saved,setItem:(_,value)=>{saved=value}}
}

test('The Matinée advances to First Seating from a surprise start or a gallery link',()=>{
  for(const tour of [createTour({first:2}),createTour({random:()=>.21})]){
    const first=tour.pick()
    assert.equal(first,2)
    tour.record(first)
    assert.equal(tour.pick(first),3)
  }
})
test('every starting point visits all neighborhoods once and then unlocks free choice',()=>{
  for(const {id} of chapters){
    const tour=createTour({first:id})
    let current=tour.pick()
    const seen=new Set()
    for(let i=0;i<chapters.length;i++){
      assert.equal(tour.complete,false)
      assert.equal(current,(id-1+i)%chapters.length+1)
      assert.ok(!seen.has(current))
      seen.add(current)
      assert.equal(tour.record(current),i===chapters.length-1)
      assert.equal(tour.count,seen.size)
      current=tour.pick(current)
    }
    assert.equal(current,null)
    assert.equal(tour.pick(),null)
    assert.equal(tour.complete,true)
  }
})
test('Drive and Next chapter skip the same explored neighborhoods',()=>{
  const tour=createTour({random:()=>.99})
  assert.equal(tour.pick(),5)
  tour.record(5)
  assert.equal(tour.pick(),4)
  tour.record(4)
  assert.equal(tour.pick(4),1)
  tour.record(1)
  assert.equal(tour.pick(),3)
  tour.record(3)
  assert.equal(tour.pick(3),2)
})
test('leaving a drive early does not earn a visit or lock out the last scene',()=>{
  const tour=createTour({random:()=>0})
  assert.equal(tour.pick(),1)
  assert.equal(tour.pick(),2)
  assert.equal(tour.count,0)
  for(const id of [2,3,4,5])tour.record(id)
  assert.equal(tour.pick(5),1)
  assert.equal(tour.pick(),1)
  assert.equal(tour.complete,false)
})
test('retries count once and visits persist through page loads and replays',()=>{
  const storage=savedTour()
  const first=createTour({storage,first:2})
  first.record(first.pick())
  first.record(2)
  const second=createTour({storage,first:2,random:()=>0})
  assert.equal(second.count,1)
  assert.equal(second.pick(),1)
  for(const id of [1,4,3,5])second.record(id)
  const replay=createTour({storage})
  assert.equal(replay.record(5),false)
  assert.equal(replay.count,5)
  assert.equal(replay.complete,true)
  assert.equal(replay.pick(5),null)
})
test('reports from two open tabs preserve each other’s results',()=>{
  const storage=savedTour()
  const a=createTour({storage}),b=createTour({storage})
  a.record(1)
  b.record(4)
  a.refresh()
  assert.equal(a.count,2)
  assert.equal(b.count,2)
})
test('invalid saves never unlock the picker and blocked storage keeps a session tour',()=>{
  const bad=savedTour('[1,"2",3,3,4,90,0]')
  assert.equal(createTour({storage:bad}).count,3)
  const denied=()=>{throw Error('Storage disabled')}
  for(const storage of [undefined,savedTour('{broken'),{getItem:denied,setItem:denied}]){
    const tour=createTour({storage})
    assert.equal(tour.count,0)
    for(const {id} of chapters)tour.record(id)
    assert.equal(tour.complete,true)
  }
})

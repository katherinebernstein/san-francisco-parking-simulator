import {test} from 'node:test'
import assert from 'node:assert/strict'
import profiles from '../src/building-profiles.json' with {type:'json'}
import {footprintRow,lotPlan,roofHeight,storyPlan} from '../src/lot-plan.js'
import {readFileSync} from 'node:fs'

test('City profiles cover all chapters and contain only numeric measurements',()=>{
  const records=Object.entries(profiles)
  assert.deepEqual(new Set(records.map(([key])=>key[0])),new Set('12345'))
  assert.ok(records.length>850)
  for(const [key,row] of records){
    assert.match(key,/^[1-5]\/\d+\/-?1$/)
    for(const entry of row){
      assert.equal(entry.length,3)
      assert.ok(entry.every(Number.isFinite))
      const [a,b,h]=entry
      assert.ok(a>=0 && b>a && h>=3.4)
    }
  }
})

test('Street profiles run south or east even on one-way streets',()=>{
  const east=footprintRow(3,1,-1)
  assert.equal(roofHeight(east,43.3,50.6),5.22)
  assert.equal(roofHeight(east,50.6,59.9),10.77)
  assert.equal(roofHeight(east,34.3,43.3),13.33)
  assert.equal(roofHeight(footprintRow(3,0,-1),12,23),6.79)
  assert.equal(storyPlan(5.22,4,3,3.3).floors,0)
  assert.equal(storyPlan(10.77,4,3,3.3).floors,2)
  assert.equal(storyPlan(13.33,3.4,2,3.3).floors,3)
})

test('Irregular boundaries leave room for entrances and tile each street without gaps',()=>{
  const records=readFileSync(new URL('../public/data/street-specs.csv',import.meta.url),'utf8').trim().split(/\r?\n/).slice(1)
  for(const record of records){
    const [id,,index,,,,length]=record.split(',')
    for(const side of [-1,1]){
      const row=footprintRow(id,index,side)
      for(const start of [11,27.11]){
        const end=+length-11, plan=lotPlan(row,start,end)
        if(!plan)continue
        let x=start
        for(const {a,b} of plan){
          assert.equal(a,x)
          assert.ok(b-a>=4.75&&b-a<=14.001)
          x=b
        }
        assert.equal(x,end)
      }
    }
  }
})

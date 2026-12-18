import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial} from 'three'
import {footprintRow,lotPlan,roofHeight} from '../src/lot-plan.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {chinatownStreet} from '../src/chinatown-streets.js'

function draw(index,side,a,b,extra={}){
  const root=new Group()
  const mat=new MeshBasicMaterial()
  const batch=sceneryBatch(root,new Proxy({},{get(){return mat}}))
  const custom=chinatownStreet(batch.world,{
    id:5,block:{index,name:'Waverly'},side,a,b,center:(a+b)/2,
    width:b-a-.026,grade:x=>26.5+x*.035,depth:10,seed:120,
    height:roofHeight(footprintRow(5,index,side),a,b),...extra
  })
  batch.finish()
  return {custom,root}
}

test('Waverly retains the restaurant, corner returns, and garage entrances',()=>{
  for(const args of [
    [0,-1,43.06,59.06],[0,-1,34.23,43.06,{driveway:0}],
    [0,1,55.66,69.27,{corner:{side:1}}],[0,1,55.66,69.27,{id:2}],
    [0,1,55.66,69.27,{block:{name:'Grant',index:0}}],[4,1,55.66,69.27]
  ]){
    const {custom,root}=draw(...args)
    assert.equal(custom,false)
    assert.equal(root.children.length,0)
  }
})

test('Surveyed Waverly facades fit their lots and keep signage off the roadway',()=>{
  let fences=0
  for(const [index,side,lo,hi,count] of [
    [0,-1,9.76,43.06,3],[0,-1,59.06,87.92,2],[0,1,9.76,87.92,6],
    [28,-1,9.76,87.92,2],[28,1,9.76,87.92,2]
  ]){
    let n=0
    for(const {a,b} of lotPlan(footprintRow(5,index,side),lo,hi)){
      const {root,custom}=draw(index,side,a,b)
      if(!custom)continue
      n++
      for(const child of root.children){
        if(child.isInstancedMesh){
          assert.ok(child.instanceMatrix.array.every(Number.isFinite))
          child.computeBoundingBox()
          assert.ok(child.boundingBox.max.z<3.66)
          assert.ok(child.boundingBox.max.x<(b-a)*.5+.11)
          assert.ok(child.boundingBox.min.x>-(b-a)*.5-.11)
        }else{
          for(const attribute of Object.values(child.geometry.attributes)){
            assert.ok(attribute.array.every(Number.isFinite))
          }
          child.geometry.computeBoundingBox()
          assert.ok(child.geometry.boundingBox.max.z<3.66)
        }
      }
      if(root.getObjectByName('Streetscape chinatownFence')){
        fences++
        assert.equal(index,0)
        assert.equal(side,1)
        assert.equal(a,55.66)
        assert.equal(b,69.27)
        assert.ok(root.getObjectByName('Streetscape chinatownLetters'))
      }
    }
    assert.equal(n,count)
  }
  assert.equal(fences,1)
})

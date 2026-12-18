import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial} from 'three'
import {footprintRow,lotPlan,roofHeight} from '../src/lot-plan.js'
import {sceneryBatch} from '../src/scenery-mesh.js'
import {chinatownStreet,pleasantFrontage} from '../src/chinatown-streets.js'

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

test('Taylor models keep the cafe on the east, garage on the west and long corner returns above Pleasant',()=>{
  for(const [index,side,a,b,corner,letters] of [
    [6,-1,9.76,29.6,-1,true],
    [6,1,15.52,24.83,0,false],
    [6,1,24.83,38.92,-1,false],
    [7,1,9.76,18.9,1,true]
  ]){
    const depth=corner&&side===1?25.7:9.49
    const extra={block:{index,name:'Taylor'},depth,
      corner:corner?{side:corner,grade:x=>26.5+.14*(depth/2+corner*x)}:null}
    const {custom,root}=draw(index,side,a,b,extra)
    assert.equal(custom,true)
    assert.equal(!!root.getObjectByName('Streetscape chinatownLetters'),letters)
    for(const child of root.children){
      if(child.isInstancedMesh)child.computeBoundingBox()
      else child.geometry.computeBoundingBox()
      const bb=child.boundingBox??child.geometry.boundingBox
      assert.ok(bb.max.z<3.66&&bb.min.z>=-depth-.32)
      assert.ok(bb.min.y>23&&bb.max.y<44)
    }
    assert.equal(draw(index,side,a,b,{...extra,id:1}).custom,false)
  }
  assert.equal(draw(6,1,9.76,29.6,{block:{index:6,name:'Taylor'}}).custom,false)
})

test('Nob Hill Tower faces the uphill approach and ends before the next Jones lot',()=>{
  for(const dir of [-1,1]){
    const root=new Group(),mat=new MeshBasicMaterial()
    const batch=sceneryBatch(root,new Proxy({},{get:()=>mat}))
    pleasantFrontage(batch.world,dir)
    batch.finish()
    const trim=root.getObjectByName('Streetscape trim')
    trim.computeBoundingBox()
    const {min,max}=trim.boundingBox
    assert.ok(min.x>=(dir<0?-23.66:-10.42)&&max.x<=10.42)
    assert.ok(max.z<3.66)
    assert.equal(max.y>40,dir<0)
    assert.equal(!!root.getObjectByName('Streetscape chinatownLetters'),dir<0)
  }
})

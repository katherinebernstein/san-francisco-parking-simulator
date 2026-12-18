import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {chapterData} from '../src/destination.js'
import {createDistrict} from '../src/district.js'
import {stocktonBlock,replacesFront} from '../src/stockton.js'

const [data,extra,maps]=['union','district','neighborhoods'].map(name=>JSON.parse(
  readFileSync(new URL('../public/data/'+name+'.json',import.meta.url))))
const road=createDistrict(data,extra,chapterData(1,maps)),b=road.blocks
function build(i){
  const g=new Group()
  stocktonBlock(g,road,b[i],{})
  return g
}
const union=build(9),south=build(14),square=build(19)
const near=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' ≠ '+b)

test('Union and the two Stockton faces replace just their lots and returns',()=>{
  for(const [i,side,end,count] of [[9,-1,0,15],[9,1,0,15],[14,-1,0,10],[19,-1,0,10],
    [12,-1,0,3],[18,1,0,4],[15,1,0,2],[20,1,1,2]]){
    const street=b[i],n=street.vertical?10:15
    for(let j=0;j<n;j++)assert.equal(replacesFront(i,side,j,n),end?j>=n-count:j<count)
    if(i!==9)assert.equal(replacesFront(i,-side,0,n),false)
  }
  for(const root of [union,south,square]){
    assert.ok(root.children.length<=12)
    for(const mesh of root.children){
      assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
      if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    }
    assert.ok(root.getObjectByName('Streetscape stockton'))
  }
  near(new Box3().setFromObject(south).max.x,441+35.4)
  near(new Box3().setFromObject(square).max.x,441+10+4*127/15)
})

test('the 1927 lodge and the pizzeria sit on opposite corners facing Joe’s',()=>{
  const trim=union.getObjectByName('Streetscape trim')
  function roof(x,z){
    const ray=new Raycaster(new Vector3(x,50,z),new Vector3(0,-1,0))
    return ray.intersectObject(trim)[0]?.point.y
  }
  const ground=b[9].y(0)+.154
  near(roof(464,-18)-ground,.32+14.5565)
  near(roof(461,16)-ground,.14+11.7795)
  assert.equal(roof(450,0),undefined)
  // No detached window stacks at the sidewalk mouths of the five alleys.
  for(const [x,z] of [[31,10],[74,10],[74,-11],[108,-11],[116,-9.8]])
    assert.equal(roof(441+x,z),undefined)
})

test('garage doors on Union and Filbert stay entirely within distinct curb cuts',()=>{
  for(const [root,index,expected] of [[union,9,10],[square,18,1]]){
    const trim=root.getObjectByName('Streetscape trim'),used=new Set()
    for(let i=0;i<trim.count;i++){
      const m=trim.instanceMatrix.array.subarray(i*16,i*16+16)
      if(Math.abs(m[5]-2.303)>.0001)continue
      const {x,z}=b[index].local({x:m[12],z:m[14]})
      const radius=Math.abs(m[0])/2
      assert.ok(radius>1)
      const {zones}=b[index].sides.find(s=>s.side===Math.sign(z))
      const cut=zones.find(c=>c.kind==='driveway'&&x-radius>=c.x0-.001&&x+radius<=c.x1+.001)
      assert.ok(cut&&!used.has(cut))
      used.add(cut)
    }
    assert.equal(used.size,expected)
  }
})

test('alley returns stand clear of the solid ground-floor ends when looking uphill',()=>{
  for(const at of [37.68,76.43]){
    const ray=new Raycaster(new Vector3(441+at-.38,b[9].y(at)+1.67,-11.51),new Vector3(1,0,0))
    const hit=name=>ray.intersectObject(union.getObjectByName('Streetscape '+name))[0].distance
    near(hit('stone'),.38)
    assert.ok(hit('trim')-hit('stone')>.02)
  }
})

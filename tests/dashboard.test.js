import {test} from 'node:test'
import assert from 'node:assert/strict'

async function setup(t,assisted){
  const nodes=new Map()
  function element(id){
    if(!nodes.has(id))nodes.set(id,{style:{},append(){},setPointerCapture(){},classList:{toggle(){}}})
    return nodes.get(id)
  }
  globalThis.window=new EventTarget()
  globalThis.document={getElementById:element,querySelectorAll:()=>[],querySelector:element,createElement:()=>({})}
  t.after(()=>{delete globalThis.document;delete globalThis.window})
  const {dashboard}=await import('../src/dashboard.js')
  const player={gear:1,steer:0,cruise:10,time:1}
  const panel=dashboard({player:()=>player,layout(){},assisted:()=>assisted,cancelMotion(){player.cruise=0}})
  panel.setMode('drive',false)
  const pedals=gas=>{
    const input={steer:0,brake:0,gas}
    panel.input(input,player,1/60)
    player.time+=1/60
    return [input.gas,input.brake]
  }
  const down=(id,pointerId=1)=>element(id).onpointerdown({button:0,pointerId,currentTarget:element(id)})
  const end=(type='pointerup',pointerId=1)=>window.dispatchEvent(Object.assign(new Event(type),{pointerId}))
  return {player,panel,pedals,down,end}
}

for(const assisted of [true,false]){
  test('dashboard brake overrides held W through release with assist '+(assisted?'on':'off'),async t=>{
    const {player,panel,pedals,down,end}=await setup(t,assisted)
    panel.key('KeyW')
    assert.deepEqual(pedals(1),[1,0])
    down('brake')
    assert.equal(player.cruise,0)
    assert.deepEqual(pedals(1),[0,1])
    end()
    assert.deepEqual(pedals(1),[0,1])
    panel.key('KeyW') // fresh press before the next physics frame
    assert.deepEqual(pedals(1),[1,0])
  })
}

test('a second finger cannot gas through the brake or revive an interrupted pedal drag',async t=>{
  const {pedals,down,end}=await setup(t,false)
  down('gas',2)
  assert.deepEqual(pedals(0),[1,0])
  down('brake')
  down('gas',3)
  assert.deepEqual(pedals(0),[0,1])
  end('pointerup',2)
  assert.deepEqual(pedals(.75),[0,1])
  end('pointercancel')
  assert.deepEqual(pedals(.75),[0,1])
  assert.deepEqual(pedals(0),[0,1])
  assert.deepEqual(pedals(.75),[.75,0])
})

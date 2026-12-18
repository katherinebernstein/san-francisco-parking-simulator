import {test} from 'node:test'
import assert from 'node:assert/strict'
import {presentStreet} from '../src/loading.js'

function display(t){
  const events=[]
  const tab=new EventTarget()
  tab.hidden=false
  globalThis.document=tab
  globalThis.requestAnimationFrame=callback=>setImmediate(()=>{events.push('frame');callback()})
  t.after(()=>{delete globalThis.document;delete globalThis.requestAnimationFrame})
  const gl={
    SYNC_GPU_COMMANDS_COMPLETE:1,TIMEOUT_EXPIRED:2,WAIT_FAILED:3,
    fenceSync:()=>({pending:true}),
    flush(){},
    clientWaitSync(sync){
      if(sync.pending){sync.pending=false;return this.TIMEOUT_EXPIRED}
      events.push('gpu')
      return 4
    },
    deleteSync(){},
    isContextLost:()=>false
  }
  let dirty=false
  const view={
    driving:true,
    render(){dirty=false;events.push('render')},
    needsRedraw:()=>dirty,
    reveal(){events.push('reveal')}
  }
  return {gl,tab,events,view,resize(){dirty=true}}
}

test('a drive waits for GPU completion and a visible paint before it can announce arrival',async t=>{
  const {gl,tab,events,view}=display(t)
  tab.hidden=true
  view.reveal=()=>{
    events.push('reveal')
    setImmediate(()=>{tab.hidden=false;events.push('visible');tab.dispatchEvent(new Event('visibilitychange'))})
  }
  await presentStreet(gl,view)
  assert.deepEqual(events,['render','frame','frame','gpu','reveal','visible','frame','frame'])
})

test('a resize as the loading overlay closes requires a fresh scene and another paint',async t=>{
  const {gl,events,view,resize}=display(t)
  view.reveal=()=>{events.push('reveal');setImmediate(resize)}
  await presentStreet(gl,view)
  assert.deepEqual(events.filter(event=>event!=='frame'),['render','gpu','reveal','render','gpu'])
  assert.deepEqual(events.slice(-3),['gpu','frame','frame'])
})

test('a lost WebGL context never reveals an empty street',async t=>{
  const {gl,events,view}=display(t)
  gl.isContextLost=()=>true
  await assert.rejects(presentStreet(gl,view),/graphics connection/)
  assert.ok(!events.includes('reveal'))
})

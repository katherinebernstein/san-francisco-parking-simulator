import { clamp,wheelDegrees } from './drive.js'
import { distanceLabel } from './sensors.js'

const $=id=>document.getElementById(id)
const all=q=>[...document.querySelectorAll(q)]
const press=(id,value)=>{
  const el=$(id)
  if(el.getAttribute('aria-pressed')!==String(value))el.setAttribute('aria-pressed',String(value))
}
const write=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text}
const mirrors=all('[data-mirror]'),lights=all('[data-zone]'),commits=all('.commit')
const tips={wheel:'Drag to steer · C to straighten',shift:'Shift · S + R',exit:'Get out · X',dash:'Dash · ↓',compass:'North up / Heading up · N',sign:'Read nearby sign · F',signalL:'Signal left · Q',signalR:'Signal right · E'}
const shortcutLabels={
  signalL:'Q',signalR:'E',turnL:'A',wheel:'C',turnR:'D',
  brake:'S',gas:'W',shiftKeys:'S + R',dash:'↓',sign:'F',exit:'X',
  frontView:'1',curbView:'2',rearView:'3',enter:'X'
}
function addShortcut(control,label){
  const key=document.createElement('kbd')
  key.textContent=label
  if(control.tagName==='BUTTON'){
    key.setAttribute('aria-hidden','true')
    if(!label.includes('+'))control.setAttribute('aria-keyshortcuts',label.replace(' / ',' ').replace('↓','ArrowDown').replace('↑','ArrowUp'))
    else control.setAttribute('aria-description','Hold '+label+' to finish parking')
  }
  control.append(key)
}
export function dashboard(actions){
  let enabled=false,expanded='',current='',pedal=null,turn=0,steer=null,hold=false
  let brakePointer=null,waitForRelease=false
  let lastTap=0,steerUntil=0,drag=null,walkDrag=null,mode='',active=false
  const canvas=$('street')
  let selectedSign=null
  for(const [id,label] of Object.entries(shortcutLabels))addShortcut($(id),label)
  for(const button of commits)addShortcut(button,'S + Space')
  function shortcuts(){
    const shift=actions.assisted()?'R':'S + R'
    const park=actions.assisted()?'Space':'S + Space'
    tips.shift='Shift · '+shift
    $('shiftKeys').querySelector('kbd').textContent=shift
    for(const id of ['drive','reverse'])$(id).title='Shift at a stop · '+shift
    for(const button of commits){
      button.querySelector('kbd').textContent=park
      button.title='Finish at a stop · Hold '+park
      button.setAttribute('aria-description',button.title)
    }
  }
  function mirrorLayout(){
    if(!active)return null
    const rects={}
    for(const el of mirrors){
      const kind=el.dataset.mirror
      const big=expanded===kind
      press(el.id,big)
      const {left,top,width,height}=el.getBoundingClientRect()
      rects[kind]={left,top,width,height,big}
    }
    return rects
  }
  function expand(kind){
    if(expanded===kind)return
    expanded=kind
    actions.layout()
  }
  for(const el of mirrors){
    const key=el.dataset.mirror
    el.id=key+'Mirror'
    el.onclick=()=>expand(expanded===key?'':key)
  }
  function clear(){
    expanded=current='';turn=0;steer=null;hold=false;lastTap=steerUntil=0
    pedal=drag=walkDrag=brakePointer=null;waitForRelease=false
  }
  function stop(){
    if(drag?.kind==='gas')drag=null
    pedal=null;hold=true;lastTap=0;waitForRelease=true;actions.cancelMotion()
  }
  function setMode(phase,demo){
    mode=phase
    active=phase==='drive'
    enabled=active&&!demo
    expanded=current='';turn=0;drag=walkDrag=brakePointer=null;pedal=null;lastTap=0
    if(!active)hold=true
    $('tip').hidden=$('lookLeft').hidden=true
    canvas.style.cursor=''
    document.querySelector('main').classList.toggle('driving',enabled||phase==='walk')
    $('deck').hidden=!enabled
    $('walk').hidden=phase!=='walk'
    $('mirrors').hidden=$('sensors').hidden=!active
    for(const el of mirrors)el.disabled=demo
    if(phase==='walk')walkInfo()
    actions.layout()
  }
  function walkInfo(){
    const p=actions.player()
    const near=actions.curbInfo()
    write('clearance','Curb · '+near+' · '+angle(p.steer))
  }
  function activate(id,sign=null){
    if(!enabled&&!(mode==='walk'&&id==='sign'))return
    $('tip').hidden=true
    if(id==='compass'){actions.toggleOrientation();return}
    if(id==='dash'||id==='sign'){
      current=current===id?'':id
      selectedSign=sign
      if(current==='sign')actions.cancelMotion()
      expand('')
      return
    }
    current=''
    if(id==='shift'||id==='drive'||id==='reverse'){
      if(actions.shift(id==='shift'?-actions.player().gear:id==='drive'?1:-1))stop()
    }else if(id==='signalL'||id==='signalR')actions.signal(id==='signalR'?1:-1)
    else if(id==='exit')actions.exit()
    else if(id==='wheel')steer=0
  }
  for(const id of ['signalL','signalR','drive','reverse','dash','sign','exit'])$(id).onclick=()=>activate(id)
  for(const el of commits)el.onclick=()=>actions.park()
  $('enter').onclick=()=>actions.enter()
  $('lookLeft').onclick=()=>{current=current==='left'?'':'left'}
  for(const name of ['front','curb','rear'])$(name+'View').onclick=()=>actions.view(name)
  function startDrag(e,kind){
    drag={id:e.pointerId,x:e.clientX,initial:actions.player().steer/.625,kind,moved:false}
    e.currentTarget.setPointerCapture(e.pointerId)
    $('tip').hidden=true
  }
  function move(e){
    if(drag?.id!==e.pointerId)return
    const delta=e.clientX-drag.x
    if(Math.abs(delta)>(drag.kind==='gas'?10:3))drag.moved=true
    if(drag.moved)steer=clamp(drag.initial+delta/clamp(innerWidth*.12,65,180),-1,1)
  }
  function end(e){
    if(brakePointer===e.pointerId)brakePointer=null
    if(drag?.id===e.pointerId){
      if(drag.kind==='wheel'&&!drag.moved&&e.type==='pointerup')steer=0
      drag=null
    }
    if(pedal===e.pointerId){
      pedal=null
      if(e.type!=='pointerup')stop()
    }
    if(turn&&e.pointerId===turn.id){
      if(e.type==='pointerup'&&actions.player().time-turn.time<.17)tapSteer(turn.initial,turn.side)
      turn=0
    }
    if(walkDrag?.id===e.pointerId)walkDrag=null
  }
  window.addEventListener('pointermove',move)
  window.addEventListener('pointerup',end)
  window.addEventListener('pointercancel',end)
  function startGas(e){
    if(!enabled||brakePointer!==null)return
    waitForRelease=false
    if(current==='sign')current=''
    hold=true
    const p=actions.player()
    lastTap=p.time+(actions.assisted()?.035:p.gear===1?.25:.49)
    if(e){pedal=e.pointerId;startDrag(e,'gas')}
  }
  $('gas').onpointerdown=e=>{if(!e.button)startGas(e)}
  $('gas').onclick=e=>{if(e.detail===0)startGas()}
  $('brake').onpointerdown=e=>{
    if(e.button||!enabled)return
    brakePointer=e.pointerId
    e.currentTarget.setPointerCapture(e.pointerId)
    stop()
  }
  $('brake').onclick=e=>{if(e.detail===0)stop()}
  $('wheel').onpointerdown=e=>{if(!e.button)startDrag(e,'wheel')}
  $('wheel').onclick=e=>{if(e.detail===0)activate('wheel')}
  function tapSteer(initial,side){
    steer=clamp(initial+.2*side,-1,1)
    // A quick pointer tap can land between two physics steps. Give the
    // wheel time to reach the requested angle before treating it as released.
    steerUntil=actions.player().time+.14
  }
  for(const side of [-1,1]){
    const button=$(side<0?'turnL':'turnR')
    button.onpointerdown=e=>{
      if(e.button||!enabled)return
      const p=actions.player()
      turn={side,time:p.time,initial:steer??p.steer/.625,id:e.pointerId}
      steer=turn.initial
      button.setPointerCapture(e.pointerId)
    }
    button.onclick=e=>{if(e.detail===0)tapSteer(steer??actions.player().steer/.625,side)}
  }
  function target(e){
    const rect=canvas.getBoundingClientRect()
    return actions.hit((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2,rect.height)
  }
  function onCanvas(e){
    if(e.button)return true
    if(current==='sign'){activate('sign');canvas.style.cursor='grab';return true}
    if(mode==='walk'){
      const sign=target(e)
      if(sign){activate('sign',sign);return true}
      walkDrag={id:e.pointerId,x:e.clientX,y:e.clientY}
      canvas.setPointerCapture(e.pointerId)
      return true
    }
    if(!enabled)return false
    if(expanded){expand('');return true}
    const where=target(e)
    if(where==='wheel')startDrag(e,'wheel')
    else if(typeof where==='object')activate('sign',where)
    else if(where)activate(where)
    else current=''
    return !!where
  }
  function hover(e){
    if(walkDrag?.id===e.pointerId){
      actions.orbit((walkDrag.x-e.clientX)*.009,(e.clientY-walkDrag.y)*.006)
      walkDrag.x=e.clientX;walkDrag.y=e.clientY
      return
    }
    if((!enabled&&mode!=='walk')||drag||e.buttons){$('tip').hidden=true;return}
    if(current==='sign'){canvas.style.cursor='zoom-out';$('tip').hidden=true;return}
    const where=target(e)
    canvas.style.cursor=where==='wheel'?'ew-resize':where?'pointer':'grab'
    const tip=$('tip')
    tip.hidden=!where
    if(where){
      tip.textContent=typeof where==='object'?(where.stack?'Read all '+(where.boards.length===4?'four':'three')+' signs':'Read sign'):tips[where]
      tip.style.left=Math.max(4,Math.min(innerWidth-220,e.clientX+12))+'px'
      tip.style.top=Math.max(0,e.clientY-35)+'px'
    }
  }
  canvas.onpointerleave=()=>{$('tip').hidden=true}
  function key(code){
    if(code==='KeyW'&&brakePointer===null)waitForRelease=false
    if(['KeyW','KeyS'].includes(code)){hold=false;pedal=null;lastTap=0}
    if(['KeyA','KeyD'].includes(code)){turn=0;steer=null}
    if(code==='KeyC')activate('wheel')
    if(code.startsWith('Arrow')||code==='KeyV'||code==='KeyF'||code==='KeyW'&&current==='sign')current=''
  }
  function input(input,p,dt){
    if(!enabled)return
    if(input.steer){steer=null;turn=0}
    // Stop and hold takes priority over an already depressed accelerator,
    // including W and the controller trigger. Require a fresh press to go.
    if(!input.gas)waitForRelease=false
    if(brakePointer!==null||waitForRelease&&input.gas){
      waitForRelease=true
      hold=true
      input.brake=1
      input.gas=0
    }else if(input.gas||input.brake){hold=false;lastTap=0;pedal=null}
    if(turn)steer=clamp(steer+turn.side*1.9*dt,-1,1)
    // A released pointer is no longer steering at road speed. Retain
    // the angle for deliberate nudges, stopped wheel changes and reverse.
    const straightening=steer===0&&Math.abs(p.steer)>.001
    const draggingWheel=drag&&(drag.kind==='wheel'||drag.moved)
    if(p.gear===1&&actions.assisted()&&!turn&&!draggingWheel&&!straightening&&p.time>=steerUntil&&(p.cruise||p.v>1.15))steer=null
    if(steer!==null){
      input.steer=steer
      input.driverSteering=true
      input.lockSteer=true
    }
    if(pedal!==null||p.time<lastTap){
      // A sustained pedal press has the same speed range as W.
      input.gas=1
    }else if(hold&&!actions.assisted())input.brake=1
  }
  function angle(a){
    const n=wheelDegrees(a)
    return n?Math.abs(n)+'° '+(n<0?'left':'right'):'Straight'
  }
  function update(p,state,sensor,demo){
    if(mode==='knock'&&!demo){
      $('lookLeft').hidden=!state.neighbor
      write('lookLeft',current==='left'?'Look ahead':'←  Look left')
    }
    if(!active)return
    const level=sensor.lights[sensor.zone]||0
    for(const light of lights){
      const value=String(sensor.lights[light.dataset.zone]||0)
      if(light.dataset.level!==value)light.dataset.level=value
    }
    const gauge=$('sensors')
    gauge.classList.toggle('alert',!!sensor.beep)
    if(gauge.dataset.level!==String(level))gauge.dataset.level=level
    write('gap',sensor.zone?distanceLabel(sensor.gap):'Clear')
    write('other',sensor.other)
    write('zone',sensor.incoming?'Rear traffic':sensor.zone||'Sensors')
    if(!enabled)return
    const still=Math.abs(p.v)<.02
    $('exit').disabled=!still
    for(const btn of commits)btn.disabled=!still
    write('stopHint',still?'Stopped':'Stop to park')
    write('steerStatus','Steer · '+angle(p.steer))
    const pressed=p.brake>.1&&!p.gas
    const speed=(p.gear<0?'R':'D')+' · '+Math.abs(p.v*2.237).toFixed(1)+' mph'
    write('hold',!still?speed:pressed?'Brake hold':'Pedals')
    $('hold').classList.toggle('engaged',pressed&&still)
    $('wheel').firstElementChild.style.transform='rotate('+p.steer*130+'deg)'
    press('drive',p.gear>0);press('reverse',p.gear<0)
    press('brake',pressed);press('gas',p.gas>.03)
    press('signalL',p.signal<0);press('signalR',p.signal>0)
    press('sign',!!state.zoom);press('dash',!!state.dashZoom)
  }
  return {clear,shortcuts,setMode,input,update,mirrorLayout,onCanvas,hover,key,stop,expand,look:()=>current,
    readSign:sign=>activate('sign',sign),get selectedSign(){return current==='sign'?selectedSign:null},
    closeLook(){current='';expand('')}}
}

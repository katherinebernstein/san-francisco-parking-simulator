import {createTour} from './tour.js'
import {tourMenu} from './tour-menu.js'
import * as T from 'three'
import {clamp,spawn,drive,center,crashReport,halfLength,setSignal,neighborKnocks} from './drive.js'
import {parkingReplay} from './replay.js'
import {assistPedals,resetPedals} from './assist.js'
import {createDistrict} from './district.js'
import {chapters,chapterData,checkArrival} from './destination.js'
import {dashboardTime,clock,stayMinutes,wallTime} from './schedule.js'
import {createTraffic} from './traffic.js'
import {turnGuide,centerLane,travelLane} from './junctions.js'
import {navigation} from './navigation.js'
import {fleet} from './fleet.js'
import {curbView} from './curb-view.js'
import {nearbySign} from './signs.js'
import {sense} from './sensors.js'
import {dashboard} from './dashboard.js'
import {buildStreet,baseArtJobs,districtArtJobs} from './scene.js'
import {streetLoader,afterPaint,presentStreet} from './loading.js'
import {makeCar} from './cabin.js'
import {makeSound} from './audio.js'
import {asset} from './asset.js'
import {parkingPaper} from './report.js'
import {openPause,updatePause,capturePause} from './pause.js'
import './style.css'
import './controls.css'
import './post.css'
import './report.css'
import './titles/title.js'
const $=q=>document.querySelector(q)
const show=(s,on)=>$(s).hidden=!on
const loading=streetLoader()
const radioButton=$('#radio')
const sound=makeSound(({muted,playing,available})=>{
  document.querySelectorAll('.sound').forEach(el=>{
    el.textContent=muted?'Sound off':'Sound on'
    el.setAttribute('aria-pressed',String(!muted))
  })
  radioButton.hidden=!available||muted
  radioButton.setAttribute('aria-pressed',String(playing))
  radioButton.querySelector('b').textContent=playing?'One More Block':'Play radio'
  radioButton.title=playing?'Turn off title music · Keep street sounds':'Turn on title music · One More Block'
  radioButton.setAttribute('aria-label',radioButton.title)
})
document.addEventListener('visibilitychange',sound.visibility)
radioButton.onclick=sound.toggleRadio
const state={outside:false,neighbor:false,yaw:-.14,pitch:-.104,zoom:false,message:'we got a table',notice:''}
const mapPreference='sf-parking.gps-heading-up'
try{state.headingUp=localStorage.getItem(mapPreference)==='true'}catch{state.headingUp=false}
function toggleOrientation(){
  state.headingUp=!state.headingUp
  try{localStorage.setItem(mapPreference,String(state.headingUp))}catch{/* Session only */}
}
let traffic,guide,renderNavigation,populate,drawFleet,visibility,replay
let p,road,renderer,driver,drawCurb,phase='title',was='title',automatic=false,modeTime=0,parkHold=0,captionUntil=0,noticeUntil=0,notice='',isReady=false,elapsed=0,shouldDraw=true
let drag=null,lookX=0,lookY=0,started=false,verdict,beepAt=0,sigAt=0,cutTime=null,idle=0
const keys=new Set(), down=k=>keys.has(k),view=$('#street'),chapter=$('#chapter')
const mirrorKeys={ArrowLeft:'left',KeyV:'middle',ArrowRight:'right'}
let destination=chapters[0]
function chapterCard(){
  $('#photoCredit').hidden=destination.id!==3
  $('#chapter .route').textContent=String(destination.id).padStart(2,'0')
  $('#area').textContent=destination.neighborhood.toUpperCase()
  $('#chapterName').textContent=destination.chapter
  $('#restaurant').textContent=destination.name
  $('#address').textContent=destination.address
  $('#localTime').textContent=' · '+clock(destination.offset)
  $('#destinationInfo span').textContent=destination.name
}
let assisted=true,mapOpen=true
const lesson=$('#firstDrive'),learned='sf-parking.assist-intro'
let firstDrive=true
try{firstDrive=localStorage.getItem(learned)!=='seen'}catch{}
function dismissTip(){
  lesson.hidden=true
  firstDrive=false
  try{localStorage.setItem(learned,'seen')}catch{}
}
lesson.querySelector('button').onclick=dismissTip
const assistPreference='sf-parking.driving-assist'
try{assisted=localStorage.getItem(assistPreference)!=='false'}catch{/* Use the default. */}
const assistButtons=document.querySelectorAll('.assist')
const assistStatus=$('#assistStatus'),cruiseLabel=$('#cruiseLabel')
const curbMonitor=$('#curbMonitor'),curbCanvas=$('#curbViewMap'),mapToggle=$('#toggleMap')
const cruiseButtons=[...document.querySelectorAll('[data-speed]')]
mapToggle.onclick=()=>{
  mapOpen=!mapOpen
  mapToggle.setAttribute('aria-expanded',mapOpen)
  curbCanvas.hidden=!mapOpen
}
function cancelCruise(){
  p.cruise=0
  resetPedals(p)
}
function cruise(mph){
  if(phase!=='drive'||automatic||!assisted||p.gear!==1)return
  if(p.cruise===mph){cancelCruise();return}
  if(!guide.locked&&!travelLane(road,p)){caption('Line up in a travel lane to cruise.',2);return}
  resetPedals(p)
  p.parking=null;p.curbSteerTime=0
  p.cruise=mph
  noticeUntil=0
}
for(const button of cruiseButtons)button.onclick=()=>cruise(+button.dataset.speed)
function instruments(pos){
  const driving=phase==='drive'&&!automatic
  const focused=state.zoom||state.dashZoom
  const walking=phase==='walk'
  if(driving&&firstDrive&&assisted&&started&&!lesson.hidden)dismissTip()
  lesson.hidden=!(driving&&firstDrive&&assisted&&!started&&!focused&&!p.cruise&&p.gear===1)
  const reading=!!state.zoom&&(phase==='drive'||walking)
  show('#signTime',reading)
  if(reading){
    const time=state.zoom.kind==='bakery'?state.zoom.label:
      dashboardTime(wallTime(p))+' · Staying until '+clock(wallTime(p)+stayMinutes*60)
    if($('#signTime span').textContent!==time)$('#signTime span').textContent=time
  }
  if(driving){
    const status=!assisted?'You steer and brake':p.gear<0?'You steer in reverse':
      p.parking?'You steer to park':'Lane & turn guidance'
    if(assistStatus.textContent!==status)assistStatus.textContent=status
  }
  curbMonitor.hidden=!(driving||walking)||!!focused
  if(!curbMonitor.hidden){
    const feet=Math.round(road.walk(pos)*3.28084/5)*5
    const distance=feet.toLocaleString('en-US')+' ft walk'
    if($('#walkDistance').textContent!==distance)$('#walkDistance').textContent=distance
    curbCanvas.hidden=!mapOpen
    if(!curbCanvas.hidden)drawCurb(p)
  }
  const panel=$('#cruise')
  panel.hidden=!driving||!assisted||p.gear!==1||!!focused
  if(panel.hidden)return
  const label=p.cruise?'Cruise · '+p.cruise+' mph':'Cruise · Off'
  if(cruiseLabel.textContent!==label)cruiseLabel.textContent=label
  for(const button of cruiseButtons){
    const on=p.cruise===+button.dataset.speed
    if(button.getAttribute('aria-pressed')!==String(on))button.setAttribute('aria-pressed',on)
  }
  const tip=p.cruise?(p.gasTime?'Release to cruise':p.v<.02?'Waiting for traffic':'Brake to cancel'):
    p.gasTime?'Release Gas to stop':p.parking?'Tap Gas to inch':'Choose a speed (mph)'
  if($('#cruiseTip').textContent!==tip)$('#cruiseTip').textContent=tip
}
let sensor=sense(spawn()),lastBeep=-1,previousGear=1
const panel=dashboard({
  assisted:()=>assisted,cancelMotion:cancelCruise,toggleOrientation,
  player:()=>p,hit:(x,y,h)=>driver.hit(x,y,h),signal,shift:selectGear,layout:resize,
  exit:stepOutside,enter:backInside,park:commit,
  view:walkView,orbit:(dx,dy)=>{
    state.walk.azimuth+=dx
    state.walk.elevation=clamp(state.walk.elevation+dy,.42,1.43)
  },
  curbInfo:()=>road.frame(p).gaps.label
})
function caption(msg,duration=2){
  $('#caption').textContent=msg;captionUntil=elapsed+duration;show('#caption',!!msg)
}
function hint(msg,duration=2){noticeUntil=elapsed+duration;notice=msg}
function phaseTo(next){
  lesson.hidden=true
  phase=next;shouldDraw=true
  for(const [id,m] of Object.entries({start:'title',help:'help',finish:'finish'}))show('#'+id,m===phase)
  show('#tools',['drive','knock','walk'].includes(phase))
  show('#pickNeighborhood',tour.complete&&(phase==='drive'||phase==='walk'))
  show('#driveAssist',phase==='drive'&&!automatic)
  if(phase==='help')sound.pause()
  if(phase==='title'){menu.title();sound.init(true)}
  keys.clear();drag=null;parkHold=0;resetPedals(p)
  if(phase!=='drive')cancelCruise()
  curbMonitor.hidden=true;$('#cruise').hidden=true;$('#signTime').hidden=true
  show('#turns',false)
  chapter.hidden=true
  panel.setMode(next,automatic)
  // Resume at the street, before the dashboard in the Tab order. Hidden
  // buttons on the pause card otherwise leave Tab at the end of the page.
  if(isReady&&['drive','walk','knock'].includes(next))view.focus({preventScroll:true})
}
function placeCar(mode,demo){
  replay=demo?parkingReplay(road):null
  p=replay?.player??spawn(mode==='drive'?destination.startX:undefined)
  if(destination.origin)Object.assign(p,destination.origin,{brunch:destination.brunch,offset:destination.offset})
}
function reset(mode,demo){
  chapterCard()
  automatic=demo;elapsed=0;modeTime=0;started=false;sigAt=0;beepAt=0;parkHold=0;idle=0;cutTime=null
  $('#signTime').disabled=demo
  lookX=lookY=0;notice='';noticeUntil=0;caption('')
  Object.assign(state,{neighbor:false,outside:false,walk:null,yaw:-.14,pitch:-.104,zoom:false,dashZoom:false,message:'we got a table',notice:''})
  const seed=demo?42:Math.floor(Math.random()*4294967296)
  traffic=createTraffic(road,seed,replay)
  road.cars=traffic.cars
  drawFleet=populate(road.cars)
  guide.clear()
  panel.clear();sensor=sense(p,road.cars);lastBeep=-1;accum=0
  phaseTo(mode)
  if(mode==='drive'){
    sound.init()
    hint(demo?'Parking replay':assisted?'Pick a cruise speed or hold Gas':'Hold Gas or W to move',5)
    if(!demo){
      state.yaw=[0,-.52,-.56,-.56,-.82,.56][destination.id]
      state.pitch=[0,-.05,-.015,-.025,.045,.065][destination.id]
    }
  }
}
function announceArrival(pos){
  if(!checkArrival(p,pos,destination))return
  sound.play('arrival')
  caption('“You have arrived.”',2.55)
}
function help(){
  if(!isReady)return
  if(phase==='help'){resume();return}
  if(!['title','drive','knock','walk'].includes(phase))return
  was=phase;$('#heading').textContent=was==='title'?'Controls':'Paused';$('#resume').textContent=was==='title'?'Back':'Resume';show('#home',was!=='title')
  phaseTo('help');show('#caption',false)
  openPause(was,road.frame(p).block.name,destination.id>1?destination.neighborhood:center(p).x>155?'North Beach':'Russian Hill')
}
function resume(){phaseTo(was);if(phase!=='title')sound.init()}
function shift(){
  if(Math.abs(p.v)>.035||(!assisted&&!down('KeyS'))){hint(assisted?'Stop to shift':'Stop & hold S to shift');return}
  selectGear(-p.gear)
}
function selectGear(gear){
  if(phase!=='drive'||automatic)return false
  if(Math.abs(p.v)>.035){caption('Stop the car to change gears.',1.6);return false}
  if(p.gear!==gear)sound.play('shift')
  cancelCruise();p.gear=gear;p.hold=.35;hint(gear<0?'Reverse':'Drive',1.2)
  return true
}
function walkView(name){
  panel.closeLook()
  const {local,gaps}=road.frame(p)
  const curb=gaps.side*Math.sign(Math.cos(local.a)||1)
  const end=name==='front'?-1:1
  state.walk={azimuth:-curb*Math.PI/2,elevation:1.38,focus:name==='curb'?0:end*halfLength,curb}
}
function stepOutside(){
  if(phase!=='drive'||automatic||Math.abs(p.v)>=.02)return
  previousGear=p.gear;p.gear=p.gas=p.v=0;p.brake=1;setSignal(p,0)
  walkView('curb');state.outside=true;state.zoom=false
  caption('');sound.play('shift');phaseTo('walk')
}
function backInside(){
  if(phase!=='walk')return
  state.outside=false;state.walk=null
  p.gear=previousGear;p.hold=.42
  panel.stop();phaseTo('drive');sound.play('shift')
}
function commit(){
  if(!automatic&&['drive','walk'].includes(phase)&&Math.abs(p.v)<.02)finish(road.verdict(p,road.cars))
}
function finish(result){
  const knock=neighborKnocks(result,automatic)
  state.outside=!knock;state.walk=null;state.zoom=false;state.dashZoom=false
  verdict=result;p.v=p.gas=p.gear=0;modeTime=0;setSignal(p,0)
  state.message=result.success?'where did|you park?':'are you alive'
  state.notice='';noticeUntil=0;caption('');sound.update(p)
  phaseTo(knock?'knock':'wide')
  sound.play(result.success?'shift':'horn')
}
function resultCard(){
  const {kind,html}=parkingPaper(verdict,p,destination)
  $('#finish').dataset.kind=kind
  $('#paper').innerHTML=html
  menu.result(destination.id,verdict.success,automatic)
  $('#finish').scrollTop=0
  show('#caption',false);phaseTo('finish')
}
function timeline(dt){
  if(phase==='walk'){
    p.time+=dt
    traffic.step(p,dt)
    holdToPark(dt,down('Space'),assisted||down('KeyS'))
    return
  }
  const t=modeTime;modeTime+=dt
  if(phase==='knock'){
    if(t<1.14&&modeTime>=1.14){state.neighbor=true;sound.play('knock');caption('Two taps on the left window.',1.7)}
    if(!cutTime&&modeTime>2.44&&(state.yaw>1.03||modeTime>4.1)){
      // The last syllable ends at 1.30 s. Leave a beat, independent of
      // when the driver turned to look. Simulation time also covers no audio.
      const beat=1.65
      sound.play('leaving')
      cutTime={audio:sound.time+beat,sim:modeTime+beat}
      caption('“Are you leaving?”',beat)
    }
    if(cutTime&&(sound.time>=cutTime.audio||modeTime>=cutTime.sim)){
      caption('');state.neighbor=false;state.outside=true;modeTime=0;phaseTo('wide')
    }
  }else if(phase==='wide'&&modeTime>1.9)resultCard()
}
function pad(){
  const g=navigator.getGamepads?.()?.[0]
  if(!g?.connected)return null
  const a=i=>Math.abs(g.axes[i]||0)<.14?0:g.axes[i]
  const b=i=>g.buttons[i]?.value||0
  return {gas:b(7),brake:b(6),steer:a(0),look:a(2),pitch:a(3),park:b(0),shift:b(3),left:b(4),right:b(5)}
}
let prevPad={}
function controls(dt){
  const gp=pad()
  const input={steer:+down('KeyD')-down('KeyA')||gp?.steer||0,gas:down('KeyW')?1:gp?.gas||0,brake:down('KeyS')?1:gp?.brake||0}
  panel.input(input,p,dt)
  if(gp&&!automatic){
    if(gp.shift&&!prevPad.shift&&Math.abs(p.v)<.035&&(gp.brake||assisted))selectGear(-p.gear)
    if(gp.left&&!prevPad.left)signal(-1)
    if(gp.right&&!prevPad.right)signal(1)
    prevPad=gp
  }
  if(automatic){
    const gear=p.gear
    const action=replay.controls(dt)
    if(!action){finish(road.verdict(p,road.cars));return}
    if(gear!==p.gear)sound.play('shift')
    Object.assign(input,action)
  }
  if(!automatic){
    const cruising=p.cruise
    guide.update(p,input,assisted,dt)
    if(cruising&&p.parking)hint('Cruise off · Tap Gas to inch forward',3)
  }
  if(assisted&&!automatic){
    if(p.cruise&&(panel.look()==='sign'||down('KeyF')))cancelCruise()
    if(panel.look()==='sign')input.gas=0
    if(p.cruise&&!input.gas)input.limit=guide.cruiseLimit(p)
    centerLane(road,p,input)
    assistPedals(p,input,dt)
  }
  if(input.gas&&!started){started=true;if(!automatic)noticeUntil=0}
  if(!started)input.brake=1
  const t=p.time
  const event=drive(p,input,dt,road)
  if(event==='crash'||event==='trafficCrash'){
    finish(crashReport(road.frame(p).block.label,event==='trafficCrash'));return
  }
  traffic.step(p,dt)
  if(event==='oneWay')hint('One way · Do not enter')
  if(event==='end')hint('Detour · Reverse to the turn')
  if(event==='car'||event==='traffic'){sound.play('horn');hint('Bumper tap')}
  if(event==='curb'){sound.play('curb',false,.5+.5*Math.min(1,p.touch.speed/2));hint('Against the curb')}
  const pos=center(p)
  if(!automatic)announceArrival(pos)
  if(t<3.2&&p.time>=3.2)sound.play('message')
  if(automatic&&t<5.05&&p.time>=5.05)sound.play('passby')
  for(const car of road.cars){
    if(car.parked||car.speed<2)continue
    const dist=Math.hypot(car.x-p.x,car.z-p.z)
    if(!car.audible&&dist<9){sound.play('passby');car.audible=true}
    if(dist>16)car.audible=false
  }
  if(destination.id===1&&!p.heardBell&&Math.abs(pos.x-147)<26){p.heardBell=true;sound.play('bell')}
  const num=Math.min(3,Math.floor(p.time/45))
  if(num>Math.floor(t/45))sound.play('message')
  state.message=p.brunch?['we got a table','ordered coffee','are you alive','your eggs|are here'][num]:['we got a table','ordered apps','are you alive','we’re splitting|your entrée'][num]
  if(p.signal&&p.time>=sigAt){sound.play('signal');sigAt=p.time+.78}
  if(p.signal&&Math.abs(p.v)<.5&&road.cars.some(car=>!car.parked&&Math.hypot(car.x-p.x,car.z-p.z)<10)){idle+=dt;if(idle>6&&p.honks<3){p.honks++;idle=0;sound.play('horn')}}
  sensor=sense(p,road.cars)
  if(!sensor.beep)beepAt=0
  else if(p.time>=Math.max(lastBeep+.135,Math.min(beepAt,lastBeep+sensor.beep))){
    sound.play('proximity');lastBeep=p.time;beepAt=p.time+sensor.beep
  }
  if(!automatic)holdToPark(dt,down('Space')||gp?.park,input.brake)
}
function holdToPark(dt,requested,braking){
  if(!requested){parkHold=0;return}
  if(!braking||Math.abs(p.v)>=.02){parkHold=0;hint(assisted?'Stop to park':'Stop & hold S to park');return}
  parkHold+=dt
  hint('Parking…',.25)
  if(parkHold>.48)commit()
}
function chooseRoute(dir){
  setSignal(p,dir);sigAt=p.time
}
function signal(dir){
  if(automatic)return
  if(guide.signal(p,dir,assisted))sigAt=p.time
  else committedRoute()
}
function committedRoute(){
  caption('Following '+guide.choice.lane.block.label+' through this intersection.',1.6)
}
function gaze(dt){
  let yaw=-.14,pitch=phase==='drive'?-.18:-.104,zoom=false
  const g=pad()
  const look=panel.look()
  state.dashZoom=false
  if(down('ArrowUp')){yaw=0;pitch=-.042}
  else if(drag){yaw+=lookX;pitch+=lookY}
  else if(down('ArrowLeft')||look==='left'){yaw=state.neighbor?1.59:.865;pitch=state.neighbor?-.112:-.18}
  else if(down('ArrowRight')){yaw=-1.094;pitch=-.168}
  else if(look==='dash'||down('ArrowDown')){yaw=-.66;pitch=-.42;state.dashZoom=true}
  else if((automatic||assisted)&&p.gear===-1&&phase==='drive'){yaw=-.517;pitch=-.28}
  else if(g){yaw-=g.look*1.72;pitch-=g.pitch*.42}
  else if((assisted||!started)&&!automatic&&phase==='drive'&&p.gear===1){
    const pos=center(p),focus=destination.lot??destination.door,dx=focus.x-pos.x,dz=focus.z-pos.z
    const c=Math.cos(p.a),s=Math.sin(p.a)
    const forward=dx*c+dz*s,side=dz*c-dx*s
    if(Math.abs(side)<14&&Math.abs(side)>3&&(!started||elapsed<8)){
      const glance=clamp(Math.min((25-forward)/12,(forward+3)/7),0,1)
      const look=[0,.64,.59,.56,.82,.56][destination.id]
      yaw+=(-look*Math.sign(side)-yaw)*glance
      pitch+=[0,.175,.175,.175,.225,.245][destination.id]*glance
    }
  }
  if(phase==='drive'||phase==='walk'){
    const pos=center(p)
    const c=Math.cos(p.a),s=Math.sin(p.a)
    const next=replay?.sign??panel.selectedSign??nearbySign(road,p)
    const distance=next?Math.hypot(next.x-pos.x,next.z-pos.z):Infinity
    $('#sign').classList.toggle('nearby',!!next)
    if(down('KeyF')||look==='sign'||replay?.sign){
      const why=!next||distance>30?'Pull closer to a parking sign.':Math.abs(p.v)>2.4?'Slow down to read a sign.':''
      if(why){
        if(look==='sign'&&(!next||distance>30||!assisted)){caption(why,1.7);panel.closeLook()}
        else hint(why,.4)
      }else{
        const dx=next.x-pos.x,dz=next.z-pos.z
        yaw=clamp(Math.atan2(dx*s-dz*c,dx*c+dz*s),-1.64,1.5)
        pitch=Math.atan2(.5,distance)
        zoom=next
      }
    }
  }
  const smooth=1-Math.exp(-dt*10)
  state.yaw+=(clamp(yaw,-1.73,1.73)-state.yaw)*smooth
  state.pitch+=(clamp(pitch,-.52,.325)-state.pitch)*smooth
  state.zoom=zoom
  state.notice=elapsed<noticeUntil?notice:''
}
function draw(force=false){
  state.assist=assisted&&!automatic
  state.title=phase==='title'||phase==='help'&&was==='title'
  chapter.hidden=phase!=='drive'||automatic||p.gear!==1||!!state.zoom||state.dashZoom||elapsed>10||started&&elapsed>4
  const pos=center(p),{block}=road.frame(p),streetName=block.label
  if(visibility(pos))renderer.shadowMap.needsUpdate=true
  drawFleet(p)
  renderNavigation(p,assisted,phase==='drive'&&!automatic&&!state.zoom&&(elapsed>2.65||started))
  instruments(pos)
  panel.update(p,state,sensor,automatic)
  const label=state.zoom?state.zoom.label:
    state.outside?'Exterior view of the car on '+streetName:
    state.neighbor&&state.yaw>1.03?'A neighbor holding keys at the driver’s window':
    p.gear===-1?'Reversing on '+streetName+' with backup camera':
    state.title?'San Francisco seen through the windshield':"Driver's view on "+streetName+" in San Francisco"
  if(view.getAttribute('aria-label')!==label)view.setAttribute('aria-label',label)
  driver.update(p,state,block)
  if(phase==='help')capturePause(renderer,driver)
  driver.render(renderer,force)
}
let prev=0,accum=0
function tick(ms){
  requestAnimationFrame(tick)
  const dt=Math.min(.1,(ms-prev)/1000||.0167);prev=ms
  if(!isReady||menu.visible)return
  if(phase==='help')updatePause(ms)
  if(!['drive','knock','wide','walk'].includes(phase)){if(shouldDraw)draw(true);shouldDraw=false;return}
  elapsed+=dt;accum+=dt
  while(accum>=1/60){if(phase==='drive')controls(1/60);else timeline(1/60);accum-=1/60}
  if(elapsed>captionUntil)show('#caption',false)
  gaze(dt);sound.update(p);draw(shouldDraw);shouldDraw=false
}
function resize(){
  if(!driver)return
  const w=view.clientWidth,h=Math.max(1,view.clientHeight)
  const ratio=Math.min(devicePixelRatio,1.65,1980/w)
  if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
  if(view.width!==Math.floor(w*renderer.getPixelRatio())||view.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
  driver.resize(w/h);driver.mirrors(panel.mirrorLayout(),w,h,ratio);shouldDraw=true
}
let data,extra,art,neighborhoods,scene,cube
let storage
try{storage=window.localStorage}catch{/* Session only. */}
const tour=createTour({storage,first:Number(new URLSearchParams(location.search).get('chapter'))})
const menu=tourMenu(tour,driveChapter)
$('#pickNeighborhood').onclick=()=>{
  if(!isReady||!tour.complete||menu.visible)return
  // Release held controls and the enlarged mirror together. A cancelled
  // trip to the map should leave the brake engaged, even on a steep hill.
  keys.clear();drag=null;parkHold=0
  panel.closeLook();panel.clear();panel.stop()
  sound.pause()
  menu.open()
}
$('#neighborhoods').addEventListener('close',()=>{
  if(!isReady||menu.visible||!['drive','walk'].includes(phase))return
  // Closing a native dialog refocuses its opener. After a mouse click on
  // Resume, Space should park the car instead of reopening the picker.
  if(pointerButton===$('#closeTour')&&document.activeElement===$('#pickNeighborhood')){
    view.focus({preventScroll:true})
  }
  sound.init()
})
window.addEventListener('storage',()=>{
  if(phase==='title')return menu.title()
  tour.refresh()
  if(phase==='finish'&&isReady)menu.progress(automatic)
  if(phase==='drive'||phase==='walk')show('#pickNeighborhood',tour.complete)
})

function releaseScene(){
  if(!scene)return
  driver.dispose()
  driver=null
  cube.dispose()
  const shared=new Set(Object.values(art))
  const trash=new Set()
  scene.traverse(o=>{
    if(o.isInstancedMesh)trash.add(o)
    if(o.geometry)trash.add(o.geometry)
    if(o.shadow)trash.add(o.shadow)
    if(!o.material)return
    trash.add(o.material)
    for(const t of Object.values(o.material)){
      if(t?.isTexture&&!t.isRenderTargetTexture&&!shared.has(t))trash.add(t)
    }
  })
  for(const item of trash)item.dispose()
  renderer.renderLists.dispose()
  document.querySelectorAll('.mapSign').forEach(el=>el.remove())
}
async function loadChapter(id,mode,demo=false){
  isReady=false
  sound.stop()
  loading.begin(mode==='drive')
  const changed=road?.chapter.id!==id
  const selected=chapterData(id,neighborhoods)
  const jobs=districtArtJobs(art,selected)
  if(jobs.length)await loading.files(jobs)
  loading.step(1,'Building the streets…')
  await afterPaint()
  if(changed){
    releaseScene()
    scene=new T.Scene()
    road=createDistrict(data,extra,selected)
    destination=road.destination
    guide=turnGuide(road)
    renderNavigation=navigation(guide,chooseRoute)
    populate=fleet(scene,road)
    visibility=buildStreet(scene,data,road,art)
    drawCurb=curbView($('#curbViewMap'),road,panel.readSign)
  }
  placeCar(mode,demo)
  const pos=center(p)
  const dirty=await visibility.prepare(pos,(done,total)=>loading.step(1,'Building the streets…',done,total))
  if(dirty)renderer.shadowMap.needsUpdate=true
  if(changed){
    loading.step(2,'Lighting the neighborhood…')
    await afterPaint()
    cube=new T.WebGLCubeRenderTarget(192,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
    const probe=new T.CubeCamera(.15,590,cube)
    renderer.shadowMap.needsUpdate=true
    probe.position.set(pos.x,road.y(pos.x,pos.z)+2.65,pos.z);probe.update(renderer,scene)
    scene.environment=cube.texture;scene.environmentIntensity=id===5?.42:.72
  }
  loading.step(3,'Setting up the car…')
  await afterPaint()
  if(changed)driver=makeCar(scene,art,road)
  reset(mode,demo);resize()
  loading.step(4,'Rendering the first view…')
  await afterPaint()
  await presentStreet(renderer.getContext(),{
    render(){shouldDraw=false;draw(true)},
    needsRedraw:()=>shouldDraw,
    reveal:loading.end,
    driving:mode==='drive'
  })
  prev=performance.now()
  isReady=true
  if(mode==='drive')view.focus({preventScroll:true})
  if(mode==='drive'&&!demo)announceArrival(center(p))
}
function errorScreen(e){
  console.error(e)
  loading.end()
  show('#finish',false);show('#start',true);show('#load',true);show('#actions',false)
  $('#load').textContent='Could not load the drive. '
  const retry=document.createElement('button')
  retry.className='mainBtn';retry.textContent='Reload';retry.onclick=()=>location.reload()
  $('#load').append(retry)
}
async function driveChapter(id,demo=false){
  if(!isReady)return
  sound.init()
  try{await loadChapter(id,'drive',demo)}catch(e){errorScreen(e)}
}
async function start(demo=false){
  if(!isReady||menu.visible)return
  if(demo)return driveChapter(1,true)
  tour.refresh()
  const fromResult=phase==='finish'
  const next=tour.pick(fromResult&&!automatic?destination.id:undefined)
  if(next==null){
    if(fromResult)menu.progress(automatic)
    return menu.open()
  }
  if(!fromResult)return driveChapter(next)
  const buttons=$('#finish .links').querySelectorAll('button')
  for(const b of buttons)b.disabled=true
  $('#nextChapter').textContent='Loading…'
  try{await driveChapter(next)}
  finally{for(const b of buttons)b.disabled=false}
}
async function init(){
  // Preserve depth between trim and façades a block away while keeping
  // the near plane close enough for the wheel and dashboard.
  renderer=new T.WebGLRenderer({canvas:view,antialias:true,logarithmicDepthBuffer:true,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const json=path=>fetch(asset('/data/'+path+'.json')).then(r=>r.json())
  art={}
  ;[data,extra,neighborhoods]=await loading.files([json('union'),json('district'),json('neighborhoods'),...baseArtJobs(art)])
  window.addEventListener('resize',resize)
  await loadChapter(1,'title')
  requestAnimationFrame(tick)
}
$('#play').onclick=()=>start()
$('#demo').onclick=()=>start(true)
$('#nextChapter').onclick=()=>start()
$('#retry').onclick=()=>{if(isReady&&phase==='finish'&&(automatic||!verdict.success))driveChapter(destination.id,automatic)}
for(const id of ['#home','#return'])$(id).onclick=()=>{
  if(!isReady)return
  phaseTo('title');loadChapter(1,'title').catch(errorScreen)
}
$('#resume').onclick=resume
$('#pause').onclick=help
$('#signTime').onclick=()=>panel.closeLook()
$('[data-controls]').onclick=()=>{if(isReady)help()}
function updateAssist(){
  for(const button of assistButtons){
    button.querySelector('span').textContent=assisted?'On':'Off'
    button.setAttribute('aria-pressed',assisted)
    button.title='Turn driving assist '+(assisted?'off':'on')+' · H'
  }
  $('#handling').textContent=assisted?
    'Hold Gas or W to go. Release to stop. The car follows your lane and takes the highlighted turn. Signal with Q or E to choose a turn. You steer when parking or reversing. With cruise set, release Gas to resume cruising. Brake cancels cruise.':
    'You steer and brake. Hold Gas to accelerate. With the keyboard, hold S to stay stopped on a hill. Turn on driving assist for lane centering, guided turns, braking when you release Gas and optional cruise.'
  $('#cruiseHelp').hidden=$('#cruiseKeys').hidden=!assisted
  $('#shiftHelp').textContent=assisted?'R':'S + R'
  $('#parkHelp').textContent=assisted?'Hold Space':'Hold S + Space'
  panel.shortcuts()
}
function toggleAssist(){
  assisted=!assisted
  try{localStorage.setItem(assistPreference,String(assisted))}catch{/* Session only */}
  if(p&&!automatic){
    cancelCruise();guide.clear()
    p.parking=null;p.curbSteerTime=0
    // Switching to manual at a stop must not start the car rolling.
    if(!assisted&&Math.abs(p.v)<.02)started=false
  }
  updateAssist()
  if(phase==='drive')hint(assisted?'Driving assist on · Release Gas to stop':'Driving assist off · You steer and brake',2.8)
}
for(const button of assistButtons){
  button.setAttribute('aria-label','Driving assist')
  button.setAttribute('aria-keyshortcuts','H')
  button.onclick=toggleAssist
}
updateAssist()
document.querySelectorAll('.sound').forEach(b=>b.onclick=sound.toggle)
$('#start').addEventListener('click',e=>{
  if(isReady&&phase==='title'&&!e.target.closest('button,a'))sound.init(true)
})
// A click on a dashboard button should leave the parking shortcut usable.
// When navigating with Tab, Space belongs to the focused button instead.
let pointerButton=null
window.addEventListener('pointerdown',e=>{pointerButton=e.target.closest('button')},true)
window.addEventListener('keydown',e=>{
  if(e.code==='Tab')pointerButton=null
  if(!isReady||menu.visible||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.code==='Space'&&e.target instanceof HTMLButtonElement&&e.target!==pointerButton)return
  if(e.code==='KeyH'&&!e.repeat&&(phase==='title'||phase==='help'||phase==='drive'&&!automatic)){
    toggleAssist();return
  }
  if(e.code==='Escape'&&!e.repeat){
    if(panel.look()==='sign'){panel.closeLook();return}
    help();return
  }
  const action=e.code
  if(phase==='title'&&action==='KeyW'&&!e.repeat){start();return}
  if(e.code==='KeyT'&&!e.repeat){
    if(phase==='finish'&&!$('#retry').hidden)$('#retry').click()
    else if(phase==='drive'||phase==='walk'||phase==='help'&&['drive','walk'].includes(was)||
      phase==='wide'&&!verdict.success)driveChapter(destination.id,automatic)
    return
  }
  if(e.code==='KeyN'&&!e.repeat&&phase==='drive'&&!automatic&&p.gear===1){toggleOrientation();return}
  if(e.code==='KeyM'&&!e.repeat&&!curbMonitor.hidden&&!mapToggle.hidden){mapToggle.click();return}
  if(phase==='drive'&&!e.repeat&&/^Digit[123]$/.test(e.code)){cruise(+e.code.at(-1)*5);return}
  if(e.code==='KeyX'&&!e.repeat){
    if(phase==='walk')backInside()
    else stepOutside()
    return
  }
  if(phase==='walk'){
    const angle={Digit1:'front',Digit2:'curb',Digit3:'rear'}[e.code]
    if(angle)walkView(angle)
    if(e.code==='Space'||e.code==='KeyS'||e.code==='KeyF'){
      e.preventDefault()
      keys.add(e.code)
    }
    return
  }
  if(phase!=='drive'&&phase!=='knock')return
  if(!mirrorKeys[e.code]&&!action.match(/^(ArrowUp|ArrowDown|Space|Key[WASDCQERF])$/))return
  e.preventDefault()
  if(automatic)return
  if(e.code==='KeyC'&&assisted&&guide.locked&&p.gear===1&&!p.parking){
    if(!e.repeat)committedRoute()
    return
  }
  if(e.code==='KeyS'&&p.cruise)cancelCruise()
  keys.add(e.code)
  if(e.code==='ArrowUp'){panel.closeLook();drag=null}
  if(!e.repeat)panel.key(action)
  if(phase==='drive'&&mirrorKeys[e.code])panel.expand(mirrorKeys[e.code])
  if(e.repeat||phase!=='drive')return
  if(e.code==='KeyC'&&assisted&&guide.select(0))chooseRoute(0)
  if(e.code==='KeyR')shift()
  if(e.code==='KeyQ')signal(-1)
  if(e.code==='KeyE')signal(1)
})
window.addEventListener('keyup',e=>{
  if(keys.has(e.code)&&mirrorKeys[e.code])panel.expand('')
  keys.delete(e.code)
})
window.addEventListener('blur',()=>{keys.clear();drag=null;if(isReady&&!menu.visible&&['drive','knock','walk'].includes(phase))help()})
view.onpointerdown=e=>{if(!automatic&&!panel.onCanvas(e)){drag=[e.clientX,e.clientY];lookX=lookY=0;view.setPointerCapture(e.pointerId)}}
view.onpointermove=e=>{panel.hover(e);if(drag){lookX=(drag[0]-e.clientX)*.0048;lookY=(drag[1]-e.clientY)*.0039}}
view.onpointerup=view.onpointercancel=()=>{drag=null}
init().catch(errorScreen)

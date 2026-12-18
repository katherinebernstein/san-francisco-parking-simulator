import * as T from 'three'
import {clock,dashboardTime,wallTime} from './schedule.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mesh, panel, box, pole, canvas, std } from './shapes.js'
import { parkedCar } from './cars.js'
import { drawMap,onCompass,walkLabel } from './gps.js'
import { pickSign } from './signs.js'
import {millNote} from './mill.js'
import { center, clamp, reverseTrack, halfWidth, halfLength } from './drive.js'
const V=(...p)=>new T.Vector3(...p)
const basic=(color,opts={})=>new T.MeshBasicMaterial({color,...opts})
const screen=map=>basic(0xffffff,{map})
const rounded=(p,m,x,y,z,w,h,d,r=.012)=>mesh(new RoundedBoxGeometry(w,h,d,3,r),m,p,x,y,z)
const group=(p,x,y,z)=>{const q=new T.Group();p.add(q);q.position.set(x,y,z);return q}
const label=(c,text,x,y,size,color='white',weight=500,align='center')=>{
  c.font=weight+' '+size+'px -apple-system, BlinkMacSystemFont, Arial, sans-serif';c.textAlign=align;c.fillStyle=color;c.fillText(text,x,y)
}
function outline(c,x,y,w,h,r,color){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function digitalDial(c,p,blink){
  c.fillStyle='#101311';c.fillRect(0,0,1024,425)
  for(let i=0;i<2;i++){
    const x=i?810:214, y=223
    c.save();c.translate(x,y)
    c.strokeStyle='#6e706b';c.lineWidth=5;c.beginPath();c.arc(0,0,190,0,6.29);c.stroke()
    const angle=n=>Math.PI*(.8+1.41*n)
    for(let j=0;j<=40;j++){
      const a=angle(j/40)
      c.save();c.rotate(a)
      c.fillStyle=!i&&j>=32?'#eb644b':'#f6eee0';c.fillRect(153+(j%5?11:0),-1,j%5?10:21,j%5?2:5);c.restore()
      if(!(j%5))label(c,j/5*(i?10:1),120*Math.cos(a),120*Math.sin(a)+9,29)
    }
    label(c,i?'MPH':'×1000',0,100,21)
    c.rotate(angle(i?Math.abs(p.v)*2.237/80:.098+Math.abs(p.v)*.017+p.gas*.16))
    c.fillStyle='#ff5a37';c.fillRect(-23,-4,185,8)
    c.beginPath();c.arc(0,0,24,0,6.3);c.fillStyle='#26282b';c.fill();c.restore()
  }
  label(c,p.gear===0?'P':p.gear>0?'D':'R',512,158,62,'#ffce89',600)
  label(c,Math.round(Math.abs(p.v)*2.2369),512,259,87,'#f5f7f5',500)
  label(c,'MPH',512,292,24)
  if(blink&&p.signal)label(c,p.signal===1?'➜':'⬅',512,78,67,'#8aff81')
}
function nav(c,p,info,road,title,headingUp,block,distance){
  const pos=center(p)
  c.fillStyle='#152029';c.fillRect(0,0,820,418)
  if(title){
    label(c,clock(wallTime(p)),410,215,108,'#fff5ea',500)
    label(c,'SATURDAY   /   SEPTEMBER 12',410,286,29,'#9fdfd0')
    return
  }
  drawMap(c,road,pos,p.a,headingUp,block)
  const {name,address}=road.destination
  label(c,name,680,83,name.length>12?29:34,'#fff5ea',600)
  label(c,address,680,127,25,'#d7e1e3')
  label(c,distance,680,186,28,'#9fdfd0')
  c.fillStyle='#121819';c.fillRect(0,337,820,81)
  label(c,info||block.label,22,389,29,'#fdfaf3',500,'left')
  label(c,dashboardTime(wallTime(p)),792,389,32,'#fff7eb',500,'right')
}
function drawPhone(c,p,text){
  const g=c.createLinearGradient(0,0,270,520);g.addColorStop(0,'#212429');g.addColorStop(.7,'#1b1c20');g.addColorStop(1,'#303032');c.fillStyle=g;c.fillRect(0,0,270,520)
  label(c,clock(wallTime(p)),29,48,22,'white',500,'left');outline(c,207,33,38,14,4,'#fffbeb')
  label(c,p.brunch?'Brunch':'Dinner',135,125,31,'#b6b8b9',500)
  const lines=text.split('|')
  outline(c,12,199,246,36+lines.length*35,21,'#e4e5df')
  lines.forEach((s,i)=>label(c,s,135,239+i*35,27,'#191b1e',500))
  outline(c,82,492,106,5,3,'#d7d7d5')
}
// A little oversampling keeps thin wires and lane markings from breaking
// up when the mirror is composited onto the game's own scaled canvas.
export function mirrorResolution(kind,width,height,pixelRatio,big){
  const rear=kind==='middle'
  const max=big?(rear?1664:1152):(rear?672:448)
  const pixels=clamp(Math.ceil(width*pixelRatio*4/3),rear?512:384,max)
  return [pixels,Math.round(pixels*height/width)]
}
export function makeCar(scene,art,terrain){
  const rig=group(scene,0,0,0),cabin=group(rig,0,0,0)
  const eye=group(cabin,-.365,1.268,.103)
  const cam=new T.PerspectiveCamera(58,1,.022,620);eye.add(cam)
  const frontWheels=[]
  const exterior=parkedCar(92,{type:2,color:0x495d60,frontWheels});exterior.visible=false;rig.add(exterior)
  // The cached street shadows outlive the car's position. Like traffic,
  // use its contact shadow even when a mirror draws the exterior first.
  exterior.traverse(o=>o.castShadow=false)
  const leather=std(0x383a3d,{map:art.fabric_leather_01,normalMap:art['fabric_leather_01-n'],normalScale:new T.Vector2(.19,.19),roughness:.61})
  const resin=std(0x16181b,{roughness:.67}), trim=std(0x525152,{metalness:.56,roughness:.32})
  const silver=std(0xaaa5a0,{metalness:.69,roughness:.33}),shadow=basic(0x090b0c),glass=std(0x646c70,{metalness:.6,roughness:.16})
  const lining=std(0x5e5b57,{roughness:.92})
  const live=[]
  const instruments=[], physical=[]
  function hotspot(mesh,action){mesh.userData.action=action;instruments.push(mesh);return mesh}
  // These are extra views of the actual mirror render targets. Drawing them
  // in screen space preserves both sightlines when the driver turns away.
  const glassLayer=new T.Scene(),glassCam=new T.OrthographicCamera(-1,1,1,-1,0,2)
  glassCam.position.z=1
  // Only one mirror can be enlarged. Share the multisampled buffer and
  // reuse it on the next glance instead of reallocating it on each keypress.
  const enlarged=new T.WebGLRenderTarget(1,1,{samples:4})
  let digital=false
  function digitalMirror(rt){
    const mat=new T.ShaderMaterial({
      uniforms:{feed:{value:rt.texture},size:{value:new T.Vector2(1,1)}},
      depthWrite:false,depthTest:false,
      vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform sampler2D feed; uniform vec2 size; varying vec2 uv0;
      void main(){
        vec2 q=abs(uv0-.5)*size-size*.5+14.;
        if(length(max(q,0.))>14.)discard;
        gl_FragColor=texture2D(feed,vec2(1.-uv0.x,uv0.y));
        #include <colorspace_fragment>
      }`})
    return panel(glassLayer,mat,1,1)
  }
  function view(parent,x,y,z,w,h,yaw,where,offset,fov,kind){
    const frame=group(parent,x,y,z);frame.rotation.y=yaw
    rounded(frame,resin,0,0,-.012,w+.041,h+.038,.05,.023)
    rounded(frame,trim,0,0,.009,w+.011,h+.011,.014,.007)
    const pixels=kind==='reverse'?640:kind==='middle'?512:384
    const rt=new T.WebGLRenderTarget(pixels,Math.round(pixels*h/w))
    const camera=new T.PerspectiveCamera(fov,w/h,.09,620)
    rig.add(camera);camera.position.set(...where)
    camera.rotation.set(-offset[1],Math.PI+offset[0],0,'YXZ')
    const drivePitch=camera.rotation.x
    camera.updateMatrix()
    frame.userData.camera=camera
    const plane=panel(frame,screen(rt.texture),w,h,0,0,.0165)
    plane.scale.x=-1
    const overlay=kind==='reverse'?null:digitalMirror(rt)
    if(overlay)physical.push(frame)
    live.push({camera,rt,kind,overlay,drivePitch})
    return frame
  }
  // Upper dash, instrument binnacle, windshield gasket, A pillars and inner door pads.
  rounded(cabin,leather,0,.799,-1.039,1.796,.428,.797,.096)
  rounded(cabin,resin,0,.894,-1.273,1.813,.228,.455,.102)
  rounded(cabin,glass,0,.861,-1.618,1.765,.133,1.077,.064)
  rounded(cabin,trim,0,.801,-.648,1.71,.019,.041,.009)
  rounded(cabin,resin,-.36,.971,-.81,.519,.211,.286,.093)
  rounded(cabin,shadow,-.36,.971,-.647,.487,.197,.061,.018).rotation.x=-.15
  const [dial,dialctx]=canvas(1024,425)
  hotspot(panel(cabin,screen(dial),.459,.177,-.36,.977,-.609),'shift').rotation.x=-.15
  // Enclose the footwells, transmission tunnel, and lower part of the door.
  rounded(cabin,shadow,0,.274,.03,1.78,.187,2.46,.032)
  rounded(cabin,shadow,0,.492,-.887,1.73,.416,.231,.05)
  rounded(cabin,resin,.021,.467,-.19,.315,.358,1.362,.061)
  rounded(cabin,trim,.021,.637,-.232,.271,.032,.568,.015)
  rounded(cabin,shadow,.021,.65,-.312,.224,.025,.346,.012)
  hotspot(rounded(cabin,leather,.021,.705,-.32,.078,.123,.12,.031),'shift')
  rounded(cabin,leather,.435,.451,.153,.576,.214,.652,.084)
  rounded(cabin,leather,.435,.862,.456,.562,.776,.171,.082).rotation.x=.154
  for(const s of [-1,1]){
    const edge=s*.858
    rounded(cabin,leather,edge,.612,.035,.135,.522,1.929,.04)
    rounded(cabin,trim,edge*.93,.75,.025,.023,.016,1.53,.005)
    rounded(cabin,resin,edge,.867,.04,.121,.046,1.824,.016)
    hotspot(rounded(cabin,silver,s*.782,.695,-.163,.034,.047,.236,.017),'exit')
    pole(cabin,lining,[edge, .86,-1.23],[s*.684,1.61,-.33],.068,.055,18)
    pole(cabin,resin,[s*.84, .926,-1.281],[s*.667,1.63,-.365],.047,.041,14)
    pole(cabin,resin,[s*.817,.854,-.896],[s*.693,1.544,-.244],.025,.032)
    rounded(cabin,lining,s*.79,1.19,.537,.121,.835,.136,.041)
    rounded(cabin,lining,s*.732,1.561,.118,.163,.119,1.01,.053)
    physical.push(rounded(cabin,resin,s*.926,.915,-.658,.171,.079,.13,.024))
    const side=view(cabin,s*1.009,1.014,-.683,.237,.143,-s*.38,[s*.998,1.023,-.604],[s*.181,.151],34,s===1?'right':'left')
    side.rotation.x=-.16
    // Soft reflected ribbon in the closed side window.
    const window=panel(cabin,new T.MeshBasicMaterial({color:0xdef5ff,transparent:true,opacity:.031,side:T.DoubleSide,depthWrite:false}),1.52,.656,s*.826,1.209,-.106)
    window.rotation.y=Math.PI/2
  }
  rounded(cabin,lining,0,1.596,.121,1.535,.126,1.101,.06)
  rounded(cabin,resin,0,1.535,-.402,1.416,.062,.083,.026)
  physical.push(pole(cabin,resin,[0,1.614,-.585],[0,1.46,-.565],.02))
  view(cabin,.024,1.474,-.513,.302,.082,-.218,[0,1.256,1.7],[0,.014],17,'middle')
  const wheel=group(cabin,-.36,.799,-.421);wheel.rotation.x=-.395
  const wheelInner=group(wheel,0,0,0)
  mesh(new T.TorusGeometry(.182,.02,24,96),leather,wheelInner)
  rounded(wheelInner,std(0xd5b881),0,.181,.001,.016,.043,.044,.007)
  const rim=mesh(new T.CircleGeometry(.211,40),basic(0,{colorWrite:false,depthWrite:false,side:T.DoubleSide}),wheel)
  hotspot(rim,'wheel')
  for(let n=0;n<3;n++){
    const shaft=group(wheelInner,0,0,0)
    shaft.rotation.z=[.048,Math.PI-.048,-Math.PI/2][n]
    rounded(shaft,resin,.105,0,-.003,.153,.058,.038,.017)
    rounded(shaft,silver,.133,-.018,.019,.081,.006,.004,.002)
    if(n<2)for(let j=0;j<3;j++)rounded(shaft,trim,.098+.019*j,0,.018,.015,.02,.006,.003)
  }
  rounded(wheelInner,leather,0,0,.014,.179,.135,.073,.033)
  for(let i=-1;i<=1;i++)box(wheelInner,silver,i*.012,0,.051,.006,.026,.006).rotation.z=-.32
  for(const s of [-1,1])hotspot(pole(cabin,resin,[-.36,.89,-.592],[-.36+s*.24,.93,-.552],.011,.019,10),s<0?'signalL':'signalR')
  const consolePanel=group(cabin,.151,.906,-.608);consolePanel.rotation.y=-.207;consolePanel.rotation.x=-.135
  hotspot(consolePanel,'dash')
  rounded(consolePanel,resin,0,-.125,-.073,.469,.45,.184,.042)
  for(const x of [-.141,0,.141]){
    const dial=mesh(new T.CylinderGeometry(.041,.041,.036,36),trim,consolePanel,x,-.185,.019)
    dial.rotation.x=Math.PI/2
    const cap=mesh(new T.CylinderGeometry(.036,.036,.042,36),resin,consolePanel,x,-.185,.021)
    cap.rotation.x=Math.PI/2
    rounded(consolePanel,silver,x,-.157,.043,.003,.011,.003,.001)
  }
  rounded(consolePanel,trim,0,0,0,.503,.242,.095,.026)
  rounded(consolePanel,resin,0,0,.014,.481,.219,.085,.025)
  const [map,ctx]=canvas(820,418)
  const gps=panel(consolePanel,screen(map),.373,.19,0,0,.059)
  const reverse=view(consolePanel,0,.014,.044,.373,.161,0,[0,.765,1.78],[0,.615],84,'reverse')
  const videoCamera=reverse.userData.camera
  const projection=videoCamera.projectionMatrix.clone().multiply(videoCamera.matrix.clone().invert())
  const [guides,gctx]=canvas(820,360)
  const guideMat=screen(guides);guideMat.transparent=true
  panel(reverse,guideMat,.373,.161,0,0,.017)
  for(const s of [-1,1]){
    const knob=mesh(new T.CylinderGeometry(.023,.023,.032,28),silver,consolePanel,s*.21,-.047,.066);knob.rotation.x=Math.PI/2
    const cap=mesh(new T.CylinderGeometry(.02,.02,.036,28),resin,consolePanel,s*.21,-.047,.066);cap.rotation.x=Math.PI/2
    for(let i=0;i<3;i++)rounded(consolePanel,trim,s*.21,.016+i*.024,.057,.032,.016,.008,.003)
  }
  const mobile=group(cabin,-.15,1.003,-.515);mobile.rotation.y=-.16;mobile.rotation.x=-.146
  hotspot(mobile,'sign')
  const [phone,phoneCtx]=canvas(270,520)
  rounded(mobile,trim,0,0,0,.114,.208,.028,.013)
  rounded(mobile,resin,0,0,.006,.11,.204,.024,.012)
  panel(mobile,screen(phone),.094,.184,0,0,.019)
  rounded(mobile,resin,0,.086,.02,.039,.009,.003,.001)
  for(const s of [-1,1])rounded(mobile,resin,s*.056,-.025,.003,.015,.054,.046,.006)
  const person=panel(cabin,basic(0xffffff,{map:art.visitor,alphaTest:.47,side:T.DoubleSide}),1.097,1.276,-1.219,1.199,.103)
  person.rotation.y=Math.PI/2;person.visible=false
  const outsideCam=new T.PerspectiveCamera(51,1,.08,620)
  // The lens sits a metre from the pole. Clip intervening leaves just
  // before the face of the plate, which stands 14 mm off the pole.
  const focusCam=new T.PerspectiveCamera(20,1,.98,620)
  let reading=false
  let lastMap='',lastDial='',lastPhone='',frame=0,street
  function update(p,ui,block){
    street=block
    const {x,z}=center(p),ground=terrain.ground(x,z)
    rig.position.set(x,ground.y+.01,z)
    rig.rotation.set(-Math.atan(ground.dz),-Math.PI*.5-p.a,Math.atan(ground.dx),'ZXY')
    wheelInner.rotation.z=-p.steer*9.35
    for(const tire of frontWheels)tire.rotation.y=-p.steer
    const back=p.gear===-1
    reverse.visible=back
    for(const m of live)if(m.kind==='left'||m.kind==='right'){
      m.camera.rotation.x=m.drivePitch-(ui.assist&&back?.165:0)
    }
    const blink=(p.time-p.blink)% .78<.4
    const dialID=[p.gear,Math.round(p.v*10),Math.round(p.gas*8),blink,p.signal].join()
    if(lastDial!==dialID){digitalDial(dialctx,p,blink);dial.needsUpdate=true;lastDial=dialID}
    const distance=ui.title?'':walkLabel(terrain.walk({x,z}))
    const mapID=[ui.title,ui.headingUp,block.index,back,distance,Math.round(p.x*2),Math.round(p.z*2),Math.round(p.a*150),Math.round(p.steer*45),ui.notice,clock(wallTime(p))].join()
    if(mapID!==lastMap){
      nav(ctx,p,ui.notice,terrain,ui.title,ui.headingUp,block,distance)
      if(back){
        ctx.fillStyle='#121819';ctx.fillRect(0,332,820,86)
        label(ctx,ui.notice||'Check surroundings',22,392,29,'#fff2d3',500,'left')
        label(ctx,dashboardTime(wallTime(p)),796,392,30,'white',500,'right')
        gctx.clearRect(0,0,820,360)
        for(const s of [-1,1]){
          const point=distance=>{
            const {x,z}=reverseTrack(p.steer,distance,s)
            const ndc=V(x,0,z).applyMatrix4(projection)
            return [410*(1-ndc.x),180*(1-ndc.y)]
          }
          gctx.beginPath()
          for(let i=0;i<=56;i++)gctx.lineTo(...point(1.57+.064*i))
          gctx.lineWidth=5;gctx.strokeStyle='#ffe277';gctx.stroke()
          for(const distance of [1.57,2.5,4]){
            const [x,y]=point(distance)
            gctx.fillStyle=distance===1.57?'#fc6032':'#ffe277'
            gctx.fillRect(x,y-3,-s*100/distance,6)
          }
        }
        // The white line follows the actual bumper edge. The yellow rails
        // show future positions, including when the wheel is at full lock.
        gctx.beginPath()
        for(const side of [-1,1]){
          const tip=V(side*halfWidth,0,halfLength).applyMatrix4(projection)
          gctx.lineTo(410*(1-tip.x),180*(1-tip.y))
        }
        gctx.lineWidth=5;gctx.strokeStyle='#ffffffdf';gctx.stroke()
        guides.needsUpdate=true
      }
      map.needsUpdate=true;lastMap=mapID
    }
    const msg=ui.message
    if(lastPhone!==msg+clock(wallTime(p))){drawPhone(phoneCtx,p,msg);phone.needsUpdate=true;lastPhone=msg+clock(wallTime(p))}
    person.visible=ui.neighbor
    cabin.visible=!ui.outside;exterior.visible=ui.outside
    const yaw=ui.yaw
    cam.rotation.set(ui.pitch,yaw,0,'YXZ')
    const fov=ui.dashZoom?clamp(2*Math.atan(.445/cam.aspect)*180/Math.PI,38,79):clamp(2*Math.atan(.99/cam.aspect)*180/Math.PI,54,85)
    if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}
    reading=!!ui.zoom
    if(reading){
      // Keep the actual dated placard legible even from a glancing angle.
      const post=ui.zoom,at=V(post.x,post.height,post.z)
      focusCam.position.copy(at).add(V(Math.sin(post.yaw),0,Math.cos(post.yaw)))
      focusCam.lookAt(at)
      focusCam.fov=2*Math.atan(Math.max(post.size*(post.stack ? .68 : .84),post.width*.85/focusCam.aspect))*180/Math.PI
      focusCam.updateProjectionMatrix()
    }
    rig.updateMatrixWorld(true)
    const outsideFov=ui.walk?68:51
    if(outsideCam.fov!==outsideFov){outsideCam.fov=outsideFov;outsideCam.updateProjectionMatrix()}
    if(ui.walk){
      outsideCam.up.set(0,1,0).transformDirection(rig.matrixWorld)
      const {azimuth,elevation,focus}=ui.walk
      const radius=focus?Math.max(4.8,3.5/outsideCam.aspect):Math.max(5.15,5.45/outsideCam.aspect)
      const side=Math.sin(azimuth),rear=Math.cos(azimuth)
      const target=V(ui.walk.curb*(focus?1.55:1.2),focus?.42:.55,focus)
      const local=V(side*radius*Math.cos(elevation),radius*Math.sin(elevation),rear*radius*Math.cos(elevation))
      outsideCam.position.copy(local.add(target).applyMatrix4(rig.matrixWorld))
      outsideCam.lookAt(target.applyMatrix4(rig.matrixWorld))
    }else if(ui.outside){
      outsideCam.up.set(0,1,0)
      const from=V(-4.2,2.72,6.46).applyMatrix4(rig.matrixWorld)
      outsideCam.position.copy(from);outsideCam.lookAt(x,ground.y+.64,z)
    }
  }
  // A single phone shot from across the street. Keep the lens inside the
  // curbside trees and above parked cars, looking at the actual wagon.
  function snapshot(renderer,photo){
    const {x,y,z}=rig.position
    const lens=new T.PerspectiveCamera(31,photo.width/photo.height,.1,620)
    const block=street,local=block.local(rig.position)
    const eye=block.world(local.x-5.2,local.z+(local.z>-.6?-6.6:6.6))
    lens.position.set(eye.x,y+4.9,eye.z)
    lens.lookAt(x,y+.7,z)
    lens.rotateZ(-.035)
    const viewport=renderer.getViewport(new T.Vector4())
    const source=renderer.domElement,scale=renderer.getPixelRatio()
    const width=Math.min(source.width,source.height*lens.aspect,photo.width)
    const height=width/lens.aspect
    const inside=cabin.visible
    try{
      cabin.visible=false
      exterior.visible=true
      renderer.setViewport(0,0,width/scale,height/scale)
      renderer.render(scene,lens)
      photo.getContext('2d').drawImage(source,0,source.height-height,width,height,0,0,photo.width,photo.height)
    }finally{
      renderer.setViewport(viewport)
      cabin.visible=inside
      exterior.visible=!inside
    }
  }
  function render(renderer,force=false){
    rig.updateMatrixWorld(true)
    if(!exterior.visible){
      cabin.visible=false
      for(const {camera,rt,kind,overlay} of live){
        if(kind==='middle')overlay.visible=!reading
        if(kind==='reverse'&&!reverse.visible)continue
        const big=digital&&overlay?.renderOrder===1
        if(!force&&overlay&&!big&&frame%2!==(kind==='middle'?1:0))continue
        exterior.visible=kind==='left'||kind==='right'
        renderer.setRenderTarget(big?enlarged:rt);renderer.render(scene,camera)
      }
      exterior.visible=false;cabin.visible=true;renderer.setRenderTarget(null)
    }
    if(reading)cabin.visible=false
    renderer.render(scene,reading?focusCam:exterior.visible?outsideCam:cam)
    if(reading)cabin.visible=!exterior.visible
    if(digital&&!exterior.visible){
      renderer.autoClear=false
      renderer.render(glassLayer,glassCam)
      renderer.autoClear=true
    }
    frame++
  }
  function mirrors(rects,w,h,pixelRatio){
    digital=!!rects
    for(const frame of physical)frame.visible=!digital
    if(!digital)return
    for(const {kind,overlay,rt} of live){
      if(!overlay)continue
      const {left,top,width,height,big}=rects[kind]
      const target=big?enlarged:rt
      target.setSize(...mirrorResolution(kind,width,height,pixelRatio,big))
      overlay.material.uniforms.feed.value=target.texture
      overlay.position.set((left*2+width)/w-1,1-(top*2+height)/h,0)
      overlay.scale.set(2*width/w,2*height/h,1)
      overlay.renderOrder=big?1:0
      overlay.material.uniforms.size.value.set(width,height)
    }
  }
  const ray=new T.Raycaster()
  const windowNote=millNote(terrain)
  const readable=windowNote?[...terrain.signs,windowNote]:terrain.signs
  function hit(x,y,pixels){
    if(reading)return
    if(exterior.visible)return pickSign(readable,outsideCam,x,y,pixels)
    ray.setFromCamera({x,y},cam)
    const hits=ray.intersectObjects(instruments,true)
    let target=hits[0]?.object
    while(target&&!target.userData.action)target=target.parent
    if(target===consolePanel&&!reverse.visible&&hits.some(hit=>hit.object===gps&&onCompass(hit.uv)))return 'compass'
    if(target)return target.userData.action
    const sign=pickSign(readable,cam,x,y,pixels)
    if(sign){
      // The A-pillars and dash are opaque, the side windows are not.
      const hits=[]
      cabin.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)ray.intersectObject(o,false,hits)})
      if(!hits.length)return sign
    }
  }
  function resize(aspect){for(const camera of [cam,outsideCam,focusCam]){camera.aspect=aspect;camera.updateProjectionMatrix()}}
  function dispose(){
    enlarged.dispose()
    for(const {rt,overlay} of live){
      rt.dispose()
      if(overlay){overlay.geometry.dispose();overlay.material.dispose()}
    }
  }
  return {rig,update,render,resize,mirrors,hit,snapshot,dispose}
}

import {contact, planter} from './scenery-garden.js'
import {paint, label, blade, streetLabel} from './scenery-finishes.js'
import {tenants} from './divisadero.js'
import {storyPlan} from './lot-plan.js'

const cream=0xe9d9bb, ivory=0xf0e6d4, brass=0xb88948, iron=0x27292a
const pair=[-1,1]
const frameColors=[0x2c423a,0x67372a,0x27363b,0x493633,0x253746,0x3e484a]
const daylight=[0xffecd0,0xf7dbc1,0xdcb597,0xf3d67d]
const standard=[[.218,.454,.265,.399],[.454,.682,.491,.63],[.682,.999,.729,.867]]

// UV breaks are measured at the side returns, sash openings and cornices
// in each photograph. Building heights vary by adding or removing stories.
const photos={
  edwardian:{
    fold:[0,.271,.435,.735,.898,1],
    levels:[[.163,.389,.215,.353],[.389,.645,.462,.627],[.645,.999,.728,.88]],
    tone:[0xa2ac9b,0xc9aa91,0xaa988a,0xd4b28c]},
  marina:{
    fold:[0,.344,.512,.793,.958,1], levels:standard,
    tone:[0xdbc4aa,0xbb725e,0x8292a1,0xdbc5ae]},
  mission:{
    fold:[0,.148,.301,.702,.845,1],
    levels:[[.384,.64,.46,.609],[.64,.998,.72,.858]],
    tone:[0x60807f,0xc99554,0xa9ad89,0x8e4f48]},
  hayes:{
    fold:[0,.168,.313,.69,.84,1],
    levels:[[.37,.635,.451,.597],[.635,.998,.72,.855]],
    tone:[0x8094b5,0xb599b6,0xd3a486,0x97ad9b]},
  cow:{
    fold:[0,.159,.34,.67,.839,1],
    levels:[[.191,.412,.249,.395],[.412,.664,.489,.632],[.664,.994,.742,.885]],
    tone:[0xdcc4ae,0xc6ab88,0xe4c8a6,0xb1b59c]},
  chinatown:{
    fold:[0,.36,.495,.75,.865,1],levels:standard,
    tone:[0xceb194,0x994f3f,0xb7977f,0xa3a98b]}
}
function crop(slot, a, b, low, high) {
  return [(slot+.006+a*.988)/4,low,(slot+.006+b*.988)/4,high]
}

function balcony(p, x, w, y, story, ladder, metal) {
  p.box(metal,w,.081,1.03,x,y,.49)
  for (const rise of [.14,.83,.97]) p.box(metal,w,.037,.052,x,y+rise,.992)
  for (const s of pair) p.box(metal,.046,.047,1.02,x+s*(w/2-.017),y+.969,.49)
  for (let k=0;k<11;k++) p.box(metal,.029,.969,.029,x+w*(k/10-.5),y+.487,.992)
  if (!ladder) return
  const dx=.42*w
  for (const s of pair) {
    p.box(metal,.052,Math.hypot(story,dx),.075,x+.09*w,y+story/2,.49+s*.274,0,-Math.atan(dx/story))
  }
  for (let k=1;k<11;k++) p.box(metal,.038,.049,.55,x+.09*w+dx*(k/11-.5),y+story*k/11,.49)
}

function upper(p, w, base, style) {
  const {source,slot,floors,rise,sill,accent,seed,id}=style
  const {fold,levels}=photos[source]
  const height=rise*floors, top=base+height
  const out=.83+.145*(seed%5)
  const z=[0,0,out,out,0,0]
  const night=id===5
  const escape=source==='chinatown' || (source==='marina' && slot%2===0)
  const frame=escape&&source==='chinatown'?accent:sill
  for (let k=0;k<5;k++) {
    const l=(fold[k]-.5)*w, r=(fold[k+1]-.5)*w
    const front=p.local((l+r)/2,0,(z[k]+z[k+1])/2,-Math.atan2(z[k+1]-z[k],r-l))
    const span=Math.hypot(r-l,z[k+1]-z[k])
    for (let n=0;n<floors;n++) {
      const [a,b,bottom,head]=levels[Math.max(0,levels.length-floors+n)]
      const start = base+n*rise
      const y=start+rise*(bottom-a)/(b-a), h=rise*(head-bottom)/(b-a)
      // The lowest side panel on older houses includes the upper half of
      // the original doorway. Replace it with a clean clapboard section.
      const from=source==='edwardian' && k===0 && a<.2 ? .394 : a
      front.panel(source,0xffffff,0,start+rise/2,0,span,rise,crop(slot,fold[k],fold[k+1],from,b),.83)
      if (k===0 && escape) {
        balcony(front,0,span*.9,y-.192,rise,n<floors-1,source==='chinatown'?accent:iron)
      }
      if (k===0 || k===4) continue
      const opening=span*(k===2?.805:.655)
      front.box(frame,span+.035,.103,.279,0,y-.077,.096)
      front.box(frame,span+.018,.091,.168,0,y+h+.079,.056)
      front.box(accent,opening,.043,.064,0,y+h*.53,.037)
      if(k===2) for(const s of pair) front.box(frame,.093,h+.11,.133,s*(opening/2+.046),y+h/2,.042)
      if (night && (n*17+seed+k)%5===0) {
        front.panel('light',daylight[(n+seed)%4],0,y+h*.32,.014,opening*.926,h*.62,undefined,.29)
        front.box(accent,.042,h*.65,.072,0,y+h*.32,.037)
      }
      front.panel('glass',0xe1ecf3,0,y+h/2,.025,opening,h)
    }
    if (k>0 && k<4) {
      front.box(sill,span+.059,.154,.386,0,base+.047,.041)
      front.box(sill,span+.069,.146,.43,0,top-.119,.104)
      front.box(accent,span+.081,.069,.49,0,top-.015,.106)
    }
  }
  const cx=(fold[2]+fold[3]-1)*w/2
  p.box(sill,w*(fold[3]-fold[2]),.148,out,cx,base+.035,out/2)
  p.box(accent,w,.103,.293,0,base-.118,.101)
  p.box(sill,w+.056,.183,.57,0,top-.109,.177)
  for(const s of pair) p.box(sill,.108,height,.151,s*(w/2-.076),base+height/2,.033)
  if (source==='hayes' || source==='mission') {
    for(let j=0;j<14;j++) {
      const x=w*((j+.5)/14-.5)
      p.box(sill,.119,.271,.34,x,top-.286,.142)
    }
  }
}

function roof(p,w,depth,y,style) {
  const {source,seed,sill}=style
  p.box(0x645a53,w,.112,depth,0,y-.056,-depth/2)
  if (source==='hayes' && seed%3===0) {
    const run=w*.373, rise=1.74
    p.face('stone',style.tone,[-run,y,-.17],[run,y,-.17],[.04,y+rise,-.17],[-.04,y+rise,-.17])
    for (const s of pair) {
      const a=-s*Math.atan2(rise,run)
      p.box(0x473735,Math.hypot(run,rise)+.165,.209,3.24,s*run/2,y+rise/2,-1.32,0,a)
      p.box(sill,Math.hypot(run,rise)+.16,.133,.299,s*run/2,y+rise/2,.251,0,a)
    }
    for(let i=-2;i<=2;i++) p.box(0x554838,.058,.511,.12,i*.14,y+.632,-.079)
  } else if (seed%3===0) {
    p.box(0x946c5c,.69,1.114,.633,-w*.33,y+.521,-3.2)
    p.box(0x5a4d49,.82,.15,.747,-w*.33,y+1.094,-3.2)
  } else if (seed%3===1) {
    p.box(0xb1ac9f,1.7,1.016,1.63,w*.25,y+.485,-depth*.56)
    for (let i=0;i<6;i++) p.box(0x635f57,1.43,.068,.048,w*.25,y+.223+i*.114,-depth*.56+.821)
  }
}

// The entry opens through the ground storey. Its landing is level and the
// two bottom tread returns reach down to a sloping pavement independently.
function entrance(p,x,w,grade,h,style) {
  const {accent,sill,seed}=style
  const floor=Math.max(grade(x-w/2),grade(x+w/2))
  const n=Math.max(2,Math.min(7,Math.floor((h-floor-2.32)/.166)))
  const rise=n*.166, run=n*.258, top=floor+rise
  const z0=-.566
  contact(p,grade,x,.366,w+.73,run+1.14)
  p.box(0x46362a,w,h-top+.11,.15,x,(h+top)/2,-1.514)
  p.box(0xa4907a,w,.64,.954,x,top-.319,-1.041)
  p.panel('edwardian',0xffffff,x,top+1.066,-1.425,1.126,2.132,crop(seed%4,.086,.217,.137,.266),.71)
  for(const sign of pair) {
    p.box(accent,.102,2.17,.159,x+.606*sign,top+1.066,-1.359)
    const a=x+(w/2-.075)*sign, rail=x+(w/2-.211)*sign
    p.box(sill,.157,h+1.1,.36,a,(h-1.1)/2,.031)
    p.box(sill,.226,.183,.422,a,h-.18,.068)
    p.box(0x9e9182,.224,.61,.44,a,floor+.194,.063)
    p.box(iron,.061,.064,Math.hypot(rise,run)+.136,rail,floor+.903+rise/2,z0+run/2,Math.atan(rise/run))
    for(let j=0;j<n;j++) p.box(iron,.034,.909,.034,rail,floor+.166*(n-j)+.39,z0+.258*(j+.5))
  }
  for(let j=0;j<n;j++) {
    const up=.166*(n-j)
    p.box(0xaaa296,w-.148,up+.97,.272,x,floor+(up-.97)/2,z0+.258*(j+.5))
    p.box(0xd7cbb7,w-.132,.053,.302,x,floor+up-.026,z0+.258*(j+.55))
  }
  p.box(brass,.055,.253,.115,x+.435,top+.94,-1.383)
  p.box(iron,.021,.301,.021,x,h-.148,-.373)
  p.box(iron,.268,.047,.268,x,h-.289,-.373)
  p.globe(0xffcf76,x,h-.416,-.373,.106,.133,.106)
}

function garage(p,x,w,grade,h,style) {
  const {sill,slot,seed}=style
  const a=x-w/2,b=x+w/2,floor=Math.max(grade(a),grade(b))+.014
  const y=floor+2.371, top=Math.max(.046,h-y)
  const marina=seed%2
  p.box(0x443831,w+.064,h+2,.086,x,(h-2)/2,-.349)
  p.panel(marina?'marina':'edwardian',0xffffff,x,(floor+y)/2,-.273,w,2.395,crop(slot,.387,marina?.937:.868,.005,marina?.173:.131),.72)
  p.box(style.tone,w,top,.28,x,h-top/2,-.132)
  for(const s of pair) p.box(sill,.14,h+2,.476,x+s*w/2,(h-2)/2,-.087)
  p.box(sill,w+.25,.152,.519,x,y,-.041)
  p.face('ground',0xc0b4a4,[a,grade(a)+.035,1.17],[b,grade(b)+.035,1.17],[b,floor,-.284],[a,floor,-.284])
  p.box(brass,.334,.083,.055,x+w*.344,floor+.96,-.246)
}

function parlor(p,x,w,grade,h,style) {
  const {tone,sill,accent,slot,seed}=style
  const low=Math.max(grade(x-w/2),grade(x+w/2))+.561
  const top=h-.313, z=.178+.115*(seed%4), n=w<4.35?2:3
  p.box(tone,w,low+2.7,z+1,x,(low-2.7)/2,(z-1)/2)
  p.box(tone,w,h-top,z+1,x,(h+top)/2,(z-1)/2)
  for (let i=0;i<n;i++) {
    const mid=x+w*((i+.5)/n-.5), width=w/n
    const v=[.223,.465,.737][(seed+i)%3]
    p.panel('edwardian',0xffffff,mid,(top+low)/2,z-.141,width,top-low,crop((slot+i)%4,.468,.711,v,v+.116),.759)
    p.box(accent,width,.056,.091,mid,top-.52,z+.021)
    p.panel('glass',0xe1edf7,mid,(top+low)/2,z-.01,width,top-low)
  }
  for (let i=0;i<=n;i++) p.box(sill,i===0||i===n?.164:.084,top-low,.381,x+w*(i/n-.5),(top+low)/2,z-.09)
  for (const y of [low,top]) p.box(sill,w+.213,.125,.486,x,y,z-.055)
  if (seed%3) planter(p,grade,x+(seed%2?1:-1)*w*.34,z+.46,seed)
}

function hangingSign(p,x,h,style) {
  const {seed,id}=style
  const width=id===5?.857:.634, height=4*width
  const board=p.local(x,h+height/2-.235,1.645,Math.PI/2)
  for(const y of [-1,1]) board.box(iron,1.673,.077,.106,.777,y*(height/2-.21),0)
  board.box(iron,width+.048,height+.051,.186,0,0,0)
  for(const s of pair) {
    const face=board.local(0,0,s*.097,s===1?0:Math.PI)
    face.panel('sign',0xffffff,0,0,0,width,height,blade(seed%16))
  }
}

function storefront(p,w,grade,h,style) {
  const {id,seed}=style
  const {address}=style
  const c=tenants[address]?.[1]??paint(id,seed), metal=seed%2?brass:iron
  const n=Math.min(6,Math.max(3,Math.round(w/1.692))), width=w/n, door=seed%n
  const x=-w/2+width*(door+.5)
  const threshold=Math.max(grade(x-width/2),grade(x+width/2))+.034
  const low=Math.min(grade(-w/2),grade(w/2))-1
  const lintel=h-.641
  const light=daylight[seed%4]
  // The counter, back wall, pendant lights and display have independent
  // depths behind reflective panes. Recessed shop doors open onto a ramp.
  p.box(0x403227,w,h-low,.106,0,(h+low)/2,-1.853)
  // Sample shelving, millwork or windows from the interior atlas behind
  // the display. Keep the hero restaurants' full dining rooms distinctive.
  const back=[[.01,.532,.42,.663],[.188,.318,.814,.469],[.127,.584,.864,.737],[.526,.29,.993,.457]][seed%4]
  if(id===1) p.panel('light',0x996744,0,(threshold+lintel)/2,-1.791,w-.162,lintel-threshold,undefined,.163)
  else p.panel('room',id===5?0xd2b698:0xc2b5a2,0,(threshold+lintel)/2,-1.791,w-.162,lintel-threshold,back,.413)
  p.box(0x785437,w,.087,1.95,0,lintel,-.881)
  for(let i=0;i<n;i++) {
    const dx=width*((i+.5)-n/2), a=dx-width/2,b=dx+width/2
    const entry = i===door
    const base=entry?threshold:Math.max(grade(a),grade(b))+.48
    const z=entry?-.529:0
    p.box(c,width,base-low,.31,dx,(base+low)/2,z-.123)
    p.box(metal,width,.053,.1,dx,base,z+.022)
    p.box(metal,width,.052,.101,dx,lintel-.456,z+.022)
    p.box(c,.103,lintel-low,.217,a,(lintel+low)/2,-.039)
    if(entry) {
      p.face('ground',0xb7a491,[a,grade(a)+.047,.661],[b,grade(b)+.047,.661],[b,base+.051,z-.049],[a,base+.051,z-.049])
      for (const s of pair) {
        p.box(c,.092,lintel-low,.766,dx+s*width/2,(lintel+low)/2,-.273)
        p.box(brass,.045,.391,.089,dx+s*.111,base+1.08,z+.066)
      }
      p.box(c,.073,lintel-base,.102,dx,(base+lintel)/2,z+.021)
    } else {
      p.box(0x654537,width-.06,1.13,.698,dx,base-.061,-.854)
      p.box(0xbd9669,width-.021,.058,.739,dx,base+.518,-.861)
      p.box(0x412d27,.018,.652,.018,dx,lintel-.31,-.751)
      p.globe(light,dx,lintel-.714,-.751,.134,.137,.134)
      for(let j=0;j<5;j++) {
        const size=.143+.087*((j+i+seed)%4)
        const tint=[0xdac190,0x713229,0x3e5650,0xad7748,0x917b5a][(i+seed+j)%5]
        p.box(tint,.137,size,.174,dx+(j-2)*.194,base+.547+size*.5,-.796)
      }
      p.box(brass,width-.07,.041,.076,dx,base+.126,.037)
    }
    p.panel('glass',0xe4ecf0,dx,(base+lintel)/2,z+.029,width-.076,lintel-base)
  }
  p.box(c,.127,h-low,.235,w/2-.052,(h+low)/2,-.054)
  p.box(c,w,.66,.36,0,h-.312,.032)
  p.box(brass,w,.041,.381,0,h-.591,.044)
  const shade=address!==728&&seed%4!==1
  const titleW=Math.min(w*.785,id===5?3.186:4.33)
  if (shade) {
    const pitch=.321
    p.box(c,w-.038,.094,1.562,0,h-.273,.82,pitch)
    if (seed%3!==2) {
      const stripes=Math.round(w/.435)
      for(let i=0;i<stripes;i++) {
        p.box(seed%3===0?ivory:0xd4bb96,.125,.016,1.562,w*((i+.5)/stripes-.5),h-.219,.838,pitch)
      }
    }
    p.box(c,w,.444,.082,0,h-.733,1.55)
    p.box(0xdcc392,w,.053,.094,0,h-.944,1.554)
  }
  if(address!==0){
    p.panel(address?'divisadero':'sign',0xffffff,0,shade?h-.727:h-.339,
      shade?1.596:.219,titleW,shade?.387:.53,address?streetLabel(address):label(seed%16))
  }
  if (address===undefined && (id===5 || seed%5===0)) hangingSign(p,-w*.391,h,style)
  if (seed%2) planter(p,grade,x>0?-w*.397:w*.397,.543,seed)
}

function residential(p,w,grade,h,style,driveway) {
  const {tone,seed}=style
  const entryWidth=Math.min(2.252,w*.305)
  const s=driveway!=null?(driveway>0?-1:1):seed%2?1:-1
  const x=s*(w-entryWidth)/2
  entrance(p,x,entryWidth,grade,h,style)
  const left=-w/2+(s<0?entryWidth:0),right=w/2-(s>0?entryWidth:0)
  const wall=(a,b) => {
    if(b<=a) return
    p.box(tone,b-a,h+3.4,.898,(a+b)/2,(h-3.4)/2,-.45)
    p.panel('stone',tone,(a+b)/2,(h-3.4)/2,.001,b-a,h+3.4,[0,0,(b-a)/3,2],.438)
  }
  if (driveway!=null) {
    const width=Math.min(4.374,right-left-.461)
    const mid=Math.max(left+width/2+.18,Math.min(right-width/2-.18,driveway))
    wall(left,mid-width/2)
    wall(mid+width/2,right)
    garage(p,mid,width,grade,h,style)
  } else {
    wall(left,left+.27)
    wall(right-.27,right)
    parlor(p,(left+right)/2,right-left-.54,grade,h,style)
  }
}

// Return façades belong to the corner lot. Their +Z points down the
// perpendicular street, so their thresholds use that street's own grade.
export function building(street, {width:w,depth,grade:front,corner:cross,seed,id,source,slot,shop,driveway,address,height,millNeighbor}) {
  // Ground-floor parts are dimensioned relative to the lowest adjoining
  // sidewalk. In the Hill chapter elevations can run below the origin.
  const side=cross?.side||0
  const base=Math.min(front(-w/2),front(w/2),cross?cross.grade(side*depth/2):Infinity)
  const p=street.local(0,base,0)
  const grade=x=>front(x)-base
  const corner=cross?{grade:x=>cross.grade(x)-base}:null
  const high=Math.max(grade(-w/2),grade(w/2),corner?corner.grade(side*depth/2):-Infinity)
  const low=-2.7
  const h=high+(shop?3.782:3.181)+.111*(seed%4)
  const prominent=id===5 && source!=='chinatown'
  const fallback=prominent?4+seed%3:id===3&&source==='hayes'?2:2+(seed%5>1?1:0)
  const {floors,rise,parapet}=storyPlan(height,h,fallback,3.08+.093*(seed%6))
  const top=h+floors*rise+parapet
  const tone=millNeighbor?(address===728?0x515459:0xc0a887):photos[source].tone[slot]
  const accent=source==='chinatown'?[0x7d3728,0x275348,0x892f24,0x35655b][slot]:frameColors[seed%6]
  const sill=source==='mission'&&slot===2?0x4a5a46:seed%2?cream:ivory
  const style={source,slot,tone,accent,sill,seed,id,rise,floors,address}
  // Recess the core behind both ground floors. A solid upper volume closes
  // the roof, the party walls, and the soffit over projecting entrances.
  p.box(tone,w-.035,top-h,depth-.039,0,(h+top)/2,-depth*.5)
  // Inset the ground-floor core as well. Its ends used to occupy exactly
  // the same plane as the textured side walls, alternating as the car moved.
  p.box(tone,w-.035-(side?1.98:0),h-low,depth-1.963,-side*.99,(low+h)/2,-(depth+1.963)/2)
  for(const s of pair) if (s!==side) {
    const wall=p.local(s*w/2,0,-depth/2,s*Math.PI/2)
    // Stand just proud of the entrance, shop and roof edges at the lot line.
    wall.panel('stone',tone,0,(low+top)/2,.006,depth,top-low,[0,0,depth/3,(top-low)/3],.399)
    wall.box(sill,depth,.117,.125,0,top-.123,.017)
  }
  contact(p,grade,0,.04,w+.931,2.11)
  function facade(face,span){
    if(!floors){
      face.panel('stone',tone,0,h+parapet*.5,.003,span,parapet)
      face.box(sill,span,.152,.341,0,top-.062,.075)
      face.box(accent,span,.062,.214,0,h+.031,.092)
    }else if(millNeighbor) millBays(face,span,h,style,address===728)
    else upper(face,span,h,style)
  }
  facade(p,w)
  roof(p,w,depth,top,millNeighbor||!floors?{...style,seed:2}:style)
  if(shop) storefront(p,w,grade,h,style)
  else residential(p,w,grade,h,style,driveway)
  if(address && driveway!=null) p.panel('divisadero',0xffffff,driveway,h-.38,.46,3.55,.43,streetLabel(address))
  if (corner) {
    const q=p.local(side*w/2,0,-depth/2,side*Math.PI/2)
    facade(q,depth)
    contact(q,corner.grade,0,.01,depth+.75,1.93)
    if(shop) storefront(q,depth,corner.grade,h,style)
    else residential(q,depth,corner.grade,h,style,null)
  }
}

// The two houses framing 736 Divisadero. The north house has paired pale
// bays, the south one a dark return and a fire stair in the central recess.
// Sash depth, drapes, ironwork and the strips of shadow under the cornice
// are modeled in local meters. No part of a survey photo is drawn here.
function millBays(p,w,base,{floors,rise,tone},dark){
  const top=base+floors*rise
  const trim=dark?0xd2c8b8:0xffedd1, reveal=dark?0x25282c:0x745e46
  const metal=dark?0x3d4041:0x5b5042
  const bay=w*(dark?.308:.394),projection=dark?.77:.93
  p.panel('stone',tone,0,(top+base)/2,.005,w,top-base,[0,0,w/3,(top-base)/3],.74)
  function sash(q,width,y,blind){
    const h=rise*.625,frame=dark?0x393432:trim
    q.box(reveal,width+.128,h+.215,.09,0,y,.037)
    q.box(0x24292b,width,h,.055,0,y,.062)
    if(blind){
      const drop=h*(.25+.16*blind)
      q.box(blind===1?0xbbad90:0xe0d5c2,width-.09,drop,.017,0,y+(h-drop)/2-.03,.103)
      q.box(0x857767,width-.055,.035,.029,0,y+h/2-drop-.025,.12)
    }
    for(const s of pair){
      q.box(frame,.073,h+.09,.182,s*(width/2-.023),y,.114)
      q.box(frame,width+.079,.09,.172,0,y+s*h/2,.11)
    }
    q.panel('glass',0x9ac8f2,0,y,.14,width-.072,h-.071)
    q.box(frame,width,.061,.124,0,y+.03,.149)
    q.box(trim,width+.198,.104,.315,0,y-h/2-.09,.128)
    if(dark)q.box(frame,width,.052,.066,0,y+h*.32,.143)
  }
  for(const s of pair){
    const center=s*w*(dark?.294:.234)
    const out=p.local(center,0,0)
    const mid=bay*.56,run=(bay-mid)*.5
    for(const side of [-1,0,1]){
      const span=side?Math.hypot(run,projection):mid
      const q=out.local(side*(mid+run)/2,0,side?projection/2:projection,side*Math.atan2(projection,run))
      q.panel('stone',tone,0,(base+top)/2,0,span,top-base,[0,0,span/2,(top-base)/2],.79)
      for(let i=0;i<floors;i++){
        const y=base+i*rise
        sash(q,span*(side?.624:.761),y+rise*.512,(i*3+side+s+4)%4)
        q.box(reveal,span+.027,.109,.19,0,y+.058,.024)
        q.box(trim,span+.057,.125,.241,0,y+.168,.057)
        if(!dark)q.box(trim,span+.022,.057,.135,0,y+.35,.058)
      }
      q.box(trim,span+.06,.176,.282,0,top-.102,.031)
      q.box(reveal,span+.082,.09,.342,0,top-.009,.067)
    }
    for(const y of [base+.06,top-.084])out.box(trim,mid,.126,projection,0,y,projection*.5)
  }
  if(dark){
    const landing=w*.259
    for(let i=0;i<floors;i++){
      const y=base+i*rise
      sash(p,1.015,y+rise*.487,i%2)
      balcony(p,0,landing,y+.27,rise,i<floors-1,metal)
      for(const s of pair)p.rod(metal,[s*landing*.46,y-.292,.09],[s*landing*.46,y+.236,.91],.022)
    }
    for(const x of [-.69,-.26])p.rod(metal,[x,top-rise+.24,.62],[x,top+.61,.62],.023)
    for(let i=0;i<13;i++)p.box(metal,.48,.028,.041,-.475,top+.53-i*.293,.62)
  }
  for(const [y,depth,finish] of [[base-.042,.38,reveal],[base+.057,.55,trim],[top-.131,.44,trim],[top+.008,.6,metal]]){
    p.box(finish,w,.128,depth,0,y,.15)
  }
}

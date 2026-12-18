// North side of 23rd. Each of these buildings is visible on three streets.
// Keep the entire footprint in one block and clip the adjoining rows, so
// there is no second facade behind the schoolyard or inside the church.
import {bay,sash} from './taylor.js'
import {contact,planter} from './scenery-garden.js'
import {missionAlley,sidewalkWidth} from './network.js'

const cream=0xf1ecdd,stone=0xd5caba,roof=0x48474b,iron=0x323135
const oak=0x683828,brick=0x974939,navy=0x3a364f,pair=[-1,1],pi=Math.PI
const yardStart=100.53,schoolStart=146.81,churchStart=56.84

export function fairOaksLimit(index,side){
  if(index===36&&side===-1||index===39&&side===1)return yardStart
  if(index===42&&side===-1)return churchStart+89
  if(index===46&&side===1)return churchStart
  return null
}

function arch(p,x,y,w,h,doors=false){
  const r=w/2,shoulder=y+h-r
  const point=(a,radius,z)=>[x+radius*Math.cos(a),shoulder+radius*Math.sin(a),z]
  const tint=doors?0x2e2723:0x373a4a
  p.box(tint,w,h-r,.09,x,(y+shoulder)/2,.04)
  for(let j=0;j<7;j++){
    const a=j*pi/14,b=(j+1)*pi/14
    p.face('stone',tint,point(pi-a,r,.084),point(a,r,.084),point(b,r,.084),point(pi-b,r,.084))
  }
  for(let k=0;k<(doors?3:1);k++){
    const radius=r+.064+k*.171,z=.14+k*.084
    for(let j=0;j<14;j++)p.rod(k===1?stone:cream,point(j*pi/14,radius,z),point((j+1)*pi/14,radius,z),doors?.095:.052)
    for(const s of pair){
      const u=x+radius*s
      p.rod(k===1?stone:cream,[u,y,z],[u,shoulder,z],doors?.105:.055)
      if(doors)p.box(stone,.267,.186,.302,u,shoulder,z)
    }
  }
  p.box(stone,w+(doors?1:.31),.116,.36,x,y,.104)
  if(doors){
    for(const s of pair){
      const u=x+s*r/2
      p.box(oak,r-.054,shoulder-y-.09,.056,u,(shoulder+y)/2,.124)
      for(let j=0;j<4;j++)p.box(0x472a20,r*.168,shoulder-y-.37,.05,u+(j-1.5)*r*.21,(shoulder+y)/2,.16)
      p.box(0xb69856,.057,.41,.11,x+s*.097,y+1.08,.217)
    }
    for(let j=0;j<7;j++)p.rod(stone,[x,shoulder,.153],point(j*pi/6,r,.152),.041)
    for(let j=0;j<12;j++)p.rod(cream,point(j*pi/12,r*.57,.16),point((j+1)*pi/12,r*.57,.16),.039)
  }else{
    p.panel('glass',0x869eb8,x,(shoulder+y)/2,.095,w,shoulder-y)
    p.box(stone,.036,h,.064,x,y+h*.5,.124)
    for(let j=1;j<(h-r)/.82;j++)p.box(stone,w,.035,.063,x,y+j*.82,.12)
    if(h>3.15)for(const s of pair){
      const lobe=t=>[x+s*r*.431+r*.399*Math.cos(t),shoulder+r*.131+r*.399*Math.sin(t),.163]
      for(let j=0;j<10;j++)p.rod(stone,lobe(j*pi/5),lobe((j+1)*pi/5),.027)
    }
  }
}

function cross(p,x,y,z,size){
  p.box(0xa68752,.098*size,size,.096*size,x,y+size*.5,z)
  p.box(0xb99c5d,.64*size,size*.091,.102*size,x,y+size*.685,z)
}

function gable(p,width,depth,base,rise){
  const r=width/2
  for(const s of pair){
    p.face('stucco',cream,[0,base-.06,0],[s*r,base-.06,0],[s*r,base,0],[0,base+rise,0],[0,0,3,2])
    const roll=-s*Math.atan2(rise,r)
    if(depth)p.box(roof,Math.hypot(r,rise)+.21,.18,depth+.28,s*r/2,base+rise/2,-depth/2,0,roll)
    p.box(stone,Math.hypot(r,rise)+.18,.163,.24,s*r/2,base+rise/2-.13,.09,0,roll)
  }
}

function steeple(p,r,h){
  for(let j=0;j<8;j++){
    const ring=(n,k,y)=>[Math.cos((n+.5)*pi/4)*r*k,y,Math.sin((n+.5)*pi/4)*r*k]
    p.face('stone',j%2?0x585556:0x696669,ring(j,1,0),ring(j+1,1,0),ring(j+1,.041,h),ring(j,.041,h))
    p.rod(stone,ring(j,1,0),ring(j,.041,h),.04)
  }
  if(h>8)for(let i=0;i<4;i++){
    const side=p.local(0,0,0,i*pi/2).local(0,0,r*.772)
    gable(side,3.63,.963,.078,2.74)
    for(let k=0;k<10;k++)side.box(iron,2.79-k*.274,.151,.128,0,.228+k*.219,.093)
  }
  p.rod(stone,[0,h-.336,0],[0,h+.782,0],.199,true)
  cross(p,0,h+.721,0,h>8?1.27:.644)
}

// St. James faces Guerrero, with a single tall slate spire on the 23rd
// corner and a perpendicular gable and lower chapel facing the side street.
function stJames(p,w,d,label){
  const half=w/2,tower=4.26,center=tower/2
  p.box(cream,w,12.87,d,0,5.435,-d/2)
  p.box(stone,w+.12,2.38,d+.12,0,.14,-d/2)
  const front=p.local(center,0,.025)
  front.box(cream,w-tower,14.18,d-.07,0,6.77,-d/2)
  gable(front,w-tower,d,13.86,4.21)
  gable(p.local(center,0,-d-.05,pi),w-tower,0,13.86,4.21)
  cross(front,0,18.12,0,1.26)
  label(front,'saintJames',0,6.53,.071,6.42,.73)
  front.box(stone,7.08,.16,.37,0,8.17,.076)
  for(const s of [-1,0,1]){
    arch(front,s*4.19,.52,2.73,s?4.23:4.6,true)
    arch(front,s*2.39,8.3,s?1.57:1.86,s?4.57:5.48)
    for(let i=0;i<3;i++)front.box(stone,3.53,.166,1.07-i*.29,s*4.19,.082+i*.166,.55-i*.146)
  }
  for(const s of pair){
    arch(front,s*6.98,9.46,.69,2.76)
    front.box(stone,.44,13.82,.32,s*7.95,6.87,.064)
  }
  const belfry=p.local(-half+tower/2,0,-tower/2+.29)
  belfry.box(cream,tower,20.51,tower,0,9.42,0)
  for(const y of [1.38,6.19,13.74,19.61])belfry.box(stone,tower+.24,.2,tower+.24,0,y,0)
  for(let j=0;j<4;j++){
    const wall=belfry.local(0,0,0,j*pi/2).local(0,0,tower/2)
    for(const s of pair)arch(wall,s*.58,15.33,.75,2.83)
    if(j===0||j===3)arch(wall,0,8.46,.79,2.91)
  }
  steeple(belfry.local(0,19.72,0),2.43,10.54)
  const plaque=belfry.local(0,2.76,0,-pi/2).local(0,0,tower/2)
  plaque.box(stone,2.41,1.28,.07,0,0,.066)
  plaque.box(iron,2.29,1.16,.09,0,0,.118)
  for(let j=0;j<6;j++)plaque.box(stone,j?1.46-j*.08:1.944,.022,.031,0,.344-j*.139,.173)
  const south=p.local(-half,0,-d/2,-pi/2)
  const garden=south.local(d/2-5.43,.127,1.27)
  garden.box(stone,10.31,.587,.294,0,.146,0)
  for(let j=0;j<=52;j++){
    const x=(j-26)*.194
    garden.box(iron,.029,1.12,.029,x,.902,0)
    if(j%8===0)bush(garden,x,1.21,-.693,j)
  }
  for(const y of [.584,1.244])garden.box(iron,10.29,.044,.046,0,y,0)
  const transept=south.local(-d*.261,0,.272)
  transept.box(cream,9.27,14.19,2.68,0,6.734,-1.34)
  gable(transept,9.27,w,13.83,3.38)
  for(const s of [-1,0,1])arch(transept,s*1.84,6.78,1.18,s?4.96:5.64)
  const aisle=south.local(3.04,0,.095)
  for(let i=0;i<3;i++){
    const chapel=aisle.local(4.63*(i-1),0,.24)
    chapel.box(cream,4.56,8.24,1.15,0,3.66,-.575)
    gable(chapel,4.56,1.1,7.78,2.69)
    arch(chapel,0,2.72,1.02,3.67)
    arch(chapel,0,10.06,1.19,1.64)
  }
  steeple(p.local(-half+4.994,16.87,-d*.763),.941,4.73)
  const rear=p.local(0,0,-d,pi)
  for(let i=-2;i<=2;i++)arch(rear,i*1.09,2.67,.58,3.6)
  rear.box(stone,w+.18,.21,.36,0,11.73,.11)
  cross(rear,0,8.37,.137,2.19)
}

function schoolWall(p,w,door){
  const h=11.93
  p.panel('missionBrick',0xf2c1ce,0,(h+1.34)/2,.015,w,h-1.34,[0,0,w/1.77,(h-1.34)/1.77],.72)
  p.panel('stucco',cream,0,.17,.027,w,2.41,[0,0,w/2.5,1])
  for(let row=0;row<3;row++){
    const n=Math.ceil(w/1.123)
    for(let j=0;j<n;j++)p.box(row%2?0xe9dfcc:0xf5efdf,w/n-.025,.438,.151,
      (j+.5-n/2)*w/n,.203+row*.465,.042)
  }
  for(const y of [1.38,6.43,6.66,11.36,11.74])p.box(y>11?stone:brick,w+.088,.156,.24,0,y,.056)
  const n=door?7:9
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*w/(n+.87)
    if(door&&i===3){
      p.box(stone,3.51,4.7,.32,x,2.35,.135)
      arch(p.local(0,0,.323),x,4.073,2.691,2.11)
      p.box(iron,2.55,3.74,.2,x,2.13,.27)
      for(const s of pair){
        p.box(oak,1.132,3.43,.097,x+s*.597,2.14,.38)
        p.panel('glass',0x4b615f,x+s*.597,2.71,.439,.945,1.71)
        p.box(brick,.53,10.26,.308,x+s*2.09,6.51,.11)
      }
      for(let j=0;j<3;j++)p.box(stone,3.17,.162,1.23-j*.35,x,j*.158+.082,.607-j*.17)
      p.box(cream,3.93,.24,.56,x,4.238,.223)
    }else{
      sash(p,x,3.99,1.424,2.953,cream,false,true,true)
      if(!i||i===n-1)arch(p,x,4.7,1.41,1.41)
    }
    sash(p,x,8.95,1.427,2.84,cream,false,true,true)
    p.box(stone,1.658,.181,.205,x,10.47,.086)
    p.box(cream,.42,.335,.211,x,10.56,.11)
  }
  for(const s of pair)p.box(brick,.37,10.184,.228,s*(w/2-.2),6.49,.087)
}

// Leave the open yard north of the school between Quane and Fair Oaks.
// The two sidewalks are at different heights. The gates line up with the
// actual curb cuts on Fair Oaks, including the one at the upper corner.
function schoolyard(p,road,w){
  const n=schoolStart-yardStart
  const y=(side,t)=>road.blocks[side===1?39:36].y(schoolStart-t)+.158-p.y
  const point=(side,t)=>[side*w/2,y(side,t),-t]
  p.face('ground',0xa7a099,point(-1,0),point(1,0),point(1,n),point(-1,n),[0,0,w/4,n/4])
  for(const s of pair){
    const q=p.local(s*w/2,0,0,s*pi/2)
    const gate=schoolStart-109.47
    for(let i=0;i<20;i++){
      const t=i*n/20,a=s*t,b=s*(i+1)*n/20,r=y(s,t)
      const open=s===1&&Math.abs(t+n/40-gate)<2.6
      q.box(iron,.086,3.38,.08,a,r+1.45,.011)
      for(const h of [.145,2.523,3.04])q.box(iron,Math.abs(a-b),.066,.078,(a+b)/2,r+h,.042)
      if(!open)q.box(0x989087,Math.abs(a-b),.58,.12,(a+b)/2,r-.061,0)
      for(let j=1;j<11;j++)q.box(iron,.024,2.96,.031,a+(b-a)*j/11,r+1.56,.046)
    }
  }
}

export function fairOaksCorner(p,block,road,label){
  const a=block.lo+sidewalkWidth,b=block.hi-sidewalkWidth,w=b-a-.04
  const east=road.blocks[block.index===104?39:46]
  const z=east.hi-sidewalkWidth
  const q=p.local((a+b)/2,east.y(z)+.154,0)
  if(block.index===106){
    const depth=z-churchStart-.04
    stJames(q.local(w/2,0,-depth/2,pi/2),depth,w,label)
    return
  }
  const d=z-schoolStart-.04
  q.box(brick,w,12.92,d,0,5.46,-d/2)
  q.box(stone,w+.35,.17,d+.35,0,11.939,-d/2)
  schoolWall(q,w,false)
  for(const s of pair)schoolWall(q.local(s*w/2,0,-d/2,s*pi/2),d,s===1)
  schoolWall(q.local(0,0,-d,pi),w,false)
  schoolyard(q.local(0,0,-d),road,w)
}

function garage(p,x,w,color,panes=false){
  const h=2.38
  p.box(iron,w+.19,h+.34,.088,x,1.076,.069)
  p.box(color,w,h+.13,.069,x,1.103,.135)
  for(let j=0;j<5;j++){
    const y=.039+j*.464
    p.box(0x524a43,w,.019,.021,x,y,.171)
    if(panes&&j===4)for(let i=0;i<4;i++){
      const at=x+((i+.5)/4-.5)*w
      p.box(iron,w*.215,.268,.036,at,y+.203,.186)
      p.panel('glass',0xb3babc,at,y+.203,.209,w*.205,.246)
    }
  }
  p.box(color,w+.38,.17,.255,x,2.487,.134)
  for(const s of pair)p.box(color,.094,2.83,.16,x+(w/2+.135)*s,1.089,.11)
}

function fence(p,grade,center,width,seed){
  const colors=[0x82563b,0x806453,0x785746,0x9c785b,0x725141,0x745340]
  const n=Math.ceil(width/.22)
  for(let j=0;j<n;j++){
    const x=center+width*((j+.5)/n-.5),y=grade(x)
    const h=1.92+.037*Math.cos(j*7.18)
    p.box(colors[(seed+j+(j*j%5))%6],width/n-.008,h,.088,x,y+.18+h/2,.043)
  }
  for(const x of [center-width*.488,center,center+width*.488])p.box(0x594438,.144,2.343,.138,x,grade(x)+1.019,.014)
  p.box(0x968475,width,.58,.175,center,grade(center)-.035,.034,0,
    Math.atan2(grade(center+width/2)-grade(center-width/2),width))
}

function bush(p,x,y,z,seed){
  for(let j=0;j<13;j++){
    const a=2.39*j+seed,r=1.11*Math.cos(3.7*j)
    p.foliage([0x779958,0x508553,0x8c9b63,0x9daa68][j%4],x+Math.cos(a)*r,
      y+.42*Math.sin(j*.973),z+r*Math.sin(a),1.63,1.94,a,.78*Math.cos(j),Math.sin(a)*.73)
  }
}

function rear(lot,ctx){
  const {width:w,grade,seed,depth,driveway,height}=ctx
  const base=grade(0),p=lot.local(0,base,0),level=x=>grade(x)-base
  const tint=[0xccc2a4,0x828979,0xbfbcb5,0xddcfae,0x9a8b82,0xabafb2,0xab8565][seed%7]
  const paint=[cream,0x8c4c38,0xaba495,0x575756,0x515d51][seed%5]
  const h=height??(6.32+(seed%4)*1.22),low=h<5.11
  const setback=low?.04:2.43+seed%3
  const q=p.local(0,0,-setback)
  q.box(tint,w,h+2.16,depth-setback,0,(h-2.16)/2,(setback-depth)/2)
  q.panel('stucco',tint,0,(h-1.42)/2,.02,w,h+1.42,[0,0,w/3,h/3],.53)
  q.box(roof,w+.021,.14,depth-setback+.31,0,h,(setback-depth)/2)
  if(!low){
    const floors=h>8.01?2:1
    const bal=seed%4===0
    for(let i=0;i<floors;i++){
      const y=h-1.72-(floors-i-1)*2.84
      for(const s of pair)sash(q,s*w*.247,y,1.56,1.45,cream,false,false,true)
      if(!bal)continue
      const deck=q.local(0,y-1.122,0)
      deck.box(paint,w*.856,.152,1.486,0,0,.693)
      for(const dy of [.11,.91])deck.box(paint,w*.856,.08,.078,0,dy,1.39)
      for(let j=0;j<18;j++)deck.box(paint,.055,.875,.06,w*.845*(j/17-.5),.49,1.39)
      for(const s of pair)deck.box(paint,.116,3.31,.124,s*w*.407,-.663,1.35)
    }
    q.rod(iron,[w*.47,-.42,.176],[w*.47,h,.176],.069)
  }
  const x=driveway===null?null:Math.max(-w/2+1.84,Math.min(w/2-1.84,driveway))
  if(x!==null){
    const garageWidth=Math.min(w-2*Math.abs(x)-.77,seed%3?3.18:4.83)
    const shed=p.local(x,level(x),.634)
    const sw=garageWidth+.672
    shed.box(tint,sw,4.35,4.158,0,.682,-2.079)
    shed.box(paint,sw+.069,.163,4.412,0,2.882,-2.01)
    garage(shed,0,garageWidth,paint,seed%3===1)
    for(const s of pair){
      const rest=w/2-s*x-sw/2
      if(rest>.09)fence(p,level,s*(w-rest)*.5,rest,seed)
    }
  }else{
    fence(p,level,0,w,seed)
    bush(p,-w*.22,level(-w*.22)+2.25,-.92,seed)
    if(seed%3)planter(p,level,w*.27,.76,seed)
    else bush(p,w*.19,level(w*.19)+2.58,-1.33,seed+1)
  }
  contact(p,level,0,.47,w,1.88)
}

// Corners keyed by approach and side. The alley sees the service return,
// while the main elevation, its bays and doors all face the cross street.
function cornerHouse(lot,ctx){
  const {block,side,width:w,depth,grade,corner}=ctx
  const east=side===-1
  const at22=corner.side===side?block.fromStreet==='22nd':block.toStreet==='22nd'
  const tudor=block.index===42&&east&&at22,modern=block.index===42&&!east&&at22
  const purple=block.index===36&&east&&at22,round=block.index===36&&!east&&at22
  const store=block.index===41&&east&&at22
  const t=block.index===37&&corner.side!==side
  const tint=tudor?0xe5dbc5:purple?0xe2d7ac:modern?0x494547:round?0xcebca9:
    store?0xb3bab6:t?0xe1dbc8:east?0xc2c0b6:0xa0a68a
  const tone=tudor?0x50302a:purple?navy:modern?0x928f87:cream
  const base=grade(w*corner.side/2),p=lot.local(0,base,0)
  const front=p.local(corner.side*w/2,0,-depth/2,corner.side*pi/2)
  const h=round?8.92:modern?9.05:Math.max(9.34,Math.min(ctx.height??10.4,11.09))
  p.box(tint,w,h+2.06,depth,0,(h-2.06)/2,-depth/2)
  p.panel('stucco',tint,0,(h-1.85)/2,.021,w,h+1.85,[0,0,w/3,h/3],.68)
  front.panel('stucco',tint,0,(h-1.85)/2,.022,depth,h+1.85,[0,0,depth/3,h/3],.73)
  for(const [q,width] of [[p,w],[front,depth]]){
    q.box(tone,width+.176,.165,.279,0,h-.207,.087)
    q.box(tone,width,.117,.232,0,3.013,.07)
    if(round)q.box(0x8f7162,width+.012,3.23,.094,0,-.203,.082)
  }
  for(const s of pair){
    const x=w*s*.237
    const floor=grade(x)-base
    for(let i=0;i<2;i++)sash(p,x,4.55+i*(h-3)/2.23,modern?1.84:1.114,1.49,tone,false,false,true)
    if(s===1&&ctx.driveway!=null)garage(p.local(x,floor,0),0,2.52,modern?tint:tone)
  }
  const positions=[-depth*.256,depth*.256]
  for(const x of positions){
    if(modern){
      for(const y of [4.456,7.401])sash(front,x,y,2.72,1.736,cream,false,false,true)
    }else{
      const start=round?1.56:3.02
      bay(front,x,3.378,start,h-.29,2,tint,tone,-1,false,true)
      if(tudor){
        for(const y of [3.22,(h+3)/2,h-.431]){
          front.box(tone,1.884,.187,.132,x,y,.911)
          if(y<h-.44)for(const s of pair)front.box(tone,1.178,.134,.109,x+s*.436,y+.492,.917,0,s*.764)
        }
        for(const s of pair)front.box(tone,.119,h-3.18,.152,x+s*.931,(h+2.86)/2,.912)
      }
      if(purple){
        for(const s of pair)front.box(tone,2.132,.156,.546,x+s, h+.144,.462,0,-s*.328)
      }
    }
  }
  if(store){
    for(const x of [-2.77,0,2.77]){
      front.box(0x394347,2.719,2.853,.207,x,1.411,.129)
      front.panel('glass',0x738486,x,1.497,.249,2.46,2.384)
      front.box(cream,2.525,.087,.145,x,2.22,.312)
    }
    front.box(0x513337,8.51,.078,1.139,0,2.712,.684,.29)
  }else if(purple||modern||t){
    for(const x of positions)garage(front.local(x,corner.grade(x)-base,0),0,3.193,modern?tint:purple?navy:0xc9c5ba)
  }else for(const x of positions)sash(front,x,1.671,1.481,1.543,tone,false,true,true)
  if(!store){
    const door=front.local(0,corner.grade(0)-base,0)
    door.box(tone,1.61,2.677,.149,0,1.28,.126)
    door.box(oak,1.296,2.41,.12,0,1.178,.229)
    door.panel('glass',0x7390a0,0,1.612,.293,1.011,1.16)
    door.box(0xba9255,.06,.288,.097,.427,1.116,.31)
  }
}

export function fairOaksAlley(lot,ctx){
  if(!missionAlley(ctx.block))return false
  if(ctx.corner)cornerHouse(lot,ctx)
  else rear(lot,ctx)
  return true
}

// The alleys stop on the near side of the facing properties. The short
// section directly across the junction belongs to neither adjoining lot.
export function fairOaksEnd(p,lane){
  const quane=lane.block.name==='Quane',north=lane.dir<0
  const garden=north&&quane,flats=!north&&quane
  const tint=garden?0xe0cfab:flats?0xe5ddc9:0xd3d4cc,tone=flats?0x893f37:cream
  const h=flats?10.61:11.227
  for(const s of pair){
    const q=p.local(s*5.209,0,garden?-3.12:0)
    const w=10.391
    q.box(tint,w,h+1.4,8,0,(h-1.4)/2,-4)
    q.panel('stucco',tint,0,h/2,.022,w,h,[0,0,4,4],.73)
    q.box(tone,w,.177,.54,0,h-.081,.083)
    if(flats){
      q.box(tone,w,.264,.317,0,3.176,.12)
      garage(q,0,6.091,cream)
      for(const y of [4.716,8.194])for(const x of [-2.73,0,2.73])sash(q,x,y,1.99,1.476,cream,false,false,true)
    }else{
      for(const x of [-2.527,2.527])bay(q,x,3.738,2.936,h-.378,2,tint,cream,-1,false,true)
      garage(q,s*2.263,3.151,cream,true)
      const stoop=q.local(-s*2,0,0)
      stoop.box(iron,1.846,2.61,.187,0,2.105,.13)
      stoop.box(oak,1.474,2.513,.158,0,2.113,.234)
      for(const x of pair){
        stoop.box(cream,.173,2.638,.22,x*.904,2.121,.213)
        stoop.box(0x412d29,.566,.86,.067,x*.341,1.469,.318)
        stoop.panel('glass',0x8cacae,x*.34,2.595,.32,.588,1.184)
        stoop.box(0xc3a270,.044,.307,.11,x*.087,1.912,.389)
        stoop.rod(iron,[x*.962,.947,1.55],[x*.962,1.687,.139],.041)
        stoop.box(iron,.073,.968,.069,x*.962,.54,1.55)
      }
      for(let i=0;i<5;i++)stoop.box(stone,2.12,.172,1.68-.279*i,0,.091+.17*i,.836-.14*i)
    }
    if(garden){
      p.box(0xa68d77,w,2.21,.36,s*5.209,.921,0)
      for(let j=0;j<3;j++)bush(p,s*(1.17+j*3),2.52,-.845,j)
    }
  }
}

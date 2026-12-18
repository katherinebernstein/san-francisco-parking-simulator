// West corners of Grant and Sacramento. Each return uses the much steeper
// Sacramento grade. The two doorways of the monastery face different streets.
import {sash} from './taylor.js'
import {contact} from './scenery-garden.js'

const jade=0x306547,russet=0xb5402e,black=0x2d2a27,gold=0xe2b865,stone=0xd7d1bf
const pair=[-1,1]

function eaves(p,x,y,w){
  const n=Math.ceil(w/.174)
  p.box(russet,w,.19,1.02,x,y-.16,.41)
  p.box(gold,w,.061,1.15,x,y-.082,.47)
  p.box(jade,w,.16,1.41,x,y+.217,.386,.38)
  for(let i=0;i<n;i++){
    const u=x+((i+.5)/n-.5)*w
    p.rod(i%2?jade:0x487759,[u,y+.59,-.24],[u,y+.082,1.106],.062)
    if(i%4===0)p.box(0x79402c,.166,.46,.59,u,y-.33,.38)
  }
  for(const s of pair){
    const at=step=>[x+s*w*.477,y+.59-.146*step+.107*Math.max(step-3,0)**2,-.24+step*.253]
    for(let i=0;i<6;i++)p.rod(0x55705d,at(i),at(i+1),.104)
  }
}

function monastery(p,w,grade,label,grant){
  const end=grant?-.286*w:0
  p.panel('stone',stone,0,5.87,.012,w,14.81,[0,0,w/3.4,5.16],.92)
  p.panel('ground',0xb2ada1,0,3.32,.027,w,8.73,[0,0,w/3.2,2.47],.67)
  eaves(p,0,12.54,w)
  for(let i=-2;i<=2;i++){
    const x=w*.191*i
    for(const s of pair)sash(p,x+s*.655,9.51,1.04,2.24,0x836644,(i+2*s)%3===1)
    p.box(stone,2.81,.159,.292,x,8.236,.175)
    p.box(stone,2.81,.137,.31,x,10.818,.177)
  }
  const at=grant?-.04*w:-.115*w
  const base=grade(at)
  const door=p.local(at,base,.06)
  door.box(0x474134,4.64,5.27,.084,0,1.87,.066)
  for(const s of pair){
    const x=.872*s
    door.box(black,1.72,3.56,.108,x,1.51,.191)
    door.panel('room',0xb8946a,x,1.866,.255,1.47,2.826,[.059,.077,.148,.193])
    for(let k=-4;k<=4;k++)door.box(gold,.024,2.84,.06,x+k*.163,1.862,.344)
    for(let i=0;i<6;i++)door.box(gold,.98,.033,.063,x,1.85,.367,0,i*Math.PI/6)
    door.box(0x9d8f80,.27,4.6,.61,s*2.375,2.03,.281)
    door.box(black,.325,4.2,.143,s*1.95,2.128,.221)
  }
  door.box(0x4b3424,3.51,.951,.12,0,3.82,.191)
  label(door,'plaque',0,3.805,.266,3.49,.793)
  if(grant){
    eaves(door,0,4.91,6.61)
    p.box(0xab3d25,4.81,.87,.55,end,12.78,.205)
    eaves(p,end,13.36,5.21)
    for(const s of pair){
      p.box(russet,.22,5.44,.198,end+2.183*s,10.014,.256)
      p.box(gold,.259,.281,.273,end+2.183*s,7.41,.265)
    }
    for(const s of pair){
      const x=s*w*.328
      p.box(0x683b32,4.63,4.66,.18,x,2,.128)
      p.panel('ground',0xbfae8f,x,2.39,.238,4.39,3.276)
      eaves(p,x,4.89,4.91)
    }
  }else{
    // Deep projecting marquee over the uphill entrance and the paneled
    // display cabinet near the trolley stop.
    door.box(0xe5d9be,5.84,.751,1.86,0,4.765,.853)
    label(door,'monastery',0,4.76,1.803,5.76,.733)
    for(let i=-3;i<=3;i++)door.globe(0xffdfa5,i*.729,4.387,1.385,.061,.04,.061)
    const x=4.05
    const board=p.local(x,grade(x),.125)
    board.box(russet,4.227,2.722,.262,0,1.651,.147)
    board.box(0xeddac2,3.953,2.52,.1,0,1.654,.247)
    for(let j=0;j<3;j++)board.box(russet,.058,2.523,.082,(j-1)*1.017,1.64,.279)
    for(let i=-1;i<=1;i++)board.box(0x9e422c,1.395,.124,.53,i*1.394,3.064,.232,.12)
  }
  contact(p,grade,at,.52,5.75,2.13)
}

function culture(p,w,grade,label,grant){
  const raspberry=0xbf385c,yellow=0xecad36,green=0xb5c956
  p.panel('stone',green,0,5.6,.018,w,14.2,[0,0,w/4,3.7],.82)
  const n=grant?5:3
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    for(const y of [6.46,10.35]){
      sash(p,x,y,w/n-.593,2.734,black,(i+(y>7?3:0))%4===0)
      p.box(black,.059,2.745,.089,x,y,.166)
    }
  }
  for(let i=0;i<=n;i++){
    const edge=!i||i===n,x=(w-.384)*(i/n-.5)
    p.box(edge?raspberry:yellow,.382,9.02,.46,x,8.298,.164)
    p.box(edge?raspberry:yellow,.619,.296,.541,x,12.508,.179)
    if(!edge)p.box(0xffdd6c,.079,7.9,.165,x,8.659,.338)
  }
  if(!grant){
    // Red fire escape on the Sacramento wall.
    for(const y of [5.27,9.13]){
      p.box(raspberry,3.53,.121,1.14,0,y,.684)
      p.box(raspberry,3.53,.074,.074,0,y+.97,1.242)
      for(let i=-8;i<=8;i++)p.box(raspberry,.033,.957,.035,.216*i,y+.49,1.24)
      for(const s of pair)p.rod(raspberry,[-1.43,y,.58+s*.29],[1.43,y+3.85,.58+s*.29],.035)
      for(let i=0;i<13;i++)p.box(raspberry,.193,.053,.638,-1.36+i*.214,y+.17+i*.291,.57)
    }
  }
  // Shallow gallery cases and folding security grille under the banner.
  p.box(black,w,5.85,.091,0,.85,.067)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),floor=grade(x)
    const art=p.local(x,floor,.12)
    art.panel('room',0xe5c3aa,0,1.65,.062,w/n-.14,3.08,[.148,.094,.844,.207],.67)
    for(let j=-3;j<=3;j++){
      const color=[0xe55a4c,0x76b1af,0xdbc16e,0x606294][(i+j+3)%4]
      art.box(color,.27,1.23,.061,j*.349,1.44+.314*Math.sin(i+j),.165,0,-.078*j)
    }
    art.panel('glass',0x677078,0,1.58,.23,w/n-.12,3.08)
    for(let j=-3;j<=3;j++)p.box(black,.024,4.12,.054,x+j*.402,1.35,.41)
    for(const s of pair)p.rod(black,[x-w/n*.431*s,-.3,.427],[x+w/n*.431*s,3.33,.427],.024)
  }
  p.box(raspberry,w,1.15,.721,0,3.695,.256)
  label(p,'culture',0,3.71,.63,Math.min(w-.18,9.01),.937)
  contact(p,grade,0,.4,w,1.35)
}

function memorial(p,w,grade,label){
  const chalk=0xf4eee4
  p.box(chalk,w,9.13,10,0,3.455,-5)
  p.panel('stone',chalk,0,3.614,.013,w,8.782,[0,0,2.8,3.3])
  for(let i=0;i<21;i++)p.box(0xc5b8aa,w,.029,.043,0,3.422+i*.21,.012)
  for(const s of pair){
    sash(p,1.87*s,6.42,2.49,1.32,0xcbbea9,false)
    p.box(black,3.309,1.2,.159,1.878*s,3.281,.082)
    for(let j=-1;j<=1;j++)p.box(0x696a63,.042,1.2,.058,1.878*s+j*.877,3.28,.179)
    p.box(black,2.51,1.69,.113,2.195*s,1.68,.114)
    p.panel('stone',0xf1e1be,2.195*s,1.68,.189,2.38,1.52)
    for(let j=0;j<5;j++)p.box(0x61564c,1.39-.109*j,.039,.039,2.198*s,2.147-j*.207,.204)
  }
  p.box(black,1.56,3.38,.15,0,1.022,.08)
  p.panel('room',0x706964,0,1.244,.166,1.38,2.46,[.317,.625,.389,.735])
  p.box(0x847354,.047,.51,.044,.496,1.08,.203)
  p.box(chalk,1.828,.126,.912,0,2.707,.37)
  label(p,'memorial',0,4.655,.104,w-.119,1.09)
  contact(p,grade,0,.32,w,1.22)
}

export function grantStreet(lot,ctx,label){
  if(ctx.id!==5)return false
  const {block:{name,index},side,a,b,width:w,corner,depth}=ctx
  if(side!==1||![30,31,60].includes(index))return false
  const base=ctx.grade(0),p=lot.local(0,base,0),grade=x=>ctx.grade(x)-base
  if(name==='Sacramento'&&index===60&&a===20.26){
    memorial(p,w,grade,label)
    return true
  }
  if(name!=='Grant'||!corner)return false
  const north=index===30&&a===69
  if(!north&&!(index===31&&b===26.1))return false
  const model=north?monastery:culture,top=north?13.29:12.69
  p.box(north?stone:0xaecc43,w,top+1.66,depth,0,(top-1.66)/2,-depth/2)
  model(p,w,grade,label,true)
  const q=p.local(corner.side*w/2,0,-depth/2,corner.side*Math.PI/2)
  model(q,depth,x=>corner.grade(x)-base,label,false)
  return true
}

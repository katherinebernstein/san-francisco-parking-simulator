// The two blocks facing Alamo Square. One model per corner, even where
// the two sidewalks differ in height by several metres.
import {canvas} from './shapes.js'
import {bay,sash} from './taylor.js'
import {arch,cornice,fireEscape,garage,railing} from './masonry.js'
import {contact,planter,tree} from './scenery-garden.js'

const pi=Math.PI,pair=[-1,1],iron=0x333537,brick=0xa28364,stone=0xd3bfa3
const cream=0xf0e4c9,buff=0xdecaab,bone=0xf3efe4,metal=0x767a79

export function schoolName(){
  const [map,g]=canvas(1024,96)
  g.fillStyle='#dbc7aa'
  g.fillRect(0,0,1024,96)
  g.font='bold 60px Georgia'
  g.textAlign='center'
  g.textBaseline='middle'
  g.fillStyle='#fff0d2'
  g.fillText('IDA B. WELLS HIGH SCHOOL',512,52,966)
  g.fillStyle='#433c32'
  g.fillText('IDA B. WELLS HIGH SCHOOL',512,49,966)
  return map
}

export function stopName(){
  const [map,g]=canvas(768,72)
  g.fillStyle='#1d2328'
  g.fillRect(0,0,768,72)
  g.fillStyle='#cd2530'
  g.fillRect(0,0,72,72)
  g.fillStyle='#f4f2e8'
  g.font='bold 54px Arial'
  g.fillText('6',19,55)
  g.font='bold 42px Arial'
  g.fillText('Hayes St & Pierce St',101,51)
  return map
}

function plaster(p,w,h,tone,base=-3,finish='stone'){
  p.panel(finish,tone,0,(base+h)/2,.024,w,h-base,[0,0,w/3,(h-base)/3],.65)
}

function steelWindows(p,x,y,w,h,n,rows){
  p.box(0x79664e,w+.35,h+.27,.129,x,y,.088)
  p.box(0x232322,w+.08,h+.11,.128,x,y,.152)
  p.panel('light',0x506178,x,y,.23,w,h,undefined,.29)
  p.panel('glass',0x9eb4c5,x,y,.253,w,h)
  for(let i=1;i<n;i++)p.box(iron,i%3?.049:.105,h,.105,x+w*(i/n-.5),y,.292)
  for(let j=1;j<rows;j++)p.box(iron,w,j*2===rows?.114:.047,.121,x,y+h*(j/rows-.5),.295)
  p.box(cream,w+.44,.139,.477,x,y-h/2-.134,.139)
}

function schoolWall(p,w){
  plaster(p,w,15.69,stone,-6.5)
  for(let y=-.3;y<5.6;y+=.51)p.box(0xb09e83,w,.034,.07,0,y,.047)
  for(const [y,h,d] of [[.63,.19,.41],[5.65,.36,.68],[5.98,.15,.77],[14.46,.19,.48],[14.79,.19,.53],[15.28,.25,.95],[15.61,.22,1.3]]){
    p.box(y<6?buff:cream,w+d,h,d,0,y,.43*d)
  }
  const n=Math.round(w/.59)
  for(let j=0;j<n;j++)p.box(cream,.21,.275,.59,w*((j+.5)/n-.5),15.06,.271)
}

function pilaster(p,x){
  p.box(buff,.94,8.54,.422,x,10.18,.232)
  for(const s of pair)p.box(cream,.09,8.48,.116,x+s*.381,10.1,.474)
  for(const y of [6.19,6.48,13.98,14.29])p.box(cream,1.2,.18,.622,x,y,.34)
  p.box(brick,.52,.47,.336,x,5.361,.158)
  p.box(cream,.427,.38,.425,x,5.372,.198)
}

function classroomWall(p){
  schoolWall(p,51.99)
  for(const x of [-25.14,-16.8,-15.58,-7.24,-2.21,2.21,7.24,15.58,16.8,25.14])pilaster(p,x)
  for(const x of [-20.97,-11.41,0,11.41,20.97]){
    const w=x?6.4:2.93
    for(const y of [8.143,12.083])steelWindows(p,x,y,w,3.21,x?9:4,4)
    p.box(0x564836,w,.654,.213,x,10.103,.13)
    for(const s of x?[-1,0,1]:[0])steelWindows(p,x+s*2.15,3.71,1.44,2.29,3,3)
  }
}

function entry(p){
  schoolWall(p,22.94)
  for(const x of [-10.72,-4.68,-3.52,3.52,4.68,10.72])pilaster(p,x)
  for(const s of pair){
    const x=s*7.73
    p.box(buff,4.42,7.44,.163,x,10.15,.132)
    p.box(0xc5af8f,4.08,7.01,.12,x,10.15,.174)
    for(let i=-1;i<=1;i++)steelWindows(p,x+i*1.67,3.668,1.22,2.319,2,3)
    p.box(cream,.521,4.236,.616,2.498*s,3.65,.329)
  }
  steelWindows(p,0,10.85,4.12,4.93,6,5)
  p.box(cream,6.08,.989,.61,0,7.24,.331)
  p.panel('wells',0xffffff,0,7.24,.654,5.86,.55)
  p.box(0x221f1e,4.26,3.86,.222,0,3.64,.138)
  for(let j=-1;j<=1;j++){
    const x=j*1.326
    p.box(0x423b31,1.231,2.88,.094,x,3.168,.273)
    for(const y of [3.61,5.103]){
      const h=y>4?.758:1.48
      p.panel('light',0x3d4a55,x,y,.333,1.018,h,undefined,.38)
      p.panel('glass',0x93a6ad,x,y,.347,1.007,h)
    }
    p.box(0xa9a79e,1.09,.072,.103,x,2.778,.364)
  }
}

// Pitch the return walls independently of the level playing court. The
// uphill driveway stays open and the grade falls away below the ironwork.
function gardenWall(p,from,to,grade,cap,spacing=5.4){
  const n=Math.ceil((to-from)/spacing)
  for(let i=0;i<n;i++){
    const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n
    const l=cap(a),r=cap(b),w=b-a
    const at=(x,t)=>[x,cap(x)+t,.015]
    p.face('stone',buff,[a,grade(a)-.52,0],[b,grade(b)-.52,0],[b,r,0],[a,l,0],[0,0,w/3,1.29],.66)
    p.box(cream,Math.hypot(w,l-r)+.024,.138,.448,(a+b)/2,(l+r)/2,-.121,0,Math.atan2(r-l,w))
    for(const t of [.228,1.228])p.rod(iron,at(a,t),at(b,t),.036)
    const bars=Math.ceil(w/.165)
    for(let j=1;j<bars;j++){
      const x=a+w*j/bars
      p.box(iron,.024,1.163,.025,x,cap(x)+.703,.009)
    }
    for(const x of i?[b]:[a,b]){
      const y=grade(x)-.31,h=cap(x)-y+1.339
      p.box(buff,.389,h,.408,x,y+h/2,-.082)
      p.box(cream,.478,.131,.49,x,y+h,-.082)
    }
  }
}

function schoolSteps(p,grade){
  // +Z descends from the school doors toward Hayes.
  const y=1.739,run=6.48,bottom=grade(2.95)+.064,rise=y-bottom
  const n=Math.ceil(rise/.169)
  p.box(stone,6.57,3.27,2.2,0,y-1.635,1.1)
  for(let j=0;j<n;j++){
    const h=y-rise*(j+1)/n,z=2.2+run*(j+.5)/n
    p.box(stone,5.93,1.3,run/n,0,h-.65,z)
    p.box(cream,5.93,.052,run/n+.038,0,h-.021,z+.012)
  }
  // The low end of a level stair needs two more treads. Let them run
  // back into the uphill sidewalk and continue the rail over the drop.
  for(const j of [1,2]){
    const z=8.68+(j-.5)*.337,h=bottom-j*rise/n
    p.box(stone,5.93,.79,.337,0,h-.395,z)
    p.box(cream,5.93,.048,.356,0,h-.019,z+.011)
  }
  for(const x of [-2.791,0,2.791]){
    for(const t of [.44,.928]){
      p.rod(iron,[x,y+t,2.12],[x,bottom+t,8.609],.034)
      p.rod(iron,[x,y+t,.91],[x,y+t,2.12],.034)
    }
    for(let i=0;i<7;i++){
      const z=2.12+i*6.489/6,top=y+.93-rise*i/6
      p.rod(iron,[x,top-1.113,z],[x,top,z],.029)
    }
    if(x<2){
      p.rod(iron,[x,bottom+.928,8.609],[x,bottom+.601,9.306],.034)
      p.rod(iron,[x,bottom+.601,9.306],[x,bottom-.551,9.306],.029)
    }
  }
  for(const s of pair){
    const x=3.21*s
    p.face('stone',buff,[x-.27,y-4,2.13],[x-.27,bottom-1,8.68],[x-.27,bottom+.265,8.68],[x-.27,y+.26,2.13])
    p.face('stone',buff,[x+.27,y-4,2.13],[x+.27,bottom-1,8.68],[x+.27,bottom+.265,8.68],[x+.27,y+.26,2.13])
    p.box(cream,.625,.163,Math.hypot(6.55,rise),x,(y+bottom)/2+.26,5.405,Math.atan2(rise,6.55))
    p.box(buff,.588,1.876,.584,x,grade(x)+.545,8.423)
    p.box(cream,.687,.112,.695,x,grade(x)+1.529,8.423)
    p.box(0xa39072,.248,.69,.071,x,grade(x)+.832,8.717)
  }
}

function shelter(p,grade){
  // Wave canopy with a separate glass back and a cantilevered seat.
  const post=0x535b59,roof=x=>2.675+.106*Math.cos(x*2.982)
  for(const x of [-1.82,0,1.82]){
    const h=roof(x)-grade(x)
    p.box(post,.124,h,.165,x,roof(x)-h/2,-.275)
    p.box(metal,.218,.24,.255,x,grade(x)+.1,-.275)
    p.box(post,.117,.122,1.518,x,roof(x)-.099,.223)
  }
  for(const x of [-.91,.91]){
    p.panel('shelterGlass',0x8aa2a1,x,1.328,-.259,1.706,2.142)
    p.box(metal,1.786,.072,.069,x,.268,-.259)
    p.box(metal,1.784,.091,.144,x,2.323,-.258)
  }
  for(const s of pair){
    const q=p.local(1.765*s,0,.229,pi/2)
    q.panel('shelterGlass',0x889795,0,1.363,0,1.003,2.07)
    q.box(post,.075,2.339,.093,.48,1.471,0)
    q.box(post,1.004,.094,.097,0,.314,0)
  }
  for(let i=0;i<5;i++)p.box(i%2?metal:post,2.94,.079,.089,0,.486,.072+i*.092)
  for(const x of [-1.152,1.152]){
    const h=.537-grade(x)
    p.box(iron,.118,h,.437,x,.487-h/2,.257)
  }
  for(let i=0;i<16;i++){
    const x=4.36*(i/16-.5),t=x+4.36/16
    p.box(0xc41e31,Math.hypot(t-x,roof(t)-roof(x))+.011,.127,1.696,(x+t)/2,(roof(x)+roof(t))/2,.204,0,Math.atan2(roof(t)-roof(x),t-x))
  }
  p.box(0x303333,2.5,.236,.081,0,2.271,.966)
  p.panel('hayesStop',0xffffff,0,2.271,1.024,2.5,.234)
  for(const x of [-1.079,1.079])p.box(post,.048,.216,.077,x,2.446,.954)
  contact(p,grade,0,.155,5,1.6)
}

// The blacktop east of the school is level behind the retaining wall.
function ballCourt(p){
  p.box(0x898784,23.78,5.05,41,0,-2.525,0)
  const chalk=0xe0dcca
  for(const s of pair){
    p.box(chalk,.096,.019,27.9,s*7.41,.013,0)
    p.box(chalk,14.88,.019,.096,0,.014,s*13.95)
    const q=p.local(0,0,14.87*s,s>0?pi:0)
    q.rod(metal,[0,0,0],[0,3.6,0],.092)
    q.rod(metal,[0,3.6,0],[0,3.41,1.84],.073)
    q.box(bone,1.819,1.144,.123,0,3.489,1.84)
    q.box(iron,.584,.474,.035,0,3.295,1.917)
    q.box(bone,.492,.389,.035,0,3.295,1.943)
    const rim=i=>[.23*Math.cos(i*pi/7),3.051,2.181+.23*Math.sin(i*pi/7)]
    for(let i=0;i<14;i++)q.rod(0xb3431d,rim(i),rim(i+1),.022)
  }
  p.box(chalk,14.88,.022,.096,0,.014,0)
  for(let i=0;i<=8;i++)p.rod(iron,[-11.87+i*2.967,0,-20.45],[-11.87+i*2.967,4.26,-20.45],.044)
  for(const h of [2.14,4.18])p.rod(iron,[-11.87,h,-20.45],[11.87,h,-20.45],.034)
}

export function wellsSchool(world,road,random){
  const hayes=road.blocks[67],pierce=road.blocks[6],base=hayes.y(0)+.154
  const lot=world.local(hayes.x,base,hayes.z)
  const north=x=>hayes.y(x)+.154-base,west=z=>pierce.y(z)+.154-base
  // The surveyed roof is a single 22.94 by 51.99 m rectangle.
  const mid=32.42,depth=44.435
  lot.box(stone,22.94,22.2,51.99,mid,4.57,depth)
  const front=lot.local(mid,0,18.44,pi)
  entry(front)
  classroomWall(lot.local(20.95,0,depth,-pi/2))
  classroomWall(lot.local(43.89,0,depth,pi/2))
  const rear=lot.local(mid,0,70.43)
  schoolWall(rear,22.94)
  for(const x of [-7.29,0,7.29]){
    steelWindows(rear,x,9.85,5.78,6.68,8,8)
    steelWindows(rear,x,3.67,5.78,2.179,8,3)
  }
  // The hillside falls in two directions. Form the banks between each
  // retaining wall and the school rather than running a level slab through
  // the stairs, driveway or either sidewalk.
  const sideTop=z=>Math.max(-2.8,west(z)*.39+.676)
  const frontTop=x=>north(x)+1.279
  const bank=(a,b,c,d)=>lot.face('ground',0x988668,a,b,c,d,[0,0,4,3],.78)
  const forecourt=x=>x<=44?1.609:x<=47?.96:-.27
  for(const [a,b] of [[21,29.05],[35.79,44],[44,47],[47,74.86]]){
    bank([a,frontTop(a)-.12,9.95],[b,frontTop(b)-.12,9.95],[b,forecourt(b),18.46],[a,forecourt(a),18.46])
  }
  bank([11.08,frontTop(11.08)-.12,9.95],[21,frontTop(21)-.12,9.95],[21,1.609,12.95],[11.08,west(12.95),12.95])
  bank([11.24,sideTop(24)-.12,24],[20.98,1.609,24],[20.98,-2.798,82],[11.24,sideTop(82)-.12,82])
  bank([43.87,1.609,18.46],[47,.96,18.46],[47,-2.68,82],[43.87,-2.798,82])
  bank([47,.96,18.46],[74.86,-.27,18.46],[74.86,-.51,82],[47,-2.68,82])
  ballCourt(lot.local(59.18,1.027,40.03))
  lot.box(0xb1a194,32.114,6.736,14.69,27.25,-6.22,77.777)
  schoolSteps(front,x=>north(mid-x))
  const street=lot.local(0,0,9.76,pi),side=lot.local(11.08,0,0,-pi/2)
  for(const [a,b] of [[11.28,28.99],[35.86,74.68]]){
    gardenWall(street,-b,-a,x=>north(-x),x=>frontTop(-x))
  }
  gardenWall(side,24.18,91.03,west,sideTop)
  side.face('stone',buff,[9.912,west(9.912)-.4,.006],[12.956,west(12.956)-.4,.006],
    [12.956,west(12.956)+.044,.006],[9.912,frontTop(11.08)-.065,.006])
  for(const [z,w] of [[11.42,2.984],[92.505,2.86]]){
    const y=west(z)+.136
    for(let i=-8;i<=8;i++)side.box(iron,.054,2.6,.074,z+i*w/16,y+1.09,0)
    for(const h of [.06,1.86,2.31])side.box(iron,w,.062,.071,z,y+h,0)
  }
  // The paved ramp turns into the yard from Pierce. Its bottom edge
  // follows the dropped curb while its top meets the flat terrace.
  lot.face('ground',0xccc0aa,[11.08,west(12.95)+.035,12.95],[11.08,west(23.88)+.035,23.88],
    [20.809,1.691,23.88],[20.809,1.691,12.95],[0,0,3,3])
  for(const z of [12.95,23.88]){
    lot.face('stone',buff,[11.08,west(z)-1.19,z],[20.809,west(z)-1.19,z],[20.809,1.86,z],[11.08,west(z)+.21,z])
    lot.rod(metal,[11.161,west(z)+.979,z],[20.789,2.655,z],.04)
    for(let i=0;i<7;i++){
      const t=i/6,x=11.161+t*9.628,y=(1-t)*(west(z)+.979)+t*2.655
      lot.rod(metal,[x,y-1.08,z],[x,y,z],.031)
    }
  }
  for(const x of [17.24,24.98])tree(lot.local(x,north(x),7.27),8.65,random,false,'d',18)
  for(const [a,b] of [[14,28],[37,74]])for(let i=a;i<b;i+=.38){
    street.foliage(i%2<1?0x657647:0x978551,-i,frontTop(i)+.21,-.623,1.17,1.55,random(),random(),random())
  }
  for(let z=24;z<76;z+=.39)side.foliage(0x7a865a,z,sideTop(z)+.21,random()*.28,1.335,1.3,random(),random(),random())
  shelter(street.local(-21.12,north(21.12),1.559),x=>north(21.12-x)-north(21.12))
}

// Apartment volumes stand proud of both rows of houses. The bay stacks
// wrap the corner at Pierce, whereas the profile on Hayes at 700 Steiner
// is flat with grouped sashes running all the way up to the cornice.
function apartmentWall(p,w,top,tone,base,trim,rich=false){
  plaster(p,w,top-.1,tone,-4.7,'stucco')
  plaster(p.local(0,0,.037),w,base,rich?0xbc9e79:0xd7d2c9,-4.8,'stucco')
  for(let y=base-.51;y> -3.83;y-=.418)p.box(rich?0x9b8269:0xb3aa99,w,.025,.072,0,y,.076)
  p.box(trim,w,.139,.346,0,base,.129)
  p.box(tone,w,.193,.209,0,base+.159,.092)
  cornice(p,w,top,trim,rich?0xaf9474:0xc7bfae,rich)
  p.box(trim,w+.844,.157,1.011,0,top+.045,.363)
  if(rich)for(let x=.52;x<w;x+=.86)p.box(cream,.234,.379,.571,x-w/2,top-.287,.307)
}

function windowGroup(p,x,base,rise,w,number,trim){
  for(let i=0;i<6;i++){
    const y=base+(i+.52)*rise
    for(let j=0;j<number;j++){
      const a=x+w*((j+.5)/number-.5)
      sash(p,a,y,w/number-.149,1.855,trim,false,false,true)
      p.box(trim,w/number-.091,.048,.034,a,y+.636,.167)
    }
  }
}

function lobby(p,x,y,w,tone){
  const q=p.local(x,y,.11)
  for(let j=0;j<2;j++){
    q.box(tone,w+.36,.72,.337,0,-.401-.147*j,.361+.337*j)
    q.box(0xc6bbaa,w+.414,.054,.369,0,-.063-.147*j,.372+.337*j)
  }
  q.box(0x252321,w,2.502,.131,0,1.208,.049)
  q.box(0x5c4837,w*.68,2.291,.143,0,1.176,.088)
  arch(q,0,2.438,.162,w/2,.523,.199,tone,0x414542)
  for(const s of pair){
    q.box(tone,.201,2.886,.334,s*(w/2+.098),.998,.126)
    q.box(tone,.307,.164,.42,s*(w/2+.098),2.391,.184)
    q.panel('light',0x475058,w*.158*s,1.456,.169,w*.283,1.423,undefined,.25)
    q.panel('glass',0xa4b6b4,w*.158*s,1.456,.18,w*.283,1.423)
    q.box(0x48352b,w*.281,.043,.063,w*.158*s,1.871,.184)
    q.box(0x533d2e,w*.265,.396,.058,w*.158*s,.458,.185)
    q.box(0x201f20,.145,.281,.18,s*(w/2+.426),2.166,.112)
    q.globe(0xffdfa1,s*(w/2+.426),2.271,.273,.107,.216,.105)
    q.box(0xc09355,.026,.392,.071,s*.09,1.02,.222)
  }
}

export function pierceApartments(world,road){
  const hayes=road.blocks[66],pierce=road.blocks[6],base=hayes.y(hayes.length)+.154
  const row=world.local(pierce.x,base,pierce.z)
  const w=23.16,d=19.08,h=22.77,y=3.21,rise=(h-y-.571)/6
  const east=row.local(-9.76,0,19.3,pi/2),front=row.local(-21.34,0,9.76,pi)
  const grade=x=>pierce.y(19.3-x)+.154-base
  row.box(0xe3dfd6,w,h+4.66,d,-21.34,(h-4.66)/2,19.3)
  row.box(0xbdb6a9,3.4,1.782,5,-23.07,h+.853,19.8)
  apartmentWall(east,d,h,bone,y,bone)
  apartmentWall(front,w,h,bone,y,bone)
  for(const x of [-9.52,9.52])bay(front,x,3.48,y,h-.571,6,bone,bone,null,false,true)
  for(const x of [-6.15,6.15])windowGroup(front,x,y,rise,2.44,2,bone)
  for(const x of [-3.5,0,3.5])windowGroup(front,x,y,rise,1.243,1,bone)
  for(const x of [-3.38,3.38])fireEscape(front,x,y+.27,6,rise,2.791,0xc4bca9)
  for(const x of [-9.625,-4.87,0,5.48,9.73])sash(front,x,1.131,.748,1.045,bone,false,true,true)
  for(const x of [-7.61,7.61])bay(east,x,3.18,y,h-.571,6,bone,bone,null,false,true)
  for(const x of [-4.737,-2.582,.14,2.395,4.813])windowGroup(east,x,y,rise,1.466,1,bone)
  fireEscape(east,-4.039,y+.31,6,rise,3.786,0xcac1b5)
  for(const x of [-7.272,-3.639,5.373,7.566])garage(east,x,x<0?3.314:1.926,grade,0xeae6df)
  lobby(east,1.171,grade(2.61)+.071,2.81,bone)
  for(const x of [-.737,3.104])planter(east,grade,x,.893,1)
  const west=row.local(-32.92,0,19.3,-pi/2)
  apartmentWall(west,d,h,0xd9d5cd,y,bone)
  for(const x of [-7.33,-4.25,0,4.25,7.33])windowGroup(west,x,y,rise,1.387,1,bone)
  row.box(0x514536,.176,3.168,1.19,-10.24,-.207,29.159)
  const back=row.local(-21.34,0,28.84)
  for(const x of [-9.11,-5.775,-2.71,0,2.71,5.775,9.11])windowGroup(back,x,y,rise,1.295,1,bone)
  for(const x of [-8.736,0,8.736])front.box(0xaeaa9f,.045,5.2,.072,x,-1.3,.079)
}

export function steinerApartments(world,road){
  const hayes=road.blocks[68],steiner=road.blocks[8],base=hayes.y(0)+.154
  const row=world.local(hayes.x,base,hayes.z)
  const w=10.53,d=32.17,top=23.97,y=3.35,rise=(top-y-.64)/6
  const west=row.local(11.08,0,-27.165,-pi/2),south=row.local(16.345,0,-11.08)
  const grade=x=>steiner.y(77.835+x)+.154-base
  row.box(cream,w,top+4.746,d,16.345,(top-4.746)/2,-27.165)
  apartmentWall(west,d,top,cream,y,bone,true)
  apartmentWall(south,w,top,cream,y,bone,true)
  const north=row.local(16.345,0,-43.25,pi)
  plaster(north,w,top-.12,cream,8.64,'stucco')
  cornice(north,w,top,bone,0xaf9474,true)
  north.box(bone,w+.844,.157,1.011,0,top+.045,.363)
  for(const x of [-13.889,-5.304,5.304,13.889]){
    bay(west,x,3.289,y,top-.64,6,buff,bone,null,false,true)
    for(let i=0;i<6;i++){
      const h=y+rise*i+.45
      for(const j of [-1,0,1]){
        west.box(0xd3b78b,.47,.439,.09,x+j*.52,h,.797)
        west.box(cream,.22,.22,.061,x+j*.52,h,.856,0,pi/4)
      }
    }
  }
  for(const x of [-9.602,9.602])windowGroup(west,x,y,rise,2.911,2,bone)
  for(const x of [-2.662,0,2.662])windowGroup(west,x,y,rise,1.353,1,bone)
  fireEscape(west,0,y+.18,6,rise,4.452,0xbbad99)
  for(const x of [-3.91,0,3.91])windowGroup(south,x,y,rise,2.512,2,bone)
  for(const x of [-2.069,2.069])south.box(buff,.488,20.018,.168,x,13.379,.044)
  garage(west,-11.85,3.549,grade,0xbfae97)
  garage(south,-2.05,2.91,x=>hayes.y(x+16.345)+.154-base,0xb39979)
  const x=-.366
  lobby(west,x,grade(x+1.344)+.147,2.622,stone)
  for(const a of [-8.411,7.113,11.617]){
    sash(west,a,1.739,.852,1.273,cream,false,true,true)
  }
  const back=row.local(21.61,0,-27.165,pi/2)
  for(let a=-13;a<15;a+=4)windowGroup(back,a,y,rise,1.384,1,bone)
}

// 655 Steiner. Two staggered colors of face brick separated by pale
// mortar. The geometry supplies the corbels and inset bay medallions.
export function steinerBrick(){
  const [map,g]=canvas(512,512)
  g.fillStyle='#ded0b6'
  g.fillRect(0,0,512,512)
  for(let j=0;j<24;j++)for(let i=-1;i<8;i++){
    const t=(i+1)*23+j*7
    g.fillStyle=(i+j)%2?['#89694b','#9b7957','#ae875d'][t%3]:['#c7aa81','#c1996c','#c3a97e'][t%3]
    g.fillRect((i+.5*(j%2))*64+2,j*512/24+1.3,60,18.7)
  }
  return map
}

function filigree(p,x,w,base,h){
  const rise=(h-base)/3
  bay(p,x,w,base,h,3,0xd9c6a8,bone,null,false,true)
  for(let i=0;i<3;i++){
    const y=base+(i+.51)*rise
    for(const s of [-1,0,1])p.box(bone,.031,2.104,.041,x+s*.26,y,.929)
    p.box(bone,w*.534-.23,.043,.042,x,y+.814,.93)
    if(!i)continue
    const a=base+rise*i+.149
    p.box(cream,.702,.663,.085,x,a,.811)
    p.box(0x793c31,.319,.335,.078,x,a,.88,0,pi/4)
    for(const s of pair)p.box(bone,.096,.523,.068,x+s*.298,a,.879)
  }
  p.box(0x733b2b,w*.59,.106,.216,x,h-.124,.832)
}

function brickFace(p,w,front,base,top){
  const nominal=top-.471
  p.panel('steinerBrick',0xffffff,0,(top-1.4)/2,.023,w,top+1.4,[0,0,w/2.018,(top+1.4)/2.018],.72)
  cornice(p,w,top,cream,0x714631,true)
  p.box(bone,w+.99,.144,.88,0,top+.061,.423)
  const n=Math.round(w/.723)
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    p.box(0x754637,.578,.127,.567,x,top-.21,.471)
    p.box(cream,.206,.145,.228,x,top-.301,.527)
  }
  for(const x of front?[-9.47,-2.631,2.371,9.304]:[-8.431,-2.516,7.896]){
    filigree(p,x,2.873,base,nominal)
  }
  const rise=(nominal-base)/3
  for(const x of front?[-7.061,-5.036,4.844,6.952]:[.854,2.936]){
    for(let i=0;i<3;i++)sash(p,x,base+rise*(i+.51),1.089,1.998,bone,false,true,true)
  }
  fireEscape(p,front?-.13:2.074,base+.439,3,rise,front?3.619:4.317,0x8c7359)
}

export function steinerBrickFlats(world,road){
  const hayes=road.blocks[67],steiner=road.blocks[9]
  const base=steiner.y(0)+.154
  const row=world.local(steiner.x,base,steiner.z)
  const mid=20.99,cx=-20.83,top=14.71,low=4.567
  row.box(0xa58566,22.14,top+1.392,22.46,cx,(top-1.392)/2,mid)
  const east=row.local(-9.76,0,mid,pi/2),north=row.local(cx,0,9.76,pi)
  const grade=x=>steiner.y(mid-x)+.154-base,front=x=>hayes.y(hayes.length+cx-x)+.154-base
  brickFace(east,22.46,true,low,top)
  brickFace(north,22.14,false,low,top)
  lobby(east,1.872,grade(.79)+.207,1.824,cream)
  for(const x of [-9.23,-4.809,-1.846])garage(east,x,2.644,grade,bone)
  for(const x of [5.37,8.976])sash(east,x,1.582,1.432,.832,stone,false,true,true)
  for(const x of [-7.891,-4.66,-1.432,5.29,9.28])garage(north,x,2.594,front,bone)
  // The street tree is rooted in the refuge between two driveway cuts.
  const x=hayes.length+cx-2.4
  let seed=655
  const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  tree(row.local(x-hayes.length,hayes.y(x)+.154-base,7.316),9.36,random,false,'b',19)
}

// A low wall returns from the apartments on Pierce. Leave the air
// above it open to the west elevation of the tall corner building.
function pierceWall(p,w){
  p.box(bone,w,5.965,.821,0,1.011,-.389)
  plaster(p,w,3.971,bone,-1.945,'stucco')
  for(let i=0;i<11;i++)p.box(0xb4ac9e,w,.032,.069,0,-1.201+i*.49,.016)
  for(const x of [-3.017,3.112]){
    sash(p,x,1.691,.819,1.391,cream,false,true,true)
    for(const s of [-1,0,1])p.box(iron,.035,1.569,.074,x+s*.26,1.691,.205)
  }
  p.box(cream,w,.141,1.128,0,3.979,-.315)
  railing(p,3.741,-3.37,4.081,.076,metal)
  p.box(0x837e72,3.883,.094,1.571,-3.37,4.043,-.571)
  for(const dx of [-4.81,-1.94])p.rod(iron,[dx,3.063,.064],[dx,4.036,.387],.048)
}

// Beside the crest stair a two-storey stucco house breaks the rhythm
// of the deeper bay stacks. Its tall arched sashes open onto ironwork.
function crestHouse(p,w,depth,level){
  const top=7.956,c=0xf1e6cf,sill=0xdbd1bb
  p.box(c,w,top+1.61,depth,0,(top-1.61)/2,-depth/2)
  plaster(p,w,top,c,-1.575,'stucco')
  for(let j=0;j<18;j++)p.box(0x56403a,.109,.272,.598,w*((j+.5)/18-.5),top-.184,.179)
  const n=Math.round(w/.196)
  for(let j=0;j<n;j++){
    const t=w*((j+.5)/n-.5)
    p.rod(j%3?0x9a513c:0xb86a51,[t,top,.514],[t,top+.553,-1.85],.111)
  }
  for(const x of [-3.436,-.981,1.337,3.58]){
    sash(p,x,5.719,1.12,2.42,iron,false,false,true)
    arch(p,x,6.905,.087,.557,.53,.089,iron,0x342f32)
    p.box(iron,.047,2.541,.079,x,5.746,.183)
  }
  for(const [x,span] of [[-3.436,1.363],[.178,3.717],[3.58,1.374]]){
    p.box(sill,span,.194,.751,x,4.413,.286)
    railing(p,span,x,4.502,.634)
  }
  for(const x of [-3.436,-.904,.175,1.246])sash(p,x,2.143,.735,1.575,iron,false,true,true)
  const y=level(3.519)+.249
  lobby(p,3.519,y,1.459,0xd3c193)
  arch(p,3.519,y+2.452,.421,.754,.833,.138,sill,0x3a3027)
}

function broadFlats(p,w,h,level){
  const trim=0xf5eed9,olive=0x969977
  for(const s of pair){
    const face=p.local(s*4.741,0,0)
    face.box(olive,6.831,h-2.336,1.253,0,(h+2.336)/2,.596)
    for(const d of pair){
      const q=face.local(d*1.707,0,1.233)
      for(let i=0;i<3;i++){
        const y=2.336+3.638*i
        q.box(0x545344,3.458,.089,.281,0,y+.018,.105)
        q.box(trim,3.466,.149,.271,0,y+.139,.084)
        for(const k of [-1,0,1])sash(q,k*.953,y+1.981,.768,2.053,trim,false,false,true)
      }
      sash(face,d*1.707,1.003,1.446,1.478,trim,false,false,true)
    }
    cornice(face.local(0,0,1.224),6.899,h,trim,0x645647,true)
    planter(p,level,s*1.55,.746,2)
  }
  for(let i=0;i<3;i++)sash(p,0,4.365+i*3.592,1.56,2.079,trim,false,true,true)
  lobby(p,0,level(0)+.275,1.747,trim)
  p.box(trim,3.023,.21,1.544,0,3.547,.681)
  p.box(0x645647,w,.106,.314,0,h-.069,.107)
}

// Walk-ups on the raised sidewalk, west to east. No curb cuts in the
// entire run. 1145 is a single broad apartment frontage with two bays.
const rowPaint=[0xd1b566,0x91887c,0xb0c1cc,0xa6b3ac,0x874936,0x9f7055,0x97947b,0xe2ddd0]
export function hayesWalkup(lot,{grade,width:w,height,depth},index){
  const color=rowPaint[index],trim=index===4?0xe2c5a2:index===6?0xddd4bb:bone
  const base=grade(0),p=lot.local(0,base,0)
  const h=height??9.68,level=x=>grade(x)-base
  contact(p,level,0,.392,w,1.467)
  if(index===9)return pierceWall(p,w)
  if(index===8)return crestHouse(p,w,depth,level)
  const floors=h>12.2?3:h>8.4?2:1
  const low=3.325+level(-w/2),upper=h-.583
  const broad=w>8.23
  const door=broad?0:(index===3?-1:1)*(w/2-1.471)
  p.box(color,w,h+1.86,depth,0,(h-1.86)/2,-depth/2)
  plaster(p,w,h-.186,color,-1.82,'stucco')
  if(index===6)return broadFlats(p,w,h,level)
  if(index===7){
    cornice(p,w,h,cream,0x506153)
    p.box(cream,3.85,2.87,.685,1.853,4.612,.297)
    p.box(0x506153,3.98,.112,.879,1.853,6.052,.352)
    for(const x of [.754,1.857,2.965])sash(p.local(0,0,.641),x,4.637,.919,2.178,cream,false,false,true)
    for(const x of [-1.935,1.853])for(const y of [7.669,10.634])sash(p,x,y,1.406,1.993,cream,false,false,true)
    for(const x of [-2.637,-1.352])sash(p,x,2.91,1.044,2.483,cream,false,false,true)
    lobby(p,1.853,level(1.853)+.13,1.603,cream)
    p.box(cream,1.993,1.03,1.32,0,h+.452,-.521)
    sash(p,0,h+.425,1.419,.693,cream,false,false,true)
    arch(p,0,h+.785,.104,.713,.732,.146,cream,0x3a433c)
    return
  }
  p.box(trim,w,.147,.233,0,low-.054,.063)
  cornice(p,w,h,trim,index===4?0x69332a:0x937a62,index%3!==0)
  const bw=broad?Math.min(3.576,(w-2.682)/2-.237):Math.min(w-3.32,3.93)
  const sites=broad?[-1,1].map(s=>s*(w/2-bw/2-.201)):[-Math.sign(door)*(w/2-bw/2-.36)]
  for(const x of sites){
    bay(p,x,bw,low,upper,floors,color,trim,null,false,true)
    p.box(trim,bw+.078,.188,.766,x,low-.133,.293)
    const y=level(x-bw/2)+1.642
    for(const s of pair)sash(p,x+s*bw*.197,y,bw*.352,1.696,trim,false,index%2===1,true)
    if(index===4){
      for(let i=0;i<floors;i++)p.box(0x6d4336,bw*.534,.232,.142,x,low+(upper-low)*(i+.144)/floors,.798)
    }
  }
  const span=broad?w-2*bw-1.22:2.066
  for(let i=0;i<floors;i++){
    const y=low+(upper-low)*(i+.485)/floors
    const n=span>4?4:1
    for(let j=0;j<n;j++)sash(p,door+span*((j+.5)/n-.5),y,Math.min(span/n-.22,1.422),1.93,trim,false,true,true)
  }
  if(index===2)fireEscape(p,door,low+.146,floors,(upper-low)/floors,Math.min(span,3.741),iron)
  const width=Math.min(1.798,w*.287)
  const y=level(door-width*.5)+.24
  lobby(p,door,y,width,trim)
}

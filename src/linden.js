// Linden between Octavia and Gough. The street runs east. In each lot +z
// faces the sidewalk, so the coffee counter is on the left as seen from
// across the street and the next address to the west is on the right.
import * as T from 'three'
import {canvas} from './shapes.js'
import {gardenTree,planter,contact} from './scenery-garden.js'
import {bay,sash} from './taylor.js'

const pair=[-1,1],ink=0x222428,milk=0xf1eada,wood=0xb58957,walnut=0x703b25
const steel=0x565856,granite=0xb3a99a,glass=0x95aeb5,cream=0xdac29d
const names=['Dark Garden','Revelation in Fit','Sommer','C L A R E   V.','315','327','344','P R O X Y','HAZIE’S',
  'R I T U A L','A.P.C.','N I G H T B I R D','330','B I E R G A R T E N']
export function lindenMaterials(){
  const [map,g]=canvas(1024,names.length*128)
  g.textAlign='center';g.textBaseline='middle'
  names.forEach((word,i)=>{
    g.font=i===0?'italic bold 108px Georgia,serif':i===1?'82px Georgia,serif':'89px Arial,sans-serif'
    g.fillStyle=i<2?'#ffe2a6':'#fffbee'
    g.fillText(word,512,i*128+66,973)
  })
  // Original painted swaths and wildflowers for the warehouse shutters.
  const [wall,c]=canvas(2048,512)
  const colors=['#1c2630','#427572','#d97d52','#a95873','#35557a','#97af9d','#e2b565']
  c.fillStyle=colors[0];c.fillRect(0,0,2048,512)
  for(let i=0;i<33;i++){
    const x=i*61,y=252+121*Math.cos(i*.56)
    c.save();c.translate(x,y);c.rotate(.81*Math.sin(i*45))
    c.strokeStyle=colors[i%6+1];c.lineWidth=16+(i%5)*9
    c.beginPath();c.moveTo(-106,275);c.bezierCurveTo(333,70,-172,-16,24,-384);c.stroke()
    c.restore()
  }
  for(let i=0;i<14;i++){
    c.save();c.translate(52+i*146,251+167*Math.sin(i*2.01))
    const size=32+26*Math.sin(12*i+2)
    for(let j=0;j<8;j++){
      c.rotate(Math.PI/4)
      c.fillStyle=colors[1+(i+3)%6];c.strokeStyle=colors[0];c.lineWidth=6
      c.beginPath();c.ellipse(0,size,18,size,.25,0,Math.PI*2);c.fill();c.stroke()
    }
    c.fillStyle=colors[1+i%6];c.beginPath();c.arc(0,0,size*.58,0,Math.PI*2);c.fill();c.stroke()
    c.restore()
  }
  return {
    lindenType:new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.38}),
    lindenWall:new T.MeshStandardMaterial({map:wall,vertexColors:true,roughness:.91})
  }
}

function label(p,i,x,y,z,w,h,color=0xffffff){
  p.panel('lindenType',color,x,y,z,w,h,[.004,1-(i+.994)/names.length,.996,1-(i+.006)/names.length])
}
function window(p,x,y,w,h,tint=ink,panes=false){
  sash(p,x,y,w,h,tint,false,panes,true)
}
function wall(p,w,d,lo,hi,tint){
  p.box(tint,w,hi-lo,d,0,(hi+lo)/2,-d/2)
  p.panel('stone',tint,0,(hi+lo)/2,.012,w,hi-lo,[0,0,w/3,(hi-lo)/3],.76)
}
function boards(p,w,lo,hi,color){
  for(let y=lo;y<hi;y+=.187)p.box(color,w,.014,.043,0,y,.024)
}
function upper(p,w,d,lo,h,tint,count,frame=ink){
  wall(p,w,d,lo,h,tint)
  const rows=Math.max(1,Math.round((h-lo)/3.49)),rise=(h-lo)/rows
  for(let i=0;i<rows;i++)for(let j=0;j<count;j++){
    window(p,w*((j+.5)/count-.5),lo+(i+.51)*rise,Math.min(2.42,w/count*.62),Math.min(rise*.58,2.068),frame)
  }
  for(const y of [lo+.08,h-.16])p.box(frame,w,.123,.33,0,y,.121)
}
// A real sales floor behind each opening, with shadowed back wall and
// floor. Shelves, rails, the espresso machine and stock sit inside it.
function shop(p,w,d,h,color,floor,back){
  p.box(color,w,h+1,d-3.12,0,(h-1)/2,-(d+3.12)/2)
  p.box(floor,w,1.06,3.22,0,-.49,-1.51)
  p.box(color,w,.173,3.24,0,h-.08,-1.51)
  for(const s of pair)p.box(color,.31,h+.27,3.27,s*(w/2-.155),h/2,-1.5)
  p.panel('stone',back,0,h/2,-3.09,w-.59,h,[0,0,2,1],.35)
  for(const x of [-w*.29,0,w*.29]){
    p.rod(ink,[x,h,-1.52],[x,h-.45,-1.52],.014)
    p.globe(0xffdda3,x,h-.517,-1.52,.102,.116,.102)
  }
}
function glazed(p,w,h,trim){
  p.panel('glass',glass,0,h/2,.012,w,h)
  p.box(trim,w,.098,.135,0,h-.044,.043)
  for(const s of pair)p.box(trim,.113,h,.151,s*(w/2-.044),h/2,.047)
}
function bottles(p,x,y,z,n,tint){
  for(let i=0;i<n;i++){
    const a=x+i*.174
    p.rod(tint,[a,y,z],[a,y+.24,z],.065)
    p.rod(tint,[a,y+.236,z],[a,y+.319,z],.028)
    p.rod(0xa6783f,[a,y+.299,z],[a,y+.337,z],.034)
  }
}
function coffeeMark(p,x,y,z,size){
  p.box(0x1599b5,.39*size,.697*size,.025,x,y-.131*size,z)
  p.box(0x1599b5,.184*size,.32*size,.025,x,y+.318*size,z)
  p.box(0x1599b5,.229*size,.073*size,.029,x,y+.475*size,z)
}
function kiosk(p,w,d,h){
  const low=3.93
  shop(p,w,d,low,cream,granite,0x664834)
  wall(p,w,d,low,h,0xb4a28e)
  boards(p,w,low,h-.22,0x726157)
  for(const x of [-w/2+.153,0,w/2-.153])p.box(cream,.316,h+.19,.44,x,h/2-.056,.058)
  for(const y of [low,8.431,h-.12])p.box(cream,w,.268,.356,0,y,.119)
  for(const s of pair){
    const bay=p.local(s*w*.247,0,0),span=w*.444
    for(const y of [6.66,10.87])window(bay,0,y,span-.083,1.975,steel,true)
    // Two independently framed, tilted metal bi-fold doors.
    const awning=bay.local(0,3.298,.997)
    awning.box(0x958f80,span,.096,2.16,0,0,0,.395)
    for(let j=-8;j<=8;j++)awning.box(steel,.016,.119,2.146,j*span/17,0,0,.395)
    for(const x of [-span/2,0,span/2])awning.box(ink,.077,.17,2.19,x,0,0,.395)
    for(const z of [-.97,0,.97])awning.box(ink,span,.16,.11,0,-z*.416,z)
    for(const x of [-span/2+.08,span/2-.08])bay.rod(steel,[x,3.73,0],[x,2.927,1.899],.037)
  }
  label(p,4,w/2-.831,4.422,.058,1.96,.394,0x362b22)
  const counter=p.local(-w*.25,0,0)
  for(const y of [.61,1.28,1.93,2.58]){
    counter.box(wood,4.08,.073,.48,0,y,-2.81)
    bottles(counter,-1.77,y+.029,-2.711,6,milk)
    bottles(counter,.33,y+.029,-2.711,8,0x657570)
  }
  counter.box(0xbf9466,3.07,1.134,.791,-.61,.606,-1.14)
  counter.box(walnut,3.22,.092,.899,-.61,1.173,-1.14)
  counter.box(milk,.532,.687,.038,-.61,.642,-.717)
  coffeeMark(counter,-.61,.646,-.689,.316)
  counter.box(0xb5ada0,1.26,.54,.56,-1.47,1.479,-1.01)
  counter.box(steel,1.331,.066,.618,-1.47,1.743,-1.01)
  for(let i=0;i<6;i++)counter.rod(milk,[-1.96+i*.192,1.766,-1.048],[-1.96+i*.192,1.907,-1.048],.071)
  counter.box(0xc3c6bc,1.29,.48,.073,.093,1.462,-.864)
  for(const x of [1.36,2.01])counter.box(milk,.043,2.32,.485,x,1.16,-.462)
  for(let i=0;i<5;i++){
    counter.box(milk,.695,.054,.49,1.69,.137+i*.51,-.461)
    if(i<4)bottles(counter,1.438,.163+i*.51,-.406,4,i%2?0x3c5770:0x465961)
  }
  const right=p.local(w*.244,0,-.26)
  right.box(0x282326,4.33,3.67,.16,0,1.835,-.27)
  for(let j=-1;j<=1;j++)glazed(right.local(j*1.43,0,0),1.43,3.28,walnut)
  for(const s of pair)right.rod(steel,[s*.98,0,1.106],[-s*.98,.982,1.106],.031)
  right.box(wood,2.46,.061,.63,0,1.01,1.102)
  const sign=p.local(.184,.512,2.311,-.38)
  for(const s of pair){
    const board=sign.local(0,0,0,s<0?Math.PI:0)
    board.box(wood,.731,1.076,.047,0,0,.166,-.31)
    const corner=(x,y)=>[x,y,.2-Math.tan(.31)*y]
    function paint(color,r,y0,y1,offset=0){
      board.local(0,0,offset).face('stone',color,corner(-r,y0),corner(r,y0),corner(r,y1),corner(-r,y1))
    }
    paint(milk,.332,-.36,.428)
    paint(0x1599b5,.096,-.19,.113,.013)
    paint(0x1599b5,.046,.113,.239,.013)
    paint(0x1599b5,.055,.239,.274,.013)
  }
}

function garden(p,w,d,h){
  const low=5.16
  upper(p,w,d,low,h,0xb3aa96,3,0x7a654d)
  shop(p,w,d,low,ink,0x645240,0x754834)
  p.box(ink,w,2.016,.232,0,low-1.008,.031)
  boards(p,w,low-1.97,low,0x4b453f)
  label(p,0,0,4.17,.16,6.214,1.08)
  p.box(ink,.846,3.21,.281,0,1.583,.043)
  p.box(ink,w*.43,.918,.281,w*.245,.387,.043)
  // Inclined brass numerals on the narrow central pier.
  for(const [j,n] of [3,2,1].entries()){
    const x=-.196+j*.185,y=1.87-j*.17
    for(const [i,seg] of [[0,'32'],[1,'32'],[2,'32'],[3,'321'],[4,'31'],[5,'2']]){
      if(!seg.includes(String(n)))continue
      const bar=i<3
      p.box(0xf0d28f,bar?.106:.019,bar?.02:.09,.039,x+(bar?0:i===5?-.047:.047),
        y+(bar?.086-i*.086:i===3?.041:-.042),.198)
    }
  }
  const span=(w-.89)/2-.29
  for(const s of pair){
    const face=p.local(s*(span/2+.433),0,0)
    glazed(face,span,3.187,ink)
    for(const t of pair)face.box(ink,.061,3.19,.107,t*span*(s<0?.273:.167),1.599,.106)
    face.box(ink,span,.082,.137,0,2.066,.112)
    for(const y of [1.92,2.536])face.box(wood,span,.054,.57,0,y,-2.713)
    face.rod(0xa08346,[-1.48,2.16,-1.708],[1.48,2.16,-1.708],.033)
    for(let i=0;i<9;i++){
      const x=(i-4)*.31,tint=[0x762634,0x392e34,0xb39368,0x392937,0x934953][(i+(s+1)*2)%5]
      face.rod(0xceab74,[x,2.16,-1.71],[x,1.953,-1.71],.022)
      face.box(tint,.296,1.106,.496,x,1.436,-1.7,0,.065*Math.sin(i))
    }
    if(s===-1){
      label(face,1,0,2.679,.165,1.975,.452)
      for(const t of pair)face.rod(0xe4d2a1,[t*.071,.892,.165],[t*.071,1.274,.165],.026)
    }else{
      for(const x of [-1.18,0,1.18]){
        face.rod(0xcebfa3,[x,.861,-.49],[x,1.405,-.49],.17)
        face.rod(0x322c30,[x,1.343,-.49],[x,1.599,-.49],.365)
        face.rod(0x4d3235,[x,1.599,-.49],[x,1.83,-.49],.214)
      }
    }
  }
}

function rollup(p,x,w,h,color,panes=false){
  p.box(ink,w+.189,h+.27,.104,x,h/2-.063,.084)
  p.box(color,w,h+.17,.069,x,h/2-.089,.152)
  for(let i=1;i<6;i++)p.box(steel,w,.028,.064,x,h*i/6,.177)
  if(panes)for(let i=0;i<5;i++)p.box(ink,w*.162,.318,.05,x+(i-2)*w*.194,h*.76,.198)
}
function sommer(p,w,d,h){
  wall(p,w,d,3.42,h,milk)
  boards(p,w,3.49,h-.29,0xafa899)
  for(const x of [-.32,0,.32])for(const y of [4.89,7.88])window(p,x*w,y,1.48,1.81,milk)
  p.box(milk,w,.198,.274,0,h-.159,.089)
  const left=p.local(-w/4,0,0)
  wall(left,w/2,d,-1,3.42,milk)
  rollup(left,0,4.01,2.73,0xc4baaf,true)
  const q=p.local(w/4,0,0)
  shop(q,w/2,d,3.42,milk,0xb9a28b,0xc1aa8d)
  glazed(q,w/2-.54,3.19,walnut)
  q.box(walnut,w/2-.504,.423,.152,0,.237,.071)
  q.box(walnut,w/2-.44,.173,.218,0,3.198,.095)
  q.box(walnut,.133,3.15,.182,-.47,1.587,.055)
  q.rod(0xc2a76e,[-.622,1.082,.19],[-.622,1.497,.19],.024)
  q.box(walnut,2.51,.083,.42,.814,.466,.16)
  q.box(milk,w/2,.133,.47,0,3.412,.122)
  label(q,2,1.39,1.888,.12,.812,.228)
  label(q,5,-1.179,.638,.12,1.307,.206)
  for(let i=0;i<4;i++){
    const y=.597+i*.55
    q.box(milk,3.85,.063,.59,0,y,-2.647)
    bottles(q,-1.82,y+.024,-2.558,5,[0xa27343,0x68857d,milk,0xbd9954][i])
    for(let j=0;j<6;j++)q.rod(i%2?milk:0xb7a26c,[.033+j*.302,y,-2.549],[.033+j*.302,y+.148,-2.549],.126)
  }
  q.rod(ink,[1.279,3.4,-.398],[1.279,2.393,-.398],.019)
  q.globe(0xffcb8c,1.279,2.312,-.399,.154,.163,.154)
}

function clare(p,w,d,h){
  upper(p,w,d,3.89,h,0xe0dbcb,3,ink)
  shop(p,w,d,3.89,milk,0xe4bbac,0xe4cdb2)
  p.box(milk,w,.811,.314,0,3.525,.076)
  label(p,3,0,3.524,.244,2.69,.529,ink)
  for(let i=0;i<4;i++){
    const width=(w-.56)/4,q=p.local((i-1.5)*width,0,0)
    glazed(q,width,3.145,ink)
    q.box(ink,width,.066,.157,0,2.479,.039)
    if(i===1){
      q.rod(0xc69856,[.78,.966,.155],[.78,1.436,.155],.031)
      label(q,6,0,2.792,.062,1.767,.294)
    }else q.box(ink,width,.326,.151,0,.173,.021)
  }
  const hues=[0xb36b39,0xe5b636,0x8e3333,0x555c44,0x3b4d64,0xc98262]
  for(const s of pair){
    const q=p.local(s*2.01,0,-2.56)
    q.box(wood,3.714,.768,.749,0,.417,0)
    for(let j=0;j<3;j++){
      const y=.817+.652*j
      q.box(0xd5b380,3.72,.076,.617,0,y,0)
      for(let i=0;i<4;i++){
        const x=.888*(i-1.5),c=hues[(i+j*2+(s+1))%6]
        q.box(c,.509,.323,.209,x,y+.198,.112)
        for(let k=0;k<6;k++){
          const point=t=>[x+.127*Math.cos(t),y+.311+.177*Math.sin(t),.112]
          q.rod(c,point(k*Math.PI/6),point((k+1)*Math.PI/6),.023)
        }
      }
    }
  }
  for(const s of pair)planter(p,()=>0,s*(w/2-.48),.717,s+6)
}

function warehouse(p,w,d,h){
  wall(p,w,d,-1,h,0x925642)
  p.box(ink,w,.182,.354,0,h-.153,.119)
  p.panel('lindenWall',0xffffff,0,h/2-.019,.036,w-.191,h-.373,undefined,.76)
  // Each moving shutter carries the continuation of the painted wall.
  for(const [x,span] of [[-16.26,3.51],[-.92,6.54],[10.882,3.84]]){
    p.box(ink,span+.243,3.493,.132,x,1.596,.098)
    p.panel('lindenWall',0xe8e2de,x,1.545,.175,span,3.284,
      [.5+(x-span/2)/w,0,.5+(x+span/2)/w,.419],.68)
    for(let j=0;j<17;j++)p.box(0x393533,span,.019,.052,x,.152+j*.187,.176)
  }
  for(const x of [-.253,.133,.406])p.rod(ink,[x*w,0,.17],[x*w,h-.15,.17],.082)
  for(const x of [-.388,.29]){
    p.box(steel,1.388,2.48,.123,x*w,1.192,.109)
    window(p,x*w,1.855,.793,.666,ink)
  }
}

function containers(p,w){
  p.box(granite,w,.42,16,0,-.161,-8)
  const shade=0x56606a
  function unit(x,y,z,width,color){
    p.box(color,width,2.874,3.232,x,y+1.441,z-1.616)
    for(let i=0;i<width/.184;i++)p.box(color,.068,2.722,.197,x-width/2+.073+i*.184,y+1.414,z-.029)
    for(const t of [y+.092,y+2.792])p.box(color,width,.117,.267,x,t,z)
    for(const s of pair)p.box(steel,.12,2.86,.185,x+s*(width/2-.069),y+1.443,z+.032)
  }
  unit(-8.83,0,-1.44,8.58,shade)
  unit(6.77,0,-4.12,12.34,0xacb6bd)
  unit(6.77,2.87,-4.12,12.34,0xc4c4b8)
  const shop=p.local(4.751,0,-3.91)
  shop.box(ink,7.816,2.63,.11,0,1.372,0)
  for(let j=0;j<4;j++)glazed(shop.local((j-1.5)*1.936,0,.083),1.93,2.66,steel)
  shop.box(0xd3ba72,8.11,.106,3.093,0,3.034,1.243,.116)
  for(const s of pair)shop.rod(steel,[s*3.975,0,2.717],[s*3.975,2.874,2.717],.043)
  for(const x of [-3.3,-2.31,-1.453,2.44,3.58])planter(shop,()=>.05,x,1.73+.78*Math.cos(x*7),Math.floor(x*x))
  label(p,7,-8.86,1.762,-1.33,4.529,.716)
  // The red counter faces Octavia. The Linden end is the container's
  // short closed side, not another window for the same cafe.
  const counter=p.local(-w/2,0,-7.74,-Math.PI/2)
  counter.box(shade,10.14,2.873,3.12,0,1.441,-1.6)
  counter.box(ink,9.628,1.556,.177,0,1.774,.018)
  counter.box(0xa01e1e,9.847,1.121,.36,0,.531,.063)
  for(let i=-4;i<=4;i++){
    const x=i*1.06
    counter.box(steel,.065,2.74,.17,x,1.419,.123)
    if(i%2)bottles(counter,x+.154,1.13,.219,4,milk)
  }
  counter.box(wood,9.94,.082,.514,0,1.118,.203)
  counter.box(milk,10.32,.132,1.851,0,2.904,.754,.143)
  counter.box(milk,10.25,.518,.092,0,2.69,1.629)
  label(counter,9,0,2.702,1.685,3.745,.527,0xb52019)
  for(const x of [-4.9,4.9])counter.rod(steel,[x,0,1.413],[x,2.802,1.413],.039)
  // Courtyard projection screen. No movie or photographic texture.
  p.box(steel,13.63,6.447,.441,-4.46,4.973,-14.294)
  p.box(0xe4e1d7,13.47,6.27,.108,-4.46,4.975,-14.021)
  for(const x of [-10,-3,.27])p.box(steel,.231,3,.199,x,1.39,-14.246)
  const brace=p.local(-4.46,0,-14.57,Math.PI)
  for(const x of [-6.7,-2.24,2.24,6.7]){
    brace.box(steel,.127,6.464,.145,x,4.972,0)
    if(x<6)for(const s of pair)brace.rod(steel,[x+2.23+2.23*s,1.751,0],[x+2.23-2.23*s,8.174,0],.048)
  }
}

function picnic(q){
  for(const s of pair){
    for(const t of pair)q.rod(steel,[s*.866,-.11,t*.78],[s*.866,.74,-t*.31],.035)
    q.box(wood,2.37,.076,.315,0,.419,s*.708)
  }
  for(let j=-2;j<=2;j++)q.box(wood,2.37,.083,.17,0,.747,j*.183)
}

// 424 Octavia. The fenced garden occupies the east edge opposite the
// playground. It has no house footprint to anchor a conventional facade.
export function biergarten(p,block){
  const y=x=>block.y(x)+.154
  const lo=block.lo+3.66,hi=block.hi-3.66
  for(let i=0;i<16;i++){
    const a=lo+i*(hi-lo)/16,b=a+(hi-lo)/16
    p.face('ground',0x938b7b,[a,y(a)+.027,0],[b,y(b)+.027,0],[b,y(b)+.027,-9.5],[a,y(a)+.027,-9.5])
    const post=p.local(a,y(a),-.42)
    post.rod(steel,[0,0,0],[0,2.146,0],.043)
    if(i===4||i===14||i===15)continue
    for(const u of [.23,1.92])p.rod(steel,[a,y(a)+u,-.42],[b,y(b)+u,-.42],.031)
    for(let j=0;j<8;j++){
      const t=j*.241
      post.rod(steel,[t,0,0],[t,1.916,0],.012)
      post.foliage(j%2?0x668450:0x7d994d,t,.661+.651*Math.cos(t*7),.083,.682,1.27,t,.55,.77)
      post.foliage(j%2?0x8e9443:0x9ba64e,t,1.897+.124*Math.cos(a+j),.046,.83,.817,-t,.412,.77)
    }
  }
  for(const x of [14.5,22.5,30.5,38.5]){
    const q=p.local(x,y(x),-8.17)
    q.box(0x858884,7.98,2.993,2.59,0,1.354,0)
    for(let i=-19;i<=19;i++)q.box(steel,.044,2.8,.099,.198*i,1.398,1.312)
    if(x===22.5||x===30.5){
      q.box(ink,6.081,1.487,.162,0,1.786,1.43)
      q.box(wood,6.392,.096,.743,0,1.123,1.577)
      for(const s of pair)bottles(q,s*1.8-.39,1.171,1.65,5,milk)
    }
    for(const z of [-4.89,-2.016])if(x!==38.5)for(const s of pair)picnic(p.local(x+1.728*s,y(x+1.728*s),z))
    p.rod(steel,[x,y(x),-.49],[x,y(x)+3.62,-.49],.041)
    for(let j=0;j<8;j++){
      const pt=k=>[x,y(x)+3.58-.714*Math.sin(k*Math.PI/8),-.49-k*.962]
      p.rod(ink,pt(j),pt(j+1),.02)
      p.globe(0xffdb95,...pt(j),.08,.099,.08)
    }
  }
  const gate=p.local(18.791,y(18.791),-.217)
  gate.box(0x463930,3.599,.821,.123,0,2.294,0)
  label(gate,13,0,2.313,.077,3.614,.426)
  for(const x of [-1.23,1.23])gate.box(walnut,.124,2.61,.115,x,1.264,-.11)
}

// The Hayes forecourt and the Linden containers meet behind the screen.
// Grade the open ground from the sidewalk to the lower, level terrace.
function forecourt(p,w,grade,road){
  const depth=15.16,base=grade(0)
  const back=road.blocks[78].y(24.25)+.154+.049-base
  const y=(x,z)=>back+(grade(x)+.032-base-back)*Math.min(1,(z+depth)/(depth-2.4))
  const at=(x,z)=>[x,y(x,z),z]
  for(let i=0;i<16;i++){
    const x=w*(i/16-.5),r=x+w/16
    p.face('ground',0xb0aa9d,at(x,0),at(r,0),at(r,-2.4),at(x,-2.4),[0,0,1,1])
    p.face('ground',0xb0aa9d,at(x,-2.4),at(r,-2.4),at(r,-depth),at(x,-depth),[0,1,1,7])
  }
  const paint=[0xe89d42,0x678f86,0xe47351,0xd5ca7e,0x8a9f6a]
  for(let i=0;i<9;i++){
    if(i===2||i===6)continue
    const x=(i-4)*2.896,q=p.local(...at(x,-1.43))
    q.box(paint[i%5],2.79,.738,1.29,0,.299,0)
    q.box(ink,2.624,.105,1.15,0,.638,0)
    for(let j=0;j<21;j++){
      const t=j*2.4,green=j%2?0xb2ab60:0x76995a
      q.foliage(green,.124*(j-10),.884,.362*Math.sin(t),.743,1+.342*Math.cos(t),t,.49,.64*Math.cos(t))
    }
  }
  for(const x of [-9,-3.85,1.32,9.4])for(const z of [-5.1,-9.7]){
    picnic(p.local(...at(x,z),.16*Math.sin(x)))
  }
  for(const z of [-4.5,-9.64,-13.75]){
    const q=p.local(...at(w/2-.748,z))
    q.rod(steel,[0,-.08,0],[0,4.112,0],.053)
    for(let j=0;j<12;j++){
      const y=k=>4.09-.903*Math.sin(k*Math.PI/12)
      q.rod(ink,[-j*1.97,y(j),0],[-(j+1)*1.97,y(j+1),0],.019)
      q.globe(0xffdaa8,-j*1.97,y(j)-.089,0,.067,.1,.067)
    }
    q.rod(steel,[-23.64,-.49,0],[-23.64,4.116,0],.053)
  }
}

function studio(p,w,d,h){
  wall(p,w,d,-1,h,0xafafa1)
  for(const y of [h-.13,3.84])p.box(steel,w,.177,.439,0,y,.099)
  for(let i=0;i<7;i++){
    const x=(i-3)*3.613
    p.box(0xd3cdc2,.177,4.346,.264,x-1.813,2.18,.123)
    if(i===1)rollup(p,x,3.308,3.441,0x857d71,true)
    else{
      window(p,x,2.478,3.097,2.093,steel,true)
      p.box(0xcac3b2,3.24,.109,.361,x,1.223,.138)
    }
  }
}

// Behind the warehouse the low yard and gates leave the brick return
// exposed, unlike the taller residential frontage on the next block.
function yard(p,w,d,h){
  const yard=p.local(-w*.175,0,-7.68)
  wall(yard,w*.615,d-7.68,-1,h,0x585e65)
  for(const s of pair)window(yard,s*1.738,5.853,1.27,2.116,milk)
  for(const x of [-w/2,-.094,3.022,w/2])p.rod(steel,[x,-.01,0],[x,2.31,0],.066)
  for(const y of [.18,2.23])p.rod(steel,[-w/2,y,0],[w/2,y,0],.04)
  for(let i=-25;i<=25;i++)p.rod(steel,[i*.237,.18,0],[i*.237,2.23,0],.018)
  p.box(0xb6b4a8,3.41,2.42,5.51,2.67,1.236,-4.52)
  p.box(0x9a9b8e,3.49,.22,5.63,2.67,2.476,-4.52)
  window(p.local(2.67,0,-1.755),0,1.68,2.02,.825,steel)
  for(const x of [-5.17,-3.923,-2.794])planter(p,()=>0,x,-1.032,3)
}

function modernLoft(p,w,d,h){
  const blue=0x414e62,rust=0xa1583e
  wall(p,w,d,-1,h,blue)
  for(const s of pair){
    p.box(rust,.227,h,.719,s*(w/2-.138),h/2,.347)
    window(p,s*3.787,2.051,2.692,2.785,ink,true)
  }
  const flank=p.local(-w/2,0,-d/2,-Math.PI/2)
  flank.panel('lindenWall',0xffe4a1,-d*.218,h*.547,.021,d*.494,h*.87,[.423,.005,.571,.995])
  for(let j=0;j<3;j++){
    const y=4.769+j*3.067
    window(p,0,y,w-.993,2.49,steel,true)
    for(const x of [.143,.383])window(flank,x*d,y,d*.183,1.106,ink)
    p.box(rust,w,.147,.623,0,y-1.371,.283)
  }
  rollup(p,.193,3.892,3.002,steel,true)
}

function clapboard(p,w,d,h){
  const gray=0x979281
  wall(p,w,d,-1,h,gray)
  boards(p,w,.114,h-.277,0x6c695e)
  for(const x of [-.369,-.134,.134,.369]){
    window(p,x*w,1.813,1.302,1.623,milk)
    window(p,x*w,5.977,1.51,1.912,milk)
  }
  p.box(milk,w,.19,.271,0,h-.26,.104)
  p.box(milk,w,.111,.229,0,4.218,.095)
  p.box(0x47413a,1.419,2.841,.214,0,1.304,.132)
  for(const y of [.785,1.966])p.box(0x5c5348,1.149,.861,.056,0,y,.241)
  p.rod(cream,[.521,1.057,.298],[.521,1.368,.298],.024)
}

function opposite(p,w,d,h,driveway){
  wall(p,w,d,-1,h,0x949285)
  const frame=0xe0ded0
  for(let i=0;i<4;i++)for(const s of pair)window(p,s*w*.234,4.86+i*3.171,w*.377,1.887,frame)
  for(const y of [3.34,9.76,h-.146])p.box(steel,w,.128,.289,0,y,.101)
  if(driveway!=null)rollup(p,Math.min(w/2-1.582,driveway),2.74,2.73,0x888885,true)
  for(const x of driveway!=null?[-w*.294]:[-w*.231,w*.231])window(p,x,1.98,2.046,1.897,steel,true)
}

function goughCorner(p,w,d,h,side){
  const q=p.local(side*w/2,0,-d/2,side*Math.PI/2)
  if(side<0){
    // Light stucco, multi-storey glazing and a pair of alley garages.
    wall(p,w,d,-1,h,0xaaa99c)
    for(const [f,span] of [[p,w],[q,d]]){
      for(const y of [3.54,h-.19])f.box(steel,span,.142,.332,0,y,.111)
      f.box(0x666d71,span*.297,h-3.69,.4,span*.297,(h+3.52)/2,.18)
      for(let i=0;i<4;i++){
        const y=5.083+3.09*i
        const bay=f.local(span*.297,y,.398)
        window(bay,0,0,span*.267,2.71,steel)
        window(f,-span*.071,y,span*.226,1.37,milk)
        window(f,-span*.36,y,span*.187,1.27,milk)
      }
    }
    for(const s of pair)rollup(q,s*d*.24,d*.382,2.855,s>0?0xadaeae:0x807e79,true)
    for(let i=-2;i<=2;i++){
      const x=1.72*i
      p.box(steel,1.721,3.36,.105,x,1.649,.079)
      p.panel('stone',milk,x,1.652,.139,1.64,3.251)
      p.panel('glass',glass,x,1.652,.153,1.64,3.251)
    }
    return
  }
  const graphite=0x36393e,black=0x25272a,slate=0x404853
  wall(p,w,d,-1,4.382,graphite)
  const tower=p.local(-w*.174,0,-.627)
  wall(tower,w*.638,d-.627,4.382,h,slate)
  bay(tower,0,3.87,4.434,h-.196,1,slate,ink,-1,false,true)
  const cheek=tower.local(w*.319,0,-(d-.627)/2,Math.PI/2)
  for(const s of pair)window(cheek,s*1.99,6.423,1.293,1.82,ink)
  for(const [f,span] of [[p,w],[q,d]]){
    for(const y of [3.146,3.332,4.289])f.box(black,span,.164,.287,0,y,.093)
    for(const y of [.765,1.557,2.367])f.box(0x817e76,span,.029,.07,0,y,.039)
  }
  rollup(q,-.67,4.318,2.884,0xc54928)
  q.box(black,1.16,2.91,.163,2.339,1.344,.094)
  q.rod(granite,[1.961,1.004,.195],[1.961,1.32,.195],.031)
  for(const x of [-2.2,2.2]){
    p.box(black,.184,.291,.233,x,2.70,.168)
    p.globe(0xffce86,x,2.527,.204,.073,.069,.077)
  }
}

function goughEast(p,w,d,h,side){
  const q=p.local(side*w/2,0,-d/2,side*Math.PI/2)
  if(side<0){
    const terra=0xb3664c
    wall(p,w,d,-1,h,0xbca88a)
    for(const [face,width] of [[p,w],[q,d]]){
      for(let i=-1;i<=1;i++){
        const x=width*i*.331
        window(face,x,1.872,width*.296,3.48,steel)
        face.panel('stone',0x75b6bb,x,1.243,.184,width*.29,1.995,[0,0,2,1],.63)
        const bay=face.local(x,0,0)
        if(i===0)bay.box(terra,width*.303,10.27,.53,0,9.421,.232)
        for(let j=0;j<3;j++)window(bay.local(0,0,i===0?.513:0),0,6.237+3.477*j,width*.268,2.39,steel,true)
      }
      for(const y of [4.081,h-.211])face.box(steel,width,.246,.42,0,y,.134)
    }
    return
  }
  // 330 Gough turns the corner onto Linden. Look for the small
  // porthole in the unmarked red door on the side street.
  nightbird(p,w,d,h,false)
  nightbirdReturn(q,d,h,true)
}

function nightbird(p,w,d,h,entrance){
  const ochre=0x967652,tan=0xcbb18d
  wall(p,w,d,-1,h,ochre)
  p.box(ink,w,4.689,.267,0,1.903,.067)
  for(const y of [4.135,h-.134])p.box(tan,w,.159,.459,0,y,.156)
  for(let i=-1;i<=1;i++){
    const x=i*w*.323
    for(const y of [5.987,9.198])window(p,x,y,w*.21,1.827,tan)
    if(entrance&&i===1)continue
    p.box(0x71532f,w*.293,2.814,.079,x,1.817,.234)
    for(let j=0;j<23;j++)p.box(0xc79545,w*.291,.026,.051,x,.563+.116*j,.265)
    p.panel('glass',0xb78848,x,1.842,.303,w*.285,2.791)
    p.box(ink,.09,2.933,.129,x,1.804,.327)
  }
  if(!entrance)return
  // On the south end of the center parcel, just clear of the ficus.
  p=p.local(w*.323,0,0)
  p.box(walnut,2.646,3.795,.298,0,1.817,.257)
  p.box(0x301f18,2.032,3.156,.113,0,1.54,.421)
  for(const s of pair){
    p.box(wood,.102,3.78,.208,s*1.271,1.86,.406)
    p.box(walnut,.189,.777,.102,s*1.409,1.666,.286)
    p.globe(0xffda95,s*1.409,1.693,.409,.074,.243,.072)
    p.rod(wood,[s*.315,1.758,.485],[0,1.241,.485],.052)
    p.rod(wood,[s*.315,1.758,.485],[s*.481,2.316,.485],.059)
    p.rod(wood,[s*.42,2.19,.485],[0,2.004,.485],.041)
    p.rod(cream,[s*.178,2.016,.506],[s*.178,2.016,.549],.069)
  }
  label(p,11,0,3.418,.433,2.619,.228)
  label(p,12,0,2.815,.491,1.431,.274)
}

function nightbirdReturn(p,w,h,entry){
  p.box(0x9c8059,w,h-3.733,.12,0,(h+3.733)/2,.045)
  for(const y of [5.937,9.149])for(const s of pair)window(p,s*w*.234,y,w*.272,1.78,cream)
  p.box(ink,w,4.77,.168,0,1.817,.079)
  for(const y of [3.86,h-.251])p.box(cream,w,.172,.434,0,y,.121)
  if(!entry)return
  const door=p.local(2.337,0,.166)
  door.box(0x111317,1.469,2.912,.249,0,1.39,.05)
  door.box(0x932f27,1.243,2.613,.073,0,1.231,.188)
  door.rod(cream,[0,1.686,.23],[0,1.686,.328],.253)
  door.rod(ink,[0,1.686,.321],[0,1.686,.347],.207)
  door.rod(wood,[.471,.849,.236],[.471,1.284,.236],.037)
  door.globe(0xffb366,0,2.977,.22,.13,.128,.134)
}

// 501 Hayes. The longer wall faces the street, while the shorter dining
// room windows and bay look east onto the pedestrian plaza.
function hazies(p,w,h){
  const d=14.56,low=4.58,red=0xbb5541,bone=0xeadabc
  const east=p.local(-w/2,0,-d/2,-Math.PI/2)
  wall(p,w,d,low,h,red)
  p.box(ink,w,1.02,d,0,-.455,-d/2)
  p.box(0x47261b,w-3.6,low,d-3.68,1.8,low/2,-(d+3.68)/2)
  for(const [f,span,count] of [[p,w,6],[east,d,4]]){
    for(const y of [low,low+.323,h-.645,h-.461,h-.116])
      f.box(bone,span,.148,.415,0,y,.146)
    for(let i=0;i<span/.361;i++)f.box(bone,.148,.314,.372,-span/2+.1+i*.361,h-.311,.169)
    f.box(bone,span,.912,.493,0,low-.467,.054)
    f.box(0x4e3931,span,.158,.563,0,3.642,.113)
    for(let i=0;i<count;i++){
      const step=span/count,x=step*(i+.5)-span/2
      if(!i||i===count-1)bay(f,x,step-.026,low+.153,h-.704,2,red,bone,-1,false,true)
      else for(const y of [6.586,10.377]){
        for(const s of pair)window(f,x+s*.711,y,1.22,2.108,bone)
        f.box(bone,3.046,.166,.266,x,y+1.179,.123)
      }
      const q=f.local(x,0,0)
      glazed(q,step,3.64,ink)
      q.box(ink,step,.109,.185,0,2.853,.072)
      q.box(ink,.089,3.687,.231,0,1.834,.085)
      q.box(ink,.297,3.72,.388,-step/2,1.816,.039)
      if(f===p&&i===1){
        label(q,8,0,3.217,.175,3.03,.56)
        for(const s of pair)q.rod(cream,[s*.158,.979,.181],[s*.158,1.52,.181],.034)
      }else{
        q.box(0x63372c,step,.652,.284,0,.203,.092)
        // Set tables, with pools of warm pendant light behind the glass.
        q.rod(steel,[0,.04,-1.063],[0,.814,-1.063],.089)
        q.rod(wood,[0,.809,-1.063],[0,.9,-1.063],.657)
        for(const s of pair){
          q.box(walnut,.134,1.027,.618,s*.889,.554,-1.064)
          q.box(0x934934,.551,.127,.632,s*.689,.519,-1.067)
          q.rod(milk,[s*.39,.901,-1.066],[s*.39,.933,-1.066],.164)
        }
        q.rod(ink,[0,low,-1.063],[0,2.356,-1.063],.025)
        q.globe(0xffca7f,0,2.198,-1.063,.219,.237,.219)
      }
    }
  }
  const blade=p.local(-w*.264,5.22,1.155)
  for(const y of [-.991,.975])blade.box(ink,.108,.095,1.99,0,y,-.262)
  blade.box(milk,.253,2.851,1.256,0,0,0)
  for(const s of pair){
    const side=blade.local(s*.129,0,0,s*Math.PI/2)
    label(side,8,0,0,.01,2.11,.286,ink)
    for(const t of pair){
      side.box(ink,1.135,.023,.039,0,t*1.357,.01)
      side.box(ink,.023,2.711,.039,t*.55,0,.01)
      side.rod(ink,[0,t*.237,.017],[0,t*.604,.017],.014)
      side.rod(ink,[-.117,t*.609,.017],[.117,t*.609,.017],.014)
    }
  }
}

// Keep the wider industrial parcels intact. These ranges are measured
// along the street from Octavia in the same coordinates as lotPlan.
export function lindenPlan(plan,index,side){
  if(!plan)return
  const spans=index===78?(side===1?[[33.21,69.6]]:[[11.08,37.42],[81.04,107.41]]):
    side===1&&index===72?[[118.665,141.24]]:side===1&&index===73?[[11.08,38.7325]]:[]
  for(const [a,b] of spans){
    const i=plan.findIndex(l=>Math.abs(l.a-a)<.01),j=plan.findIndex(l=>Math.abs(l.b-b)<.01)
    if(i>=0&&j>i)plan.splice(i,j-i+1,{a:plan[i].a,b:plan[j].b})
  }
}

export function lindenStreet(lot,ctx){
  const {id,block,a,b,width:w,depth:d,grade,height:h,side,driveway,corner,road}=ctx
  if(id!==3||![36,37,72,73,77,78,79,87].includes(block.index))return false
  const p=lot.local(0,grade(0),0)
  if(block.name==='Gough'){
    if(corner&&((block.index===36&&b>40)||(block.index===37&&a<10))){
      if(side===1)goughCorner(p,w,d,h,corner.side)
      else goughEast(p,w,d,h,corner.side)
    }else if(block.index===36&&a>20&&a<21){
      if(side<0)nightbird(p,w,d,h,true)
      else{
        opposite(p,w,d,h,null)
        p.box(steel,w-.216,3.526,.51,0,1.691,.023)
        for(const x of [-.296,0,.296]){
          const face=p.local(w*x,0,.289)
          face.panel('stone',x===0?0x6f6f66:milk,0,1.657,0,w*.29,3.269)
          face.panel('glass',glass,0,1.657,.017,w*.29,3.269)
          if(x!==0)label(face,10,0,1.573,.03,4.796,.734,ink)
        }
      }
    }else return false
    return true
  }
  if(block.index===79&&side===-1&&block.name==='Linden'&&b<=34.61){
    wall(p,w,d,-1,h,0x9b8357)
    nightbirdReturn(p,w,h,false)
    return true
  }
  if(block.name==='Hayes'&&side===1){
    if(block.index===72&&b>141&&w>22)hazies(p,w,h)
    else if(block.index===73&&a<12&&w>27)forecourt(p,w,grade,road)
    else return false
    return true
  }
  // The same red building at 501 Hayes also fronts the end of Linden.
  if(block.index===77&&block.name==='Linden'&&side===-1&&b>141){
    const depth=16.595,red=0xbb5541,bone=0xeadabc
    const top=h+road.blocks[72].y(129.9525)+.154-grade(0)
    upper(p,w,depth,3.96,top,red,4,bone)
    wall(p,w,depth,-1,3.96,0x9b553e)
    window(p,-w*.226,2.153,3.379,1.723,ink,true)
    window(p,w*.223,2.153,3.379,1.723,ink,true)
    const back=p.local(w/2,0,-depth/2,Math.PI/2)
    for(const x of [-5.96,0,5.96]){
      bay(back,x,3.73,4.4,top-.682,2,red,bone,-1,false,true)
      window(back,x,1.973,2.989,2.376,ink,true)
    }
    for(const y of [4.283,top-.632,top-.199])back.box(bone,depth,.183,.453,0,y,.177)
    return true
  }
  if((block.index===87&&side===-1||block.index===77&&side===1)&&b>131&&b<132){
    const depth=16.068,red=0xa64237,plaster=side<0?red:0xc8bca9,trim=side<0?0x723a36:milk
    const east=p.local(-side*w/2,0,-depth/2,-side*Math.PI/2)
    wall(p,w,depth,-1,h,plaster)
    if(driveway!=null)rollup(p,driveway,4.414,2.779,0x703b35,true)
    for(const [face,width] of [[p,w],[east,depth]]){
      for(const t of pair){
        bay(face,t*width*.264,3.544,3.153,h-.306,side<0?2:3,plaster,trim,-1,false,true)
      }
      for(const y of [3.117,h-.167])face.box(trim,width,.165,.379,0,y,.111)
    }
    for(const s of pair)window(east,s*4.256,1.866,1.74,1.1,trim,true)
    return true
  }
  if(block.index!==78||block.name!=='Linden')return false
  const covers=x=>a<=x&&b>x
  if(side===1){
    if(covers(105))kiosk(p,w,d,h)
    else if(covers(99.3))garden(p,w,d,h)
    else if(covers(87.18))sommer(p,w,d,h)
    else if(covers(51.4)&&w>36)warehouse(p,w,d,h)
    else if(covers(25))yard(p,w,d,h)
    else if(covers(116))clapboard(p,w,d,h)
    else if(covers(77)){
      upper(p,w,d,3.51,h,0xb6a087,3,milk)
      wall(p,w,d,-1,3.51,0x9d866f)
      rollup(p,-3.054,5.211,2.983,walnut,true)
      window(p,2.432,1.822,3.14,1.873,steel,true)
    }
    else return false
  }else{
    if(covers(64.82))clare(p,w,d,h)
    else if(covers(24.25)&&w>26)containers(p,w)
    else if(covers(43.6))modernLoft(p,w,d,h)
    else if(covers(52.5)||covers(69.4)){
      upper(p,w,d,3.51,h,a<60?0xc7b49e:0xb9b6aa,3,steel)
      wall(p,w,d,-1,3.51,0x948b78)
      rollup(p,-w*.289,w*.342,3.092,steel,true)
      window(p,w*.168,1.859,w*.408,2.116,ink,true)
    }
    else if(covers(94.22)&&w>26)studio(p,w,d,h)
    else if(a>=107)opposite(p,w,d,h,driveway)
    else return false
  }
  return true
}

// Recycled curb stones edge the planting beds in the living alley. The
// model keeps them on the sidewalk so drivers can still use every stall.
export function lindenGarden(p,block,side,random){
  const y=x=>block.y(-side*x)+.154
  const at=(s,z)=>p.local(-side*s,block.y(s)+.154,z)
  const beds=side===1?[95,99.16,110.23,116.05]:[93.4,99.38,110.87,116.82]
  for(const [i,s] of beds.entries()){
    const q=at(s,2.844)
    contact(p,y,-side*s,2.84,3.82,1.38)
    q.box(0x504233,2.14,.081,1.1,0,.035,0)
    q.box(granite,1.77,.403,.612,1.937,.207,.11)
    q.box(0xccc1ad,1.77,.057,.624,1.937,.43,.11)
    for(let j=0;j<21;j++){
      const theta=j*2.4,px=random()*1.913-.96,pz=random()*.809-.394
      const h=.478+random()*.336
      q.foliage(j%2?0x97ac73:0x7f9363,px,h*.489,pz,.429,h,theta,.42,.53*Math.cos(theta))
      if(j%4===0)q.rod(0x9783a4,[px,.58,pz],[px+.041,.79,pz],.044)
    }
    if(side<0||i===3)gardenTree(q.local(0,.032,0),4.76+i*.409,random,false,'d',i===2?6:3)
  }
  if(side===1){
    const q=at(105.64,3.222)
    q.box(0xd9a341,2.736,.029,.695,0,.041,0)
    for(let i=0;i<25;i++)for(let j=0;j<5;j++)
      q.box(0xefbc52,.043,.014,.047,(i-12)*.107,.061,(j-2)*.126)
    const bike=at(112.465,2.91)
    for(const s of pair)bike.rod(steel,[s*.368,0,0],[s*.368,.715,0],.044)
    for(let i=0;i<10;i++){
      const pt=k=>[.368*Math.cos(k*Math.PI/10),.715+.368*Math.sin(k*Math.PI/10),0]
      bike.rod(steel,pt(i),pt(i+1),.045)
    }
  }
}

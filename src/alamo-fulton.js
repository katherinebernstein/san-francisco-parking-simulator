// North sidewalk of Fulton. Distances run east from the cross street.
// Each Scott corner owns its return on the far side of the intersection.
// References for the two landmarks: alamosquare.org/explore/ and
// victorianalliance.org/the-westerfeld-house-history/. August 2025
// Mapillary views along Fulton supplied the neighboring colors and bays.
// All architecture below is built from meshes and shared game finishes.
import {arch,garage,cornice,fireEscape,railing} from './masonry.js'
import {sash,bay} from './taylor.js'
import {contact,planter} from './scenery-garden.js'

const half=Math.PI/2,both=[-1,1],cream=0xf5e9d3,iron=0x302a25,slate=0x4f4b4b
const sage=0x968367,chocolate=0x51352c,bronze=0x966343,honey=0xce9756
const level=(block,x)=>block.y(x)+.154
const windowPane=(p,x,y,w,h,tone)=>sash(p,x,y,w,h,tone,false,false,true)

function hip(p,w,d,top,h,color){
  const a=w/2,b=d/2,r=Math.max(0,a-b),s=Math.max(0,b-a)
  for(const i of both){
    p.face('stone',color,[-a,top,b*i],[a,top,b*i],[r,top+h,s*i],[-r,top+h,s*i],[0,0,w/3,h/2])
    p.face('stone',color,[a*i,top,-b],[a*i,top,b],[r*i,top+h,s],[r*i,top+h,-s],[0,0,d/3,h/2])
  }
}

function pediment(p,x,y,z,w,h,body,paint){
  const peak=[x,y+h,z]
  p.face('clapboard',body,[x-w/2,y,z],[x+w/2,y,z],peak,peak,[0,0,1,h/2.7])
  for(const i of both)p.box(paint,Math.hypot(w/2,h)+.11,.117,.257,x+i*w/4,y+h/2,z,0,-i*Math.atan2(h,w/2))
  p.box(paint,w+.073,.12,.238,x,y,z)
}

function entry(p,x,w,grade,landing,run,trim,door){
  const foot=grade(x)-.034,n=Math.max(2,Math.round((landing-foot)/.175))
  const step=(run-.66)/n
  p.box(trim,w,landing+.76,.68,x,(landing-.76)/2,.34)
  for(let i=0;i<n;i++){
    const h=landing+(foot-landing)*i/n,z=.66+(i+.5)*step
    p.box(0xa4998e,w,h-foot+.2,step+.006,x,(h+foot-.2)/2,z)
    p.box(0xd1beaa,w+.025,.046,step+.047,x,h,z)
  }
  for(const i of both){
    const t=x+i*w/2
    for(const [a,b] of [[.66,landing],[run,foot]]){
      p.box(trim,.156,.93,.151,t,b+.45,a)
      p.box(door,.204,.063,.188,t,b+.927,a)
    }
    for(const y of [.21,.88])p.rod(door,[t,landing+y,.66],[t,foot+y,run],.039)
    for(let j=1;j<n;j+=2){
      const h=landing+(foot-landing)*j/n
      p.box(trim,.044,.7,.048,t,h+.552,.66+step*j)
    }
  }
  p.box(trim,1.62,2.86,.19,x,landing+1.43,.106)
  p.box(iron,1.43,2.73,.146,x,landing+1.36,.155)
  p.box(door,1.235,2.465,.142,x,landing+1.235,.201)
  for(const i of both){
    p.panel('light',0x50403b,x+i*.277,landing+1.523,.282,.449,1.47,undefined,.35)
    p.box(iron,.402,.448,.068,x+i*.277,landing+.426,.287)
  }
  p.globe(0xd5a763,x+.468,landing+1,.332,.049,.071,.066)
}

// The 1889 tower of 1198 Fulton is square, with four sunbursts, a banded
// pyramidal roof, a central pinnacle and smaller cresting on each face.
function spire(p,x,y,z){
  p.rod(bronze,[x,y,z],[x,y+1.05,z],.08,true)
  p.rod(iron,[x,y+.68,z],[x,y+1.57,z],.021)
  p.rod(iron,[x-.195,y+1.31,z],[x+.195,y+1.31,z],.018)
  p.box(honey,.13,.173,.13,x,y+.831,z)
}
function tower(p){
  p.box(sage,4.62,4.25,4.62,0,16.06,0)
  for(let j=0;j<4;j++){
    const f=p.local(0,0,0,j*half)
    const front=f.local(0,0,2.31)
    front.panel('clapboard',sage,0,16.369,.012,4.62,3.59,[0,0,1,1.22])
    for(const x of [-.52,.52])windowPane(front,x,15.843,.814,1.516,chocolate)
    for(const x of [-2.21,-1.086,1.086,2.21])front.box(chocolate,.133,3.34,.2,x,16.128,.096)
    for(let i=-9;i<=9;i++)front.box(bronze,.078,.824,.108,i*.231,17.22,.084)
    for(const [y,h,d,c] of [[16.77,.13,.22,chocolate],[17.6,.17,.44,bronze],[17.81,.21,.7,chocolate],[17.97,.115,.82,bronze]]){
      front.box(c,4.75+d*1.59,h,d,0,y,d*.39)
    }
    pediment(front,0,17.79,.712,2.65,1.12,chocolate,bronze)
    for(let n=-4;n<=4;n++)front.rod(honey,[0,17.814,.746],[n*.216,18.685-.165*Math.abs(n),.746],.032)
    spire(front,0,18.878,.713)
    const at=(t,i)=>[i*(2.923-t*2.643),18.024+t*3.835,2.923-t*2.643]
    for(const [a,b,c] of [[0,.41,0x76605b],[.41,.51,0xaf5942],[.51,.88,0x69504d],[.88,1,0xa67c58]]){
      f.face('stone',c,at(a,-1),at(a,1),at(b,1),at(b,-1),[0,0,2,2],.84)
    }
    f.rod(chocolate,at(0,-1),at(1,-1),.052)
    for(let k=1;k<15;k++)f.rod(0x674f49,at(k/15,-1),at(k/15,1),.024)
  }
  p.box(bronze,.764,.176,.764,0,21.88,0)
  p.box(chocolate,.484,.421,.484,0,22.149,0)
  spire(p,0,22.32,0)
}

function tallBay(p){
  p.box(bronze,3.733,9.178,1.31,0,7.065,.643)
  const front=p.local(0,0,1.298)
  for(const [face,w,count] of [[front,3.733,3],...both.map(i=>[p.local(i*1.867,0,.65,i*half),1.3,1])]){
    for(const [low,h] of [[2.52,4.818],[7.338,4.283]]){
      const span=w/count
      for(let j=0;j<count;j++){
        const x=span*(j+.5-count/2)
        const height=h-1.625
        windowPane(face,x,low+.73+height/2,span-.309,height,chocolate)
        arch(face,x,low+.73+height,.137,(span-.313)/2,.323,.084,honey,0x3f4141)
        face.box(chocolate,span-.193,.327,.119,x,low+.357,.072)
        face.box(sage,span-.319,.181,.081,x,low+.357,.151)
      }
      for(let j=0;j<=count;j++){
        const x=span*(j-count/2)
        face.box(chocolate,.153,h-.161,.171,x,low+h/2,.113)
        face.rod(honey,[x,low+.66,.212],[x,low+h-.58,.212],.058)
        for(const y of [low+.61,low+h-.551])face.box(bronze,.252,.174,.28,x,y,.129)
      }
      for(const [dy,depth,c] of [[.056,.296,chocolate],[.594,.23,chocolate],[h-.319,.367,bronze],[h-.135,.461,chocolate]]){
        face.box(c,w+depth,.147,depth,0,low+dy,depth*.39)
      }
    }
  }
  p.box(bronze,3.489,3.22,1.233,0,.9,.61)
  for(const i of both){
    front.box(honey,.154,2.85,.311,1.558*i,1.146,.033)
    windowPane(front,i*.521,1.376,.811,1.326,chocolate)
  }
  pediment(front,0,11.487,.43,1.57,.483,bronze,honey)
  arch(front,0,7.184,.431,.703,.255,.094,chocolate,0x9a6841)
}

function dormer(p,y,w){
  p.box(bronze,w,1.811,1.482,0,y+.887,-.75)
  for(const i of both){
    const a=[i*w*.5,y+1.782,0],b=[i*w*.258,y+2.54,0]
    p.face('stone',bronze,[0,y+1.782,0],a,b,[0,y+2.54,0])
    p.rod(chocolate,a,b,.122)
    p.box(honey,.176,1.95,.253,i*(w/2-.163),y+.871,.054)
    windowPane(p,i*1.044,y+.776,.596,1.153,chocolate)
  }
  p.box(chocolate,w*.561,.149,.322,0,y+2.546,0)
  p.box(bronze,w*.59,.108,2.088,0,y+2.669,-.662)
  for(const i of both){
    p.box(chocolate,1.511,.142,2.062,i*w*.388,y+2.195,-.665,0,-i*.636)
    for(const h of [y+.18,y+1.716])p.box(bronze,.287,.181,.412,i*1.527,h,.155)
    p.rod(cream,[i*.556,y+.021,.157],[i*.556,y+1.424,.157],.049)
  }
  windowPane(p,0,y+.884,.993,1.406,chocolate)
  arch(p,0,y+1.572,.151,.512,.633,.119,honey,0x484748)
  p.box(chocolate,w+.258,.221,.42,0,y-.04,.076)
}

function palm(p,height){
  p.rod(0x93735a,[0,-.25,0],[.107,height,0],.166)
  for(let j=0;j<21;j++){
    const f=p.local(.107,height,0,j*2.4),rise=1.11-j*.097
    f.rod(0x988246,[0,-.28,0],[0,rise*.6,1.128],.031)
    for(let k=0;k<3;k++){
      f.foliage(j>17?0xa97c40:0x8b974f,(k-1)*.221,rise-.163,1.28,.782,1.809,(k-1)*.43,1.81-rise,.163)
    }
  }
}
function westerfeld(p,block){
  const x=15.05,y=level(block,x),grade=t=>level(block,x+t)-y
  const f=p.local(x,y,-3.92),side=f.local(-4.258,0,-10.876,-half)
  f.box(sage,8.516,15.316,21.752,0,6.562,-10.876)
  for(const [wall,w] of [[f,8.516],[side,21.752]]){
    wall.panel('clapboard',0x9c896a,0,6.606,.016,w,15.127,[0,0,2,5.62],.79)
    for(const [h,d,c] of [[2.49,.227,bronze],[7.29,.202,chocolate],[11.631,.3,chocolate],[13.99,.606,bronze],[14.269,.965,chocolate]]){
      wall.box(c,w+d,.192,d,0,h,d*.37)
    }
    const count=Math.floor(w/1.293)
    for(let j=0;j<count;j++){
      const t=w*((j+.5)/count-.5)
      wall.box(chocolate,w/count-.056,1.166,.095,t,13.23,.103)
      wall.box(bronze,w/count-.186,.96,.104,t,13.23,.122)
      wall.box(0x604435,w/count-.286,.814,.116,t,13.23,.143)
      wall.box(honey,.129,.643,.344,t+w/count*.5,13.732,.102)
    }
    for(const i of both)wall.box(chocolate,.187,14.24,.172,i*(w*.5-.131),6.84,.102)
  }
  tallBay(f.local(-1.48,0,0))
  dormer(f.local(-1.48,0,1.368),11.975,4.223)
  tallBay(side.local(-1.56,0,0))
  dormer(side.local(-1.56,0,1.368),11.975,4.223)
  for(const t of [-8.83,-4.826,2.226]){
    for(const h of [4.874,9.342]){
      windowPane(side,t,h,1.034,2.546,chocolate)
      arch(side,t,h+1.282,.131,.522,.267,.074,bronze,0x504440)
    }
  }
  for(const x of [-9.81,-7.68,-6.091,-3.842,1.266,3.227,9.95])side.box(bronze,.148,11.41,.163,x,5.889,.119)
  for(const [w,wall] of [[8.516,f],[21.752,side]]){
    wall.box(0x39221c,w+1.269,.133,1.216,0,14.158,.298)
    wall.box(0xac7444,w+1.375,.111,1.317,0,14.252,.31)
    const count=Math.floor(w/.473)
    for(let i=0;i<count;i++){
      const x=(i+.5)*w/count-w*.5
      wall.box(chocolate,.118,.316,.541,x,13.823,.278)
      wall.box(honey,.067,.097,.251,x,13.754,.438)
    }
  }
  tower(f.local(-1.324,0,-2.312))
  f.box(0x703f2e,.873,1.549,1.28,-2.99,15.055,-8.382)
  f.box(0x884c37,1.039,.163,1.481,-2.99,15.814,-8.382)
  hip(f.local(0,0,-15.18),8.55,13,14.24,1.581,slate)
  for(const x of [1.61,2.869])windowPane(f,x,9.321,.93,2.731,chocolate)
  entry(f,2.258,2.07,grade,2.594,4.54,bronze,chocolate)
  for(const x of [1.145,3.389]){
    f.rod(bronze,[x,2.52,1.388],[x,7.135,1.388],.151)
    for(const h of [2.719,3.521,6.274,6.652,6.951])f.box(honey,.411,.173,.393,x,h,1.388)
  }
  f.box(chocolate,2.981,.25,1.883,2.25,7.043,.918)
  railing(f,2.83,2.25,7.139,1.661,bronze)
  f.rod(iron,[2.24,6.274,1.24],[2.24,7,1.24],.019)
  f.globe(0xffda8a,2.24,6.041,1.24,.126,.231,.126)
  contact(f,grade,0,3,8.56,3.6)
  railing(f,5.136,-1.69,0,3.71)
  for(let i=0;i<4;i++)planter(f,grade,-3.288+i*1.145,2.33,4+i)
  for(const [z,height] of [[-5.6,14.36],[-14.86,9.69],[-21.71,6.72]])palm(f.local(-6.271,0,z),height)
}

// 1200 Fulton, northwest corner. The entrance is between the eastern stacks.
// The tall exposed basement absorbs the rising grade from Divisadero.
export function fultonApartments(p,block){
  const w=39.71,d=24.5,x=98.7+w/2,y=level(block,x),f=p.local(x,y,-.597)
  const grade=t=>level(block,x+t)-y,apricot=0xd7b396,plinth=0xb98365
  const h=24.33
  f.box(apricot,w,h+2.2,d,0,(h-2.2)/2,-d/2)
  contact(f,grade,0,0,w,2.08)
  for(const [face,width,front] of [[f,w,true],[f.local(w/2,0,-d/2,half),d,false]]){
    face.panel('stucco',plinth,0,.914,.025,width,5.973,[0,0,width/5,1],.61)
    face.panel('stucco',apricot,0,14.063,.025,width,20.325,[0,0,width/5,4.11],.882)
    for(const y of [3.91,20.131,22.944,24.296])face.box(cream,width+.33,.131,.379,0,y,.123)
    const n=front?8:5
    for(let i=0;i<n;i++){
      const x=width*((i+.5)/n-.5)
      for(let j=0;j<6;j++){
        const y=5.49+3.021*j
        if(!(front&&i===6&&j===0)){
          windowPane(face,x,y,2.459,1.637,0xb3987d)
          face.box(cream,.084,1.666,.097,x,y,.171)
        }
        if(i%2===0&&i<n-1)windowPane(face,x+width/n/2,y,.583,1.454,0xb3987d)
      }
      if(!front||i>0&&i!==6)windowPane(face,x,2.435,.841,1.591,0x66463d)
    }
    fireEscape(face,0,4.57,6,3.021,3.109,0xab9987)
  }
  const t=w*2.5/8,a=grade(t)
  entry(f,t,2.67,grade,a+.618,1.68,cream,chocolate)
  f.box(0x472919,2.997,4.424,.177,t,3.573,.106)
  f.box(0x674635,2.216,2.789,.106,t,3.2,.231)
  arch(f,t,5.748,.207,1.585,1.547,.275,cream,0x332623)
  for(const i of both){
    f.box(cream,.265,4.577,.431,t+i*1.722,3.498,.194)
    f.box(bronze,.833,1.716,.109,t+i*.56,3.302,.302)
    f.globe(0xffdb9f,t+i*2.51,3.101,.386,.134,.277,.142)
  }
  garage(f,100.73-x,3.78,grade,0x644a40,1.067)
}

// 1000 Fulton, Archbishop's Mansion at Steiner. The central five dormers
// stand higher and farther forward than the two pairs on its wings.
function mansard(p,w,d,high,tone,paint){
  const top=high+2.659
  for(const i of both){
    p.face('stone',slate,[-w/2,high,i*d/2],[w/2,high,i*d/2],[w/2-.863,top,i*(d/2-.863)],[-w/2+.863,top,i*(d/2-.863)],[0,0,w/2,1.35])
    p.face('stone',slate,[i*w/2,high,-d/2],[i*w/2,high,d/2],[i*(w/2-.863),top,d/2-.863],[i*(w/2-.863),top,-d/2+.863],[0,0,d/2,1.35])
  }
  p.box(paint,w-1.419,.186,d-1.419,0,top,0)
  p.box(tone,w,high+2,d,0,high/2-1,0)
}

function mansionWall(p,w,high,count,door=false){
  const bone=0xf5f2e9,gray=0xbcbeb7
  p.panel('stucco',gray,0,high/2-.81,.025,w,high+1.62,[0,0,w/4,3],.83)
  cornice(p,w,high,bone,0xd0c6b8,true)
  p.box(0x346160,w+.572,.319,.315,0,high+.216,.473)
  p.box(bone,w+.601,.091,.883,0,high+.404,.266)
  p.box(0x918571,w+.659,.114,1.12,0,high-.075,.236)
  p.box(0x725e49,w+.185,.109,.294,0,high-.477,.113)
  const n=Math.round(w/.497)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    p.box(bone,.113,.25,.406,x,high-.24,.292)
    for(const j of both)p.box(bone,.065,.271,.074,x+j*w/n*.25,high+.247,.673,0,-j*.833)
  }
  for(let j=0;j<count;j++){
    const x=w*((j+.5)/count-.5)
    if(!(door&&j===2)){
      windowPane(p,x,3.922,1.208,2.153,bone)
      arch(p,x,4.991,.144,.604,.606,.135,bone,0x4d4a49)
    }
    windowPane(p,x,high-2.521,1.166,2.213,bone)
    p.box(bone,1.358,2.102,.948,x,high+1.177,-.457)
    windowPane(p,x,high+1.162,.977,1.6,bone)
    arch(p,x,high+2.179,.062,.723,.292,.116,bone,0x7b7973)
    for(const i of both){
      p.box(bone,.134,1.879,.388,x+i*.668,high+1.282,.063)
      p.box(bone,.211,.232,.491,x+i*.669,high+2.007,.126)
    }
    p.box(0x877b72,1.687,.075,.889,x,high+2.136,.013)
    p.box(bone,1.731,.087,.973,x,high+2.206,.023)
    p.box(bone,.071,1.59,.055,x,high+1.162,.191)
    p.box(bone,1.051,.089,.069,x,high+1.675,.193)
    p.box(0xc5bbaa,1.69,.137,.341,x,high-1.199,.068)
  }
}

function hedge(p,x,y,z,w,h){
  p.box(0x495b31,w,h,.889,x,y+h/2,z)
  for(let i=0;i<w/.341;i++){
    const offset=x-w/2+i*.341
    for(const j of [0,1,2])p.foliage(0x6f8a36,offset,y+h*(.24+.31*j),z+.526,.919,h*.583,.245*Math.sin(i),.138*j,Math.cos(i*3.12))
  }
}

function archbishop(p,block){
  const x=265.655,y=level(block,x),grade=t=>level(block,x+t)-y
  const f=p.local(x,y,-5.698),w=26.453,d=15.477
  const tone=0xbcbdb7,bone=0xeee9dc
  mansard(f.local(0,0,-d/2-.979),w,d,10.425,tone,bone)
  mansard(f.local(0,0,-d/2),13.75,d,11.127,tone,bone)
  mansionWall(f,13.75,11.127,5,true)
  for(const i of both){
    mansionWall(f.local(i*(w+13.75)/4,0,-.979), (w-13.75)/2,10.425,2)
    mansionWall(f.local(i*w*.5,0,-d/2-.979,i*half),d,10.425,5)
    for(const z of [-1.683,-11.518]){
      f.box(tone,.983,3.322,.935,i*10.478,11.96,z)
      f.box(bone,1.187,.187,1.117,i*10.478,13.634,z)
      f.box(bone,1.055,.155,.947,i*10.478,13.358,z)
    }
    f.box(bone,.416,3.471,.504,i*1.296,4.091,.264)
    f.box(tone,11.31,3.167,4.957,i*7.381,.409,1.434)
    hedge(f,i*7.381,1.993,2.863,11.257,.936)
    hedge(f,i*2.873,1.991,1.15,1.803,1.939)
    const wall=f.local(i*13.041,0,-5.843,i*half)
    wall.box(tone,18.995,3.377,.839,0,.317,0)
    hedge(wall,0,1.987,0,18.714,1.55)
    for(let j=0;j<7;j++){
      const t=i*(1.526+(j+.5)*1.748),h=grade(t)+.632
      f.box(tone,1.748,h+1.476,.248,t,(h-1.476)/2,5.331)
      f.box(bone,1.783,.127,.289,t,h,5.331)
      hedge(f,t,h-.088,4.646,1.748,Math.max(.48,1.839-h))
    }
    const lx=i*1.693
    f.rod(iron,[lx,2,3.461],[lx,4.383,3.461],.063)
    for(const j of [-1,0,1])f.globe(0xf2ddbb,lx+j*.183,4.503-Math.abs(j)*.189,3.471,.125,.163,.125)
  }
  entry(f,0,2.976,grade,2.164,5.914,bone,chocolate)
  arch(f,0,5.011,.267,1.111,1.018,.239,bone,0x302921)
  f.box(bone,3.731,.264,.833,0,6.438,.393)
  contact(f,grade,0,5.431,w+1,2.31)
  p.face('ground',0xb1aca6,[278,level(block,278)-.577,-27],[281,level(block,282)-.009,-27],
    [281,level(block,282)-.009,-6.06],[278,level(block,278)-.152,-6.06],[0,0,1,6])
  const east=f.local(13.494,0,-5.737,half)
  for(let i=-9;i<=9;i+=3){
    east.box(bone,.226,3.333,.183,i,.329,.06)
    east.box(bone,2.984,.172,.264,i,1.931,.119)
  }
  for(const t of [240.38,245.17]){
    p.box(bone,.439,2.428,.459,t,level(block,t)+1.124,-.166)
    p.box(bone,.599,.15,.6,t,level(block,t)+2.339,-.166)
    p.globe(0x98b9b2,t,level(block,t)+2.594,-.166,.239,.267,.239)
  }
  const drive=level(block,242.77)
  p.face('ground',0xa3a298,[239,drive-.689,-34],[252,drive-.689,-34],[252,level(block,252)+.031,-.38],[239,level(block,239)+.029,-.38],[0,0,3,8])
  p.box(0x918977,18,4,.197,245,drive+.921,-29.496)
  garage(p.local(243,drive-.517,-29.256),0,4.519,()=>0,0x87847c)
}

// The two curved bows east of Scott and the red-belted round front
// downhill of Pierce keep the same tangent at every floor line.
function bow(p,x,w,base,h,body,trim,band){
  const angle=.328,n=5,r=w/(2*Math.sin(n*angle/2)),width=2*r*Math.sin(angle/2)
  const axis=p.local(x,0,-r*Math.cos(n*angle/2))
  for(let j=-2;j<=2;j++){
    const panel=axis.local(0,0,0,j*angle).local(0,0,r*Math.cos(angle/2))
    panel.box(body,width,h-base,.166,0,(base+h)/2,-.079)
    for(let k=0;k<2;k++){
      const low=base+(h-base)*k*.5
      if(j%2===0)windowPane(panel,0,low+(h-base)*.266,width-.181,(h-base)*.299,trim)
      panel.box(trim,width+.127,.13,.244,0,low+.072,.085)
      panel.box(band,width+.077,.094,.22,0,low+.215,.079)
    }
    panel.box(trim,width+.18,.317,.332,0,h-.17,.114)
    panel.box(band,width+.255,.081,.514,0,h-.022,.217)
  }
  for(const y of [base,h])p.box(trim,w*.733,.144,.761,x,y-.035,.363)
}

function shutters(p,x,y,w,h,tone){
  for(const i of both)p.box(tone,.198,h,.127,x+i*(w/2+.145),y,.115)
  p.box(tone,w+.526,.182,.23,x,y+h/2+.151,.137)
}

// Local x extents correspond to the City's footprint edges. Street
// photographs resolve the addresses that share one measured roofline.
// Left edge, right edge, height, setback, form, paint, trim, accent.
const row=[
  [19.95,27.63,14.35,3.14,'turret',0x99a388,cream,0x594839],
  [28.19,35.29,12.36,2.65,'left',0xe9cd92,cream,0x775438],
  [35.33,42.1,12.45,2.82,'right',0x428895,0x97b8be,0x335467],
  [42.87,50.86,11.72,2.67,'right',0xb6c5d4,0xf3f1e9,0x788792],
  [51.11,58.27,9.96,4.21,'hip',0xe5d9bb,cream,0x8b8574],
  [62.2,74.36,11.75,3.54,'stone',0xbba483,cream,0x706656],
  [82.74,90.24,12.75,2.86,'blue',0xbbcdda,0xf2f3ed,0x52626a],
  [92.15,105.33,11.51,2.81,'blue',0xb6c8d3,0xecece4,0x5e7279],
  [106.18,118.87,10.52,3.18,'gold',0xe5ca93,cream,0x706349],
  [119.13,136.65,13.03,1.78,'brick',0xae7455,0xe2d0ae,0x704839],
  [154.82,165.43,13.51,1.59,'flats',0xc2c5be,0xece9e2,0x768076],
  [165.49,175.48,13.38,3.49,'round',0xd6d8cb,0xf5f1dc,0x933c39],
  [176.27,185.09,13.29,3.21,'left',0xd2d5bf,0xf2eee0,0x747862],
  [188.38,196.612,11.35,3.168,'right',0xbb9c79,cream,0x6c473a],
  [199.56,213.52,13.53,2.09,'red',0x973a32,cream,0x3e6b6b],
  [214.21,222.56,13.54,2.49,'flats',0xc7c7bf,0xf5f3e9,0x727674],
  [222.61,239,13.45,1.81,'stucco',0xdab788,0xf3e0bd,0xa26049]
]

function front(p,block,[a,b,h,setback,form,body,trim,detail],cuts){
  const mid=(a+b)/2,w=b-a,base=level(block,mid),grade=t=>level(block,t+mid)-base
  const f=p.local(mid,base,-setback)
  const top=form==='hip'||form==='round'||form==='turret'?h-2.423:h-.411
  const depth=form==='brick'||form==='flats'||form==='stucco'?21.15:16.36
  const finish=form==='brick'?'steinerBrick':['flats','blue','stucco'].includes(form)?'stucco':'clapboard'
  f.box(body,w,top+1.51,depth,0,top/2-.755,-depth/2)
  f.panel(finish,finish==='steinerBrick'?0xeab3a6:body,0,top/2-.703,.018,w,top+1.412,[0,0,w/2.29,(top+1.412)/2.673],.835)
  cornice(f,w,top,trim,detail,true)
  for(const side of both){
    if(form==='brick'&&side===1||form==='flats'&&w>10&&side===-1||form==='stucco'&&side===1)continue
    const end=f.local(w*side/2,0,-depth/2,side*half)
    end.panel('clapboard',body,0,top/2-.733,.012,depth,top+1.486,[0,0,1,(top+1.486)/2.737],.74)
    end.box(trim,depth,.117,.174,0,top-.144,.018)
    if(['stone','hip','gold','blue','round','left','right'].includes(form)){
      for(const t of [-5,1,5])windowPane(end,t,top-2.187,.929,1.829,trim)
    }
  }
  contact(f,grade,0,setback,w+.537,2.54)
  for(const [x,width] of cuts){
    const t=x-mid
    if(Math.abs(t)+width/2>w/2+.111)continue
    garage(f,t,width,grade,form==='red'?0x72322f:detail,setback+.66)
  }
  const roof=form==='hip'||form==='round'||form==='turret'
  if(roof){
    hip(f.local(0,0,-depth/2),w+.328,depth+.424,top,2.41,form==='hip'?slate:0x7f6655)
    f.box(body,2.256,1.571,3,0,top+.763,-1.838)
    windowPane(f.local(0,0,-.333),0,top+.746,1.395,.931,trim)
    pediment(f,0,top+1.471,-.277,2.616,.957,body,trim)
  }
  const stairs=(x,y,span=1.64)=>entry(f,x,span,grade,y,setback+.557,trim,detail)
  const oriel=(x,width,low,n)=>bay(f,x,width,low,top-.267,n,body,trim,null,false,true)
  if(form==='turret'){
    bow(f,-1.747,3.686,1.915,top-.264,body,trim,detail)
    bow(f,1.825,3.257,5.338,top-.241,body,trim,detail)
    stairs(1.825,1.846)
    const turret=f.local(1.808,0,-.827)
    const point=(i,y,r)=>[Math.cos(i*Math.PI/12)*r,y,Math.sin(i*Math.PI/12)*r]
    for(let i=0;i<24;i++)turret.face('stone',0x937859,point(i+1,top,2.08),point(i,top,2.08),point(i,top+2.831,.062),point(i+1,top+2.831,.062))
    turret.rod(bronze,[0,top+2.642,0],[0,top+3.302,0],.053)
  }else if(form==='left'||form==='right'){
    const i=form==='left'?-1:1,t=i*w*.2,width=w*.513
    f.box(body,width,top-3.245,1.136,t,(top+2.753)/2,.545)
    for(const z of [2.774,(top+2.49)/2,top-.477]){
      f.box(trim,width+.296,.159,1.394,t,z,.647)
      f.box(detail,width+.136,.094,1.211,t,z-.127,.614)
    }
    const glass=f.local(t,0,1.113)
    for(let j=0;j<2;j++){
      const y=2.898+(top-3.151)*(.25+j*.5)
      for(const s of both){
        windowPane(glass,s*width*.213,y,width*.351,(top-3.151)*.295,trim)
        glass.box(trim,.147,(top-3.151)/2,.245,s*width*.457,y,.099)
        windowPane(f.local(t+s*width*.5,0,.546,s*half),0,y,.812,(top-3.151)*.295,trim)
      }
    }
    for(let j=-3;j<=3;j++)glass.box(trim,.121,.305,.295,j*width/7,top-.724,.062)
    for(const s of both){
      for(const y of [3.155,(top+2.48)/2+.468]){
        glass.box(trim,width*.421,.566,.106,s*width*.221,y,.066)
        glass.box(detail,width*.391,.451,.111,s*width*.221,y,.078)
        glass.box(body,width*.281,.324,.125,s*width*.221,y,.087)
      }
      for(let k=-1;k<=1;k++)glass.box(trim,.067,.321,.196,s*width*.225+k*.319,top-.943,.112)
    }
    pediment(glass,0,top-.286,.126,width+.347,.89,body,trim)
    stairs(-i*w*.285,2.731)
    const x=-i*w*.285
    windowPane(f,x,top-2.287,1.116,2.223,trim)
    f.box(trim,2.116,.221,1.594,x,5.762,.664)
    pediment(f,x,5.948,1.387,2.052,.511,detail,trim)
    for(const s of both)f.box(trim,.183,3.071,.182,x+s*.892,4.219,1.173)
  }else if(form==='hip'||form==='stone'){
    const x=w*.316
    stairs(x,1.456)
    for(let j=-1;j<=1;j++){
      const u=j*w*.307
      if(form==='stone'&&j===0)oriel(u,3.441,1.387,2)
      else for(const y of [3.137,top-1.831]){
        if(j===1&&y<4)continue
        windowPane(f,u,y,1.303,2.049,trim)
        shutters(f,u,y,1.303,2.049,trim)
      }
    }
    f.box(trim,2.493,.185,1.855,x,4.647,.864)
    railing(f,2.495,x,4.715,1.643,trim)
    for(const i of both)f.rod(trim,[x+i*.951,1.352,1.552],[x+i*.951,4.643,1.552],.116)
    railing(f,w-2.731,-1.276,.086,setback-.212)
    planter(f,grade,-w*.267,setback-.798,3)
    if(form==='stone')f.panel('steinerBrick',0xf0dcc7,0,.178,.046,w,2.154,[0,0,w/3.615,1],.765)
  }else if(form==='blue'||form==='gold'){
    const low=2.709
    if(w<10){
      oriel(1.089,3.963,low,2)
      stairs(-1.876,2.316)
      windowPane(f,-1.876,top-2.216,1.478,2.316,trim)
    }else{
      for(const side of both)oriel(w*.318*side,3.889,low,2)
      stairs(-.691,1.987,2.35)
      f.box(body,3.494,top-5.12,1.171,0,(top+4.982)*.5,.546)
      for(const i of both)windowPane(f.local(0,0,1.132),i*.694,top-2.141,1.01,2.101,trim)
      f.box(detail,3.679,.151,1.24,0,5.046,.61)
    }
  }else if(form==='round'){
    bow(f,-2.26,4.361,5.024,top-.241,body,trim,detail)
    bow(f,2.26,4.361,1.914,top-.241,body,trim,detail)
    stairs(-2.246,1.854,2.114)
    windowPane(f,2.297,.933,1.745,1.261,detail)
    for(const x of [-4.11,-.284,4.151]){
      f.box(trim,.41,1.24,.41,x,.195,setback-.25)
      f.globe(0x9ca8ac,x,.962,setback-.25,.152,.158,.152)
    }
  }else{
    const flat=form==='flats',brick=form==='brick',shift=flat&&w>10?-1.358:0
    const width=flat?3.24:3.764,low=brick?6.221:2.87
    for(const i of both){
      const x=shift+i*(flat?2.048:w*.348)
      bay(f,x,width,low,top-.288,brick?2:3,form==='red'&&i===1?trim:body,trim,null,false,true)
      if(brick)windowPane(f,x,4.43,2.414,1.922,trim)
      if(form==='stucco'||brick&&i===1){
        for(let j=0;j<3;j++)windowPane(f,2.336*i,4.456+j*3.142,1.554,1.841,trim)
      }
    }
    if(shift){
      for(let j=0;j<3;j++)windowPane(f,3.716,4.392+3.28*j,1.042,1.934,trim)
      f.box(detail,2.071,2.613,.156,3.726,1.128,.105)
      for(let j=-4;j<=4;j++)f.box(iron,.036,2.492,.042,3.726+j*.217,1.128,.228)
    }else{
      stairs(form==='stucco'?-2.176:brick?-1.939:0,form==='red'?1.147:1.622,1.827)
      if(form==='red'||flat)arch(f,0,form==='red'?3.882:4.362,.344,.953,.853,.164,trim,0x443534)
    }
    if(form!=='stucco'){
      const offset=brick?-3.448:shift
      const count=brick||shift?3:2,reach=(top-3.127)/3,start=3.056+(3-count)*reach
      for(let i=0;i<count;i++)windowPane(f,offset,start+i*reach+1.232,brick?1.291:.749,1.831,trim)
      fireEscape(f,offset,start,count,reach,2.138,trim)
    }
    if(brick||shift||form==='stucco'){
      const i=shift?-1:1,side=f.local(i*w*.5,0,-depth*.5,i*half)
      side.panel(finish,brick?0xeab3a6:body,0,top*.5-.641,.021,depth,top+1.313,[0,0,depth/2.29,6],.823)
      cornice(side,depth,top,trim,detail,true)
      for(const x of [-8.228,-2.81,2.81,8.228])bay(side,x,3.09,2.938,top-.231,3,trim,trim,null,false,true)
    }
  }
}

// Only a few of the driveways are in the fronts themselves. The gaps
// next to the detached houses run back to their own side or rear garages.
function passage(p,block,x,w){
  const y=level(block,x),grade=t=>level(block,x+t)-y
  const f=p.local(x,y,-14.545)
  f.box(0xb29f8c,w+.66,5.413,4.527,0,1.69,-2.263)
  f.box(cream,w+.77,.185,4.65,0,4.417,-2.277)
  garage(f,0,w,grade,0x6e6459,14.846)
}

// Pierce continues north beyond the driving area. Show the open descent
// between the two apartments and their long side elevations.
function pierce(p,block){
  const a=136.454,b=154.953,y=level(block,145)
  const f=p.local(0,y,0)
  const pt=(x,z,r)=>[x,level(block,x)-y+.039+Math.min(z+9.95,0)*.053+r,z]
  for(const [l,r,color,h] of [[a,139.717,0xbdafa0,.13],[139.717,151.874,0x585551,0],[151.874,b,0xbdafa0,.13]]){
    for(const [a,b] of [[.031,-9.95],[-9.95,-72]]){
      f.face('ground',color,pt(l,a,h),pt(r,a,h),pt(r,b,h),pt(l,b,h),[0,0,4,(a-b)/3])
      if(h)for(const x of [l,r])f.face('ground',0x968b83,pt(x,a,h),pt(x,b,h),pt(x,b,-.55),pt(x,a,-.55))
    }
  }
  for(const i of both){
    const back=f.local(145.71+i*6.966,0,-14.37)
    back.rod(iron,[0,-.443,0],[0,5.435,0],.056)
    back.box(iron,1.233,.177,.371,i*.512,5.431,0)
    back.box(0xffefce,.781,.099,.324,i*.721,5.321,0)
    const side=f.local(145.707+9.224*i,-1.15,-41.347,-i*half)
    for(let j=-1;j<=1;j++){
      const q=side.local(j*12.641,i*j*.715,0)
      const tone=[0xacb4b5,0xc6b08a,0x939487][j+1]
      const h=10.273+.89*j
      q.box(tone,12.611,h+3.17,9,0,h*.5-1.585,-4.538)
      q.panel('clapboard',tone,0,h/2-1.54,.013,12.613,h+3.17,[0,0,2,5],.767)
      cornice(q,12.611,h,cream,0x82706a)
      for(const x of [-4.257,4.257]){
        garage(q,x,2.742,()=>-.434,tone,.841)
        bay(q,x,3.529,2.71,h-.47,2,cream,0xe2d8c8,null,false,true)
      }
      for(const t of [3.957,7.312])windowPane(q,0,t,1.577,1.867,cream)
    }
  }
  for(let j=0;j<=8;j++){
    const x=139.993+j*1.453,h=level(block,x)-y
    f.rod(0x304034,[x,h,-.414],[x,h+.849,-.414],.099)
    f.rod(0xe6decc,[x,h+.623,-.414],[x,h+.719,-.414],.103)
    f.rod(0x273528,[x,h+.83,-.414],[x,h+.901,-.414],.116)
  }
}

// Irregular clipped crowns, with the red brush flowers visible in summer
// views of Fulton. Smaller street trees flank the Archbishop's front steps.
function fultonTrees(p,block){
  let s=7298
  const rng=()=>{s=s*16807%2147483647;return s/2147483647}
  for(const [x,h,r,bloom] of [
    [16.4,7.18,2.396],[27.187,7.6,2.829],[37.041,7.91,3.116],[56.961,7.4,2.463],
    [76.479,6.8,3.033,true],[87.78,7.57,3.552,true],[112.557,6.872,3.161,true],
    [126.51,6.147,2.383],[167.68,6.028,2.458],[206.693,7.714,3.905,true],
    [230.011,7.42,3.051],[249.323,6.638,2.739],[261.694,6.011,2.925,true],
    [269.838,5.373,2.628,true],[279.441,5.538,2.365]
  ]){
    const f=p.local(x,level(block,x),2.543),trunk=.17+rng()*.045,lean=(rng()-.5)*.49
    const grade=t=>level(block,x+t)-level(block,x)
    contact(f,grade,0,0,1.87,1.494)
    f.face('ground',0x514838,[-.538,grade(-.538)+.021,.52],[.538,grade(.538)+.021,.52],
      [.538,grade(.538)+.021,-.52],[-.538,grade(-.538)+.021,-.52])
    const split=[lean,1.832+rng()*.6,0]
    f.rod(0xc3a584,[0,-.088,0],split,trunk,true)
    for(let i=0;i<8;i++){
      const a=i*2.4,u=Math.sin(a)*r*.587,v=Math.cos(a)*r*.51
      const tip=[u,h-.57-rng()*.81,v]
      const joint=[u*(.23+rng()*.414)+lean*.53,tip[1]*(.566+rng()*.296),v*(.26+rng()*.32)]
      const fork=[u*.854+lean*.39,joint[1]*.433+tip[1]*.567,v*.72]
      f.rod(0xb19279,split,joint,.123,true)
      f.rod(0xa4836f,joint,fork,.086,true)
      f.rod(0x9b7758,fork,tip,.061,true)
      for(let j=0;j<10;j++){
        const theta=rng()*Math.PI*2,y=rng()*2-1,ratio=Math.sqrt(1-y*y),sz=r*(rng()*.38+.473)
        const t=tip[0]+ratio*Math.sin(theta)*r*.318,z=v+ratio*Math.cos(theta)*r*.314
        f.foliage(rng()<.55?0x667c43:0x91a254,t,tip[1]+y*r*.411,z,sz,sz*.937,theta,rng()-.49,1.713*rng())
        if(bloom&&j%2===0){
          f.foliage(j%4===0?0xff5d45:0xcb2418,t*.983,tip[1]+y*r*.534+.387,z*1.322,.956,.912,theta,rng()-.52,rng()*2.25)
        }
      }
    }
  }
}

export function fultonRow(p,block){
  westerfeld(p,block)
  const drives=block.sides.find(s=>s.side===-1).zones.filter(z=>z.kind==='driveway')
    .flatMap(({x0,x1})=>x1-x0>7?[[x0+2,3.49],[x1-2,3.49]]:[[(x0+x1)/2,Math.min(4.414,Math.max(2.223,x1-x0-.291))]])
  for(const parcel of row)front(p,block,parcel,drives)
  for(const [x,w] of drives){
    if(x>240||row.some(([a,b])=>x-w/2>=a-.111&&x+w/2<=b+.111))continue
    passage(p,block,x,w)
  }
  // Garden fences at the side yards close the views under the rear lots.
  for(const [x,w] of [[75.985,3.92],[197.976,3.04],[90.992,1.88],[250.755,2.87]]){
    const f=p.local(x,level(block,x),-1.438)
    f.box(0x756451,w,2.347,.164,0,.703,-1.365)
    hedge(f,0,-.173,-.756,w,2.23)
    f.box(0xc8bc9c,w,.697,.269,0,-.072,.017)
  }
  pierce(p,block)
  archbishop(p,block)
  fultonTrees(p,block)
}

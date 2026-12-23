// One junction, in metres relative to California & Grant. Both buildings
// share their rooflines across the turn despite the two different grades.
import * as T from 'three'
import {canvas} from './shapes.js'
import {tree} from './scenery-garden.js'

const pi=Math.PI,half=pi/2,pair=[-1,1]
const ink=0x202228,bronze=0x593322,gold=0xd8a657,ivory=0xe6d8bb
const brick=0xbc6651,teal=0x16918c,red=0xbf3023
const names=[
  ['DIM SUM CORNER','#282527','#ffa59c'],['JADE','#221d22','#f7edda'],
  ['CATHAY HOUSE','#bd332c','#ffd68e'],['華國酒家','#a52921','#f8e0bc'],
  ['OLD SAINT MARY’S','#bfaf8c','#422f23'],['SON, OBSERVE THE TIME AND FLY FROM EVIL','#44372a','#ffdf9a'],
  ['DUMPLINGS  AND  NOODLES','#272526','#e9c293'],['CABLE CAR','#8d4338','#ffefd2']
]

// One original atlas for the street lettering, luminous clock and seals.
export function grantDetails(){
  const [map,g]=canvas(1024,1024)
  g.textAlign='center';g.textBaseline='middle'
  names.forEach(([str,bg,fg],i)=>{
    g.fillStyle=bg;g.fillRect(0,i*64,1024,64)
    g.fillStyle=fg;g.font='bold 49px Georgia, serif'
    if(i===3){
      for(const [j,char] of [...str].entries())g.fillText(char,128+256*j,i*64+34)
      return
    }
    g.save();g.translate(512,i*64+34)
    g.scale(Math.min(5,931/g.measureText(str).width),1)
    g.fillText(str,0,0);g.restore()
  })
  g.translate(256,768)
  function disk(c,r){g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,2*pi);g.fill()}
  disk('#b99568',246);disk('#3a3026',238);disk('#f2db97',226)
  g.fillStyle='#352e28';g.font='bold 47px Georgia'
  for(let i=0;i<60;i++){
    g.fillRect(-3,-222,6,i%5?11:19)
    if(i%5===0)g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-174)
    g.rotate(pi/30)
  }
  // After Dark starts at 8 PM.
  g.fillRect(-6,-167,12,192)
  g.rotate(-pi*2/3);g.fillRect(-10,-126,20,149);g.rotate(pi*2/3)
  disk('#332c1d',21)
  g.translate(512,0)
  g.fillStyle='#206f77';g.fillRect(-256,-256,512,512)
  disk('#deb75f',237);disk('#66251f',211)
  for(let i=0;i<16;i++){g.rotate(pi/8);g.fillStyle='#ebcb7c';g.fillRect(-13,160,26,38)}
  g.font='bold 256px serif';g.fillText('壽',0,10)
  return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.45})
}
function label(p,i,x,y,z,w,h){
  p.panel('grantDetails',0xffffff,x,y,z,w,h,[.004,1-(i+.966)/16,.996,1-(i+.034)/16])
}
function masonry(p,c,x,y,z,w,h){
  p.panel('chinatownBond',c,x,y,z,w,h,[0,0,w/2.06,h/2.21],.73)
}
function pane(p,x,y,w,h,z,trim,lit=false,divisions=2){
  p.box(trim,w+.19,h+.2,.144,x,y,z+.078)
  p.panel('light',lit?0xffc87e:0x354356,x,y,z+.155,w,h,undefined,lit?.29:.17)
  p.box(ink,w,.055,.07,x,y+h*.26,z+.176)
  for(let i=1;i<divisions;i++)p.box(trim,.056,h,.061,x-w/2+w*i/divisions,y,z+.179)
  p.box(trim,w+.34,.096,.28,x,y-h/2-.081,z+.17)
}
function awning(p,x,h,z,w,color,d=1.03){
  p.box(color,w,.096,d,x,h+.278,z+d*.46,.47)
  p.box(color,w,.294,.102,x,h-.061,z+d*.89)
  p.box(0xe4ae78,w,.021,.108,x,h-.205,z+d*.89)
}
function display(p,x,base,w,h,z,trim,shop='dining'){
  // Tinted transoms, lit displays and a second plane of glass in front
  // of the stock. The diner and corner shops have different sight lines.
  const q=p.local(x,base,z)
  q.box(trim,w,h,.09,0,h/2,.049)
  const retail=shop!=='dining'
  const uv=retail?[.33,.33,.71,.461]:x<0?[.026,.517,.417,.672]:[.439,.003,.955,.206]
  q.panel('room',retail?0x927967:0xf9d9bb,0,h/2,.104,w-.16,h-.32,uv,.58)
  if(retail){
    const n=Math.floor(w/1.9)
    for(let i=0;i<n;i++){
      const a=((i+.5)/n-.5)*w
      if(Math.abs(a)<.66)continue
      const jade=shop==='jade'
      q.box(jade?0x78513e:ink,1.53,1.114,.269,a,.569,.263)
      for(let j=0;j<2;j++){
        const y=1.18+j*.627
        q.box(gold,1.56,.052,.288,a,y,.281)
        for(let k=-1;k<=1;k++){
          const c=(i+j+k+2)%4
          if(jade)q.globe([0xa3ba9b,0x628577,0xe8dfb8,0x777459][c],a+k*.464,y+.175,.286,.134,.189,.119)
          else q.box([0xb9463d,0xba8441,0x819cb1,ivory][c],.308,.242+.076*c,.109,a+k*.439,y+.149+.038*c,.366)
        }
      }
    }
  }else for(const s of pair){
    const a=s*w*.32
    q.box(ink,.037,.706,.041,a,h-.451,.318)
    q.globe(0xffb261,a,h-.793,.318,.173,.143,.127)
    q.panel('bloom',0xff9343,a,h-.793,.459,2.4,2.1)
  }
  q.panel('glass',0xcad7eb,0,h/2,.477,w-.13,h-.16)
  for(let i=-2;i<=2;i++)q.box(trim,.074,h,.12,i*w*.245,h/2,.488)
  q.box(trim,w,.073,.11,0,h*.79,.487)
  q.box(trim,w,.24,.23,0,.12,.43)
  q.panel('light',0xffda9b,0,h-.16,.511,w-.08,.045)
}
function escape(p,x,w,paint){
  for(const y of [5.1,9.5,12.95]){
    p.box(paint,w,.12,1.08,x,y,.61)
    for(let i=-5;i<=5;i++)p.box(paint,.037,.92,.041,x+w*i/10,y+.47,1.12)
    p.box(paint,w,.06,.063,x,y+.92,1.12)
    for(const s of pair)p.rod(paint,[x+s*w*.42,y-.8,.1],[x+s*w*.42,y,1.1],.055)
  }
  for(const s of pair)p.rod(paint,[x+s*.29,4.99,.77],[x+s*.29,16.88,.77],.051)
  for(let i=0;i<35;i++)p.box(paint,.61,.029,.041,x,5.11+i*.332,.77)
}

// Curved hips and a second skin for the underside seen through the windshield.
function tier(p,r,ridge,h,accent){
  const n=12
  for(let k=0;k<4;k++){
    const q=p.local(0,0,0,k*half)
    const at=(u,t,dy=0)=>{
      const a=r+(ridge-r)*t
      return [u*a,h*(t*.42+t*t*.58)+r*.19*Math.abs(u)**4*(1-t)+dy,a]
    }
    for(let j=0;j<n;j++){
      const u=2*j/n-1,v=2*(j+1)/n-1
      for(let t=0;t<1;t+=.5){
        q.face('stone',0x32665a,at(u,t),at(v,t),at(v,t+.5),at(u,t+.5))
        q.face('light',accent,at(u,t,-.105),at(v,t,-.105),at(v,t+.5,-.105),at(u,t+.5,-.105),undefined,.47)
        if(j%2===0)q.rod(0x739c82,at(u,t,.018),at(u,t+.5,.018),.034)
      }
      q.rod(gold,at(u,0),at(v,0),.067)
      q.rod(red,at(u,0,-.126),at(v,0,-.126),.072)
    }
    q.rod(gold,at(1,0),[r+.075,r*.19+.31,r+.075],.073,true)
    q.globe(0xffc569,r+.075,r*.19+.33,r+.075,.061,.1,.061)
  }
}
function pagoda(p,north){
  const frame=north?teal:0x51816a
  let y=0
  const radii=north?[3.67,2.94,2.04]:[3.95,3.33,2.68,1.85]
  for(const [level,r] of radii.entries()){
    const top=level===radii.length-1,h=top?1.74:1.05,a=top?.085:r*.603
    tier(p.local(0,y,0),r,a,h,north?0xd57139:0xe4ae69)
    y+=h
    if(top)break
    const rise=north?1.48:1.27
    p.box(frame,a*2,rise,a*2,0,y+rise/2,0)
    for(let k=0;k<4;k++){
      const q=p.local(0,y,0,k*half).local(0,0,a)
      q.panel('light',north?0x944734:0x304d44,0,rise/2,.025,a*1.9,rise*.8,undefined,.37)
      for(let i=-2;i<=2;i++)q.box(i%2?frame:gold,.12,rise,.15,i*a*.465,rise/2,.098)
      for(const s of pair){
        q.box(gold,2*a,.082,.18,0,rise/2+s*.35,.089)
        q.panel('light',0xffcb76,s*a*.76,rise*.8,.196,.17,.1)
      }
    }
    y+=rise
  }
  p.rod(gold,[0,y-.27,0],[0,y+1.16,0],.088,true)
  for(const t of [0,.3,.61])p.globe(0xe4ad58,0,y+t,0,.16-t*.12,.165,.16-t*.12)
}

function singChong(p,w,dir,grant){
  const c=p.local(dir*w/2,0,0),end=dir*2.46
  masonry(c,0xffe1a5,0,10.43,.018,w,12.05)
  c.box(0x434140,w,7.66,.158,0,.614,.02)
  c.box(0xf0ce96,w,.313,.38,0,4.55,.155)
  for(const x of [end,dir*(w-2.46)]){
    p.box(0xead09e,4.73,12,.217,x,10.58,.14)
    for(const s of pair)p.box(teal,.25,12,.336,x+s*2.16,10.6,.224)
    pane(p,x,6.78,3.69,3.68,.28,teal,true,3)
    pane(p,x,11.07,3.4,2.31,.28,teal,false,3)
    pane(p,x,13.99,3.07,1.268,.28,teal,true,3)
    p.panel('grantDetails',0xffffff,x,15.61,.303,1.59,1.59,[.505,.005,.995,.495])
    p.box(red,5.17,.164,.93,x,12.83,.59)
    p.box(gold,5.25,.083,.98,x,12.96,.6)
    for(const s of pair)p.rod(gold,[x+s*2.49,12.96,1.04],[x+s*2.88,13.37,1.127],.079)
    if(grant||x===end)awning(p,x,8.31,.37,3.92,red,.68)
  }
  const span=w-10.23
  pane(c,0,6.77,span,3.61,.055,teal,true,5)
  if(!grant)awning(c,0,8.18,.216,span+.58,red,1.48)
  for(let i=-1;i<=1;i++)pane(c,span*i/3,10.99,span/3-.82,2.11,.055,teal,i===0)
  for(let i=-3;i<=3;i++)pane(c,span*i/7,14.51,span/7-.44,2.15,.055,teal,i%3===0,1)
  c.box(teal,w+.44,.261,.79,0,16.52,.288)
  c.box(gold,w+.68,.125,1.19,0,16.78,.43)
  c.box(teal,w+.82,.216,1.52,0,16.94,.575)
  for(let i=0;i<32;i++)p.box(gold,.13,.264,.7,dir*(.4+i*(w-.8)/31),16.31,.312)
  display(p,dir*3.8,-.45,7.13,3.82,.111,ink)
  if(grant){
    label(p,0,3.86,3.81,.135,6.35,.693)
    label(p,6,3.86,3.36,.136,4.37,.204)
    display(p,14.68,-1.53,13.59,4.55,.121,ink,'jade')
    label(p,1,14.68,3.77,.145,6.1,.79)
    const blade=p.local(1.472,0,1.426,half)
    blade.box(teal,2.31,7.34,.21,0,9.16,0)
    for(const s of pair){
      const f=blade.local(0,0,0,s===1?0:pi)
      f.panel('light',0xa82a24,0,9.16,.12,2.077,7.108)
      for(let i=0;i<4;i++){
        const u=i*.25+.094
        f.panel('grantDetails',0xffffff,0,11.76-1.43*i,.145,1.179,1.24,[u,.754,u+.062,.81])
      }
      label(f,2,0,6.15,.151,2.03,.47)
    }
  }else{
    label(p,0,-3.73,3.93,.142,6.579,.61)
    label(p,6,-3.73,3.483,.142,5.1,.211)
    escape(p,-5.83,8.67,teal)
    // Exterior stair from the projecting balcony to the next landing.
    for(const z of [.6,1.29]){
      for(const y of [5.1,6.02])p.rod(teal,[-5.96,y,z],[-2.19,y+4.4,z],.064)
      for(let i=0;i<6;i++)p.box(teal,.046,.907,.046,-5.96+.754*i,5.56+.88*i,z)
    }
    for(let i=0;i<19;i++)p.box(teal,.22,.067,.75,-5.85+i*.198,5.21+i*.231,.941)
    for(const x of [-10,-14])pane(p,x,2.52,1.67,1.411,.125,ink,false,5)
    display(p,-19.437,3.17,3.11,3.58,.309,bronze)
    awning(p,-19.437,6.6,.52,3.54,red,1.55)
    label(p,2,-19.437,6.56,1.971,3.48,.28)
  }
}

function singFat(p,w,dir,grant){
  const c=p.local(dir*w/2,0,0),tan=0xeeb68b,green=0x76976b
  masonry(c,tan,0,9.43,.017,w,14.03)
  for(const h of [4.22,8.32,12.33,16.2])c.box(h===16.2?green:0xc79674,w,.197,.34,0,h,.095)
  for(const t of [.18,5.69,w-4.6,w-.236])p.box(green,.395,8.12,.33,dir*t,12.32,.073)
  const n=Math.round(w/2.52)
  for(let i=0;i<n;i++){
    const x=dir*(i+.5)*w/n
    for(let j=0;j<3;j++)pane(p,x,6.44+j*3.95,1.116,2.236,.051,ivory,(i+2*j)%5===1,1)
  }
  for(let j=0;j<Math.round(w/.472);j++)p.box(green,.179,.279,.342,dir*(j+.5)*.472,15.94,.113)
  for(let i=0;i<3;i++)c.box(i===1?green:tan,w+.42+i*.1,.167,.617+i*.114,0,16.45+i*.16,.18)
  display(p,dir*4.92,.03,9.71,3.851,.075,ink,'gifts')
  awning(p,dir*4.916,3.83,.177,10.01,red,1.38)
  if(grant){
    for(let i=0;i<4;i++){
      display(p,-12.45-i*4.76,.02,4.62,3.81,.074,bronze,i%2?'gifts':'jade')
      awning(p,-12.45-i*4.76,3.69,.151,4.66,i%2?0xb08147:ink)
    }
  }else{
    for(const x of [12.2,16.8,21.4])p.box(0x99674e,4.5,5.54,.044,x,1.33,.041)
    escape(p,12.73,3.38,0x806656)
    display(p,25.424,4.42,3.64,3.58,.108,bronze)
  }
}

// The pointed arches are built from short strips over a recessed dark opening.
function lancet(p,x,base,w,h,z,stone,lit=false){
  const crown=base+h-w*.69
  const q=p.local(x,0,z),color=lit?0xc07a40:0x131723
  q.panel('light',color,0,(base+crown)/2,.025,w,crown-base,undefined,.32)
  for(const s of pair){
    q.box(stone,.125*w,crown-base,.21,s*w*.54,(crown+base)/2,.145)
    const curve=t=>[s*w*.5*(1-t*t),crown+w*.69*(1.43*t-.43*t*t),.025]
    for(let j=0;j<7;j++){
      const a=curve(j/7),b=curve((j+1)/7)
      q.face('light',color,[0,a[1],.025],a,b,[0,b[1],.025])
      q.rod(stone,[a[0],a[1],.161],[b[0],b[1],.161],w*.069)
    }
  }
  q.box(stone,w*1.27,.147,.31,0,base,.142)
  q.box(ink,.056,h-.15,.064,0,base+h/2,.084)
  q.box(ink,w,.064,.064,0,crown-.22,.085)
}
function belfry(p){
  const span=6.84
  p.box(0x713f35,span,28.6,span,0,13.23,0)
  for(const k of [0,1,2,3]){
    const f=p.local(0,0,0,k*half).local(0,0,span/2)
    masonry(f,brick,0,13,.018,span,27.22)
    for(const s of pair){
      const x=s*2.925
      f.box(brick,.68,26.81,.48,x,13.2,.217)
      masonry(f,0xd67d61,x,13.25,.469,.659,26.66)
      for(const y of [1.6,8.53,14.53,21.13,26.52])f.box(0xe2ab81,.771,.157,.571,x,y,.223)
      f.box(0xa36046,.375,3.48,.384,x,26.14,.147)
      f.rod(ink,[x,27.435,.111],[x,28.38,.111],.241,true)
      f.globe(0xe2bf78,x,28.42,.111,.111,.15,.111)
      lancet(f,s*1.019,21.56,1.65,4.33,.032,0xe0946f)
      for(let j=0;j<7;j++)f.box(0x5e5043,1.66,.11,.24,s*1.019,21.81+j*.412,.21)
      f.rod(0xcb7b59,[s*2.96,26.42,.091],[0,27.45,.091],.169)
    }
    f.box(0xc88362,6.46,.31,.26,0,26.34,.109)
    f.box(brick,2.51,.83,.34,0,26.822,-.056)
    if(k===2)continue
    f.rod(ink,[0,19.23,-.05],[0,19.23,.391],1.754)
    f.panel('grantDetails',k===0?0xffeccc:0xbab5ac,0,19.23,.412,3.252,3.252,[.004,.004,.496,.496])
    if(k===0){
      f.box(0x885543,4.03,1.086,.315,0,14.95,.126)
      label(f,5,0,14.95,.294,3.84,.633)
      f.box(ivory,4.625,6.88,.171,0,5.12,.129)
      f.box(0xffe3bc,4.97,.246,.514,0,8.611,.18)
      label(f,4,0,7.912,.225,4.29,.646)
      lancet(f,0,1.82,3.164,5.28,.226,0xf8eedc)
      for(const s of pair){
        f.box(0x38281e,1.409,3.26,.181,s*.738,3.46,.328)
        f.box(gold,.065,.56,.129,s*.124,3.21,.454)
        f.globe(0xffc57b,s*2.59,4.6,.521,.166,.473,.165)
        f.panel('bloom',0xffb364,s*2.59,4.6,.67,2.83,3.6)
      }
      f.box(0x6c4330,1.022,.204,.782,0,9.85,.364)
      f.rod(ivory,[0,9.947,.421],[0,11.697,.421],.356,true)
      f.globe(ivory,0,11.92,.414,.242,.299,.245)
      f.box(brick,1.229,.217,.794,0,12.48,.333)
    }
  }
  p.box(0xd2b28c,.23,2.16,.21,0,28.185,3.419)
  p.box(0xd2b28c,1.5,.202,.22,0,28.525,3.419)
}
function oldSaintMary(p,grant){
  const w=26.04,d=41.1
  const q=p.local(11.08+w/2,0,-14.32)
  q.box(0x8e4939,w,16.675,d,0,4.55,-d/2)
  masonry(q,brick,0,5.01,.018,w,15.88)
  q.face('chinatownBond',brick,[-w/2,12.92,.039],[w/2,12.92,.039],[0,18.36,.039],[0,18.36,.039],[0,0,12,2.6])
  for(const s of pair){
    q.box(0x39363a,14.209,.369,d+.37,s*w*.25,15.625,-d/2,0,-s*.393)
    q.rod(0xe4a481,[s*13.16,12.96,.332],[0,18.51,.332],.239)
    q.box(0xb85e43,.693,15.44,.674,s*12.643,6.226,.319)
    q.box(0xd69b6e,.889,.213,.813,s*12.643,13.95,.333)
    lancet(q,s*7.86,.8,3.61,5.8,.045,0xa36550)
    for(const x of [6.3,8.17,10.04])lancet(q,s*x,8.09,1.379,4.184,.051,0xd07d5b,x===8.17)
    q.box(0xb66b55,.42,14.42,.535,s*4.68,7.116,.257)
    for(let j=0;j<6;j++)q.box(0xc9b49d,4.74,.181,2.61-j*.3,s*7.875,j*.149,.93-j*.15)
    q.box(0xae997e,3.65,.422,1.357,s*5.093,.111,2.877)
    q.box(0x4d683a,3.51,.648,1.244,s*5.093,.581,2.877)
    for(let i=0;i<9;i++)q.foliage(0x779458,s*(3.51+.41*i),.731,3.398,.853,.753,.11*i,.35,.4*i)
  }
  belfry(q.local(0,0,-.088))
  for(let i=0;i<12;i++)q.box(0xdbd4c2,4.61,.184,3.294-i*.248,0,i*.154+.047,4.854-i*.124)
  for(const x of [-2.223,0,2.223]){
    q.rod(ink,[x,.9,6.41],[x,2.73,3.48],.04)
    for(const t of [0,.5,1])q.box(ink,.047,.903,.047,x,.47+t*1.806,6.403-t*2.917)
  }
  const west=q.local(-w/2,0,-d/2,-half)
  masonry(west,brick,0,5.05,.018,d,15.56)
  for(let i=0;i<8;i++){
    const x=-17.791+5.07*i
    const grade=grant.y(grant.length-14.32-d/2+x)-grant.y(grant.length)
    west.box(0xa65d48,.616,13.557-grade,.571,x-2.21,6.457+grade/2,.23)
    west.box(ivory,.79,.16,.72,x-2.21,13.28,.257)
    lancet(west,x,5.016,2.109,6.519,.047,0xcc7a5a,i%3===0)
    if(i!==6)lancet(west,x,grade+.71,1.491,2.85,.046,0xb5735a)
    else{
      west.box(ivory,3.22,4.82,.235,x,grade+2.29,.14)
      lancet(west,x,grade+.08,2.22,3.907,.281,ivory)
    }
    west.box(0xcc8f72,5.07,.18,.296,x,4.52,.136)
  }
  // The side garden stops at the Grant entrance.
  west.box(0x583e2c,14.71,.83,.544,-12.61,-1.514,.87)
  for(let i=0;i<29;i++){
    const x=-19.634+.49*i
    west.box(ink,.039,2.07,.042,x,-.294,.924)
    if(i%3===0)west.box(0x334833,1.53,3,.88,x,.267,.467)
  }
  const rectory=p.local(45.352,0,-13.794)
  rectory.box(0x9b5042,16.42,13.361,28,0,5.23,-14)
  masonry(rectory,brick,0,5.23,.024,16.42,13.36)
  for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)pane(rectory,i*3.16,1.52+3.84*j,1.439,2.33,.08,0xc79371,(i+j)%3===1)
  rectory.box(ivory,16.8,.301,1.02,0,11.897,.168)
}

// Long, level bands above a sidewalk which climbs about 17 metres.
function uphill(p,cal){
  const grade=x=>cal.y(cal.length+x)-cal.y(cal.length)
  const q=p.local(-49.26,0,-11.08)
  q.box(0x984937,35.04,33.28,27,0,16.54,-13.5)
  masonry(q,0xa4564b,0,17.48,.023,35.04,31.581)
  const end=q.local(17.52,0,-13.52,half)
  masonry(end,0x934e42,0,17.53,.024,26.99,31.19)
  for(let j=0;j<7;j++){
    const y=7.43+j*3.81
    for(let i=0;i<11;i++){
      const x=(i-5)*3.119
      if(y<grade(x-49.26)+1.44||i===9&&j===0)continue
      pane(q,x,y,1.697,2.31,.051,j<3?ivory:0xab7866,(i*9+j*5)%13<4)
      if(j===2){
        q.box(ivory,2.13,.148,.4,x,y-1.423,.282)
        for(let k=-2;k<=2;k++)q.box(ivory,.132,.54,.171,x+k*.358,y-1.13,.328)
      }
    }
    for(const x of [9.29,1.43,-8.07])if(y>17)pane(end,x,y,1.22,2.14,.046,0xb78468,j%3===0,1)
  }
  for(const h of [9.63,13.12,16.853,17.18,32.97])q.box(ivory,35.19,.236,.515,0,h,.13)
  const base=grade(-36.778)
  q.box(ivory,4.36,6.86,.376,12.482,base+2.937,.22)
  lancet(q,12.482,base+.399,3.247,5.441,.45,0xffe3bc)
  for(let i=0;i<4;i++)q.box(ivory,4.46,.17,1.27-i*.239,12.482,base-.086+i*.155,.728-i*.119)

  // The garage aligns with the real cut at 89.72–99.89. Keep daylight
  // between the portal and the higher, recessed office wing behind it.
  const cut=cal.sides.find(s=>s.side===1).zones.find(k=>k.kind==='driveway'&&k.x0<95&&k.x1>95)
  const center=cut?(cut.x0+cut.x1)/2-cal.length:-47.2
  const office=p.local(-87.483,0,9.76,pi),stone=0xe0d6c3
  const w=67.888
  office.box(stone,w,36.4,29,0,18.12,-14.5)
  office.box(stone,w-.73,2.43,28,0,37.12,-14.5)
  for(const y of [12,24.72,25.04,35.94,36.38])office.box(ivory,w+.3,.214,.89,0,y,.06)
  for(let j=0;j<35;j++)office.box(0x9f9484,w,.042,.035,0,6.28+.526*j,.029)
  for(let i=-7;i<=7;i++){
    const x=i*4.404
    for(const s of pair)for(let j=0;j<5;j++){
      const y=9.47+j*3.41
      if(y<grade(-87.483-x)+1.47)continue
      pane(office,x+s*.835,y,1.013,2.179,.058,0x756d64,(i+j*2+s*5)%7===0,1)
    }
    office.box(0x282732,2.97,9.115,.229,x,30.46,.144)
    for(let j=0;j<3;j++)pane(office,x,27.41+j*3.09,2.623,2.402,.264,ink,(i+j)%4===1)
    office.box(0xbcb1a3,2.127,1.24,.091,x,37.419,-.446)
  }
  const flank=office.local(-w/2,0,-14.49,-half)
  for(let i=-2;i<=2;i++)for(let j=0;j<6;j++)pane(flank,i*4.18,16.22+j*3.416,2.083,2.54,.051,0x685f54,j%4===1)
  const portal=p.local(center,grade(center),9.76,pi)
  portal.box(stone,15.356,8.42,13.77,1.19,1.975,-7.017)
  portal.box(ink,10.111,6.72,.16,0,1.54,-.059)
  for(const s of pair)portal.box(0xbeb09e,.29,6.18,.63,s*5.15,1.852,.193)
  portal.box(stone,15.62,1.23,.469,1.23,5.61,.017)
  portal.panel('light',0xd8c1a3,0,4.55,.066,9.78,.043)
  for(let i=0;i<11;i++)portal.box(0xb2a390,.159,.808,.129,i*1.33-5.41,5.603,.263)
}

// In the distance the windows are batched quads. Raised piers and horizontal
// bands produce parallax while looking east from the top of California.
function tower(p,w,h,d,n,m,type){
  const white=type===0,band=type===1
  const c=white?0xd7d8d9:band?0x292f38:0x40393a
  p.box(c,w,h,d,0,h/2,0)
  for(const k of [0,1,3]){
    const width=k===0?w:d,step=width/n,rise=(h-6.8)/m
    const q=p.local(0,0,0,k*half).local(0,0,(k===0?d:w)/2)
    q.panel('light',0x172234,0,3.24,.031,width,6.523)
    for(let i=0;i<n;i++){
      const x=-width/2+step*(i+.5)
      q.box(c,step*.132,6.88,1.31,x,3.35,.259)
      if(!band)q.box(c,step*(white?.14:.24),h-6.72,.48,x-step/2,h/2+3.36,.215)
      for(let j=0;j<m;j++){
        const y=6.8+(j+.48)*rise
        const v=Math.sin(61*i+11*j+k*51+3)*47.593
        const light=v-Math.floor(v)
        const color=light<.095?0xd8b780:light<.155?0x9b9995:light<.29?0x3b4c61:0x1e293b
        q.panel('light',color,x,y,.052,step*(white?.83:.921),rise*(white?.69:.72),undefined,.387)
        if(light<.155)q.panel('light',0xfce4bb,x,y+rise*.197,.074,step*.51,.084)
      }
    }
    for(let j=0;j<m;j++)q.box(band?0xabaeb0:c,width,rise*(band?.416:.213),.419,0,6.74+j*rise,.226)
    if(band)for(const s of [-1,0,1])q.box(0x1b2430,s?1.719:4.49,h,.89,s*(width/2-.85),h/2,.45)
  }
}
function east(p){
  // Low gabled building on the southeast corner in front of the towers.
  const f=p.local(16.305,0,9.76,pi)
  f.box(0xb4896e,10.45,13.73,22.71,0,6.767,-11.355)
  f.face('stone',0xeec4a0,[-5.22,13.631,.01],[5.22,13.631,.01],[0,15.52,.01],[0,15.52,.01])
  for(const s of pair)f.box(0x553832,5.82,.391,23.17,s*2.661,14.581,-11.271,0,-s*.35)
  f.rod(bronze,[0,13.892,0],[0,13.892,.156],.403)
  const wall=p.local(11.08,0,21.115,-half)
  for(const [q,n,w] of [[f,4,10.45],[wall,8,22.71]]){
    for(let i=0;i<n;i++)for(let j=0;j<2;j++){
      const x=w*((i+.5)/n-.5)
      pane(q,x,7+j*3.79,1.49,2.72,.08,0x684a38,(i+2*j)%4===0,1)
      q.box(0xd3a779,1.781,.177,.367,x,8.51+j*3.79,.119)
    }
    display(q,0,.087,w-.38,4.31,.096,ink,'gifts')
    awning(q,0,4.09,.151,w+.16,ink,1.63)
    q.box(0x26211e,w,1.14,.306,0,5.11,.15)
    for(let j=0;j<4;j++)q.box(ink,.049,8.037,.104,(j-1.5)*w/4,8.18,.35)
  }
  f.box(ink,7.511,.124,.675,0,9.131,.363)
  for(let i=-10;i<=10;i++)f.box(ink,.036,.837,.039,.36*i,9.543,.64)
  f.box(ink,7.46,.051,.05,0,9.955,.638)
  const glass=p.local(29.264,0,10.3,pi)
  glass.box(ivory,15.32,10.23,17,0,5.02,-8.5)
  for(let i=-2;i<=2;i++)pane(glass,2.852*i,4.91,2.467,8.832,.054,0xc7c4bb,i===-2)
  // St. Mary's Square retaining wall and parking entrance.
  const park=p.local(48.493,0,11.8,pi)
  park.box(0xb7977e,23.1,6.17,25,0,2.94,-12.5)
  park.box(0x43543b,22.96,1.99,2.2,0,6.2,-1.7)
  park.box(ink,7.18,5.062,.184,-3.25,2.468,.133)
  for(let i=0;i<3;i++){
    const h=14+i*3
    for(const s of pair){
      const x=s===1?11.08:-9.76
      const a=p.local(x,0,32.47+i*13,s===1?-half:half)
      const q=a.local(6.48,0,0)
      q.box([0xbb8466,0xa99486,0xd9ba8b][i],12.947,h,11.33,0,h/2,-5.665)
      for(let j=0;j<3+i;j++)for(let k=-2;k<=2;k++)pane(q,k*2.378,6+j*3,1.516,2.109,.066,ivory,(j+k)%3===0)
      display(q,0,.02,12.62,3.96,.051,ink)
      awning(q,0,3.7,.217,12.91,i%2?teal:red)
    }
  }
  tower(p.local(78,0,-34),44,138,44,14,33,0)
  tower(p.local(83,0,33),39,85,42,11,21,1)
  tower(p.local(125,0,57),43,189,62,20,45,2)
  tower(p.local(38,0,64),26,59,30,10,14,1)
  tower(p.local(128,0,-31),39,72,40,12,19,2)
  // Street trees along the rectory and the terrace opposite. Keep sight
  // lines to the corner clock and the storefront at the start of Grant.
  let seed=601
  const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  for(const [x,z,h] of [[36,-9,7.8],[45.2,-9.1,6.9],[52,-8.65,7.5],[67,-9,6.8],
    [39,7.66,5.84],[47,7.48,6.9],[54,7.83,7.8],[68,8,7.1]]){
    tree(p.local(x,0,z),h,random,false,'d',10)
  }
  // Continue both streets into the haze. The staggered silhouettes and
  // lights are scenery only, well behind the two playable limits.
  for(const [a,first] of [[half,89],[0,74]]){
    const road=p.local(0,0,0,a)
    for(const s of pair){
      for(let i=0;i<5;i++){
        const t=first+19*i+(s===1?0:6),h=16+random()*(a?54:12)
        const wall=road.local(s*11.72,0,t,-s*half)
        wall.box(i%2?0x80756c:0x535768,19.1,h,16.82,0,h/2,-8.41)
        for(let k=-2;k<=2;k++)for(let j=0;j<(h-4)/4;j++){
          wall.panel('light',random()<.32?0xffbf73:0x263344,3.63*k,3.04+j*4,.037,2.59,2.15,undefined,.32)
        }
      }
      for(let i=0;i<6;i++){
        const q=road.local(s*(s<0?7.97:9.03),0,26+20*i)
        q.rod(0x48403a,[0,0,0],[0,7.31,0],.084)
        q.rod(0x48403a,[0,7.12,0],[-2.137*s,7.654,0],.069)
        q.box(ink,.95,.18,.49,-s*2.24,7.66,0)
        q.globe(0xffddaa,-s*2.28,7.54,0,.366,.102,.206)
        q.panel('bloom',0xfdb26b,-s*2.28,7.41,0,4.65,4.25)
        if(i===0||i===3){
          q.box(ink,.421,1.22,.423,-.32*s,4.627,0)
          q.globe(i?0xff4826:0x6befca,-.32*s,i?5.01:4.273,-.23,.159,.158,.095)
          q.panel('bloom',i?0xff6326:0x5beeb9,-.32*s,i?5.01:4.273,-.35,2.362,2.362)
        }
      }
    }
  }
  // Floor beneath the non-playable setbacks, beyond the two barriers.
  for(const s of pair){
    const z=s===1?10.19:-11.44
    p.face('ground',0x69635f,[11.72,-.04,z],[128,-.04,z],[128,-.04,z+70*s],[11.72,-.04,z+70*s],[0,0,23,14])
  }
}

function lantern(p){
  p.rod(0x326952,[0,0,0],[0,4.64,0],.112,true)
  for(const [h,r] of [[.195,.318],[.62,.24],[.99,.161],[4.47,.211],[4.72,.331],[5.83,.443]]){
    p.rod(h===.62||h===4.47?teal:bronze,[0,h-.137,0],[0,h+.134,0],r,true)
  }
  for(let k=0;k<6;k++){
    const f=p.local(0,0,0,pi*k/3)
    f.panel('light',0xffc37b,0,5.27,.271,.32,1.022)
    f.box(bronze,.047,1.129,.052,.155,5.272,.287)
    f.rod(0x784121,[0,5.84,.395],[0,5.98,.629],.065)
    f.rod(teal,[0,3.85,.073],[0,4.51,.331],.04)
  }
  p.rod(bronze,[0,5.91,0],[0,6.25,0],.131,true)
  for(const a of [0,half])p.local(0,0,0,a).panel('bloom',0xff9444,0,5.2,0,4.91,4.91)
}
export function californiaGrant(world,cal,grant){
  const joint=cal.world(cal.length),level=cal.y(cal.length)
  const p=world.local(joint.x,level+.154,joint.z)
  const nw=p.local(-9.76,0,-11.08)
  nw.box(0xc39874,21.97,18.85,21.01,-10.985,7.235,-10.505)
  singChong(nw,21.97,-1,false)
  singChong(nw.local(0,0,0,half),21.01,1,true)
  pagoda(nw.local(-2.46,16.85,-2.46),true)
  const sw=p.local(-9.76,0,9.76)
  sw.box(0xad7658,27.94,16.87,29.75,-13.97,8.155,14.875)
  singFat(sw.local(0,0,0,pi),27.94,1,false)
  singFat(sw.local(0,0,0,half),29.75,-1,true)
  pagoda(sw.local(-2.819,16.729,2.819),false)
  uphill(p,cal)
  oldSaintMary(p,grant)
  east(p)
  for(const x of [-8.082,9.071])for(const z of [-9.45,8.237])lantern(p.local(x,0,z))
  const stop=p.local(-8.75,0,7.363,half)
  stop.rod(0x6e716d,[0,0,0],[0,3.462,0],.042)
  stop.box(0x80342f,.732,1.28,.063,0,2.842,0)
  label(stop,7,0,2.91,.04,.679,.141)
  for(const i of [-1,1])stop.box(ivory,.577,.033,.084,0,2.917+i*.179,0)
}

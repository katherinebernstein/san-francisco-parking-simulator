// Taylor at Pleasant, viewed from Clay and from the uphill one-way.
// Local +z faces the sidewalk. All finishes and signs are drawn in-game.
import * as T from 'three'
import {canvas} from './shapes.js'
import {contact,planter} from './scenery-garden.js'

const trim=0xefe8d8,iron=0x23242a,cedar=0x847b6d,navy=0x182b43
const sage=0x90998a,brass=0xb39055,pi=Math.PI,pair=[-1,1]

export function shingles(){
  const [map,g]=canvas(512,512)
  g.fillStyle='#625e58'
  g.fillRect(0,0,512,512)
  for(let i=0;i<14;i++)for(let j=-1;j<10;j++){
    const y=i*512/14,x=(j+.5*(i%2))*51.2
    const light=217+Math.round(21*Math.cos(36*j+7*i))
    const course=g.createLinearGradient(x,y,x,y+34)
    course.addColorStop(0,'#938e88')
    course.addColorStop(.21,'rgb('+light+','+light+','+light+')')
    course.addColorStop(1,'#faf7f4')
    g.fillStyle=course
    g.fillRect(x,y,50.1,34)
  }
  map.wrapS=map.wrapT=T.RepeatWrapping
  return new T.MeshStandardMaterial({map,vertexColors:true,roughness:.92})
}

function siding(p,w,y,h,tint){
  p.panel('shingles',tint,0,y+h/2,.016,w,h,[0,0,w/3.4,h/2.18],.81)
}

// Recess the panes behind the casing. Warm and unlit shades repeat by
// apartment, including across the angled cheeks of a projecting bay.
export function sash(p,x,y,w,h,tone,lit,muntins=false,daylight=false){
  p.box(tone,w+.135,h+.17,.105,x,y,.075)
  p.box(iron,w+.017,h+.052,.09,x,y,.087)
  if(daylight){
    // Reuse individual interiors from the game's Edwardian atlas behind
    // the projected sash. Keep the mullions and sill in real geometry.
    const u=.119+.25*(Math.abs(Math.round(p.x*7+p.z+x*3+y))%4)
    const v=y>6||muntins?.735:.473
    p.panel('edwardian',0xfff6ee,x,y,.14,w,h,[u,v,u+.054,v+.144],.8)
  }else p.panel('light',lit?0xeab880:0x414959,x,y,.14,w,h,undefined,lit?.36:.27)
  if(!daylight&&!muntins){
    const drop=lit?.187:.31
    p.panel('light',lit?0xba936c:0x414753,x,y+h*(.5-drop/2),.145,w,drop*h,undefined,.8)
    for(const s of pair)p.panel('light',lit?0xcfa372:0x50515a,x+w*.452*s,y,.148,w*.096,h,undefined,.46)
  }
  p.panel('glass',0x8eb0c4,x,y,.15,w,h)
  p.box(tone,w+.012,.061,.065,x,y+.06,.164)
  if(muntins){
    const panes=Math.max(2,Math.round(w/.33))
    for(let j=1;j<panes;j++)p.box(tone,.021,h,.043,x-w/2+j*w/panes,y,.158)
    for(const s of pair)p.box(tone,w,.026,.045,x,y+s*h*.25,.16)
  }
  p.box(tone,w+.212,.079,.207,x,y-h/2-.069,.132)
}

export function bay(p,x,w,low,top,floors,tint,tone,lit,shingle=false,daylight=false){
  const a=w*.267,b=w/2-a,d=.76,h=top-low,rise=h/floors
  p.box(tint,2*a,h,d,x,low+h/2,d/2)
  const sections=[[p.local(x,0,d),2*a]]
  for(const s of pair){
    const side=p.local(x+s*(a+b/2),0,d/2,s*Math.atan2(d,b))
    side.box(tint,Math.hypot(b,d),h,.082,0,low+h/2,-.04)
    sections.push([side,Math.hypot(b,d)])
  }
  for(const [face,width] of sections){
    if(shingle)siding(face,width,low,h,tint)
    for(let i=0;i<floors;i++){
      sash(face,0,low+rise*(i+.51),width-.245,Math.min(2.16,rise*.63),tone,i===lit,shingle,daylight)
      face.box(tone,width+.076,.123,.19,0,low+rise*i+.064,.068)
      face.box(tone,width+.043,.105,.138,0,low+rise*(i+.867),.046)
    }
    face.box(tone,width+.14,.164,.35,0,top-.014,.136)
  }
  for(const y of [low,top-.074])p.box(tone,2*a+b,.097,d,x,y+.022,d/2)
}

function escape(p,w,low,high,tint){
  for(const y of [low,high]){
    for(const z of [.09,.32,.55,.78,.96])p.box(tint,w,.066,.11,0,y,z)
    for(const dy of [.12,.93])p.box(tint,w,.045,.048,0,y+dy,1)
    const n=Math.ceil(w/.174)
    for(let i=0;i<=n;i++)p.box(tint,.027,.95,.029,-w/2+i*w/n,y+.46,1)
    for(const s of pair){
      p.box(tint,.05,.05,1,s*w/2,y+.93,.5)
      p.rod(tint,[s*w*.41,y-.59,0],[s*w*.41,y,1],.028)
    }
  }
  for(const s of pair)p.box(tint,.046,high-low+4,.05,.29*s,(low+high)/2+1.92,1.06)
  for(let y=low+.18;y<high+4;y+=.295)p.box(tint,.56,.035,.06,0,y,1.06)
}

function arch(p,base,r,tone){
  const h=2.12
  p.box(iron,2*r,h,.074,0,base+h/2,.06)
  for(let j=0;j<18;j++){
    const a=j*pi/18,b=(j+1)*pi/18
    const point=(t,s)=>[s*Math.cos(t),base+h+s*Math.sin(t),.098]
    p.face('stone',0x1d1917,point(a,.001),point(a,r),point(b,r),point(b,.001))
    p.rod(tone,point(a,r),point(b,r),.109)
  }
  p.box(0x582d1f,1.12,2.15,.072,0,base+1.07,.118)
  for(const s of pair){
    p.box(tone,.192,h,.23,r*s,base+h/2,.091)
    p.box(tone,.299,.155,.29,r*s,base+h,.111)
    p.box(0x352324,.419,1.74,.07,s*.256,base+1.178,.133)
    p.box(brass,.037,.25,.084,s*.078,base+1.08,.182)
    p.globe(0xffd291,r*s,base+1.76,.29,.076,.152,.092)
  }
  p.globe(0xffce87,0,base+2.47,.143,.081,.14,.075)
}

function shop(p,w,cafe,label){
  const tint=cafe?0x294247:navy
  if(cafe)p.panel('room',0xf2cfad,0,1.55,-1.174,w,3.28,[.127,.584,.864,.737],.41)
  else{
    p.panel('light',0x767577,0,1.55,-1.174,w,3.28,undefined,.18)
    for(const y of [.89,1.66,2.18]){
      p.box(iron,w,.045,.24,0,y,-.871)
      for(let i=0;i<9;i++)p.box(i%3?0x939489:0x5c7783,.31,.264,.29,(i-4)*.39,y+.15,-.931)
    }
  }
  p.box(tint,w,.124,1.3,0,.002,-.578)
  p.box(tint,w,.87,1.3,0,3.22,-.578)
  const n=cafe?7:4,span=w/n
  for(let i=0;i<n;i++){
    const x=span*(i+.5)-w/2,door=i===(cafe?4:1)
    p.box(trim,.108,3.07,.177,x-span/2,1.47,.02)
    p.panel('glass',0xa4c1c4,x,1.45,door?-.37:.061,span-.099,2.7)
    p.box(tint,span,.073,.143,x,2.29,.073)
    if(door){
      for(const s of pair)p.box(tint,.087,2.31,.48,x+s*(span/2-.062),1.16,-.17)
      p.box(tint,span,.277,.101,x,.176,-.34)
      p.rod(brass,[x+.36,.91,-.277],[x+.36,1.43,-.277],.026)
    }else{
      p.box(tint,span,.942,.136,x,.157,-.024)
      p.box(0x15242b,span-.218,.393,.08,x,.328,.031)
      p.box(trim,span,.078,.216,x,.649,.052)
      if(cafe){
        p.box(0x854728,span-.152,.075,.535,x,.886,-.543)
        p.rod(iron,[x,2.87,-.46],[x,2.14,-.46],.016)
        p.globe(0xffce84,x,2.07,-.46,.121,.104,.121)
        for(const s of pair)p.box(0xf6e5cf,.12,.039,.13,x+s*.248,.96,-.57)
      }
    }
  }
  const stripe=cafe?41:1
  for(let j=0;j<stripe;j++){
    const x=w*((j+.5)/stripe-.5),color=j%2?trim:navy
    p.box(color,w/stripe,.091,1.68,x,3.045,.777,.421)
    p.box(color,w/stripe,.23,.067,x,2.612,1.53)
    if(cafe)p.rod(color,[x,2.516,1.494],[x,2.516,1.563],w/stripe*.493)
  }
  label(p,cafe?'cafe':'cleaners',0,2.624,1.574,cafe?3.495:w*.935,.252)
  if(!cafe)return
  const sign=p.local(.58,3.735,1.23)
  sign.box(iron,.073,.076,2.23,0,.525,-.123)
  for(const z of [-.54,.54])sign.box(iron,.039,.18,.042,0,.462,z)
  sign.box(0x857969,.157,.856,1.642,0,0,0)
  for(const s of pair)label(sign.local(0,0,0,s*pi/2),'blade',0,0,.084,1.56,.788)
}

// The cafe and adjacent shops share the same upper stories on Taylor.
// Keep outside seating on the sidewalk, clear of the playable curb lane.
function cafeRow(p,w,d,h,grade,label){
  const low=3.62
  p.box(sage,w,h-low,d,0,(h+low)/2,-d/2)
  p.box(sage,w,low+1,d-1.25,0,(low-1)/2,-(d+1.25)/2)
  for(const y of [low,h-.29,h-.063])p.box(trim,w,.145,.49,0,y,.146)
  for(const [i,t] of [-.435,-.219,-.031,.149,.431].entries())
    bay(p,w*t,2.695,low+.132,h,2,sage,trim,[0,-1,1,-1,0][i])
  for(const t of [-.324,.291]){
    const q=p.local(w*t,0,0)
    for(const y of [5.66,9.38])sash(q,0,y,1.01,2.1,trim,false)
    escape(q,1.66,4.47,8.19,0x9e9f94)
  }
  const clay=p.local(-w/2,0,-d/2,-pi/2)
  clay.box(sage,d,low+1,.16,0,(low-1)/2,-.08)
  for(const y of [low,h-.29,h-.063])clay.box(trim,d,.145,.39,0,y,.119)
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)
    sash(clay,i*d*.31,1.58+3.878*j,1.34,2.012,trim,i===j)
  const edge=w/2,cafeWidth=edge-.71
  const cafe=p.local(.71+cafeWidth/2,.38,0)
  shop(cafe,cafeWidth,true,label)
  shop(p.local(-1.37,.08,0),4.16,false,label)
  const lobby=p.local(-4.61,0,0)
  lobby.box(sage,2.32,4.33,1.36,0,1.484,-.681)
  arch(lobby,.031,.891,trim)
  lobby.box(trim,1.79,.298,.476,0,-.131,.232)
  const cornerWidth=edge-5.77
  const corner=p.local(-edge+cornerWidth/2,-.176,0)
  shop(corner,cornerWidth,false,()=>{})
  for(const x of [-edge+.1,-5.74,-3.45,.71,edge-.12])
    p.box(sage,.213,4.3,1.41,x,1.476,-.59)
  for(const x of [1.27,9.18])planter(p,grade,x,.81,3)
  for(const [x,width] of [[3.54,4.486],[8.074,2.182]]){
    const panel=p.local(x,grade(x),1.877)
    panel.box(0x344c61,width,.895,.086,0,.344,0)
    panel.box(trim,width+.042,.084,.138,0,.804,0)
    for(const s of pair)panel.box(trim,.071,.965,.117,s*(width/2-.043),.361,.016)
    for(let i=0;i<width-.2;i+=.218)panel.box(0x263849,.018,.763,.016,i+.124-width/2,.385,.044)
  }
  for(const x of [2.91,4.78,8.01]){
    const q=p.local(x,grade(x),1.026)
    q.rod(iron,[0,0,0],[0,.773,0],.049)
    q.rod(trim,[0,.751,0],[0,.812,0],.358)
    q.globe(0xffbd65,0,.899,0,.051,.089,.051)
    for(const s of pair){
      q.box(0x77432d,.354,.063,.346,s*.55,.437,0)
      q.box(0x77432d,.048,.215,.363,s*.694,.776,0)
      for(const z of [-.14,.14]){
        q.rod(iron,[s*.401,0,z],[s*.718,.9,z],.02)
        q.rod(iron,[s*.738,0,z],[s*.419,.472,z],.022)
      }
    }
  }
}

function hedge(p,grade,w){
  for(let i=0;i<Math.ceil(w/.29);i++){
    const x=(i+.5)*w/Math.ceil(w/.29)-w/2,y=grade(x)
    p.box(0x304027,.303,.926,.76,x,y+.374,.47)
    for(let j=0;j<3;j++){
      const a=i*7.817+j*2.31
      p.foliage(j===0?0x74904c:0x42613d,x,y+.64+.17*j,.746-.18*j,.771,.745,a,.62,.29)
      if(i%3===j)p.box(trim,.059,.071,.066,x+.18*Math.sin(a),y+.92+.06*j,.755)
    }
  }
}

function flag(p){
  p.rod(iron,[0,4.41,.1],[0,5.63,2.22],.036)
  p.globe(brass,0,5.638,2.23,.057,.057,.057)
  for(let j=0;j<13;j++){
    const y=5.57-j*.064,z=2.17-j*.107
    const a=[0,y,z],b=[0,y-.065,z-.108]
    const c=[.118*Math.sin(j*.79),y-1.095,z+.051],d=[.118*Math.sin((j+1)*.79),y-1.16,z-.056]
    const tone=j%2?trim:0xb6322c
    if(j<7){
      const u=[.052,y-.49,z+.037],v=[.052,y-.555,z-.071]
      p.face('stone',0x2c4566,a,b,v,u)
      p.face('stone',tone,u,v,d,c)
    }else p.face('stone',tone,a,b,d,c)
  }
}

// The two returns climb the first 26 metres of Pleasant. Use a level
// roofline while the garden and basement openings follow the sidewalk.
function pleasantWall(p,w,h,grade,north){
  const body=north?cedar:0x978772,frame=north?trim:0x514236
  if(north)siding(p,w,0,h,body)
  else p.panel('stone',body,0,h/2,.011,w,h,[0,0,5,3],.64)
  p.box(frame,w,.211,.53,0,h,.188)
  for(let i=0;i<7;i++){
    const t=(i-3)*w/7,x=north?-t:t
    if(i===0||i===3||i===6)bay(p,x,3.048,h-6.52,h,2,body,frame,i===3?1:-1,north)
    else for(const y of [h-4.86,h-1.746])sash(p,x,y,1.198,1.791,frame,i===1&&y<h-3,north)
    if(grade(x)<h-8.705)sash(p,x,h-7.92,1.536,1.546,frame,false,north)
    if(!north){
      const y=grade(x)
      p.box(iron,.093,h-y+.37,.11,x-1.719,(h+y)/2,.076)
      if(i<3)sash(p,x,y+1.18,.956,1.338,iron,false)
    }
  }
  if(north)hedge(p.local(w/2-2.79,0,0),x=>grade(w/2-2.79+x),5.56)
}

function residence(p,w,d,h,grade,corner,north,label){
  const body=north?cedar:0x978772,frame=north?trim:0x514236
  p.box(body,w,h+1.4,d,0,h/2-.7,-d/2)
  if(north)siding(p,w,-.37,h+.37,body)
  else p.panel('stone',body,0,h/2,.011,w,h,[0,0,2,3],.76)
  const low=h-6.52
  for(const s of pair){
    const x=s*(w/2-2.047)
    bay(p,x,3.384,low,h,2,body,frame,s===1?0:-1,north)
    sash(p,x,low-1.449,2.078,1.83,frame,s<0,true)
    for(const y of [low+1.661,h-1.611])sash(p,s*1.051,y,.994,1.847,frame,y>h-2&&s===1,north)
  }
  p.box(frame,w,.163,.415,0,h,.14)
  p.box(frame,w,.103,.211,0,low-2.848,.092)
  if(north){
    escape(p,5.728,low+.483,h-2.791,iron)
    arch(p,1.487,1.093,trim)
    for(let i=0;i<8;i++)p.box(0x998570,2.159,1.85,.264,0,.47-i*.168,.106+i*.25)
    for(const s of pair){
      p.rod(iron,[s*1.048,2.325,.142],[s*1.048,.962,2.052],.035)
      for(let j=0;j<6;j++){
        const y=1.41-.26*j,z=.162+.365*j
        p.rod(iron,[s*1.048,y,z],[s*1.048,y+.906,z],.025)
      }
      const mid=s*(w/4+.681)
      hedge(p.local(mid,0,0),x=>grade(mid+x),w/2-1.428)
    }
    for(const x of [-2.54,2.54])sash(p,x,low-1.462,.782,1.692,trim,false,true)
    flag(p.local(-w*.157,0,0))
  }else{
    arch(p,.096,1.113,iron)
    p.box(iron,3.322,.684,2.296,0,2.809,1.159)
    label(p,'number',0,2.818,2.315,.79,.414)
    for(const s of pair){
      p.panel('bloom',0xf5b767,s*1.295,2.401,.392,1.37,1.61)
      p.rod(iron,[s*1.389,0,2.186],[s*1.389,2.69,2.186],.039)
      p.globe(0xffd791,s*1.295,2.401,.226,.101,.157,.101)
      for(let j=0;j<3;j++)p.box(iron,.898,.136,.163,s*1.528,low+.168+j*.183,.048)
    }
  }
  const side=p.local(corner.side*w/2,0,-d/2,corner.side*pi/2)
  pleasantWall(side,d,h,corner.grade,north)
}

function garageRow(p,w,d,h,grade){
  const wood=0xd59765,low=3.037
  p.box(0xb89c7c,w,h+1,d,0,(h-1)/2,-d/2)
  siding(p,w,low,h-low,wood)
  for(const s of pair){
    const x=s*w*.234
    // Four facets keep the bowed window bands continuous in motion.
    const r=2.63,step=.397
    for(let j=0;j<4;j++){
      const a=(j-1.5)*step,span=2*r*Math.tan(step/2)
      const q=p.local(x+r*Math.sin(a),0,r*Math.cos(a)-1.8,a)
      q.box(wood,span,h-low,.104,0,(h+low)/2,-.052)
      siding(q,span,low,h-low,wood)
      for(let n=0;n<4;n++)sash(q,0,low+(h-low)*(n+.497)/4,span-.112,1.927,0x818773,n===(j<2?1:3))
    }
    for(const y of [low,h])p.box(wood,3.455,.117,.843,x,y,.397)
  }
  for(const x of [-1.334,1.933]){
    const y=grade(x)
    p.box(0x543a2a,3.222,2.55,.077,x,y+1.228,.059)
    for(let i=0;i<5;i++)for(let j=-1;j<2;j++){
      p.box(0xb07650,1.014,.443,.086,x+j*1.044,y+.26+i*.491,.123)
      p.box(0x935d3d,.883,.344,.094,x+j*1.044,y+.26+i*.491,.128)
    }
  }
  const x=-3.79
  p.box(iron,1.12,2.48,.096,x,grade(x)+1.219,.049)
  for(let i=-3;i<=3;i++)p.box(brass,.039,2.44,.054,x+i*.139,grade(x)+1.22,.112)
}

export function taylorStreet(lot,ctx,label){
  const {id,block,side,a,b,width:w,depth:d,grade,height:h,corner}=ctx
  if(id!==5||block.name!=='Taylor'||![6,7].includes(block.index))return false
  const north=block.index===6
  const cafe=north&&side===-1&&b===29.6&&w>18
  const shingle=side===1&&corner&&((north&&a===24.83&&corner.side===-1)||(!north&&corner.side===1))
  const garage=north&&side===1&&a===15.52
  if(!cafe&&!shingle&&!garage)return false
  const base=grade(0),p=lot.local(0,base,0),floor=x=>grade(x)-base
  contact(p,floor,0,.15,w,1.36)
  if(cafe)cafeRow(p,w,d,h,floor,label)
  else if(garage)garageRow(p,w,d,h,floor)
  else residence(p,w,d,h,floor,{side:corner.side,grade:x=>corner.grade(x)-base},north,label)
  return true
}

// The white balcony tower opposite the top of Pleasant appears on both
// Jones surveys. Keep a single 42.92 m roof over the low stone entrance.
function nobHillTower(p,label){
  const stone=0xa09483,wall=0xeae6de,frame=0x464442
  const w=30.72,h=42.92,base=5.42,rise=(h-base-.78)/12
  p.box(stone,w,base+1,15,0,(base-1)/2,-7.5)
  p.panel('stone',0xd4c9bb,0,base/2,.017,w,base,[0,0,9,2],.77)
  p.box(0x393a3e,w,.29,.602,0,base-.385,.174)
  p.box(stone,w,.292,.689,0,base-.096,.207)
  for(const [i,x] of [-10,0,10].entries()){
    const entry=i===1
    p.box(frame,4.789,4.254,.16,x,1.951,.108)
    p.panel('light',entry?0x957358:0x273038,x,1.961,.197,4.239,3.831,undefined,.24)
    p.panel('glass',0xb6ced4,x,1.96,.214,4.239,3.811)
    p.box(iron,4.46,.127,.134,x,3.027,.244)
    for(const s of pair){
      p.box(iron,.083,4.064,.126,x+1.132*s,2.048,.242)
      p.box(0x615952,.202,1.589,.114,x+3.67*s,2.244,.115)
      p.panel('light',0xffdb95,x+3.67*s,2.244,.18,.089,1.48)
      p.panel('bloom',0xffc779,x+3.67*s,2.244,.193,1.365,3.197)
      p.panel('light',entry?0xbb9877:0x36404b,x+1.62*s,1.56,.201,.746,2.838,undefined,.28)
      if(entry)p.panel('light',0xffdb9c,x+1.62*s,2.26,.206,.374,.466)
    }
    if(!entry)continue
    for(const s of pair){
      p.rod(iron,[s*1.914,4.071,.225],[s*1.914,2.942,2.036],.028)
      p.rod(iron,[s*1.914,0,2.525],[s*1.914,2.914,2.525],.042)
      p.rod(brass,[s*.147,1,.366],[s*.147,1.648,.366],.026)
      planter(p,()=>0,s*2.788,.657,3)
    }
    p.box(iron,.121,2.977,.131,0,1.493,.226)
    p.box(0x446764,4.26,.143,2.753,0,2.986,1.393)
    p.panel('light',0xffdfa4,0,2.791,.323,2.117,.125)
    label(p,'tower',0,3.506,.294,1.303,.591)
  }
  p.box(wall,w-.614,h-base,14,0,(h+base)/2,-8.866)
  const back=p.local(0,0,-1.86)
  for(const side of pair){
    const q=back.local(side*(w-.614)/2,0,-7,side*pi/2)
    for(let i=0;i<12;i++){
      const y=base+rise*(i+.5)
      for(const x of [-3.8,.15,4.1])q.panel('light',(i*5+x*2)%7<1?0xa68662:0x353945,x,y,.014,2.171,1.719,undefined,.33)
      q.box(wall,14,.226,.335,0,y-rise*.48,.068)
    }
  }
  for(let i=0;i<12;i++){
    const y=base+rise*i
    for(let j=0;j<8;j++){
      const x=(j-3.5)*3.711,lit=(i*31+j*7+Math.floor(i/3))%13<3
      const broad=j===1||j===4||j===5
      const width=broad?3.703:2.871
      back.panel('light',lit?0xe5b275:0x374352,x,y+1.423,.017,width,2.323,undefined,.29)
      const drop=.34+((j*7+i*11)%13)*.088
      back.panel('light',lit?0x997652:0x535660,x,y+2.583-drop/2,.027,width,drop,undefined,.76)
      for(const s of pair)back.box(frame,.065,2.328,.062,x+s*width/6,y+1.425,.052)
      back.box(wall,width+.015,.18,.936,x,y+.146,.424)
      for(const dy of [.353,1.063])back.box(iron,width,.081,.083,x,y+dy,.837)
      for(let n=0;n<=6;n++)back.box(iron,.031,.82,.036,x+(n/6-.5)*width,y+.641,.834)
    }
  }
  back.box(wall,w,.683,2.387,0,h-.342,.153)
}

export function pleasantEnd(p,dir,label){
  // The sidewalk band on the road mesh ends at the building line.
  p.face('ground',0xb5ad9e,[-10.42,-.007,.01],[10.42,-.007,.01],[10.42,-.007,-5],[-10.42,-.007,-5],[0,0,5,2])
  if(dir<0){
    nobHillTower(p.local(-8.285,0,0),label)
    // Recessed garden wall between the lobby and the next house.
    p.box(0x7e766a,3.343,3.448,.267,8.741,1.39,-1.324)
    p.box(trim,3.343,.126,.345,8.741,3.124,-1.324)
    p.box(0x766558,3.359,10.52,4.98,8.716,4.68,-10.223)
    hedge(p.local(8.708,0,-.451),()=>0,3.132)
    return
  }
  // The east side of Taylor continues across the bottom of Pleasant.
  for(const s of pair){
    const q=p.local(5.211*s,0,0),h=s<0?13.73:14.22,tone=s<0?0x7c8679:0xb29368
    q.box(tone,10.403,h+1,10,0,h/2-.5,-5)
    q.panel('stone',tone,0,h/2,.011,10.399,h,[0,0,3,4],.78)
    q.box(trim,10.41,.167,.391,0,h,.136)
    q.box(iron,10.41,.105,.303,0,h-.285,.121)
    for(const x of [-2.754,2.754]){
      bay(q,x,3.634,3.776,h-.365,3,tone,s<0?trim:0x695044,x<0?2:1)
      sash(q,x,1.92,2.096,1.798,trim,false,true)
    }
    arch(q,.175,.881,trim)
    q.box(trim,1.93,.18,.468,0,.09,.231)
    for(const y of [5.297,8.619,11.731])sash(q,0,y,.959,1.604,trim,false)
    if(s>0)escape(q,1.714,4.146,7.475,iron)
    planter(q,()=>0,-1.366,.443,2)
  }
}

// Steiner east, walking south from Grove. All profiles measured in the
// game's street frame. The six stairs do not all face the same way.
import * as T from 'three'
import {canvas} from './shapes.js'
import {sash} from './taylor.js'
import {arch,garage} from './masonry.js'
import {contact,planter} from './scenery-garden.js'
import {footprintRow} from './lot-plan.js'

const pair=[-1,1],slate=0x524c4b,iron=0x292c34,brass=0xe2bc6b
// Body, moulding, secondary paint, door and infill above the attic sash.
const finishes={
  722:[0x495265,0xf0eadf,0x713b37,0x68352b,0x445163],
  720:[0xe1b077,0xffedc7,0x8a5639,0x743921,0xc08a57],
  718:[0x9fac8b,0xfff3d8,0x5d6750,0x314031,0x889476],
  716:[0xffc982,0xfff5df,0xaa352c,0x90402c,0xbb4337],
  714:[0xedae9d,0xffdfbd,0x8d3939,0x742e32,0xf2b9a8],
  712:[0x82b8cb,0xf6f6eb,0x296382,0x1e536c,0xb5d7da],
  710:[0xe9bea0,0xfff7de,0x89594d,0x693727,0xb48676]
}

// Painted bevel siding. The crevice sits under each board's lip. Filtering
// the courses as one surface keeps the narrow lines steady at a distance.
export function sidingMaterial(){
  const [map,g]=canvas(256,256)
  for(let i=0;i<16;i++){
    const v=i*16,shade=g.createLinearGradient(0,v,0,v+16)
    for(const [t,c] of [[0,'#928c87'],[.1,'#d9d6d0'],[.34,'#f7f6f5'],[.94,'#fff'],[1,'#cbc8c6']])shade.addColorStop(t,c)
    g.fillStyle=shade
    g.fillRect(0,v,256,16)
  }
  map.wrapS=map.wrapT=T.RepeatWrapping
  return new T.MeshStandardMaterial({map,vertexColors:true,roughness:.79})
}

function siding(p,color,w,lo,h){
  p.panel('clapboard',color,0,lo+h/2,.014,w,h,[0,0,1,h/2.7],.84)
}

function spar(p,tone,x,y,u,v,z,w,d){
  p.box(tone,Math.hypot(u-x,v-y),w,d,(x+u)/2,(y+v)/2,z,0,Math.atan2(v-y,u-x))
}

function spindle(p,x,y,z,trim,detail,h=.66){
  p.box(trim,.057,h,.059,x,y+h/2,z)
  p.box(detail,.09,h*.12,.092,x,y+h*.7,z)
  p.rod(trim,[x,y+.055,z],[x,y+h*.51,z],.066,true)
}

function porch(p,x,w,h,trim,accent,round){
  for(const s of pair){
    const t=x+s*w/2
    p.rod(trim,[t,0,0],[t,h,0],.083)
    for(const [dy,r] of [[.39,.13],[h-.12,.147],[h-.31,.118]]){
      p.box(trim,2*r,dy===.39?.78:.166,2*r,t,dy,0)
      p.box(accent,2*r+.022,.048,2*r+.024,t,dy+(dy===.39?.36:.042),0)
    }
    if(!round)spar(p,trim,t,h-.55,t-s*.47,h-.116,0,.103,.131)
  }
  if(round){
    // Open curved lintel. The door and fanlight sit well behind the arch.
    for(let i=0;i<12;i++){
      const a=i*Math.PI/12,b=a+Math.PI/12
      spar(p,trim,x+w*.5*Math.cos(a),h-.86+.73*Math.sin(a),
        x+w*.5*Math.cos(b),h-.86+.73*Math.sin(b),.01,.133,.156)
    }
  }else{
    for(let i=1;i<9;i++)spindle(p,x+w*(i/9-.5),h-.43,.002,trim,accent,.37)
    p.box(trim,w,.065,.12,x,h-.41,0)
  }
  p.box(trim,w+.21,.17,.33,x,h-.025,0)
}

function entry(p,x,grade,landing,paint,number){
  const [body,trim,accent,door]=paint
  const stepWidth=number===722?1.41:1.69
  const stair=number===716?accent:number===712?body:trim
  const run=3.18,back=1.16,foot=back+run
  const base=grade(x)-.055
  const n=Math.round((landing-base)/.184)
  const step=run/n,rise=(landing-base)/n
  contact(p,grade,x,foot-.4,stepWidth+1.17,2.31)
  p.box(body,stepWidth+.26,landing+.52,back,x,(landing-.52)/2,back/2)
  p.box(trim,stepWidth+.29,.096,back+.15,x,landing-.043,back/2)
  for(let i=0;i<n;i++){
    const h=landing-i*rise,z=back+step*(i+.5)
    p.box(0xb4a293,stepWidth,h-base+.34,step+.009,x,(h+base-.34)/2,z)
    p.box(0xe3d6c1,stepWidth+.035,.047,step+.047,x,h,z)
  }
  for(const s of pair){
    const t=x+s*(stepWidth/2+.041)
    const railHeight=number===714||number===722?.23:.63
    const y0=landing+railHeight,y1=base+railHeight
    const l=[t,-.4,back],r=[t,-.4,foot],a=[t,y1,foot],b=[t,y0,back]
    p.face('stucco',stair,...(s>0?[r,l,b,a]:[l,r,a,b]),undefined,.7)
    for(const [z,h] of [[foot,y1],[back,y0]]){
      p.box(stair,.218,h+.45,.234,t,(h-.45)/2,z)
      p.box(trim,.269,.094,.279,t,h+.035,z)
    }
    const rail=(h,r,c)=>p.rod(c,[t,y0+h,back],[t,y1+h,foot],r)
    rail(0,.083,stair)
    rail(.91-railHeight,.029,iron)
    for(let i=0;i<=4;i++){
      const y=y0+(y1-y0)*i/4,z=back+run*i/4
      p.rod(iron,[t,y,z],[t,y+.91-railHeight,z],.017)
    }
  }
  const y=landing+1.21
  p.box(trim,1.56,2.64,.197,x,y,.124)
  p.box(iron,1.333,2.49,.156,x,y,.205)
  p.box(door,1.214,2.36,.175,x,y,.23)
  for(const s of pair){
    p.box(accent,.454,.616,.066,x+s*.276,y-.72,.329)
    p.panel('light',0x343137,x+s*.276,y+.332,.334,.461,1.323,undefined,.48)
    p.panel('glass',0xa9c0d5,x+s*.276,y+.332,.349,.46,1.32)
  }
  p.box(brass,.26,.062,.08,x,y-.254,.351)
  p.globe(brass,x+.523,y-.049,.411,.053,.055,.067)
  if(number===712||number===720)arch(p,x,landing+2.442,.12,.669,.393,.097,trim,0xab6834)
}

// The bay is closed on all three faces, including under its angled cheeks.
// Continue the belt course around the corners at both floor levels.
function oriel(p,x,w,low,middle,top,paint,number){
  const [body,trim,accent]=paint
  const a=w*.252,b=w/2-a,d=1.17
  p.box(body,2*a,top-low,d,x,(low+top)/2,d/2)
  const sections=[[p.local(x,0,d),2*a]]
  for(const s of pair){
    const side=p.local(x+s*(a+b/2),0,d/2,s*Math.atan2(d,b))
    side.box(body,Math.hypot(b,d),top-low,.085,0,(top+low)/2,-.041)
    sections.push([side,Math.hypot(b,d)])
  }
  for(const [f,width] of sections){
    siding(f,body,width,low,top-low)
    for(const [floor,cap] of [[low,middle],[middle,top]]){
      const h=cap-floor
      sash(f,0,floor+h*.55,width-.312,h*.638,trim,false,false,true)
      for(const s of pair){
        f.box(trim,.113,h,.169,s*(width/2-.064),floor+h/2,.111)
        f.box(accent,.066,.289,.062,s*(width/2-.064),cap-.26,.205)
      }
      f.box(trim,width+.07,.124,.24,0,floor+.088,.103)
      f.box(accent,width+.019,.053,.194,0,floor+.174,.102)
      f.box(trim,width+.048,.097,.225,0,cap-.282,.108)
      f.box(accent,width-.29,.156,.05,0,cap-.397,.076)
      const n=Math.max(2,Math.round(width/.379))
      for(let i=0;i<n;i++){
        const t=width*((i+.5)/n-.5)
        f.box(trim,.116,.129,.16,t,cap-.412,.155)
        if(floor===middle){
          f.box(trim,width/n-.029,.306,.095,t,middle+.373,.058)
          f.box(accent,width/n-.109,.196,.044,t,middle+.373,.113)
        }
      }
    }
  }
  for(const y of [low,middle,top])p.box(trim,2*a+b,.121,d+.074,x,y,d*.5)
  for(const s of pair)p.box(trim,.151,.363,.376,x+s*a,low-.146,.686)
}

function gable(p,w,length,eave,peak,paint,number){
  const [,trim,accent,,field]=paint
  const half=w/2+.072,z=1.46,lo=eave-.06
  const color=number===714?0x7d4440:slate
  const vertex=[0,peak,z]
  p.face('stucco',field,[-half,lo,z],[half,lo,z],vertex,vertex,[0,0,1.8,1],.81)
  for(const s of pair){
    const edge=s*half
    p.face('stone',color,[edge,lo,z],[edge,lo,-length],[0,peak,-length],vertex,[0,0,length/3,1.3])
    spar(p,trim,edge,lo,0,peak,z+.018,.18,.267)
    spar(p,accent,edge*.913,lo,0,peak-.22,z+.039,.052,.072)
    spar(p,trim,edge*.866,lo,0,peak-.342,z+.047,.081,.09)
    p.box(trim,.101,.72,.14,edge*.977,lo+.266,z+.02)
    if(number===710||number===712){
      for(let i=0;i<6;i++){
        const u=1.047+i*.261
        const h=(peak-lo)*(1-u/half)-.58
        if(h>.125)p.box(trim,.057,h,.058,s*u,lo+.09+h*.5,z+.028)
      }
    }
  }
  if(number===710){
    for(let i=1;i<=5;i++)p.box(trim,(half*(1-i*.124)-.57)*2,.056,.067,0,lo+i*.317,z+.053)
  }
  const attic=p.local(0,lo,z+.1)
  if(number<=712){
    for(const s of pair)sash(attic,.372*s,.91,.556,1.113,trim,false,false,true)
  }else sash(attic,0,.934,1.193,.875,trim,false,false,true)
  for(const s of pair){
    attic.box(trim,.108,1.374,.23,s*.799,.893,.085)
    attic.box(accent,.57,.142,.063,s*.349,.251,.101)
  }
  attic.box(trim,1.826,.14,.342,0,1.502,.152)
  p.box(trim,.092,.98,.115,0,peak-.083,z+.139)
  p.rod(trim,[0,peak+.13,z+.148],[0,peak+.677,z+.148],.062,true)
  p.globe(brass,0,peak+.43,z+.148,.092,.119,.092)
  p.box(0xccaf98,.56,2.61,.734,w*.373,peak-1.04,-length*.61)
  p.box(0x926b57,.672,.159,.799,w*.373,peak+.231,-length*.61)
}

function eaves(p,w,y,z,trim,accent){
  p.box(trim,w+.197,.176,1.611,0,y-.058,z-.772)
  p.box(accent,w+.133,.103,.338,0,y-.185,z-.166)
  p.box(trim,w+.082,.071,.199,0,y-.296,z-.179)
  const n=Math.ceil(w/.324)
  for(let i=0;i<n;i++)p.box(trim,.103,.192,.269,w*((i+.5)/n-.5),y-.247,z-.135)
}

function house(p,w,h,grade,number,cut){
  const paint=finishes[number],[body,trim,accent]=paint
  const entrySide=number===720?1:-1,x=entrySide*(w/2-1.24)
  const landing=2.682+grade(x),middle=landing+3.326,top=h-2.604
  const depth=10.6,balcony=number!==716&&number!==710
  p.box(body,w,top+1,depth,0,(top-1)/2,-depth/2)
  siding(p,body,w,-.47,top+.47)
  for(const s of pair)siding(p.local(s*w/2,0,-depth/2,s*Math.PI/2),body,depth,-.45,top+.45)
  const bx=-entrySide*1.217,bw=w-2.7
  p.box(body,bw,landing+.71,.766,bx,(landing-.71)/2,.376)
  garage(p.local(0,0,.773),cut,number===718?2.395:2.772,grade,number===720?0x956247:body,3.237)
  entry(p,x,grade,landing,paint,number)
  const porchFace=p.local(x,landing,1.078)
  porch(porchFace,0,2.147,middle-landing,trim,accent,[712,716,720].includes(number))
  p.box(trim,w,.175,1.35,0,middle, .667)
  p.box(accent,w,.069,1.375,0,middle-.103,.663)
  oriel(p,bx,bw,landing,middle,top-.21,paint,number)
  if(balcony){
    sash(p,x,middle+1.67,1.186,2.071,trim,false,false,true)
    porch(p.local(x,middle,1.081),0,2.147,top-middle-.21,trim,accent,false)
    for(let i=0;i<10;i++)spindle(p,x+2.042*((i+.5)/10-.5),middle+.11,1.143,trim,accent)
    p.box(trim,2.25,.088,.151,x,middle+.783,1.143)
  }else{
    const front=p.local(x,0,1.082)
    p.box(body,2.321,top-middle-.22,1.071,x,(top+middle-.22)/2,.544)
    siding(front,body,2.321,middle,top-middle-.22)
    sash(front,0,middle+1.647,1.264,1.92,trim,false,false,true)
    if(number===710)for(const s of pair)spar(front,trim,s*1.172,middle+.113,0,middle+.672,.19,.11,.156)
  }
  eaves(p,w,top,1.595,trim,accent)
  gable(p,w,depth,top,h,paint,number)
  if(number===714||number===718||number===710)planter(p,grade,w/2-.23,1.363,number)
}

// The corner house breaks the rhythm. A hipped roof and a pair of bays
// turn onto Grove, with the entry looking onto Steiner between the bays.
function corner(p,w,h,grade,groveGrade){
  const paint=finishes[722],[body,trim,accent]=paint
  const d=6.82,top=h-2.439,low=2.678,mid=6.549
  p.box(body,w,top+2,d,0,(top-2)/2,-d/2)
  siding(p,body,w,-.33,top+.33)
  const side=p.local(-w/2,0,-d/2,-Math.PI/2)
  siding(side,body,d,-1,top+1)
  for(const [f,width] of [[p,w],[side,d]]){
    eaves(f,width,top,1.425,trim,accent)
    for(const s of pair){
      const x=s*(width/2-1.047)
      oriel(f,x,1.985,low,mid,top-.22,paint,722)
      sash(f,x,1.176,1.178,1.298,trim,false,true,true)
    }
    sash(f,0,mid+1.67,1.063,1.941,trim,false,false,true)
  }
  entry(p,-.195,grade,low,paint,722)
  porch(p.local(-.195,low,1.048),0,1.977,mid-low,trim,accent,false)
  sash(side,0,low+1.76,1.22,2.16,trim,false,false,true)
  for(const s of pair)planter(side,groveGrade,s*2.59,1.325,722+s)
  const x=w/2+1.435
  p.box(trim,1.45,.218,1.45,-w/2-.718,top-.097,.718)
  const peak=[-.51,h,-2.298],eavesAt=[[-x,top,1.435],[w/2+.116,top,1.435],[w/2+.116,top,-d],[-x,top,-d]]
  for(let i=0;i<4;i++)p.face('stone',slate,eavesAt[i],eavesAt[(i+1)%4],peak,peak,[0,0,3,2])
  p.rod(iron,peak,[-.51,h+.818,-2.298],.057,true)
}

export function postcardRow(p,block,grove){
  const cuts=block.sides.find(s=>s.side===-1).zones.filter(s=>s.kind==='driveway')
  const lots=footprintRow(3,8,-1).slice(0,7)
  for(const [i,[a,b,h]] of lots.entries()){
    const number=722-2*i,mid=i?(a+b)/2:12.985
    const level=block.y(mid)+.154,grade=x=>block.y(mid+x)+.154-level
    const front=p.local(mid,level,i?-3.187:-2.62)
    contact(p,x=>block.y(x)+.154,mid,-1.38,b-a+.27,4.26)
    if(!i)corner(front,6.374,h,grade,x=>grove.y(17.11-x)+.154-level)
    else{
      const cut=cuts.find(s=>s.x0<b&&s.x1>a)
      // At 714 an unusually wide curb cut also meets the foot of the
      // stairs. Center the door under its bay, clear of the newel post.
      const garageCenter=(cut.x0+cut.x1)/2+(number===714?.35:0)
      house(front,Math.min(6.54,b-a-.054),h,grade,number,garageCenter-mid)
    }
    const gap=(lots[i+1]?.[0]??61.75)-b
    if(gap>.29){
      const center=b+gap/2,y=block.y(center)+.154
      p.box(0x392d23,gap+.091,2.5,.117,center,y+.91,-3.182)
      const n=Math.ceil(gap/.131)
      for(let j=0;j<n;j++)p.box(0x7b6250,gap/n-.018,2.35,.112,b+gap*(j+.5)/n,y+.947,-3.13)
      p.box(0x51443a,gap+.065,.109,.192,center,y+2.164,-3.126)
    }
  }
}

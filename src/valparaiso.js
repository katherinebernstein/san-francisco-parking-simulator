// Although they share a street name, the two drivable stretches of
// Valparaiso are separated by a public stairway. +z faces the viewer.
import {bay as woodBay,sash as windowSash} from './taylor.js'
import {planter} from './scenery-garden.js'

const pi=Math.PI,pair=[-1,1],iron=0x26292b,ivory=0xeee9da,stone=0xbab2a5
const blue=0x54778c,peach=0xd9a88e,butter=0xefe0b5,brick=0xb47a62
const sash=(p,x,y,w,h,tone,panes=false)=>windowSash(p,x,y,w,h,tone,false,panes,true)
const bay=(p,x,w,low,top,n,color,trim)=>woodBay(p,x,w,low,top,n,color,trim,-1,false,true)

function wall(p,w,h,d,color){
  p.box(color,w,h+2,d,0,(h-2)/2,-d/2)
  p.panel('stone',color,0,h/2-.8,.012,w,h+1.6,[0,0,w/3,h/3],.74)
}
function courses(p,w,h,tint){
  for(let y=2.6;y<h;y+=.204)p.box(tint,w,.019,.043,0,y,.021)
}
function garage(p,w,color){
  p.box(iron,w+.12,2.42,.08,0,.974,.061)
  p.box(color,w,2.31,.075,0,.953,.097)
  for(const s of pair)p.box(ivory,.125,2.59,.18,s*(w/2+.104),.957,.1)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*w/4
    p.box(iron,w*.211,.309,.042,x,1.745,.137)
    for(const y of [.22,.72,1.22])p.box(color,w*.211,.405,.073,x,y,.142)
  }
  p.box(ivory,w+.47,.167,.234,0,2.205,.106)
}
function entry(p,color,gate){
  const base=gate?0:.68
  p.box(iron,1.84,2.47,.13,0,base+1.16,.093)
  for(let i=0;i<16;i++){
    const point=a=>[.92*Math.cos(a),base+2.39+.53*Math.sin(a),.166]
    const a=point(i*pi/16),b=point((i+1)*pi/16)
    p.face('stone',0x24201b,[a[0],base+2.38,.165],[b[0],base+2.38,.165],b,a)
    p.rod(color,a,b,.071)
  }
  if(!gate){
    p.box(0x4b352b,1.28,2.3,.083,0,1.83,.17)
    p.panel('edwardian',0xf2e7da,0,1.822,.215,1.146,2.251,[.519,.131,.544,.278],.8)
    for(let i=0;i<4;i++)p.box(stone,1.84,.28,.31,0,base-.14-i*.17,.34+i*.305)
  }
  for(const s of pair){
    p.box(color,.137,2.6,.247,s*.939,base+1.14,.115)
    p.box(0xb19561,.047,.27,.056,s*.08,base+1,.23)
  }
  const bars=gate?6:3
  for(let i=-bars;i<=bars;i++){
    const x=i*.139
    p.box(gate?0x74685a:iron,.029,gate?2.41:1.1,.041,x,base+(gate?1.19:1.55),.236)
  }
  for(const y of [1,2.05])p.box(0x544a42,gate?1.8:1.1,.05,.06,0,y+base,.248)
}

// Segmented bow windows on the powder-blue corner, with a continuous
// rounded sill and fascia instead of the chamfered wood bays next door.
function bow(p,low,top,color){
  const r=1.34
  for(let i=-2;i<=2;i++){
    const a=i*pi/5,q=p.local(r*Math.sin(a),0,r*Math.cos(a),a)
    const width=2*r*Math.tan(pi/10)
    q.box(color,width+.005,top-low,.11,0,(top+low)/2,-.055)
    for(const y of [low,low+.19,(top+low)/2,top-.08])q.box(color,width+.062,.074,.188,0,y,-.02)
    if(Math.abs(i)<2)for(const frac of [.25,.75])sash(q,0,low+(top-low)*frac,width-.119,1.77,iron)
  }
  for(const y of [low,top])p.rod(color,[0,y-.05,0],[0,y+.04,0],r)
}

function flat(p,w,h,d,color,trim,style,driveway=null,grade=()=>0){
  const plank=style==='wood',deco=style==='deco'
  wall(p,w,h,d,color)
  if(plank)courses(p,w,h,0x83776a)
  const floors=Math.max(1,Math.round((h-3.32)/3.36))
  const rise=(h-3.32)/floors
  for(const y of [h-.34,h-.087])p.box(deco?color:trim,w,.119,.331,0,y,.115)
  if(!deco&&style!=='plain'){
    for(let j=0;j<17;j++)p.box(trim,.14,.151,.257,(j-8)*w/17,h-.471,.115)
    for(const s of pair)p.box(trim,.128,h-3.13,.148,(w/2-.081)*s,(h+3.13)/2,.058)
  }
  if(deco){
    for(const s of pair)bow(p.local(s*(w/2-1.46),0,0),h-2*rise,h,color)
    for(let i=1;i<floors;i++)sash(p,0,3.26+rise*(i+.49),1.24,1.96,iron)
    for(const x of [0,w/2-1.46]){
      sash(p,x,1.34,1.38,.67,iron)
      sash(p,x,4.63,1.21,1.88,iron)
    }
  }else if(style==='plain'){
    for(let i=0;i<floors;i++)for(const x of [-w*.319,0,w*.319])
      sash(p,x,3.26+rise*(i+.49),w*.156,1.86,trim)
  }else{
    const count=w>7.7?2:1
    for(let j=0;j<count;j++){
      const x=count===2?(j-.5)*w*.50:.16*w
      bay(p,x,Math.min(3.39,w*.43),3.26,h-.22,floors,color,trim)
    }
    if(count===1)for(let i=0;i<floors;i++)sash(p,-w*.316,3.22+rise*(i+.49),.95,1.78,trim)
  }
  const door=deco?1.46-w/2:(driveway!=null&&driveway<0?1:-1)*(w/2-1.43)
  entry(p.local(door,grade(door),0),deco?color:trim,deco||plank)
  if(!deco){
    const span=w/2+Math.abs(door)-1.13
    p.box(trim,span,.115,.227,Math.sign(-door)*(w-span)/2,3.1,.11)
    if(driveway==null)planter(p,grade,door+1.29,.59,Math.round(h*4))
  }
  if(driveway!=null){
    const width=Math.min(3.34,w-.64-Math.abs(driveway)*2,2*Math.abs(driveway-door)-2.57)
    garage(p.local(driveway,grade(driveway),0),Math.max(1.45,width),plank?0x845242:0x6b635a)
  }else if(!deco){
    for(const x of w>9?[0,w*.301]:[w*.185])sash(p,x,1.68,1.54,1.84,trim)
  }
}
function returns(p,w,d,h,side,trim,color,style,cornerGrade,base){
  const q=p.local(side*w/2,0,-d/2,side*pi/2)
  q.panel('stone',color,0,h/2-.8,.013,d,h+1.6,[0,0,d/3,h/3],.72)
  if(style==='wood')courses(q,d,h,0x83776a)
  for(const y of [h-.34,h-.087,3.15])q.box(style==='deco'?color:trim,d,.122,.27,0,y,.088)
  const floors=Math.max(1,Math.round((h-3.32)/3.36))
  for(let i=0;i<floors;i++)for(const x of [-.33,-.11,.11,.33])
    sash(q,x*d,3.26+(h-3.32)*(i+.49)/floors,1.02,1.74,trim)
  for(const x of [-.31,0,.31]){
    if(cornerGrade(x*d)-base<.67)sash(q,x*d,1.76,1.256,1.19,trim,style!=='deco')
  }
  q.rod(trim,[-side*d*.47,-.78,.08],[-side*d*.47,h-.28,.08],.058)
}

// Low, raised schoolyard artwork on the Taylor retaining wall.
function relief(p){
  const disk=(x,y,r,c)=>p.rod(c,[x,y,.087],[x,y,.166],r)
  const gold=0xe9ad24,red=0xc45637
  p.box(gold,2.1,.89,.092,-2.57,1.01,.088)
  p.box(gold,.49,.48,.094,-1.331,.813,.088)
  for(let i=0;i<4;i++)p.box(0x44617a,.37,.328,.087,-3.325+i*.495,1.154,.132)
  for(const x of [-3.18,-1.62]){
    disk(x,.544,.208,iron)
    p.rod(stone,[x,.544,.157],[x,.544,.18],.086)
  }
  for(const [x,y,c] of [[-.44,1.91,red],[.4,.87,0x4a81ac],[-4.132,1.44,0x7373a4]]){
    p.rod(0x528659,[x,.19,.088],[x,y,.088],.034)
    for(let j=0;j<6;j++)disk(x+Math.cos(j*pi/3)*.184,y+Math.sin(j*pi/3)*.184,.115,c)
    disk(x,y,.123,gold)
  }
  const cat=p.local(1.45,0,0)
  cat.box(0xda7829,1.49,.556,.087,0,.652,.09)
  for(const s of pair){
    for(const dx of [0,.232])cat.box(0xb75d25,.115,.357,.083,s*.412+dx,.239,.093)
    cat.box(iron,.08,.382,.051,s*.317,.757,.143,0,s*.21)
  }
  disk(2.30,.855,.321,0xe69a34)
  for(const s of pair){
    disk(2.30+s*.217,1.125,.09,red)
    p.rod(iron,[2.30+s*.124,.91,.162],[2.30+s*.124,.91,.19],.031)
  }
  cat.rod(red,[-.649,.743,.142],[-.94,1.112,.142],.048)
}

function schoolFront(p,w,h,d){
  wall(p,w,h,d,peach)
  p.panel('stone',butter,0,.74,.035,w,4.39,[0,0,w/3,1.6],.76)
  p.box(0x584639,w,.315,.61,0,h-.082,.176)
  p.box(0x845744,w,.123,.34,0,h-1.362,.09)
  for(let x=.17;x<w;x+=.53)p.box(0x69513f,.098,.175,.51,x-w/2,h-.316,.155)
}

// The landing climbs gently before the main flight. The stair against
// the south wall branches left to the school, not into the through path.
function steps(q,rise,depth){
  const n=13,run=.31,step=.17,landing=depth-4.16,base=landing-n*run
  const foot=rise-step*n
  for(let j=0;j<8;j++){
    const a=base*j/8,b=base*(j+1)/8
    q.face('ground',0xbab5ab,[-1.56,foot*a/base,-a],[1.56,foot*a/base,-a],
      [1.56,foot*b/base,-b],[-1.56,foot*b/base,-b],[0,j/2,1,(j+1)/2],.88)
    q.box(0x796e63,3.1,.012,.02,0,foot*b/base,-b)
  }
  for(let i=0;i<n;i++){
    const y=foot+step*(i+1),z=-base-(i+.5)*run
    q.box(0xa79a87,3.12,.24,run,0,y-.12,z)
    q.box(0xded6c5,3.12,.035,.043,0,y-.019,z+run/2)
  }
  q.box(stone,3.12,.27,depth-landing,0,rise-.135,-(depth+landing)/2)
  const south=q.local(-1.55,0,-depth/2,pi/2),north=q.local(1.55,0,-depth/2,-pi/2)
  south.panel('stone',peach,2.56,6,.017,depth-5.12,12,[0,0,6,4],.59)
  courses(north,depth,11.67,0x3c505c)
  for(const x of [-7.36,-3.82,1.72]){
    sash(south,x,6.73,1.42,1.94,0x674338,true)
    sash(north,-x,5.02,1.17,1.89,ivory,true)
    sash(north,-x,8.36,1.17,1.89,ivory)
  }
  for(const [wall,x,c] of [[south,2.66,0xb08067],[north,-5.39,0x526271]]){
    wall.rod(c,[x,1.29,.134],[x,11.83,.134],.072)
    wall.rod(c,[x,1.29,.134],[x,.738,.248],.069)
  }
  // Recessed stair within the school footprint.
  const alcove=q.local(-2.553,0,-5.11)
  alcove.box(peach,2.043,.19,5.104,0,-.084,2.552)
  alcove.panel('stone',peach,0,9.06,.042,2.02,7.17,[0,0,1,3],.88)
  alcove.box(iron,1.82,2.61,.202,0,3.711,0)
  for(const s of pair){
    alcove.box(0x473328,.861,2.33,.112,s*.45,3.671,.152)
    alcove.box(0x667171,.496,.88,.131,s*.45,4.063,.174)
    alcove.box(0xc69656,.051,.358,.142,s*.098,3.562,.193)
  }
  for(let i=0;i<14;i++)alcove.box(0x968471,1.91,.221,.302,0,2.37-i*.17,.286+i*.299)
  for(const s of pair){
    const x=s*.975
    alcove.face('stone',peach,[x,-.17,4.38],[x,-.17,0],[x,3.43,0],[x,1.03,4.38])
    alcove.box(peach,.158,.123,5.018,x,2.23,2.19,.502)
    alcove.rod(iron,[s*.87,3.373,.11],[s*.87,.982,4.296],.037)
  }
  alcove.box(peach,.199,.993,.181,.974,.52,4.32)
}

function stairway(world,road,upper){
  const lower=road.blocks[78],top=upper.block.world(upper.endCurb.back)
  const bottom=lower.world(lower.lanes[1].endCurb.back,-.66)
  const depth=bottom.x-top.x,rise=upper.block.y(upper.block.length)-lower.y(0)
  const q=world.local(bottom.x,lower.y(0)+.1585,bottom.z,pi/2)
  // Leave a 3.1 m public passage between the school and the blue house.
  // Set the last two meters of the school's wall back around its own entry.
  const school=q.local(-6.995,0,0)
  schoolFront(school,6.85,12.66,depth)
  relief(school.local(.667,0,0))
  q.box(peach,2.02,14.657,depth-5.11,-2.56,5.327,-(depth+5.11)/2)
  q.box(peach,2.02,7.42,5.11,-2.56,8.94,-2.555)
  q.box(0x584639,2.02,.315,.61,-2.56,12.578,.176)
  q.box(0x845744,2.02,.123,.34,-2.56,11.298,.09)
  const home=q.local(5.985,0,0)
  wall(home,8.87,11.69,depth,blue)
  courses(home,8.87,11.55,0x3f5969)
  for(const s of pair)bay(home,2.14*s,3.51,4.71,11.56,2,blue,ivory)
  entry(home.local(-2.23,.65,0),0x344757,false)
  for(let i=0;i<4;i++)home.box(stone,1.91,.203,.29,-2.23,.58-.17*i,1.562+.289*i)
  garage(home.local(1.42,-.08,0),3.07,blue)
  sash(home,1.42,3.42,2.68,1.66,ivory,true)
  home.box(ivory,8.9,.172,.414,0,11.61,.138)
  home.box(ivory,5.51,.172,.414,1.673,2.34,.138)
  for(let j=-7;j<=7;j++)home.box(ivory,.137,.241,.374,j*.56,11.397,.134)
  for(const s of pair){
    const end=q.local(s*5.985,rise,-depth,pi)
    const tint=s===1?blue:peach
    end.panel('stone',tint,0,4.34,.023,8.866,9.09,[0,0,3,3],.66)
    for(const x of [-2.45,0,2.45])for(const y of [4.26,7.29])sash(end,x,y,1.48,1.84,ivory,s===-1)
    if(s===1){
      garage(end.local(-1.67,0,0),3.08,blue)
      entry(end.local(2.061,0,0),ivory,true)
    }else{
      end.box(0x846b5a,8.86,.166,.242,0,3.01,.109)
      end.box(0x574b42,1.23,2.413,.085,-2.616,1.156,.098)
    }
  }
  steps(q,rise,depth)
}

// North school wing, viewed coming up Roach from Greenwich. The windows
// follow a common floor level even as the sidewalk climbs west to Jones.
function northWing(world,road){
  const west=road.blocks[77],left=west.world(west.lanes[0].endCurb.back).x
  const right=west.x+58,w=left-right
  const p=world.local((left+right)/2,west.y(west.length)+.154,west.z+9.76,pi)
  wall(p,w-.028,15.21,15,brick)
  p.panel('stone',0xb09b81,0,2.43,.034,w,6.17,[0,0,w/3,2],.65)
  for(const y of [5.63,10.02,14.81,15.12])p.box(stone,w,.238,.453,0,y,.193)
  for(let i=0;i<11;i++){
    const x=w*((i+.5)/11-.5)
    for(const y of [7.79,12.314]){
      sash(p,x,y,3.47,2.89,0x6a5748,true)
      p.box(stone,3.91,.196,.368,x,y+1.58,.16)
    }
    p.box(0x955844,.343,9.13,.322,x-w/22+.184,10.21,.153)
    if(i<6)sash(p,x,4.12,2.93,1.29,0x867460,true)
  }
  const service=p.local(-w/2+9.65,0,0)
  service.box(0x564636,3.56,2.95,.23,0,1.348,.085)
  for(const s of pair){
    service.box(0x373534,1.48,2.61,.117,s*.803,1.353,.206)
    service.box(0x8c9692,.983,.902,.079,s*.803,1.866,.256)
    service.box(0xac9162,.053,.391,.092,s*.136,1.195,.273)
  }
  service.box(stone,4.12,.153,1.21,0,3.12,.57)
}

export function valparaisoEnd(world,road,lane){
  const {block,dir,endCurb:{back}}=lane
  if(block.index===77&&dir===1)return stairway(world,road,lane)
  if(block.index===78&&dir===-1)return // the other end of the same passage
  if(block.index===37&&dir===1)return northWing(world,road)
  const {x,z}=block.world(back,-.66)
  const p=world.local(x,block.y(back)+.154,z,-block.angle-dir*pi/2)
  const rows=block.index===37?
    [[7.63,10.69,0xabb3b3,ivory,'wood'],[13.21,12.31,0xd4c5b4,0x5e5147,'bay']]:
    block.index===77?
    [[12.23,10.91,0xd5c1aa,0x754836,'plain'],[8.61,9.94,0xdacfb8,ivory,'bay']]:
    [[7.41,11.66,0xb9ada0,ivory,'bay'],[6.67,12.98,0xd49f65,0x735848,'bay'],[6.76,11.54,0xafb5ad,ivory,'wood']]
  let edge=-10.42
  for(const [width,h,color,trim,type] of rows){
    flat(p.local(edge+width/2,0,0),width-.024,h,9.57,color,trim,type)
    edge+=width
  }
}

// Cross-street lots at the four ends and the lower corners of Roach.
// Preserve the driveway centers and roof estimates in the city data.
export function valparaisoStreet(lot,ctx){
  const {block,side,a,b,width:w,depth:d,corner,height,grade,driveway}=ctx
  if(ctx.id!==1)return false
  const index=block.index
  if(index===41&&side===1&&a<10){
    const p=lot.local(0,block.y(0)+.1585,0)
    schoolFront(p,w,12.66,d)
    for(const [x,y,c] of [[-2,2.13,0x689892],[0,1.76,0xeb9653],[2.4,1.29,0x6489a5]]){
      p.rod(0x487048,[x,y-.77,.083],[x,y,.083],.035)
      for(const s of pair){
        p.rod(c,[x+s*.24,y,.077],[x+s*.24,y,.141],.26)
        p.rod(0x375c59,[x+s*.142,y-.511,.081],[x+s*.142,y-.511,.133],.139)
      }
      p.rod(0xbd5645,[x,y,.119],[x,y,.176],.157)
    }
    return true
  }
  if(!corner)return false
  const styles={
    '33/-1':[0xc3b6a5,ivory,'bay'], '34/-1':[0xdacda6,0x726451,'plain'],
    '37/1':[0xe1d6be,0x79614d,'plain'], '37/-1':[0xb0ad9f,0x464a3c,'bay'],
    '40/-1':[0xdcb9af,0x593e35,'bay'], '41/-1':[0xbcc4c5,ivory,'wood'],
    '44/1':[0xd4b99f,0x943b33,'wood'], '45/1':[0xa5cbd2,iron,'deco']
  }
  const style=styles[index+'/'+side]
  if(!style||([33,40,44].includes(index)?b<40:a>10))return false
  const base=grade(0),p=lot.local(0,base,0),h=height??11.65
  const [color,trim,type]=style
  flat(p,w,h,d,color,trim,type,driveway,x=>grade(x)-base)
  returns(p,w,d,h,corner.side,trim,color,type,corner.grade,base)
  return true
}

// Cow Hollow. The centerlines run east and south. Front elevations use
// +z out toward the street and +x right as seen from across the street.
import * as T from 'three'
import {canvas} from './shapes.js'
import {contact,gardenTree,gardenPalm} from './scenery-garden.js'
import {bay,sash} from './taylor.js'

const ink=0x26282c,ivory=0xece9dd,cream=0xded5bf,steel=0x83898d,ash=0x57595c,
  blue=0x145291,iron=0x353335,rust=0x8b3627,wood=0x76523a,sand=0xc8ae89,moss=0xbed1bf,
  oak=0x574235,ochre=0xdfaa46,red=0xac382c,pair=[-1,1]
const words=['P','FULL','UNITED STATES POST OFFICE','MARINA STATION','CHELSEA INN',
  'HOTEL','D E L  S O L','3131','THE JAXSON','TULE ELK PARK','EARLY EDUCATION SCHOOL',
  'For The Record','DEL SOL',...'HOTEL']
const lotLeft=35.93,lotRight=59.45,lotCount=8
export function moultonMaterials(){
  const [map,g]=canvas(1024,words.length*96)
  g.scale(1,.75)
  g.fillStyle='#fff'
  g.textAlign='center'
  g.textBaseline='middle'
  words.forEach((word,i)=>{
    g.font=['CHELSEA INN','THE JAXSON','For The Record'].includes(word)?'bold 105px Georgia,serif':'bold 110px Arial,sans-serif'
    g.fillText(word,512,128*i+68,996)
  })
  return {moultonType:new T.MeshBasicMaterial({map,alphaTest:.39,vertexColors:true})}
}

function type(p,word,x,y,z,w,h,color=0xffffff){
  const i=words.indexOf(word),r=Math.min(.496,.041*word.length)
  p.panel('moultonType',color,x,y,z,w,h,[.5-r,1-(i+.998)/words.length,.5+r,1-(i+.002)/words.length])
}

// Wide footprints on the survey are normally broken up for row houses.
// Here several parcels extend all the way from Lombard to Moulton.
// Use their surveyed edges on BOTH parallel streets, preserving cutbacks
// where the perpendicular block owns the corner.
export function moultonPlan(plan,index,side,start,end){
  const cuts={
    '12/-1':[], '22/1':[23.77], '22/-1':[], '23/1':[], '23/-1':[],
    '47/1':[39.11,107.25],
    '50/-1':[39.49,106.78],
    '50/1':[32.79,39.11,50.38,95.47],
    '51/-1':[lotLeft,lotRight], '51/1':[51.32],
    '53/-1':[25.07,32.67,39.73,50.31,91.78,111.4]
  }[index+'/'+side]
  // Keep regular residential parcels beyond the two cross streets.
  if(index===49&&plan){
    const limit=side===1?110.09:106.34
    const first=plan.filter(lot=>lot.b<=limit+.01)
    if(!first.length||Math.abs(first.at(-1).b-limit)>.01)return plan
    return [...first,{a:limit,b:end}]
  }
  if(!cuts)return plan
  const last=cuts.at(-1)
  const edges=[start,...cuts.filter(n=>n>start&&n<end),end]
  const result=edges.slice(1).map((b,i)=>({a:edges[i],b}))
  if(index===51){
    if(!plan?.some(lot=>lot.a===last))return plan
    return [...result.slice(0,-1),...plan.filter(lot=>lot.a>=last)]
  }
  return result
}

function shell(p,w,d,top,color,low=-1){
  p.box(color,w,top-low,d,0,(top+low)/2,-d/2)
  p.panel('stone',color,0,(top+low)/2,.012,w,top-low,[0,0,w/3,(top-low)/3],.73)
}
function cap(p,w,h,color){
  p.box(color,w,.225,.41,0,h,.091)
  p.box(color,w,.074,.215,0,h-.224,.054)
}
function window(p,x,y,w,h,tone=ivory,grid=false){
  sash(p,x,y,w,h,tone,false,grid,true)
}
function glazed(p,x,y,w,h,tone,count=3){
  p.box(tone,w+.14,h+.148,.092,x,y,.084)
  p.panel('light',0x424443,x,y,.137,w,h,undefined,.42)
  p.panel('glass',0xabb8bd,x,y,.149,w,h)
  for(let i=1;i<count;i++)p.box(tone,.071,h,.095,x+w*(i/count-.5),y,.166)
  p.box(tone,w,.073,.095,x,y+h*.252,.167)
  p.box(tone,w+.23,.068,.252,x,y-h/2-.074,.091)
}
function leaf(p,x,bottom,h,tint,w=1.09){
  p.box(ink,w+.19,h+.11,.099,x,bottom+h/2,.068)
  p.box(tint,w,h,.112,x,bottom+h/2,.095)
  p.box(steel,.064,.19,.076,x+w*.375,bottom+1.05,.176)
  p.box(ivory,w+.18,.09,.27,x,bottom+h+.082,.101)
}
function door(p,x,y,w,tint,trim=ivory,h=2.31){
  p.box(ink,w+.07,h+.2,.083,x,y+h/2-.04,.071)
  p.box(tint,w,h+.12,.128,x,y+h/2-.08,.086)
  for(const s of pair)p.box(trim,.14,h+.31,.23,x+s*(w/2+.094),y+h/2-.064,.102)
  p.box(trim,w+.33,.146,.284,x,y+h+.094,.116)
  for(let i=1;i<5;i++)p.box(ash,w,.019,.046,x,y+i*h/5,.137)
  const n=Math.round(w/.74)
  for(let i=0;i<n;i++)p.box(ink,w/n-.165,.185,.031,x+w*((i+.5)/n-.5),y+h*.89,.153)
}

function parkingSign(p,x,y){
  for(const s of pair)p.rod(iron,[x,y+s*.437,0],[x,y+s*.437,1.41],.041)
  p.box(blue,.162,1.28,1.25,x,y,.964)
  for(const s of pair)type(p.local(x+s*.088,y,.964,s*Math.PI/2),'P',0,0,0,.926,1.17)
}

// 2055 Lombard, rear loading dock and garage. All vehicle portals are
// positioned in block coordinates, directly over the mapped curb cuts.
function garage(p,w,center,grade){
  const at=a=>a-center,slab=0xdad7c9,inside=0x343537
  p.box(inside,w,13.39,5.18,0,5.694,-10.22)
  for(const x of pair)p.box(slab,.31,13.45,7.8,x*(w/2-.16),5.722,-3.92)
  // Real depth behind the openings, striped columns, safety rails and
  // concrete return walls. Offset the front edges of the end sections.
  for(const y of [3.73,6.61,9.49,12.37]){
    p.box(0x777773,w-.476,.263,7.76,0,y-.202,-3.952)
    p.box(slab,w,.781,.352,0,y+.06,.06)
    for(let i=0;i<10;i++){
      const x=w*((i+.5)/10-.5)
      if(y<12){
        const z=i===0||i>=8?.688:.197
        p.box(slab,w/10-.039,.76,z+.21,x,y+.041,(z-.21)/2)
        for(const dy of [.611,.82,1.054])p.box(steel,w/10-.14,.052,.05,x,y+dy,z-.025)
        for(const dx of [-2.86,0,2.86])p.box(steel,.052,.719,.053,x+dx,y+.737,z-.024)
        p.panel('light',0xe3e4db,x,y+2.443,-3.462,1.151,.063)
        p.box(ash,.401,2.68,.403,x,y+1.37,-4.113)
      }
    }
  }
  for(let i=1;i<10;i++){
    const x=w*(i/10-.5)
    p.box(slab,.53,9.13,1.23,x,7.92,-.186)
    if(i===6||i===7)for(const dx of [-2,-1,1,2])p.box(slab,.312,8.96,.43,x+dx,7.997,.109)
  }
  const j=at(98.45)
  for(const [a,b] of [[39.5,51.92],[60.99,88.74],[91.69,92.49],[104.41,106.76]]){
    const x=at((a+b)/2)
    p.box(0xaaa79e,b-a,4.57,4.77,x,1.28,-2.444)
    p.panel('stone',slab,x,1.28,-.042,b-a,4.56,[0,0,(b-a)/3,1.5],.58)
    for(let i=a+2;i<b-1.3;i+=3.74)glazed(p,at(i),2.311,2.51,1.669,steel,4)
  }
  // Corrugated shutters behind a recessed lip. Carts stay on the apron.
  for(const [a,b] of [[51.92,60.99],[88.74,91.69],[92.49,104.41]]){
    const x=at((a+b)/2),span=b-a,y=grade(x)
    p.box(inside,span,4.56,.331,x,1.31,-4.24)
    p.box(0x888884,span,.101,4.21,x,y-.051,-2.112,0,.013)
    if(a!==92.49){
      p.box(steel,span,4.41,.254,x,1.292,-1.267)
      for(let k=1;k<=24;k++)p.box(ash,span,.044,.081,x,y+k*.13,-1.119)
    }
    for(const s of pair){
      const f=x+s*(span/2-.25)
      p.box(slab,.48,4.49,4.356,f,1.222,-2.13)
      p.box(ink,.23,1.153,.202,f,grade(f)+.529,.146)
      for(let k=0;k<5;k++)p.box(0xf4bc54,.278,.107,.062,f,grade(f)+k*.235+.098,.257,0,.53)
    }
  }
  p.rod(ivory,[j,-.1,.11],[j,3.51,.11],.272)
  p.rod(blue,[j,1.423,.11],[j,3.192,.11],.281)
  parkingSign(p,j-5.63,4.227)
  for(const s of pair){
    const x=j+s*2.72
    p.box(iron,1.373,.441,.104,x,3.06,.12)
    type(p,'FULL',x,3.055,.181,1.08,.408,0xff5c32)
    const post=x+s*2.321
    p.box(0xd38c31,.417,1.124,.478,post,grade(post)+.541,-1.079)
    p.box(ink,.442,.119,.502,post,grade(post)+1.138,-1.079)
    p.box(steel,.192,.207,.158,post,grade(x)+.92,-.845)
    p.box(ivory,4.917,.145,.113,x,grade(x)+.92,-.819)
    for(let i=-4;i<=4;i++)p.box(red,.246,.147,.119,x+i*.562,grade(x)+.92,-.819)
    p.panel('light',0xf5ead0,x,2.927,-2.21,1.524,.079)
  }
  for(const u of [63,64.53,67.63,77.47]){
    const x=at(u),cart=p.local(x,grade(x),.801)
    contact(p,grade,x,.811,1.58,1.76)
    for(const i of pair)for(const k of pair){
      cart.box(steel,.042,1.402,.043,i*.532,.869,k*.438)
      cart.rod(iron,[i*.532-.053,.101,k*.438],[i*.532+.053,.101,k*.438],.102)
    }
    for(const h of [.253,.71,1.128,1.536]){
      for(const s of pair){
        cart.box(steel,1.126,.038,.042,0,h,s*.438)
        cart.box(steel,.046,.041,.887,s*.532,h,0)
      }
    }
    cart.box(0x9d9990,1.069,.204,.866,0,.26,0)
    for(let i=0;i<(u===64.53?1:3);i++)cart.box(i===2?cream:0xb7b9b7,.984,.321,.774,0,.512+i*.338,0)
  }
}

// The opposite elevation has dark perforated sun shades in front of the
// same three decks, with the post office beneath. Keep the floor courses
// level even though the block rises almost two metres to the east.
function postOffice(p,w,grade){
  const frame=0x546065
  shell(p,w,13.32,12.596,0x3d4446)
  for(const y of [3.33,6.32,9.31,12.3])p.box(steel,w,.353,.306,0,y,.038)
  const span=w/9
  for(let i=0;i<9;i++){
    const x=span*(i-4)
    p.box(frame,span-.371,9.2,.131,x,7.893,.332)
    for(let k=0;k<34;k++)p.box(0x808989,span-.41,.098,.235,x,3.594+k*.262,.481,.36)
    for(const s of pair)p.box(0x646f72,.12,9.238,.562,x+s*(span/2-.211),7.917,.301)
    p.box(0x958f85,span-.03,4.34,.187,x,1.179,.039)
    if(i!==0&&i!==8)glazed(p,x,1.61,span-.812,1.989,iron,5)
    if(i===4)for(const s of pair){
      const q=p.local(x+s*.616,grade(x),.277)
      leaf(q,0,0,2.538,frame,1.114)
      q.panel('light',0x676965,0,1.444,.171,.867,1.858,undefined,.42)
      q.panel('glass',0x9fb3c8,0,1.444,.183,.867,1.858)
      q.box(steel,.853,.088,.078,0,1.122,.197)
    }
    p.box(steel,.445,4.391,.442,x-span/2+.23,1.187,.074)
  }
  p.box(blue,11.202,.756,.911,0,3.08,.491)
  type(p,'UNITED STATES POST OFFICE',0,3.153,.961,9.68,.402)
  type(p,'MARINA STATION',0,2.855,.961,3.765,.198)
  parkingSign(p,-w*.461,9.601)
  for(const x of [-3.888,4.28]){
    const y=grade(x)
    p.box(blue,.806,1.109,.562,x,y+.557,.902)
    p.rod(blue,[x-.405,y+1.114,.902],[x+.405,y+1.114,.902],.28)
    p.box(ink,.682,.094,.102,x,y+1.135,1.144)
    p.box(ivory,.38,.204,.037,x,y+.873,1.181)
    contact(p,grade,x,.945,1.12,.846)
  }
}

// Chelsea Inn wraps three sides of the block. Recess the parking openings
// and carry the dark mansard and the limestone base around both corners.
function chelsea(p,w,d,face){
  const h=12.54,body=0x77614e,trim=0x473932
  shell(p,w,d,h,body)
  function elevation(q,width,openings,main=false){
    const bays=Math.round(width/3.7),span=width/bays
    q.panel('stone',0xb5aa97,0,1.199,.035,width,4.883,[0,0,width/2.1,2],.73)
    for(let j=0;j<bays;j++){
      const x=span*(j+.5-bays/2)
      bay(q,x,span-.35,3.456,11.945,3,body,trim,-1,false,true)
    }
    q.box(trim,width,.978,.866,0,h-.426,.223,.365)
    for(const y of [3.248,3.484,12.496])q.box(oak,width,.122,.918,0,y,.351)
    for(let j=0;j<Math.round(width/2.18);j++){
      const x=width*((j+.5)/Math.round(width/2.18)-.5)
      if(openings.some(([at,size])=>Math.abs(x-at)<size/2+1.05))continue
      glazed(q,x,1.742,1.79,1.457,ash,4)
    }
    for(const [x,size] of openings){
      q.box(iron,size,3.589,.12,x,1.098,.079)
      q.panel('light',0x3f3d39,x,1.151,.146,size,3.391,undefined,.266)
      for(const s of pair)q.box(cream,.413,3.908,.527,x+s*(size/2-.206),1.398,.169)
      q.box(cream,size,.244,.538,x,2.842,.172)
      q.box(0x887963,size-.812,.248,.071,x,2.583,.152)
      for(let j=-1;j<=1;j++)q.box(0xaaa294,size-.879,.021,.08,x,2.583+.071*j,.179)
    }
    if(main){
      q.box(trim,4.729,.576,.229,-width*.174,2.856,.259)
      type(q,'CHELSEA INN',-width*.174,2.856,.386,4.375,.48,0xfbdfae)
    }
  }
  elevation(p,w,face==='Lombard'?[[w*.24,10.776]]:face==='Moulton'?[[.565,7.012]]:[[-.565,5.78],[9.65,3.981]],face==='Lombard')
  if(face==='Fillmore'){
    elevation(p.local(-w/2,0,-d/2,-Math.PI/2),d,[[-2.336,5.122]])
    elevation(p.local(w/2,0,-d/2,Math.PI/2),d,[[-2.87,3.547]])
  }
}

// Webster's yellow motor lodge and the long pale green building opposite.
function delSol(p,w,d,grade){
  shell(p,w,d,9.17,ochre,3.04)
  const gate=.85,half=2.039
  for(const [l,r] of [[-w/2,gate-half],[gate+half,w/2]]){
    const q=p.local((l+r)/2,0,0)
    shell(q,r-l,d,3.037,red)
  }
  // Deep, shaded porte-cochère with the motor court beyond it.
  const court=p.local(gate,grade(gate),0)
  court.box(0xab9b86,half*2,.183,14.3,0,-.073,-7.13)
  court.box(cream,10,4.188,.14,0,1.884,-14.219)
  court.box(0x479f9e,7,.103,2.454,0,.035,-12.316)
  for(const x of [-2.56,0,2.56])glazed(court.local(0,0,-14.107),x,1.844,1.797,1.968,blue)
  for(const s of pair){
    court.box(wood,.116,3.531,.132,s*half,1.42,.024)
    court.box(0xe5a446,.066,.71,d,s*half,1.064,-d/2)
    for(const z of [-1.432,-5.775])court.box(ivory,.066,1.355,.512,s*half,1.78,z)
    court.box(ochre,.522,.923,.552,s*1.662,.423,-1.434)
    for(let j=0;j<10;j++)court.foliage(0x65884e,s*1.662,1+j*.044,-1.434,.455,.593,j*.65,j*.1,.54)
  }
  for(const z of [-1.673,-6.12])court.box(ivory,.443,.083,.609,0,3.013,z)

  for(const s of pair){
    const q=p.local(s*w/2,0,-d/2,s*Math.PI/2)
    q.box(rust,d,.22,.243,0,3.018,.098)
    cap(q,d,9.124,cream)
    const x=s*w*.367
    for(const y of [4.856,7.796]){
      window(p,x-.622,y,.764,1.26)
      window(p,x+.622,y,.764,1.26)
      for(const t of pair)window(q,t*d*.282,y,.589,1.27)
    }
  }
  cap(p,w,9.124,cream)
  for(let k=-2;k<=2;k++)for(const y of [4.868,7.733])glazed(p,k*3.25,y,2.743,1.774,ivory)
  p.box(cream,16.112,.217,.947,0,6.349,.421)
  for(const y of [6.993,7.238])p.box(ivory,16.11,.048,.059,0,y,.867)
  for(let i=-25;i<=25;i++)p.box(ivory,.034,.823,.034,i*.32,6.819,.871)
  glazed(p,-5.319,1.44,7.89,2.532,iron,6)
  for(let i=0;i<6;i++){
    const q=p.local(-8.61+i*1.314,0,.152)
    q.panel('light',0x937351,0,1.163,0,1.221,1.784,undefined,.381)
    q.panel('glass',0x8d9f9d,0,1.163,.011,1.221,1.784)
    q.box(cream,.644,.117,.091,0,.851,.042)
  }
  p.box(0x234878,13.239,.133,1.352,-3.089,2.94,.691,.283)
  p.box(0x1b3455,13.239,.24,.079,-3.089,2.687,1.318)
  p.box(cream,4.05,1.113,.192,gate,3.578,.121)
  type(p,'HOTEL',gate,3.87,.241,1.711,.336,0x414041)
  type(p,'D E L  S O L',gate,3.448,.241,3.688,.593,red)
  leaf(p,4.307,grade(4.307),2.377,wood)
  for(const x of [-12.437,8.034,11.977])glazed(p,x,1.683,1.962,1.089,ivory)
  // The vertical blade on the Greenwich corner faces traffic on Webster.
  const blade=w/2-.542
  for(const y of [3.63,7.638])p.box(iron,.112,.107,1.11,blade,y,.553)
  p.box(blue,.27,5.36,1.221,blade,5.63,1.037)
  p.box(blue,.282,1.201,2.262,blade,3.358,1.18)
  for(const s of pair){
    const q=p.local(blade+s*.153,0,1.037,s*Math.PI/2)
    Array.from('HOTEL').forEach((letter,i)=>type(q,letter,0,7.835-i*.84,0,.723,.885,0xff7336))
    type(q,'DEL SOL',0,3.396,0,1.976,.613,0xffde74)
  }
}
function greenHall(p,w,d){
  const height=9.983,eave=0x5e4337
  shell(p,w,d,height,moss)
  for(const s of pair)p.box(cream,.339,height,.321,s*(w/2-.179),height/2,.104)
  for(const y of [3.26,7.489]){
    for(let i=-1;i<=1;i++)for(let j=0;j<4;j++){
      const x=i*9.238+(j-1.5)*1.692
      window(p,x,y,1.242,2.182,0x485650)
      p.box(ash,1.276,.058,.062,x,y+.595,.177)
    }
  }
  for(const [q,width] of [[p,w],...pair.map(s=>[p.local(s*w/2,0,-d/2,s*Math.PI/2),d])]){
    q.box(eave,width+.32,.348,.927,0,height,.319)
    if(q!==p){
      const north=q.angle>p.angle
      if(!north){
        for(const x of [-2.982,.294])for(const y of [3.15,7.521])window(q,x,y,.826,1.736,ash)
      }else{
        leaf(q,-2.946,0,2.648,moss)
        glazed(q,-1.463,2.933,1.065,.678,ash)
      }
      q.box(0x9aae9c,width,.325,.192,0,.248,.034)
      q.rod(ash,[width*.402,-.41,.124],[width*.402,9.731,.124],.065)
    }
    for(let j=0;j<Math.floor(width/.877);j++){
      const x=width*((j+.5)/Math.floor(width/.877)-.5)
      q.box(oak,.17,.357,.659,x,height-.277,.193)
      q.box(wood,.127,.294,.656,x,height-.489,.186,-.57)
    }
  }
}
function websterHomes(p,w,d,grade,corner){
  shell(p,w,d,13.342,0xd2b893)
  function row(q,width,level,entry=false){
    const n=Math.round(width/4.636)
    q.box(0xaa8965,width,4.243,.16,0,1.119,.045)
    cap(q,width,13.268,cream)
    for(let j=0;j<n;j++){
      const x=width*((j+.5)/n-.5)
      if(j===0||j===n-1)bay(q,x,width/n-.358,3.277,12.823,3,0xd4bc98,cream,-1,false,true)
      else for(let i=0;i<3;i++)for(const s of pair)window(q,x+s*.761,4.76+i*3.127,1.241,1.975,iron)
    }
    if(entry){
      const x=.078
      leaf(q,x,level(x),2.53,iron,1.862)
      for(const s of pair)for(let i=0;i<7;i++)q.box(ivory,.423,.316,.38,x+1.259*s,.119+.336*i,.124)
      q.box(ivory,3.01,.319,.372,x,2.622,.123)
      for(let i=0;i<3;i++){
        const y=3.647+3.146*i
        q.box(ash,3.931,.085,.895,x,y,.498)
        for(let k=-8;k<=8;k++)q.box(ash,.037,.785,.035,x+k*.235,y+.391,.906)
        q.box(ash,3.897,.061,.055,x,y+.809,.911)
        if(i!==2)for(const z of [.498,.817])q.rod(ash,[x-1.78,y,z],[x+1.432,y+3.135,z],.033)
      }
      for(const [at,size] of [[-6.8,2.457],[-3.137,2.78],[4.269,3.764],[8.706,2.928]]){
        door(q,at,level(at),size,0xb59874,cream,2.441)
      }
    }else{
      for(let j=0;j<n;j++){
        const at=width*((j+.5)/n-.5)
        door(q,at,level(at),width/n-.776,0xb59874,cream,2.441)
      }
    }
  }
  row(p,w,grade,!!corner)
  if(corner)for(const s of pair){
    const q=p.local(s*w/2,0,-d/2,s*Math.PI/2)
    row(q,d,()=>grade(s*w/2))
  }
}
function offices(p,w,d,grade,end){
  const gray=0x888684
  shell(p,w,d,7.493,gray)
  function row(q,width,front){
    const count=Math.round(width/3.45)
    for(let i=0;i<count;i++){
      const x=width*((i+.5)/count-.5)
      if(end&&front&&(i===0||i===count-1))bay(q,x,width/count-.292,3.512,7.09,1,gray,ivory,-1,false,true)
      else window(q,x,5.243,1.451,1.983)
    }
    cap(q,width,7.483,iron)
    if(front){
      if(end)door(q,1.335,grade(1.335),4.38,ivory,cream)
      else leaf(q,2.371,grade(2.371),2.438,iron)
      glazed(q,-width*.235,1.43,width*.337,2.441,ivory)
    }else glazed(q,0,1.56,width-.854,2.53,ivory,6)
    q.box(0x203149,width*.92,.708,.893,0,3.167,.385,.073)
    if(front&&end)type(q,'3131',-width*.267,3.163,.878,2.346,.569)
  }
  row(p,w,true)
  const s=end?-1:1
  row(p.local(s*w/2,0,-d/2,s*Math.PI/2),d,false)
}

function jaxson(p,w,d,grade){
  const gray=0x3f4044
  shell(p,w,d,8.26,gray)
  for(const [q,width,front] of [[p,w,true],[p.local(-w/2,0,-d/2,-Math.PI/2),d,false]]){
    for(let j=0;j<28;j++)q.box(iron,width,.019,.052,0,3.421+j*.162,.015)
    cap(q,width,8.19,ink)
    if(front){
      bay(q,-width*.27,3.392,3.606,8.086,1,ash,ivory,-1,false,true)
      door(q,1.314,grade(1.314),5.33,ink,iron,2.791)
      leaf(q,-width*.345,grade(-width*.345),2.657,0xac2834,1.45)
      type(q,'THE JAXSON',1.321,3.181,.16,4.341,.536,0xf7dfb1)
    }else{
      for(let j=-1;j<=1;j++)window(q,j*2.94,5.904,1.344,2.162)
      leaf(q,2.453,grade(-w/2),2.411,rust)
    }
  }
}

// Reed fencing, galvanized mesh, service gate and the trees in the
// unusually deep open parcel across from the postal loading dock.
function yard(p,w,grade){
  let state=407
  const random=()=>{state=state*16807%2147483647;return state/2147483647}
  p.box(0x66593d,w,.56,18,0,-.507,-9.11)
  for(let i=0;i<11;i++){
    const x=w*((i+.5)/11-.5)
    gardenTree(p.local(x,grade(x),-2.83-random()*6.2),6.7+random()*5.136,random,false,i%4?'d':'w')
  }
  gardenPalm(p.local(-9.47,grade(-9.47),-2.863),6.832,random)
  const reeds=[0x996b49,0x745438,0x936443,0x875d3e]
  const n=Math.floor(w/.142)
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5),h=2.079+random()*.126
    if(x<-15.315&&x>-19.16)continue
    p.box(reeds[j%4],w/n+.011,h+.12,.107,x,grade(x)+h/2-.06,-.199+random()*.029)
  }
  door(p,-17.16,grade(-17.16),3.86,ash,steel,2.277)
  for(let j=0;j<=15;j++){
    const x=(w-.12)*(j/15-.5),y=grade(x)
    p.rod(steel,[x,y-.1,0],[x,y+2.949,0],.041)
    if(j)continue
    p.rod(steel,[x,y+2.855,0],[-x,grade(-x)+2.855,0],.043)
  }
  for(let j=0;j<Math.floor((w-.52)/.293);j++)for(const s of pair){
    const x=-w/2+.274+j*.293
    p.rod(steel,[x-.237*s,grade(x)+2.059,0],[x+.237*s,grade(x)+2.826,0],.0086)
  }
}

function alleyHome(p,w,d,grade,stairs){
  const body=stairs?0xa0ae9e:0x586274,trim=stairs?0xd2d6cd:0xe1e1d8,rail=stairs?trim:0x484a50
  shell(p,w,d,stairs?7.51:6.117,body)
  for(let i=1;i<(stairs?40:32);i++)p.box(ash,w,.016,.053,0,i*.184,.023)
  if(stairs){
    cap(p,w,7.51,trim)
    door(p,w*.234,grade(w*.234),3.372,body,trim,2.472)
    leaf(p,w*.317,3.409,2.258,oak)
    window(p,-w*.246,4.702,1.412,2.224,trim)
    p.box(trim,1.91,.118,1.361,2.811,3.353,.586)
    for(let i=0;i<19;i++){
      const x=-3.001+i*.265,y=(i+1)*.179
      p.box(rail,.281,.083,1.13,x,y,.672)
      p.box(rail,.055,.917,.052,x,y+.452,1.193)
    }
    for(const z of [.19,1.194])p.rod(rail,[-3.08,1.019,z],[1.945,4.415,z],.052)
    for(const x of [2.03,3.612])p.box(rail,.119,3.578,.135,x,1.694,1.193)
  }else{
    const top=6.073
    cap(p,w,top,trim)
    for(const s of pair)bay(p,s*w*.275,w*.366,2.453,5.777,1,body,trim,-1,false,true)
    door(p,-w*.284,grade(-w*.284),2.116,cream,rail,2.075)
    leaf(p,.254*w,grade(.254*w),2.132,ivory)
    leaf(p,0,2.415,2.441,rail,1.113)
    for(let j=0;j<13;j++){
      const h=2.415-j*.186,z=.205+j*.211
      p.box(rail,1.446,h+.131,.229,0,(h-.131)/2,z)
      for(const s of pair)p.box(body,.166,h+.721,.234,s*.789,(h+.459)/2,z)
    }
    for(const s of pair)p.rod(ink,[s*.789,3.027,.109],[s*.789,.813,2.742],.052)
    for(let j=-9;j<=9;j++)p.box(trim,.122,.228,.245,j*w/20,5.853,.14)
  }
}
function threeHouses(p,w,d,h,grade,driveway){
  shell(p,w,d,h,ivory)
  cap(p,w,h,cream)
  for(let i=0;i<3;i++){
    window(p,-w*.25,4.437+3.111*i,1.563,1.979,iron,true)
    window(p,w*.252,4.437+3.111*i,1.563,1.979,iron,true)
    p.box(ivory,2.387,.112,.598,0,3.38+3.111*i,.203)
    p.box(ash,2.34,.048,.054,0,4.126+3.111*i,.473)
    for(let j=-7;j<=7;j++)p.box(ash,.031,.687,.032,j*.156,3.77+3.111*i,.469)
  }
  const x=Math.max(-w/2+1.787,Math.min(w/2-1.787,driveway??1))
  door(p,x,grade(x),3.153,ivory,cream)
  leaf(p,-Math.sign(x||1)*(w/2-.864),grade(0),2.356,ivory)
}

export function moultonCars(road,seed){
  if(road.chapter?.id!==4)return []
  const block=road.blocks[51]
  if(block?.name!=='Moulton')return []
  const cars=[]
  for(let j=0;j<lotCount;j++){
    if((j+seed)%4===0)continue
    const at=lotLeft+(j+.5)*(lotRight-lotLeft)/lotCount
    cars.push({...block.world(at,-17.37),a:(seed+j)%3?Math.PI/2:-Math.PI/2,
      parked:true,lift:.193,seed:(seed+j*7)%89})
  }
  return cars
}
function backLot(p,w,grade){
  const n=lotCount
  for(let j=0;j<n;j++){
    const a=w*(j/n-.5),b=a+w/n
    p.face('ground',0x988e7c,[a,grade(a)+.039,.031],[b,grade(b)+.039,.031],
      [b,grade(b)+.039,-12.709],[a,grade(a)+.039,-12.709],[0,0,1,4])
    p.box(ivory,.074,.013,5.817,a,grade(a)+.055,-6.628)
    p.box(0xb7ad98,1.703,.164,.177,(b+a)/2,grade(a)+.113,-8.759)
  }
  p.box(0x76756c,w,2.281,.131,0,1.049,-11.683)
  for(const s of pair)p.box(cream,.099,3.434,11.619,s*(w/2-.098),1.464,-5.851)
  for(const s of pair){
    const x=s*(w/2-2.106)
    p.box(0x817366,3.882,.686,1.211,x,.239,-10.539)
    p.box(0x647244,3.701,.719,1.143,x,.947,-10.483)
    let state=442+s*45
    gardenTree(p.local(x,grade(x),-10.482),7.1+s*.82,()=>{state=state*16807%2147483647;return state/2147483647},false)
  }
  // The back of the apartments on Lombard is visible above the low wall.
  const wall=p.local(0,0,-12.59)
  shell(wall,w,.343,8.36,0xc2b8a4)
  for(const y of [3.741,6.533])for(let j=-3;j<=3;j++)window(wall,j*3.11,y,1.32,1.796,cream)
}

// Greenwich is the driving approach to the other side of the schoolyard.
// Preserve the low classroom building, open entrance, and taller annex
// on the Webster corner instead of dividing the site into shopfronts.
function school(p,w,grade,center){
  const green=0x36574e
  if(center<92){
    const hall=p.local(0,0,-3.28)
    shell(hall,w,10.61,4.027,0xdacead)
    hall.box(green,w,.245,.711,0,3.938,.282)
    for(let j=-5;j<=5;j++){
      const x=j*w/12
      window(hall,x,2.929,2.59,1.217,green,true)
      hall.box(0xd3b755,2.963,1.36,.247,x,1.398,.074)
    }
    for(let i=0;i<5;i++){
      const x=w*((i+.5)/5-.5)
      p.box(0x6d7851,w/5-.045,.496,1.4,x,grade(x)+.198,-1.25)
    }
  }else if(center<112){
    p.box(0xb8ae9c,w,.523,14,0,-.267,-7.23)
    const gate=p.local(0,0,-1.439)
    gate.box(green,7.14,.291,3.204,0,3.33,-.793)
    for(const s of pair)gate.box(green,.18,3.683,.204,s*3.237,1.537,.657)
    gate.box(cream,5.972,.883,.187,0,2.945,.662)
    type(gate,'TULE ELK PARK',0,3.102,.77,4.462,.398,green)
    type(gate,'EARLY EDUCATION SCHOOL',0,2.742,.77,4.923,.253,green)
    for(const s of pair)for(let i=0;i<3;i++){
      const x=s*(5.323+1.526*i)
      p.box([0x876238,0xb99355,0x448476][i],1.611,2.261,.286,x,grade(x)+1.092,-6.299)
    }
    let state=392
    for(const x of [-7.34,6.754])gardenTree(p.local(x,grade(x),-4.651),7.63,
      ()=>{state=state*16807%2147483647;return state/2147483647},false)
  }else{
    const annex=p.local(0,0,-2.644)
    shell(annex,w,11.56,10.102,moss)
    for(let j=0;j<4;j++){
      const x=w*((j+.5)/4-.5)
      for(const h of [3.352,7.642])window(annex,x,h,1.061,1.864,ash)
    }
    cap(annex,w,10.126,oak)
  }
  const n=Math.floor(w/.184)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),y=grade(x)
    p.box(green,.038,2.031,.036,x,y+1.005,-.086)
    if(i%12===0)p.box(green,.089,2.141,.092,x,y+1.03,-.086)
  }
  for(const y of [.236,1.731,1.935]){
    p.rod(green,[-w/2,grade(-w/2)+y,-.089],[w/2,grade(w/2)+y,-.089],.036)
  }
}
function greenwich(p,w,d,grade,center){
  if(center>50){school(p,w,grade,center);return}
  const lounge=center>33&&center<39
  const top=center<25.07?9.05:center<32.67?10.74:lounge?9.186:8.41
  const wall=lounge?0x563d37:cream,trim=lounge?0xa64648:ivory
  shell(p,w,d,top,wall)
  cap(p,w,top,trim)
  const count=w>9?5:2
  for(let i=0;i<count;i++){
    const x=w*((i+.5)/count-.5)
    if(top>9.1)window(p,x,top-4.418,1.164,1.761,trim)
    window(p,x,top-1.623,1.264,1.797,trim)
  }
  leaf(p,-w*.311,grade(-w*.311),2.564,lounge?oak:iron)
  glazed(p,w*.118,1.533,w*.692,2.064,lounge?oak:ivory,4)
  if(lounge){
    p.box(wood,w,.439,.329,0,2.941,.122)
    type(p,'For The Record',0,2.936,.299,3.639,.319,0xf5d9a7)
    for(let j=0;j<7;j++)p.box(wood,w,.098,.077,0,.054+j*.126,.07)
    for(const s of pair)p.box(trim,.119,top-3.062,.216,s*(w/2-.183),top/2+1.531,.053)
  }else if(center<33){
    p.box(iron,w,.283,.588,0,3.044,.217)
  }else{
    p.box(cream,w,.782,.773,0,3.297,.321)
    p.box(ash,w,.162,.309,0,3.954,.083)
  }
}

export function moultonStreet(lot,ctx){
  if(!lot||ctx.id!==4)return false
  const {block,side,width:w,depth:d,center,corner,driveway,height}=ctx
  const {index,name}=block
  if(![12,13,22,23,47,49,50,51,53].includes(index))return false
  const base=ctx.grade(0),p=lot.local(0,base,0),grade=x=>ctx.grade(x)-base
  if(index===47&&side===1||index===50&&side===-1){
    if(center<40)chelsea(p,w,d,name)
    else if(center<107){
      if(index===47)postOffice(p,w,grade)
      else garage(p,w,center,grade)
    }else if(index===47){
      shell(p,w,d,7.344,0x5d5c5c)
      for(let j=-2;j<=2;j++)window(p,j*3.397,5.403,1.984,1.748,ivory)
      glazed(p,0,1.558,w-1,2.626,iron,11)
      p.box(0x1f3249,w,.578,.714,0,3.206,.32)
      cap(p,w,7.302,ash)
    }else{
      shell(p,w,d,7.754,0x999695)
      for(let j=-2;j<=2;j++)window(p,j*3.64,5.328,1.828,1.812)
      door(p,driveway,grade(driveway),3.877,ivory,ash)
      leaf(p,-6.566,grade(-6.566),2.571,ink)
      cap(p,w,7.725,iron)
    }
  }else if(index===12&&side===-1)chelsea(p,w,d,name)
  else if(index===12&&corner?.side===-1)jaxson(p,w,d,grade)
  else if(index===13&&side===-1){
    // Continue the market and lounge into their adjoining bays. Leave
    // the vehicle entrance at the Greenwich end of Rockwell accessible.
    const market=center<23
    shell(p,w,d,market?7.81:9.051,market?0xb37656:0xd3cdbc)
    cap(p,w,market?7.739:8.984,market?cream:iron)
    if(market)for(const s of pair)bay(p,s*w*.243,w*.413,3.826,7.394,1,0xb37656,cream,-1,false,true)
    else for(let i=-1;i<=1;i++)window(p,i*2.837,6.201,1.277,2.093,iron)
    glazed(p,-w*.187,1.743,w*.485,2.241,iron)
    if(market)leaf(p,2.069,grade(2.069),2.681,oak)
    else{
      door(p,w/2-1.43,grade(w/2-1.43),2.347,oak,ash,2.575)
      const q=p.local(w/2,0,-d/2,Math.PI/2)
      for(const s of pair)window(q,s*2.032,6.201,1.487,2.174,iron)
      glazed(q,0,1.654,d-.664,2.041,iron,5)
      cap(q,d,8.984,iron)
    }
  }
  else if(index===22&&side===1)offices(p,w,d,grade,center>24)
  else if(index===22)websterHomes(p,w,d,grade,true)
  else if(index===23&&side===1)greenHall(p,w,d)
  else if(index===23)delSol(p,w,d,grade)
  else if(index===49&&side===1&&center>66&&center<72||index===49&&side===-1&&center>76&&center<84){
    alleyHome(p,w,d,grade,side===-1)
  }else if(index===49&&side===1&&center>92&&center<110){
    threeHouses(p,w,d,height,grade,driveway)
  }else if(index===49&&side===1&&center>110){
    shell(p,w,d,5.836,ivory)
    for(let j=-2;j<=2;j++)window(p,j*3.074,3.627,1.577,1.763,ash,true)
    cap(p,w,5.869,ivory)
  }else if(index===49&&side===-1&&center>106){
    shell(p,w,d,8.254,ash)
    for(let j=-2;j<=2;j++)window(p,j*4,5.765,1.362,2.242)
    leaf(p,-4.282,grade(-4.282),2.341,ash)
    for(let j=0;j<20;j++)p.box(iron,w,.018,.072,0,3.967+j*.2,.017)
    cap(p,w,8.192,ink)
  }else if(index===50&&center>50&&center<95)yard(p,w,grade)
  else if(index===50&&center>95){
    shell(p,w,16.051,9.964,moss)
    cap(p,w,9.908,oak)
    const back=p.local(0,0,-16.051,Math.PI)
    cap(back,w,9.908,oak)
    for(let j=-3;j<=3;j++)for(const y of [3.142,7.491])window(back,j*4.11,y,1.31,1.927,ash)
    for(const x of [-10.866,0,8.132,12.243])glazed(p,x,2.649,1.008,.785,ash)
    leaf(p,5.69,grade(5.69),2.41,moss)
  }else if(index===50){
    const west=center<32
    shell(p,w,d,west?5.349:7.53,west?0xa98b7a:0xcaab81)
    if(west){
      glazed(p,0,1.741,w-1.286,2.09,ivory,7)
      p.box(0x253d61,w-.685,.863,.423,0,3.262,.269)
    }else{
      if(driveway!=null)door(p,driveway,grade(driveway),5.12,0xc7bda8)
      else leaf(p,0,grade(0),2.491,ash)
      for(const s of pair)bay(p,w*.244*s,2.754,3.694,7.263,1,sand,0x825c49,-1,false,true)
    }
  }else if(index===51&&side===1&&center<51){
    shell(p,w,d,9.15,ochre)
    p.box(red,w,4.036,.141,0,1.012,.044)
    p.box(rust,w,.229,.234,0,3.036,.104)
    for(let i=-2;i<=2;i++)for(const s of pair)window(p,i*6.28+s*.656,i%2?4.872:7.762,.61,1.244)
    door(p,driveway,grade(driveway),4.456,red,rust)
    cap(p,w,9.139,cream)
  }else if(index===51&&side===-1&&center<36)websterHomes(p,w,d,grade,false)
  else if(index===51&&side===-1&&center<59)backLot(p,w,grade)
  else if(index===53&&side===-1)greenwich(p,w,d,grade,center)
  else return false
  return true
}

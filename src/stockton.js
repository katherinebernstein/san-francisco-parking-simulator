// East of Washington Square. Coordinates are metres along Union (east)
// and Stockton (south), with their intersection as the local origin.
// The two long corner elevations share a roof, but not a pavement grade.
import {sceneryBatch} from './scenery-mesh.js'
import {contact,planter,tree} from './scenery-garden.js'
import {bay,sash} from './taylor.js'
import {lettering} from './stockton-signs.js'
import trees from './street-trees.json' with {type:'json'}

const pi=Math.PI,ends=[-1,1],iron=0x282325,ivory=0xf2e8ce,oxblood=0x841e25
const terra=0xa45b3e,gold=0xdfaf66,sage=0x84927a,black=0x19191a

function plaster(p,w,h,color,bottom=-2){
  p.panel('stone',color,0,(bottom+h)/2,.008,w,h-bottom,[0,0,w/3,(h-bottom)/3],.65)
}

function cornice(p,w,h,color,accent,dentils=false){
  p.box(accent,w,.098,.25,0,h-.46,.119)
  p.box(color,w,.17,.39,0,h-.13,.179)
  p.box(accent,w,.086,.56,0,h-.024,.223)
  if(dentils){
    const count=Math.ceil(w/.445)
    for(let j=0;j<count;j++)p.box(color,.155,.239,.289,w*((j+.5)/count-.5),h-.298,.141)
  }
}

// A masonry ring, fanlight and splayed reveals. Radius and rise are
// independent for the shallow shop arches and the tall lodge windows.
function arch(p,x,y,z,r,rise,thick,trim,inside,point=0){
  const at=(a,d,out)=>[x+Math.cos(a)*(r+d),y+(rise+d)*((1-point)*Math.sin(a)+point*(1-Math.abs(Math.cos(a)))),z+out]
  for(let i=0;i<16;i++){
    const a=pi*i/16,b=pi*(i+1)/16
    p.face('stone',trim,at(a,0,.14),at(a,thick,.14),at(b,thick,.14),at(b,0,.14))
    p.face('stone',trim,at(a,0,0),at(a,0,.14),at(b,0,.14),at(b,0,0),undefined,.48)
    p.face('light',inside,[x,y,z],at(a,0,0),at(b,0,0),[x,y,z])
    if(i%4===0&&i)p.rod(trim,[x,y,z+.018],at(a,0,.018),.019)
  }
}

function railing(p,w,x,y,z,color=iron){
  const n=Math.ceil(w/.19)
  for(const t of [.09,.82,.94])p.box(color,w,.04,.056,x,y+t,z)
  for(let j=0;j<=n;j++)p.box(color,.028,.94,.03,x+w*(j/n-.5),y+.47,z)
}

// Glass, bar top, two ranks of bottles and pendant lights sit on different
// planes. Keep the counter below eye level when driving past on a hill.
function shop(p,x,w,floor,top,trim,interior,door=false){
  const q=p.local(x,floor,0),h=top-floor
  q.box(0x221c19,w,h+2,.14,0,h/2-1,-1.29)
  q.box(trim,w,.125,1.39,0,h-.04,-.611)
  for(const side of ends)q.box(trim,.107,h+1,1.36,side*(w/2-.044),h/2-.5,-.6)
  const base=door?.054:.59
  q.box(trim,w,base+2,1.375,0,(base-2)/2,-.609)
  q.box(trim,w,.108,.22,0,base,.067)
  q.panel('glass',0xacc5be,0,(h+base)/2,.033,w-.075,h-base)
  q.box(trim,w,.072,.165,0,h-.46,.039)
  if(door){
    const dark=interior==='closed',rail=Math.min(2.47,h-.36)
    q.box(trim,.093,h,.165,0,h/2,.06)
    q.box(trim,w,.133,.168,0,rail,.057)
    q.box(trim,w,.291,.165,0,.166,.054)
    for(const s of ends){
      q.box(trim,.082,rail,.154,s*Math.min(w*.47,1.158),rail/2,.056)
      q.rod(gold,[s*.116,.8,.165],[s*.116,1.22,.165],.019)
    }
    // This bay is an entrance. Leave the space behind the pulls open
    // instead of running counters and display shelves through it.
    q.panel('light',dark?0x564f44:0x9a6336,0,h/2,-1.175,w-.118,h,undefined,.162)
    q.box(0x4e3520,w-.14,.107,.724,0,.064,-.548)
    for(const s of ends)q.box(trim,.118,h,.217,s*.288*w,h/2,-.957)
    if(!dark){
      q.box(iron,.757,.668,.112,-.287*w,1.685,-.54)
      q.panel('light',0xe9d7ae,-.287*w,1.685,-.467,.636,.571)
      for(let i=0;i<5;i++)q.box(iron,.432,.023,.042,-.287*w,1.844-i*.076,-.439)
      q.globe(0xffd67f,0,rail-.174,-.671,.156,.12,.156)
    }
    return
  }else{
    const panes=Math.ceil(w/1.07)
    for(let j=1;j<panes;j++)q.box(trim,.058,h,.131,w*(j/panes-.5),h/2,.033)
  }
  if(interior==='closed'){
    q.panel('stone',0x867b68,0,h/2,-.28,w-.08,h,undefined,.32)
    return
  }
  if(interior==='dining'||interior==='inn'){
    const tint=interior==='inn'?0x395149:0x7f3221
    q.panel('light',0xb37c4d,0,h*.5,-1.192,w-.12,h-.15,undefined,.136)
    q.box(tint,w-.14,.742,.27,0,.882,-.886)
    q.box(tint,w-.162,.172,.352,0,.586,-.666)
    for(const s of ends){
      const a=w*.286*s
      q.box(0xffeed9,.936,.14,.576,a,.782,-.364)
      q.rod(ivory,[a,.838,-.32],[a,1.242,-.32],.019)
      q.globe(0xffdb8b,a,1.291,-.32,.141,.108,.141)
      q.box(0x482921,.691,.681,.048,a,1.959,-1.152)
      q.panel('light',s===1?0xa77854:0x786758,a,1.959,-1.12,.602,.609,undefined,.63)
    }
  }else if(interior==='gelato'||interior==='flowers'){
    const ice=interior==='gelato'
    q.panel('light',ice?0xeccbab:0x607758,0,h*.5,-1.19,w-.13,h,undefined,.196)
    q.box(ice?ivory:0x384632,w-.305,.814,.61,0,.524,-.51)
    for(let j=0;j<6;j++){
      const a=(j-2.5)*w/7
      const tint=[0xf1bb97,0xffdfb6,0xc26c56,0xd8d884,0xb97b5c,0xfdd8ac][j]
      if(ice)q.globe(tint,a,.997,-.469,.173,.104,.127)
      else{
        q.box(0x76513d,.224,.265,.211,a,1.029,-.491)
        q.foliage(0x90c186,a,1.452,-.52,.812,.957,0,.185,.34)
        for(let i=0;i<4;i++)q.globe(tint,a+.121*Math.cos(i*4),1.41+.138*Math.sin(i*4),-.322,.083,.085,.075)
      }
    }
    if(ice)q.box(iron,w-.278,.07,.603,0,1.237,-.464)
  }else if(interior==='books'||interior==='market'){
    const colors=[0x935f42,0xa87039,0x524631,0x47665c,0xd9b98e,0x873528]
    for(let j=0;j<4;j++){
      const y=.913+j*.387
      q.box(0x8e633e,w-.12,.058,.44,0,y,-.873)
      for(let k=1;k<w*4.01;k++){
        const a=k*.229-w/2,h=.203+.084*Math.sin(k*41+j*13)
        q.box(colors[(k+j*3)%6],.194,h,.16,a,y+h/2+.033,-.739,0,.072*Math.cos(k))
      }
    }
  }else if(interior==='lobby'){
    q.panel('light',0x827461,0,h/2,-1.202,w-.091,h,undefined,.27)
    for(let j=0;j<5;j++)q.box(0xd6cdbb,w-.182,.097,.11,0,h-.56-.129*j,-.197)
    q.box(0xa59a89,w*.82,1.01,.34,0,.501,-.602)
  }else for(const y of [1.24,1.68]){
    q.box(0x925938,w-.06,.055,.24,0,y,-1.084)
    for(let i=1;i<w*4.1;i++){
      const x=i*.226-w/2,h=.14+.09*Math.sin(i*12.7+y)
      q.box([0x562b1c,0x496349,0xbc8758,0x914633][i%4],.086,h,.101,x,y+.031+h/2,-1.069)
      if(i%3)q.box(ivory,.076,.055,.012,x,y+.095,-1.012)
    }
  }
  if(interior==='bar')q.box(0x9e643d,w-.13,.085,.36,0,.93,-.49)
  const count=Math.ceil(w/1.87)
  for(let i=0;i<count;i++){
    const a=w*((i+.5)/count-.5)
    q.rod(iron,[a,h,-.592],[a,h-.78,-.592],.015)
    q.globe(0xffc577,a,h-.85,-.592,.124,.177,.124)
    q.box(0x874720,.21,.071,.21,a,h-.737,-.592)
  }
}

function awning(p,x,y,w,cloth,name=null,reach=1.27){
  const q=p.local(x,y,0)
  q.box(cloth,w,.071,Math.hypot(reach,.53),0,.26,reach/2,Math.atan2(.53,reach))
  q.box(cloth,w,.38,.104,0,-.17,reach-.014)
  for(const s of ends)q.rod(iron,[s*(w/2-.09),-.52,0],[s*(w/2-.09),0,reach],.025)
  if(name)lettering(q,name,0,-.168,reach+.048,Math.min(w-.12,name==='pizza'?1.8:3.76),.363)
}

function terrace(p,grade,w,red){
  // Pull the dining screens onto the walk. The painted curb stays clear
  // and no furniture intrudes into a legal parking or traffic lane.
  const n=Math.floor(w/1.79),span=w/n,z=2.215
  contact(p,grade,0,z,w+.26,2.52)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),q=p.local(x,grade(x),z)
    q.box(0x5b3e2d,span-.015,.22,1.69,0,-.044,0)
    const finish=red?0x252927:0x905439,edge=red?oxblood:0xa97a52
    q.box(finish,span-.021,.846,.094,0,.441,.82)
    for(let j=0;j<9;j++)q.box(red?0x414742:0xb87648,.127,.805,.04,span*(j/9-.44),.46,.87)
    q.box(edge,span,.074,.097,0,.901,.824)
    q.box(edge,.058,2.082,.074,-span/2,1.106,.828)
    if(i===n-1)q.box(edge,.058,2.082,.074,span/2,1.106,.828)
    q.panel('glass',0x9dbbb9,0,1.515,.833,span,1.18)
    q.box(edge,span,.086,.118,0,2.11,.827)
    q.rod(iron,[0,.061,.03],[0,.84,.03],.055)
    q.box(0xd8b082,.754,.067,.836,0,.862,.031)
    for(const s of ends){
      q.box(finish,.456,.464,.095,s*.531,.812,.283,0,s*.17)
      q.box(edge,.446,.066,.44,s*.531,.561,.089)
      q.rod(iron,[s*.531,.066,.086],[s*.531,.56,.086],.035)
    }
  }
}

// Dante Building, 1600 Stockton. Five paired arches face the square,
// six ascend Union. The entrance sits midway along the Stockton side.
function dante(p,w,grade,union){
  const n=union?6:5,span=w/n,frame=0x78402f,top=14.57
  p.box(0xf6d4ae,w,top-5.36,.073,0,(top+5.36)/2,-.023)
  cornice(p,w,top,terra,0x673c2c,true)
  for(const y of [5.41,5.62,13.88])p.box(terra,w,.155,.373,0,y,.111)
  for(let i=0;i<n;i++){
    const x=span*((i+.5)-n/2),q=p.local(x,0,0)
    const r=.613
    q.box(frame,2.83,6.09,.049,0,8.85,.04)
    for(const s of ends){
      const a=s*.655
      for(const y of [7.38,10.97]){
        sash(q,a,y,1.15,2.668,frame,false,false,true)
        q.box(frame,.034,2.68,.054,a,y,.182)
      }
      arch(q,a,12.31,.112,r,1.03,.136,frame,0x433a33,.52)
      q.box(0xcb904a,1.199,.735,.099,a,9.21,.104)
      q.box(0xeeba65,.377,.377,.083,a,9.21,.183,0,pi/4)
    }
    q.box(terra,.311,.311,.17,0,13.056,.137,0,pi/4)
    for(const s of ends)q.box(frame,.09,6.5,.206,s*1.35,9.113,.109)
    for(let j=0;j<6;j++){
      const a=span*((j+.5)/6-.5)
      q.box(0xf6d6aa,.216,.621,.284,a,13.931,.116)
    }
    const floor=grade(x),door=!union&&i===2
    if(door){
      shop(q,0,3.28,floor,3.17,0x43271e,'lobby',true)
      for(let j=0;j<3;j++){
        const r=1.475+j*.134,c=j===1?0xc18a62:frame
        arch(q,0,3.16,.167-j*.045,r,1.73+j*.136,.139,c,0x28201c,.46)
        for(const s of ends)q.box(c,.127,5.44,.314,s*(r+.064),.44,.153-j*.041)
      }
      q.globe(0xffcf87,0,3.575,.411,.172,.248,.172)
    }else if(union&&i===n-1){
      // The short service cut at the end of the lodge remains a service door.
      q.box(0x64554b,span,7.41,.25,0,1.651,-.13)
      for(let j=0;j<13;j++)q.box(0x928176,span-.26,.165,.088,0,floor+.203*j,.02)
    }else{
      const gw=span-.394
      shop(q,0,gw,floor,4.938,iron,union&&i>=3?'gelato':i%2?'dining':'bar',union&&i===4)
      q.box(iron,gw,.108,.191,0,3.822,.043)
      for(let k=0;k<7;k++)q.box(0x60504a,.045,1.015,.067,gw*((k+1)/8-.5),4.393,.096)
      if(union&&i===4){
        awning(q,0,floor+2.613,gw,black,'gelato',.72)
      }else if(union?i<3:i>2){
        awning(q,0,3.381,span-.037,0xc15132,i===n-1||union&&i===0?'trattoria':i===1?null:'pasta')
      }
    }
    q.box(0xedd6b6,span,door?.319:.425,.397,0,door?5.18:5.12,-.122)
    for(const s of ends)q.box(0xe8cba6,.199,7.41,.68,s*(span/2-.101),1.68,-.244)
  }
  if(union)terrace(p.local(-3.47,0,0),x=>grade(x-3.47),12.58,false)
  contact(p,grade,0,.51,w,1.931)
}

function pizzeria(p,w,grade,union){
  const top=11.79
  plaster(p,w,top,sage,3.76)
  for(let y=3.99;y<top-.25;y+=.157)p.box(0x6f8067,w,.019,.052,0,y,.028)
  cornice(p,w,top,ivory,0xeac686,true)
  for(const y of [3.84,4.05,7.68,10.96])p.box(ivory,w,.097,.191,0,y,.084)
  const sign=union?-1:1
  bay(p,sign*(w/2-1.816),3.32,3.86,11.47,2,sage,ivory,0,false,true)
  const span=w-3.62,count=union?3:1
  for(let i=0;i<count;i++){
    const x=sign*(-w/2+span*(i+.5)/count)
    for(const y of [5.8,9.44]){
      sash(p,x,y,1.178,2.03,ivory,false,false,true)
      p.box(0xeac686,1.62,.112,.23,x,y+1.155,.102)
    }
  }
  const shops=union?4:2
  for(let i=0;i<shops;i++){
    const x=w*((i+.5)/shops-.5)
    shop(p,x,w/shops-.037,grade(x),3.423,black,i%3?'dining':'bar')
    if(!i||i===shops-1)planter(p,grade,x,1.023,3+i)
  }
  p.box(0x382e24,w,.413,.342,0,3.622,-.137)
  awning(p,0,3.024,w,oxblood,'napoli')
  const x=sign*(w/2-1.53)
  terrace(p,grade,w-.381,true)
  lettering(p,'pizza',x,2.853,1.327,1.65,.34)
  contact(p,grade,0,.4,w,1.71)
}

function cornerBay(q,low,top,floors,color){
  const rise=(top-low)/floors
  // A continuous five-sided projecting stack across the diagonal entry.
  for(let i=-2;i<=2;i++){
    const a=i*pi/7,f=q.local(2.05*Math.sin(a),0,2.05*Math.cos(a)-.58,a)
    f.box(color,.947,top-low,.511,0,(top+low)/2,-.235)
    for(let j=0;j<floors;j++){
      const h=low+rise*j
      sash(f,0,h+rise*.514,.741,2.105,ivory,false,false,true)
      for(const y of [h+.047,h+.263,h+rise-.435])f.box(ivory,.959,.133,.254,0,y,.104)
    }
    f.box(ivory,.988,.246,.443,0,top-.053,.171)
  }
}

function unionCorners(world,b){
  const union=b[9],south=b[14],north=b[19]
  const y=union.y(0)+.154,origin=world.local(441,y,0)
  const lodge=origin.local(0,.32,0),tavern=origin.local(0,.14,0)
  // Single solid upper bodies and separate deep recesses at street level.
  lodge.box(0xe2c5a1,25.48,9.185,22.12,23.84,9.964,-22.16)
  lodge.box(0x413124,23.84,7.54,20.61,24.665,1.64,-22.977)
  dante(lodge.local(11.08,0,-22.16,-pi/2),22.16,x=>north.y(82.84+x)+.154-y-.32,false)
  dante(lodge.local(23.84,0,-11.08),25.52,x=>union.y(23.84+x)+.154-y-.32,true)
  tavern.box(sage,16.83,8.003,10.79,19.512,7.778,15.18)
  tavern.box(0x301e19,15.211,6.19,9.206,20.322,.721,15.976)
  const wall=tavern.local(27.949,0,15.18,pi/2)
  plaster(wall,10.79,11.79,sage)
  cornice(wall,10.79,11.79,ivory,0xeac686)
  for(const x of [-3,1])for(const y of [5.8,9.44])sash(wall,x,y,1.21,1.739,ivory,false,false,true)
  pizzeria(tavern.local(11.08,0,16.367,-pi/2),8.456,x=>south.y(16.367+x)+.154-y-.14,false)
  pizzeria(tavern.local(20.712,0,9.76,pi),14.439,x=>union.y(20.712-x)+.154-y-.14,true)
  const q=tavern.local(12.28,0,10.96,-pi*.75)
  cornerBay(q,3.816,11.794,2,sage)
  shop(q,0,3.387,-.012,3.17,black,'lobby',true)
  for(const [y,c] of [[3.162,ivory],[3.327,0x315540],[3.461,gold],[3.62,0x315540],[3.759,ivory]]){
    q.rod(c,[0,y-.077,.114],[0,y+.077,.114],1.987)
  }
  awning(q,0,2.95,3.064,oxblood,'pizza',1.551)
  for(const s of ends)q.globe(0xffcd72,s*1.23,2.37,.284,.127,.169,.127)
}

// Each interval is a surveyed building frontage, independent of the
// setbacks of its neighbours. street.local +x is right as seen from the road.
function frontage(world,street,side,start,end,level){
  const mid=(start+end)/2,w=end-start
  const {x,z}=street.world(mid,side===1?9.76:-11.08)
  const y=level??street.y(mid)+.154
  const p=world.local(x,y,z,-street.angle+(side===1?pi:0))
  const grade=x=>street.y(mid-side*x)+.154-y
  contact(p,grade,0,.43,w,1.833)
  return {p,w,y,grade}
}

function body({p,w},h,color,base=3.51,depth=10.23,corner=0){
  p.box(color,w-.057,h-base,depth-.042,0,(h+base)/2,-depth/2)
  p.box(0x463c32,w-.072-(corner?1.42:0),base+2.56,depth-1.456,-corner*.71,(base-2.56)/2,-depth/2-.705)
  plaster(p,w,h,color,base)
  for(const s of ends)if(s!==corner)p.local(s*w/2,0,-depth/2,s*pi/2)
    .panel('stone',color,0,(h-2.49)/2,0,depth,h+2.49,[0,0,depth/3,h/3],.51)
}

function fireEscape(p,x,first,floors,rise,w){
  for(let i=0;i<floors;i++){
    const y=first+i*rise
    p.box(iron,w,.091,.953,x,y,.456)
    railing(p,w,x,y,.911)
    if(i===floors-1)break
    for(const s of ends)p.rod(iron,[x+1.02,y,.483+s*.245],[x-.717,y+rise,.483+s*.245],.031)
    for(let j=1;j<12;j++)p.box(iron,.102,.048,.521,x+1.02-1.737*j/12,y+rise*j/12,.483)
  }
}

function flats(p,w,h,base,floors,color,trim,style){
  const rise=(h-.44-base)/floors
  cornice(p,w,h,trim,style==='plain'?color:0x96704e,style!=='plain')
  p.box(trim,w,.156,.287,0,base+.081,.078)
  if(style==='plain'){
    const n=Math.max(2,Math.round(w/3.82))
    for(let i=0;i<floors;i++)for(let j=0;j<n;j++)
      sash(p,w*((j+.5)/n-.5),base+(i+.51)*rise,w/n*.683,rise*.584,trim,false,w>10,true)
    return
  }
  const single=style==='one'
  const bw=Math.min(w*(single?.53:.338),3.87)
  for(const s of single?[1]:ends){
    bay(p,s*(w/2-bw/2-.217),bw,base+.117,h-.458,floors,color,trim,null,false,true)
  }
  const x=single?-w*.261:0
  for(let j=0;j<floors;j++)sash(p,x,base+(j+.521)*rise,Math.min(1.327,w*.181),rise*.594,trim,false,false,true)
  if(style==='escape')fireEscape(p,x,base+.46,floors,rise,w*.295)
}

// Panelled doors stay level. The apron makes up the difference between
// their sill and the exact slope of each driveway in the curb data.
function garage(p,x,w,grade,paint){
  const a=x-w/2,b=x+w/2,y=Math.max(grade(a),grade(b))
  p.box(0x43382c,w+.189,2.549,.14,x,y+1.208,.092)
  p.box(paint,w,2.303,.124,x,y+1.168,.148)
  p.face('ground',0xb6ada2,[a,grade(a)+.034,1.55],[b,grade(b)+.034,1.55],[b,y+.07,.202],[a,y+.07,.202])
  const n=Math.ceil(w/.827)
  for(let i=0;i<n;i++){
    const a=x+w*((i+.5)/n-.5)
    p.box(0x424143,w/n-.106,.358,.035,a,y+1.978,.228)
    for(const h of [.382,.931,1.484])p.box(paint,w/n-.087,.41,.055,a,y+h,.228)
  }
  for(const s of ends)p.box(ivory,.111,3.27,.217,x+s*(w/2+.071),y+.96,.158)
  p.box(ivory,w+.28,.125,.247,x,y+2.431,.147)
}

function residence(lot,street,side,a,b,h,color,trim,style){
  const {p,w,grade}=lot
  body(lot,h,color,3.26,12)
  flats(p,w,h,3.26,h>11.02?3:2,color,trim,style)
  // Recess the ground floor inside the alley returns. Coplanar ends
  // flash bright white when looking obliquely up Union.
  p.box(color,w-.06,5.229,1.493,0,.63,-.77)
  plaster(p,w,3.262,color)
  const cuts=street.sides.find(s=>s.side===side).zones.filter(z=>
    z.kind==='driveway'&&(z.x1+z.x0)/2>=a&&(z.x1+z.x0)/2<b&&z.x1-z.x0>1.21)
  const paired=cuts.length===2
  const passage=paired||!cuts.length?0:Math.sign(side*((cuts[0].x0+cuts[0].x1-a-b)/2))*(w/2-1.256)
  // One owner per cut, even if the driveway crosses a lot line. Keep
  // the entire garage mouth behind its apron and off the permit curb.
  for(const cut of cuts){
    const mid=side*(a+b-cut.x0-cut.x1)/2,radius=(cut.x1-cut.x0)/2
    const lo=Math.max(-w/2+.206,mid-radius,mid>passage?passage+1.162:-Infinity)
    const hi=Math.min(w/2-.206,mid+radius,mid<passage?passage-1.162:Infinity)
    garage(p,(lo+hi)/2,Math.min(5.221,hi-lo),grade,trim)
  }
  if(!cuts.length)for(const s of ends)sash(p,s*w*.31,1.832,1.741,1.516,trim,false,false,true)
  const q=p.local(passage,grade(passage),.028)
  q.box(trim,1.956,2.88,.198,0,1.396,.119)
  q.box(0x462a1d,1.603,2.529,.224,0,1.283,.157)
  for(const s of ends){
    q.panel('glass',0xacaba2,s*.395,1.733,.281,.589,1.222)
    q.box(0x754533,.555,.628,.073,s*.395,.594,.288)
    q.box(gold,.05,.323,.074,s*.108,.977,.33)
  }
  q.box(trim,2.137,.156,.501,0,2.749,.185)
  q.globe(0xffde98,0,2.511,.31,.084,.11,.089)
}

function passage(world,street,side,start,end){
  const {p,w,grade}=frontage(world,street,side,start,end)
  const a=-w/2,b=w/2
  p.face('ground',0x89837d,[a,grade(a)+.024,.125],[b,grade(b)+.024,.125],
    [b,grade(b)-.136,-29],[a,grade(a)-.136,-29],[0,0,1,6],.91)
  // A view up the alley, closed to cars along the existing continuous curb.
  for(const s of ends)p.box(0xb6a490,.16,11,19.41,s*(w/2+.083),4.38,-20.29)
  p.box(0x918577,w+.23,10.42,.87,0,4.068,-27.28)
  const rear=p.local(0,0,-26.84)
  for(let i=0;i<3;i++)sash(rear,0,1.63+2.962*i,1.31,1.889,ivory,false,false,true)
}

function unionRow(world,b){
  const street=b[9]
  const infill=frontage(world,street,-1,36.6,37.68)
  infill.p.box(0x795d47,1.097,9.81,1.5,0,3.967,-1.457)
  const homes=[
    [-1,37.68,52.52,12.36,0xdacbaf,0xb5b8b8,'plain'],
    [-1,52.52,62.23,12.59,0xac543c,0x64352e,'escape'],
    [-1,62.23,71.75,12.73,0xcab492,0xe1cdaf,'escape'],
    [-1,76.43,83.73,11.1,0xb4b4a5,ivory,'one'],
    [-1,83.73,95.87,12.45,0xc3bbaa,0x504432,'pair'],
    [1,34.19,43.94,11.71,0x373836,0x393430,'pair'],
    [1,43.94,53.32,10.6,0xf0dbc2,0x883c31,'pair'],
    [1,53.32,63.87,13.33,0xb3a08a,0x653529,'pair'],
    [1,63.87,71.4,11.46,0x322f2e,0x443b35,'one'],
    [1,77.04,86.79,11.79,0xd8d6d0,0xebe7de,'pair'],
    [1,86.79,96.11,12.65,0xab4838,ivory,'escape'],
    [1,96.11,102.47,11.9,0xd4e4df,ivory,'one'],
    [1,102.47,114.67,8.44,0xe9bd59,0xb78b45,'plain']
  ]
  for(const [s,a,end,h,tint,trim,style] of homes)
    residence(frontage(world,street,s,a,end),street,s,a,end,h,tint,trim,style)
  // The narrow views past the lot lines are a conspicuous part of the climb.
  for(const [s,a,end] of [[1,27.97,34.19],[1,71.4,77.04],[-1,71.75,76.43],[-1,105.68,110.65],[1,114.67,118.61]])
    passage(world,street,s,a,end)

  // 524 Union on Cadell Alley. A single walk-up opening beside the larger panes.
  const cafe=frontage(world,street,-1,95.87,105.68)
  const {p,w,grade}=cafe
  body(cafe,7.65,0xd2c4a1,3.65)
  flats(p,w,7.65,3.65,1,0xd2c4a1,0x534634,'plain')
  for(let i=-1;i<=1;i++){
    const x=i*w/3
    shop(p,x,w/3-.051,grade(x),3.669,0x303732,i===1?'bar':'dining',i===0)
    if(i===1){
      lettering(p,'coffee',x+.174,2.845,.174,2.694,.417)
      p.box(0xab8153,w/3,.145,.762,x,grade(x)+1.076,.348)
      planter(p,grade,x+1.168,1.297,8)
    }
  }
  grantCorners(world,b)
}

function grantCorners(world,b){
  // Align the returns with the end of the first two Grant Avenue lots.
  const north=frontage(world,b[9],-1,110.65,137.24),h=7.78
  const east=frontage(world,b[20],1,76.578,93.92,north.y)
  const tan=0xc19c75
  body(north,h,tan,4.29,east.w,1)
  for(const face of [north,east]){
    const {p,w,grade}=face
    if(face===east)p.box(0xd3ac80,w,3.48,.115,0,6.031,-.036)
    for(let y=4.54;y<h-.31;y+=.221)p.box(0xb68e6a,w,.023,.038,0,y,.019)
    cornice(p,w,h,tan,0x9a7051,true)
    const n=face===east?4:6
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),width=w/n
      if(face===north&&i%3!==0)sash(p,x,5.746,1.836,2.073,0x744c34,false,true,true)
      shop(p,x,width-.134,grade(x),4.31,0x362a22,face===east?'books':i%3?'dining':'bar',i===1)
      p.box(tan,.277,6.32,.693,x-width/2+.08,1.144,-.251)
      if(face===north)awning(p,x,3.344,width-.176,0x403a2d,null,.67)
    }
    p.box(tan,w*.36,.474,.38,0,h+.186,.011)
    p.box(0x956646,w*.39,.111,.411,0,h+.426,.044)
    if(face===east){
      for(const s of ends){
        const x=s*(w/2-.585)
        p.box(tan,1.17,4.343,.373,x,h-1.411,.064)
        p.box(0x705442,.591,.591,.097,x,h+.027,.527,0,pi/4)
        p.box(ivory,.425,.425,.101,x,h+.027,.563,0,pi/4)
        p.box(0x72573c,1.324,.162,.494,x,h+.84,.126)
      }
      p.box(tan,3.14,.386,.284,0,h+.547,.049)
      p.rod(0x5d422b,[0,h-.031,.237],[0,h-.031,.538],.584)
      p.rod(ivory,[0,h-.031,.489],[0,h-.031,.561],.443)
      awning(p,-w*.176,3.115,w*.64,0x181a20)
      lettering(p,'books',-w*.061,2.946,1.327,3.387,.366)
    }else p.box(ivory,.566,.566,.203,0,h-.107,.306,0,pi/4)
  }
  const south=frontage(world,b[9],1,118.61,137.24)
  const side=frontage(world,b[15],1,9.76,27.132,south.y)
  const navy=0x2b3645
  body(south,13.77,navy,3.58,side.w,-1)
  for(const face of [south,side]){
    const {p,w,grade}=face
    if(face===side)plaster(p,w,13.77,navy,3.58)
    cornice(p,w,13.77,ivory,0xaa8361,true)
    for(const y of [3.61,6.91,10.25])p.box(ivory,w,.137,.24,0,y,.07)
    const sign=face===south?-1:1
    bay(p,-sign*(w*.5-2.212),3.419,3.69,13.32,3,navy,ivory,null,false,true)
    for(let j=0;j<3;j++)for(const x of [-1.76,1.76])sash(p,x,5.283+j*3.28,1.312,1.892,ivory,false,false,true)
    if(face===south)fireEscape(p,-2.164,4.078,3,3.28,3.44)
    for(let i=0;i<4;i++){
      const x=w*((i+.5)/4-.5)
      if(face===south&&i>0){
        p.box(navy,w/4,5.69,1.442,x,.756,-.716)
        sash(p,x,1.937,1.317,1.655,ivory,false,false,true)
      }else shop(p,x,w/4-.021,grade(x),3.624,black,face===side?'lobby':'closed',i===0)
    }
  }
  cornerBay(south.p.local(-south.w/2+.872,0,-.872,-pi/4),3.577,13.721,3,navy)
}

function southStockton(world,b){
  // Real lot widths change sharply here, from the three small shops
  // beside the pizzeria to the six-story clinic and arched restaurant.
  const shops=[
    [20.6,26.59,10.79,0xefe7df,ivory,'one','slice',0x9f2424],
    [26.59,32.56,9.73,0xe3d8bb,0x888274,'plain','flowers',0x1f5e49],
    [32.56,44.62,9.98,0x585c62,0xb69781,'plain','cantina',0x323333],
    [44.62,50.67,13.45,0xe8d08c,ivory,'one',null,0x414039]
  ]
  for(const [a,end,h,tone,trim,style,name,cloth] of shops){
    const lot=frontage(world,b[14],-1,a,end),{p,w,grade}=lot
    body(lot,h,tone,3.589)
    flats(p,w,h,3.589,2,tone,trim,style)
    const n=name==='cantina'?4:2
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      const interior=name==='flowers'?'flowers':name==='slice'||name==='cantina'&&i%2?'dining':'bar'
      shop(p,x,w/n-.043,grade(x),3.63,name==='flowers'?0x486143:iron,interior,i===1)
    }
    if(name==='cantina'){
      lettering(p,name,0,3.219,.176,5.388,.619)
      terrace(p.local(-1.176,0,0),x=>grade(x-1.176),7.812,false)
      for(const s of ends)planter(p,grade,s*5.236,.672,1)
    }else awning(p,0,2.883,w-.132,cloth,name)
    if(name==='flowers'){
      for(let i=0;i<7;i++){
        const x=-w/2+.438+i*.73
        if(i===5)continue
        planter(p,grade,x,.982,i)
        for(let j=0;j<7;j++)p.globe([0xe57872,0xf8cd67,0xffeadf][i%3],x+Math.sin(j)*.187,grade(x)+.923+.114*Math.cos(j*7),1.12+.152*Math.cos(j),.074,.068,.072)
      }
    }
    if(name==='slice')terrace(p.local(.777,0,0),x=>grade(x+.777),3.53,true)
  }
  const clinic=frontage(world,b[14],-1,50.67,67.83)
  const {p,w,grade}=clinic
  body(clinic,22.21,0xdad6ce,4.262,18.46)
  for(let i=0;i<5;i++){
    const y=6.104+3.303*i
    for(let j=0;j<8;j++){
      const x=(j-3.5)*1.809
      sash(p,x,y,1.656,1.781,0x9b9b98,false,false,true)
      p.box(0x807b73,.041,1.819,.057,x,y,.172)
    }
    p.box(0xe9e5d9,14.754,.106,.199,0,y+.988,.079)
  }
  fireEscape(p,1.749,4.991,5,3.303,3.486)
  for(let i=-2;i<=2;i++){
    const x=i*w/5
    shop(p,x,w/5-.021,grade(x),4.312,0x878580,'lobby',i===0)
  }
  p.box(0x767471,w-.21,.857,1.177,0,3.736,.438)
  lettering(p,'clinic',0,3.75,1.039,8.176,.73)

  const dining=frontage(world,b[14],-1,67.83,79.79)
  body(dining,6.72,0xefddbf,3.56)
  cornice(dining.p,dining.w,6.72,ivory,0x644533,true)
  for(let i=-1;i<=1;i++){
    const {p,w,grade}=dining
    const x=i*w/3,r=w/6-.209
    shop(p,x,r*2,grade(x),3.583,iron,'dining',!i)
    arch(p,x,3.568,.104,r,1.523,.157,0x342a24,0x4d4943)
    for(const s of ends){
      p.box(ivory,.223,5.423,.269,x+s*(r+.171),1.212,.08)
      p.box(iron,.073,4.398,.135,x+s*r,1.461,.075)
      p.box(0xdacdb7,.39,.227,.343,x+s*(r+.172),3.522,.145)
    }
    if(!i)lettering(p,'restaurant',0,3.338,.262,4.754,.494)
  }
  const market=frontage(world,b[14],-1,79.79,93.92)
  const cross=frontage(world,b[12],-1,11.08,35.4,market.y)
  body(market,8.92,0xd1b465,3.827,cross.w,1)
  for(const face of [market,cross]){
    const {p,w,grade}=face
    if(face===cross)plaster(p,w,8.92,0xd1b465,3.827)
    cornice(p,w,8.92,0x574a35,0xd9ba78)
    const n=face===market?3:5
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      shop(p,x,w/n-.116,grade(x),3.844,0x33322a,'market',i===1)
      sash(p,x,5.812,w/n-.54,2.621,0x52412e,false,true,true)
    }
    awning(p,0,3.08,w-.12,0x235342)
    lettering(p,'local',0,3.742,.42,4.431,.799)
  }
}

function deco(lot,club){
  const {p,w,grade}=lot,top=club?8.95:6.53,n=club?5:4,tint=club?0xafaeb2:0xd5d2d4
  const base=club?4.18:3.13
  body(lot,top,tint,base,15.717)
  p.box(tint,w,top-base,.053,0,(top+base)/2,.001)
  cornice(p,w,top,ivory,0xb1a9a2)
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5)
    for(const s of [-1,0,1])p.box(s?ivory:0xb0a9a4,.112,top-base+1.48,.172,x+s*.108,(top+base-.598)/2,.125)
    if(i===n)break
    const mid=x+w/n/2,door=i===(club?1:2)
    if(club&&!door){
      p.box(tint,w/n-.01,base+1.62,1.77,mid,(base-1.62)/2,-.878)
      if(i===0||i===4)sash(p,mid,1.89,.69,1.047,ivory,false,false,true)
    }else shop(p,mid,w/n-.219,grade(mid),base+.018,0x655d4f,'lobby',door)
    const panes=club&&i===1?1:club&&i===2?3:2
    for(let j=0;j<panes;j++)sash(p,mid+(j-(panes-1)/2)*1.164,base+(top-base)*.435,1.012,(top-base)*.535,ivory,false,false,true)
    for(let j=0;j<4;j++)p.box(0xd5c9ac,.37,.37,.113,x+(j+.5)*w/(4*n),top-.73,.128,0,pi/4)
    for(let j=0;j<8;j++)p.box(j%2?0x746c5d:0xe3dfcd,w/(8*n),.224,.181,x+(j+.5)*w/(8*n),grade(mid)+.231,.043)
  }
  const length=club?3.43:w-.467
  p.box(0xb4ab9b,length,.186,1.156,0,base,.461)
  railing(p,length,0,base+.087,1.011)
  lettering(p,club?'club':'station',club?-w/n:w/(2*n),base-.359,.267,club?5.71:5.612,.671)
  if(club){
    for(const x of [-2.02,2.02]){
      p.rod(0xb5ab88,[x,base+.3,.454],[x,top+1.913,.454],.043)
      p.globe(gold,x,top+1.946,.454,.073,.11,.073)
      if(x>0){
        for(let j=0;j<3;j++){
          const a=x+j*.439
          p.face('stone',[0x168458,0xffffff,0xb52b32][j],
            [a,top+.849,.454],[a+.439,top+.849,.454],[a+.439,top+1.749,.454],[a,top+1.749,.454])
        }
      }else{
        for(let j=0;j<13;j++)p.box(j%2?ivory:0xb33327,1.377,.07,.027,x+.689,top+.889+j*.07,.451)
        p.box(0x283361,.617,.481,.04,x+.313,top+1.515,.461)
      }
    }
  }else{
    p.box(0x2f465e,.81,1.304,.672,w*.37,grade(w*.37)+.625,2.363)
    p.box(0x161b21,.604,.103,.073,w*.37,grade(w*.37)+1.012,2.708)
  }
}

function squareRow(world,b){
  const street=b[19]
  const inn=frontage(world,street,-1,9.76,19.91)
  const cross=frontage(world,b[18],1,11.08,32.18,inn.y)
  body(inn,7.77,0xd7b794,3.34,cross.w,-1)
  for(const face of [inn,cross]){
    const {p,w,grade}=face
    if(face===cross)plaster(p,w,7.77,0xd7b794,3.34)
    cornice(p,w,7.77,ivory,0x9f7e64,true)
    const n=face===inn?3:6
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      shop(p,x,w/n-.087,grade(x),3.391,0x34352c,'inn',i===1)
      if(i%3===1)bay(p,x,3.252,3.367,7.36,1,0xd9c7b4,ivory,0,false,true)
      else sash(p,x,5.386,1.587,2.16,ivory,false,false,true)
    }
    if(face===inn)awning(p,0,2.921,w-.13,0x243834,'inn')
  }
  cornerBay(inn.p.local(-inn.w/2+.86,0,-.86,-pi/4),3.345,7.43,1,0xdac6b1)
  const end=10+4*127/15
  residence(frontage(world,b[18],1,32.18,end),b[18],1,32.18,end,12.44,0x9b9c93,ivory,'one')
  // The former Park Tavern frontage retains its bays and dark windows.
  for(const [a,end,h] of [[19.91,29.44,10.94],[29.44,37.34,10.71]]){
    const lot=frontage(world,street,-1,a,end),{p,w,grade}=lot
    body(lot,h,0xe4d2b2)
    flats(p,w,h,3.51,2,0xe4d2b2,ivory,'pair')
    for(const i of [-1,0,1])shop(p,i*w/3,w/3,grade(i*w/3),3.531,iron,'closed',i===0)
    awning(p,0,3.01,w-.113,0x26282a)
    for(const s of ends)planter(p,grade,s*w*.405,.756,7)
  }
  deco(frontage(world,street,-1,37.34,51.63),false)
  deco(frontage(world,street,-1,51.63,71.76),true)
}

export function replacesFront(index,side,i,count){
  if(index===9)return true
  if(index===14||index===19)return side===-1
  if(index===12)return side===-1&&i<3
  if(index===18)return side===1&&i<4
  if(index===15||index===20)return side===1&&(index===15?i<2:i>=count-2)
  return false
}

export function stocktonBlock(chunk,road,block,materials){
  const {world,finish}=sceneryBatch(chunk,materials)
  const {index}=block
  if(index===9){
    unionCorners(world,road.blocks)
    unionRow(world,road.blocks)
  }
  if(index===14)southStockton(world,road.blocks)
  if(index===19)squareRow(world,road.blocks)
  for(const side of index===9?ends:[-1]){
    for(const [at,type,diameter] of trees['1/'+index+'/'+side]??[]){
      const {p,grade}=frontage(world,block,side,at-.49,at+.49)
      const z=2.381
      let seed=1+Math.round(at*100)*index
      const rng=()=>{seed=seed*16807%2147483647;return seed/2147483647}
      contact(p,grade,0,z,2.203,1.712)
      tree(p.local(0,0,z),4.7+diameter*.252,rng,false,type,diameter)
    }
  }
  finish()
}

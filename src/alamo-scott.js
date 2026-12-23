// West side of Scott, looking from the park. Local +X points back to Fulton.
// City roof heights and footprints are in the game's street frame. The gap
// between the blue and lilac houses is a drive, not another storefront.
// Street references (Mapillary, fryanpan, Nov 2026): 2145933129343903,
// 1710823293990472, 1797649384688525, 1872871090395549, 2196245061327055,
// 1164725522649380, 978059161583851, 979922101443843. The yellow house
// was scaffolded, so its dormer and portico follow compassdata 1730746377259363.
import {footprintRow} from './lot-plan.js'
import {sash,bay} from './taylor.js'
import {arch,cornice,garage as paneledDoor,railing,fireEscape} from './masonry.js'
import {contact,planter,tree} from './scenery-garden.js'

const pair=[-1,1], cream=0xfff2d9,white=0xf9f6ef,iron=0x292930,slate=0x534f53,wood=0x473235
function glazing(p,x,y,w,h,c=cream,bars=false){
  // Vary the drawn shades at ground level instead of repeating lit rooms.
  const shade=Math.abs(Math.round((p.z+x*2+p.x)*1.47))%5
  sash(p,x,y,w,h,c,false,bars,y>6||shade<3)
  if(shade===0||shade===3){
    const depth=h*(shade ? .29 : .414)
    p.panel('light',shade?0xa49e87:0x838380,x,y+(h-depth)/2,.146,w-.035,depth,undefined,.779)
  }
}

function windows(p,x,y,w,n,tone=cream,h=2){
  const span=w/n
  for(let j=0;j<n;j++)glazing(p,x+(j+.5-n/2)*span,y,span-.16,h,tone)
}

// Narrow rebates remain visible from the driver's seat, even on the shaded
// face of the row. Each opening has its own level threshold and apron.
function garage(p,x,w,grade,paint,apron){
  paneledDoor(p,x,w,grade,paint,apron)
  const y=Math.max(grade(x-w/2),grade(x+w/2))
  const shadow=paint===white||paint===cream||paint===0xe4e0dc?0x9b958a:0x4d4945
  for(const a of [.145,.673,1.202,1.729,2.234])p.box(shadow,w,.021,.019,x,y+a,.223)
  const panels=Math.ceil(w/.827)
  for(let i=0;i<=panels;i++){
    const u=x+w*(i/panels-.5)
    p.box(shadow,.018,1.609,.015,u,y+.93,.225)
  }
  p.box(iron,w,.077,.042,x,y+.067,.235)
  p.box(iron,.234,.084,.055,x,y+1.328,.263)
  p.box(0x988674,.138,.044,.064,x,y+1.335,.274)
}

function posts(p,x,y,h,w,tone){
  for(const s of pair){
    const a=x+s*(w/2-.162)
    p.box(tone,.132,h,.255,a,y+h/2,.097)
    for(const t of [y+.127,y+h-.153])p.box(tone,.229,.165,.309,a,t,.118)
    p.box(tone,.076,.18,.08,a,y+h-.338,.184,0,Math.PI/4)
  }
}

function doorway(p,x,y,w,frame,door){
  p.box(frame,w+.31,2.92,.22,x,y+1.42,.121)
  p.box(iron,w+.04,2.79,.16,x,y+1.37,.202)
  const n=w>1.63?2:1
  for(let i=0;i<n;i++){
    const a=x+(i+.5-n/2)*w/n
    p.box(door,w/n-.055,2.37,.08,a,y+1.19,.269)
    p.panel('light',0x3e4043,a,y+1.457,.325,w/n-.28,1.463,undefined,.58)
    p.panel('glass',0x9fb3b8,a,y+1.457,.34,w/n-.33,1.39)
    p.box(door,w/n-.31,.427,.044,a,y+.362,.337)
    p.box(0x281b17,w/n-.436,.284,.041,a,y+.354,.365)
    p.box(door,w/n-.536,.194,.056,a,y+.354,.377)
    p.box(door,.043,1.452,.063,a,y+1.457,.362)
    for(const t of [1.344,1.964])p.box(door,w/n-.317,.034,.073,a,y+t,.35)
    p.rod(0xc69a44,[a+(i?-.32:.32),y+.78,.354],[a+(i?-.32:.32),y+1.11,.354],.035)
  }
}

// The front walks descend while each porch, gate and garage stays horizontal.
function stairs(p,grade,x,w,h,reach,tone,tread){
  const bottom=grade(x),n=Math.ceil((h-bottom)/.187),step=(reach-.94)/n
  p.box(tone,w+.24,h+.71,.98,x,(h-.71)/2,.489)
  for(let i=0;i<n;i++){
    const y=h-(h-bottom)*i/n,z=.94+(i+.5)*step
    p.box(tone,w,y+.57,step+.015,x,(y-.57)*.5,z)
    p.box(tread,w+.02,.044,step+.059,x,y,z+.013)
  }
  for(const s of pair){
    const a=x+s*(w/2+.078),len=reach-.94
    p.box(tone,.226,1.253,.243,a,bottom+.521,reach)
    p.box(tread,.282,.104,.308,a,bottom+1.165,reach)
    p.box(tone,.23,1.031,.247,a,h+.171,.94)
    p.box(tone,.157,.71,Math.hypot(len,h-bottom),a,(h+bottom)/2+.276,.94+len/2,Math.atan2(h-bottom,len))
    p.box(tread,.189,.068,Math.hypot(len,h-bottom),a,(h+bottom)/2+.651,.94+len/2,Math.atan2(h-bottom,len))
    p.rod(iron,[a,h+.93,.94],[a,bottom+1.223,reach],.04)
  }
}

function portico(p,x,w,h,c,accent,base=2.52){
  for(const s of pair){
    const a=x+s*(w/2-.142)
    p.rod(c,[a,base,.945],[a,h,.945],.127)
    for(const y of [base+.11,h-.133])p.box(accent,.364,.228,.355,a,y,.945)
  }
  p.box(accent,w+.34,.271,1.36,x,h,.63)
  p.box(c,w+.48,.108,1.49,x,h+.137,.676)
}

function hip(p,w,d,h,peak,color){
  const a=w/2+.142,z=.2,back=-d-.12
  const L=[-a,h,z],R=[a,h,z],U=[-a,h,back],V=[a,h,back]
  const k=Math.max(.025,(w-d)/2),l=Math.max(.025,(d-w)/2),A=[-k,peak,-d/2+l],B=[k,peak,-d/2+l],C=[-k,peak,-d/2-l],D=[k,peak,-d/2-l]
  for(const q of [[L,R,B,A],[R,V,D,B],[V,U,C,D],[U,L,A,C]])p.face('stone',color,...q,[0,0,3,2])
  p.face('stone',color,A,B,D,C)
}

function gable(p,w,start,rise,wall,trim,d=2.35){
  const l=-w/2,r=w/2,peak=start+rise
  p.face('clapboard',wall,[l,start,0],[r,start,0],[.014,peak,0],[-.014,peak,0],[0,0,1,rise/2.7])
  for(const s of pair){
    const x=s*(r+.11),y=start-.11
    p.face('stone',slate,[0,peak,.186],[x,y,.186],[x,y,-d],[0,peak,-d])
    p.box(trim,Math.hypot(x,peak-y),.156,.225,x/2,(peak+y)/2,.171,0,-s*Math.atan2(peak-y,Math.abs(x)))
  }
  p.box(trim,w+.186,.124,.224,0,start,.093)
}

function dormer(p,x,y,r,tone){
  p.box(tone,r*2.16,.77,1.796,x,y+.34,-1.224)
  arch(p,x,y+.72,-.27,r,.48,.113,tone,iron)
  windows(p.local(0,0,-.335),x,y+.378,2*r,2,tone,.54)
}

// Segment the turrets so the sash, corbels and circular belts run around
// the corner. The roof is a set of ruled rings with a slight flare.
function turret(p,x,r,y,h,wall,trim,edge,peak){
  const center=p.local(x,0,-.033)
  const roof=(a,b,z,t,color)=>{
    const point=(i,r,y)=>[Math.sin(i*Math.PI/12)*r,y,Math.cos(i*Math.PI/12)*r]
    for(let i=0;i<24;i++)center.face('stone',color,point(i,a,z),point(i+1,a,z),point(i+1,b,t),point(i,b,t),undefined,.79)
  }
  const front=r*Math.cos(Math.PI/8),span=2*r*Math.sin(Math.PI/8)
  for(let i=0;i<8;i++){
    const q=center.local(0,0,0,(i+.5)*Math.PI/4).local(0,0,front)
    q.box(wall,span+.01,h-y,.128,0,(h+y)/2,-.061)
    for(const [a,d,c] of [[y,.19,trim],[y+.256,.073,edge],[h-.292,.11,trim],[h-.125,.234,edge],[h,.35,trim]]){
      q.box(c,span+.79*d,.122,d,0,a,d*.41)
    }
    if(i<2||i>=6){
      const floors=h-y>4?2:1,step=(h-y)/floors
      for(let j=0;j<floors;j++){
        glazing(q,0,y+step*(.5+j),span-.17,Math.min(2.35,step*.69),trim)
        if(j)q.box(trim,span+.135,.143,.169,0,y+step*j,.055)
      }
    }
  }
  roof(.008,r+.061,y-.176,y+.057,edge)
  if(peak){
    roof(r+.294,r+.294,h-.074,h+.118,trim)
    roof(r+.317,r*.81,h+.118,h+.395,slate)
    const mid=h+(peak-h)*.602
    roof(r*.81,r*.372,h+.395,mid,slate)
    roof(r*.372,.065,mid,peak,slate)
    for(let j=0;j<16;j++){
      const q=center.local(0,0,0,j*Math.PI/8)
      q.box(trim,.098,.241,.252,0,h-.177,r+.069)
      q.rod(0x776764,[0,h+.387,r*.81],[0,mid,r*.374],.018)
      q.rod(0x776764,[0,mid,r*.374],[0,peak,.07],.018)
    }
    center.rod(iron,[0,peak-.17,0],[0,peak+.505,0],.067,true)
  }else roof(r+.15,.01,h+.06,h+.137,slate)
}

function garden(p,grade,x,w,z,color){
  const lip=Math.max(grade(x-w/2),grade(x+w/2))+.695
  p.box(color,w,lip+1,z,x,(lip-1)/2,z/2)
  p.box(cream,w+.048,.09,z+.067,x,lip,z/2)
  p.box(0x544635,w-.32,.045,z-.26,x,lip+.053,z/2)
  const n=Math.round(w/1.24)
  for(let j=0;j<n;j++){
    const a=x+w*((j+.5)/n-.5)
    for(let k=0;k<10;k++)p.foliage(k%2?0x719450:0x98b276,a+.39*Math.cos(k*3),lip+.452+.24*Math.sin(k),z-.74+.27*Math.sin(k*3),1.12,1.17,k*2.1,k*.6,k*.3)
  }
}

function timber(p,w,h,grade,d){
  const c=0xe6d8bc,brown=0x48302a
  hip(p,w,d,h-1.32,h+2.151,0x694c40)
  for(const y of [1.56,3.27,4.45,6.71])p.box(brown,w+.14,.144,.15,0,y,.076)
  for(let j=0;j<=7;j++)p.box(brown,.095,5.36,.122,(w-.167)*(j/7-.5),4.073,.061)
  for(let j=0;j<7;j++)for(const s of pair){
    const dx=(w-.167)/7,mid=dx*(j-3)
    p.box(brown,Math.hypot(dx,1.055),.087,.104,mid,3.862,.144,0,s*Math.atan2(1.055,dx))
  }
  for(const s of pair)for(const y of [2.39,5.67])windows(p.local(0,0,.086),s*w*.291,y,w*.354,3,brown,y<3?1.37:1.697)
  p.box(brown,w+.67,.16,.652,0,h-1.36,.21)
  windows(p,0,2.395,1.845,3,brown,1.377)
  garden(p,grade,0,w,3.14,0x815b48)
  for(let i=0;i<6;i++)p.box(0x5a4033,w,.028,.039,0,.063+i*.133,3.148)
  for(let j=0;j<5;j++)p.box(brown,.222,1.056,.26,w*(j/4-.5),.359,3.164)
  p.box(brown,2,.71,1.83,-.93,h-.957,-.952)
  gable(p.local(-.93,0,-.064),2.16,h-.62,.685,c,brown)
  windows(p.local(0,0,-.092),-.93,h-.914,1.673,2,brown,.42)
}

// The tall row has widely different bay and entrance positions. Keep the
// aprons keyed to the same cuts a driver sees in the parking camera.
function blue(p,w,h,grade,d){
  const wall=0x324266,edge=0x63707d,trim=0xf6e6cb
  hip(p,w,d,10.3,h-.41,slate)
  // The long side of the blue house is visible down the shared drive.
  const south=p.local(-w/2,0,-d/2,-Math.PI/2)
  south.panel('clapboard',wall,0,5.16,.018,d,10.32,[0,0,1,3.819],.639)
  for(const y of [4.31,7.987]){
    for(const x of [-3.763,-.555,2.033])glazing(south,x,y,1.149,1.843,trim)
    south.box(trim,d,.148,.217,0,y+1.687,.094)
  }
  cornice(south,d,10.375,trim,edge,true)
  gable(p.local(-1.41,0,.078),7.49,10.46,2.794,wall,trim)
  gable(p.local(3.19,0,-.198),3.83,10.22,1.68,wall,trim)
  windows(p.local(0,0,.21),-1.42,11.386,2.32,2,edge,1.19)
  cornice(p,w,10.48,edge,trim)
  garage(p,-2.45,4.55,grade,edge,4.33)
  windows(p,-2.21,4.253,4.56,3,trim,2.46)
  windows(p,2.61,8.027,2.647,2,trim,2.47)
  posts(p,2.61,6.648,2.872,3.128,trim)
  posts(p,-2.21,2.846,2.934,5.021,trim)
  p.box(0x486074,1.945,.795,.146,3.17,10.931,-.109)
  windows(p.local(0,0,-.152),3.17,10.913,1.674,2,trim,.643)
  p.box(edge,w-2.03,.132,1.143,.925,5.983,.511)
  for(const a of [1.032,4.421])planter(p,grade,a,3.087,2)
  turret(p,-w/2+1.39,1.417,6.122,9.95,wall,trim,0x547a79)
  doorway(p,2.73,2.58,1.89,trim,wood)
  stairs(p,grade,2.76,2.71,2.58,4.35,edge,trim)
  portico(p,2.78,3.21,6.058,trim,edge,2.58)
  for(let i=0;i<14;i++)p.box(trim,.131,.339,1.056,(w-.55)*(i/13-.5),5.776,.51)
  railing(p,w-2.69,.94,6.013,1.074,trim)
  for(let i=0;i<7;i++)p.box(trim,.197,.197,.137,(w-.65)*(i/6-.5),9.844,.057,0,.784)
  p.box(0x518489,1.69,1.451,.14,-.364,8.114,.067)
  p.rod(trim,[-.364,8.114,.132],[-.364,8.114,.216],.554)
  p.rod(wood,[-.364,8.114,.215],[-.364,8.114,.247],.464)
}

function victorian(p,w,h,grade,d,id){
  const [wall,trim,edge]=[
    [0xdccbb7,cream,0x482e27],[0x33456c,cream,0x536472],
    [0x8c7898,0xfeede6,0x705070],[0xc66f62,cream,0x8b483c],
    [0xc5bba4,white,0xa39a82],[0x21555f,cream,0x576b6f],
    [0xecd08d,0xffe7b0,0xb58c5d],[0x9b9786,cream,0x766f66],
    [0x9ea1af,white,0x4b5060]
  ][id]
  const top=[7,10.4,10.36,10.47,10.22,9.89,10.01,9.92,9.91][id]
  p.box(wall,w,top+2.951,d,0,(top-2.951)/2,-d/2)
  p.panel('clapboard',wall,0,top/2,.016,w,top,[0,0,1,top/2.71],.79)
  if(id===0)return timber(p,w,h,grade,d)
  if(id===1)return blue(p,w,h,grade,d)
  hip(p,w,d,top-.163,h,slate)
  cornice(p,w,top,edge,trim,true)
  for(const s of pair)p.box(trim,.144,top,.11,s*(w/2-.148),top/2,.059)
  if(id===8){
    { const f=p,width=w
      for(const y of [4.22,7.809]){
        for(let j=-1;j<2;j++)glazing(f,j*width*.319,y,1.31,2.13,trim)
        f.box(trim,width+.131,.183,.32,0,y+1.51,.125)
      }
      cornice(f,width,top,trim,cream)
      f.box(edge,width,2.86,.115,0,1.21,.048)
    }
    dormer(p,0,10.02,1.12,trim)
    posts(p,0,2.39,3.42,w-.111,trim)
    for(const j of [-1,0,1]){
      const a=j*w*.319
      p.box(trim,1.781,.141,.349,a,8.981,.12)
      p.box(trim,1.778,.145,.319,a,5.42,.147)
    }
    for(const x of [-2.891,.613,4.291])glazing(p.local(0,0,.099),x,1.244,.857,.868,edge)
    for(const x of [-3.818,3.727])p.box(trim,.168,3.281,.233,x,4.166,.151)
    p.box(trim,w+.097,.119,.455,0,2.548,.185)
    garden(p,grade,0,w,3.32,edge)
    for(const s of pair)planter(p,grade,s*w*.34,3.66,8)
    return
  }
  // The two houses above the wide cut have paired stairs at their party wall.
  const dir=id===2?-1:1
  const x=dir*(w/2-1.633),t=-dir*1.411
  const porch=2.549
  doorway(p,x,porch,1.72,trim,wood)
  stairs(p,grade,x,2.012,porch,4.271,edge,trim)
  portico(p,x,2.614,5.796,trim,edge)
  if(id===6||id===7)garden(p,grade,t,3.986,3.987,edge)
  else garage(p,t,3.32,grade,edge,4.269)
  if(id===2||id===3){
    for(const y of [2.779,6.362,9.887])p.box(cream,w+.025,.122,.236,0,y,.067)
    p.box(trim,2.18,.176,.36,x,9.383,.13)
    for(const s of pair){
      const pillar=x+s*.885
      p.box(trim,.114,2.772,.129,pillar,7.818,.073)
      p.box(edge,.265,.242,.223,pillar,9.07,.148)
    }
    bay(p,t,3.921,2.64,10.054,2,wall,trim,0,false,true)
    for(const s of pair){
      const q=p.local(t+.879*s,0,.73)
      q.rod(trim,[0,2.691,0],[0,9.714,0],.081)
      for(const y of [2.813,5.756,6.684,9.474])q.box(edge,.195,.146,.217,0,y,.021)
    }
    gable(p.local(t,0,.32),2.53,10.43,h-10.43,wall,trim)
    arch(p,t,11.035,.384,.429,.44,.144,trim,iron)
    glazing(p.local(0,0,.343),t,10.771,.749,.455,trim)
    arch(p,x,8.499,.04,.531,.52,.117,trim,iron)
    glazing(p,x,7.696,1.059,1.591,trim)
    railing(p,2.44,x,5.923,1.169,trim)
    return
  }
  if(id===4){
    windows(p,t,4.307,4.015,2,trim,2.273)
    for(let j=-1;j<2;j++)windows(p,j*w*.321,8.072,2.299,2,trim,2.208)
    p.box(trim,w+.15,.208,.46,0,6.073,.179)
    posts(p,t,2.871,2.934,4.611,trim)
    planter(p,grade,x-1.428,2.454,7)
    for(let j=0;j<17;j++)p.box(trim,.17,.265,.285,w*(j/17-.47),5.85,.118)
    dormer(p,-.52,10.349,.912,trim)
    return
  }
  if(id===6){
    arch(p,t,4.747,.131,.745,.813,.165,trim,iron)
    glazing(p,t,3.88,1.486,1.71,trim)
    for(const s of pair)glazing(p,t+s*1.297,3.895,.593,1.603,trim)
    bay(p,t,3.798,6.054,9.672,1,wall,trim,0,false,true)
    glazing(p,x,7.93,1.118,1.96,trim)
    dormer(p,t,10.064,1.052,trim)
    return
  }
  const teal=id===5
  if(teal){
    arch(p,t,4.398,.13,.667,.771,.168,trim,iron)
    glazing(p,t,3.743,1.32,1.288,trim)
    for(const s of pair)glazing(p,t+1.096*s,3.686,.431,1.261,trim)
    railing(p,w-.612,0,5.984,1.483,trim)
    p.box(trim,w-.421,.283,1.591,0,5.869,.677)
    bay(p,x,3.176,6.005,9.733,1,wall,trim,0,false,true)
    gable(p.local(x,0,.364),3.18,9.925,1.893,wall,trim)
    arch(p,x,10.494,.417,.507,.625,.113,trim,iron)
    railing(p,2.636,x,9.813,.968,trim)
  }else turret(p,x,1.328,5.98,9.391,wall,trim,edge)
  turret(p,t,1.601,teal?5.963:2.546,9.755,wall,trim,edge)
  turret(p,t,1.438,9.799,11.747,wall,trim,edge,h+1.107)
}

// Grove to Hayes. References: fryanpan 1456847669922019, 1855203308848641,
// 1663672188460295, 29662785449993101, 1771002134163560, 967735502721632,
// 28984528317835197, 1457505893260067. One continuous high-rise facade.
function apartments(p,w,h,grade){
  const seal=0x564c48,tan=0xdccab4,base=6.06,top=h-1.014,rise=(top-base)/5
  for(let y=.17;y<5.7;y+=.46)p.box(0xc7c5c2,w,.018,.047,0,y,.039)
  p.box(seal,w,.157,.306,0,base-.085,.13)
  p.box(cream,w+.17,.279,.67,0,base+.067,.294)
  for(const s of pair){
    for(const x of [5.762,8.59])garage(p,s*x,2.514,grade,0xe4e0dc)
    const x=s*8.561
    arch(p,x,4.611,.034,1.11,.749,.089,white,0x525c62)
    windows(p,x,3.868,2.306,3,white,1.457)
    windows(p,s*2.98,4.244,2.097,2,white,2.042)
    windows(p,s*5.782,4.244,2.401,2,white,2.042)
    for(const bx of [2.587,8.587]){
      const t=s*bx
      bay(p,t,3.382,base+.18,top,5,white,white,0,false,true)
      const q=p.local(t,0,.778)
      for(let k=1;k<5;k++){
        const y=base+.18+k*rise
        q.box(tan,1.25,.69,.043,0,y,.049)
        q.box(0xaa9484,.393,.393,.071,0,y,.079,0,Math.PI/4)
        q.box(white,.274,.274,.043,0,y,.12,0,Math.PI/4)
      }
      gable(q,3.281,top-.142,.649,tan,seal,.852)
    }
    for(let i=0;i<5;i++)windows(p,s*5.644,base+rise*(i+.533),2.208,2,white,1.979)
    fireEscape(p.local(s*5.638,0,.156),0,3.18,6,rise,3.216,0xe4dfd7)
  }
  p.box(seal,3.455,4.39,.233,0,1.577,.149)
  doorway(p.local(0,0,.173),0,.039,2.694,0xbaa390,wood)
  arch(p,0,3.748,.224,1.505,1.497,.239,seal,0xacc2cc)
  for(let i=-5;i<=5;i++){
    const len=2.926*Math.sqrt(1-(i/6)**2)
    if(i>=0)p.box(0xc7c8bf,len,.037,.065,0,3.748+i*.25,.309)
    p.box(0xc7c8bf,.032,len/2,.061,i*.25,3.748+len/4,.312)
  }
  p.rod(seal,[0,4.275,.338],[0,4.275,.43],.302)
  p.rod(0xd3b77c,[0,4.275,.429],[0,4.275,.498],.167)
  for(let j=0;j<31;j++)p.box(seal,.172,.579,1.094,(w-.461)*(j/30-.5),h-.647,.424)
  p.box(0xd9cfbd,w+.219,.205,1.142,0,h-.291,.437)
  p.box(seal,w+.435,.149,1.426,0,h-.114,.51)
}

function flats(p,w,h,grade,d,id){
  const wall=[0xeedcc3,0xa2a8a4,0xb5a384,0xf3efe6,0x918176,0xe7e7e2][id]
  const trim=[white,0xeee8d0,0xe0daca,white,0x433733,white][id]
  p.box(wall,w,h+1.6,d,0,(h-1.6)/2,-d/2)
  p.panel('stucco',wall,0,(h-.92)/2,.016,w,h+.92,[0,0,w/4,h/4],.721)
  if(id===3){
    apartments(p,w,h,grade)
    for(const s of pair){
      const q=p.local(w*s/2,0,-d/2,s*Math.PI/2)
      q.panel('stucco',wall,0,h/2,.016,d,h,[0,0,d/3,h/3],.683)
      for(let j=0;j<3;j++)for(const x of [-1.31,3.41]){
        glazing(q,x,14.279+j*3.126,1.23,1.946,white)
        q.box(0xdcd7d2,1.688,.119,.293,x,15.429+j*3.126,.132)
      }
      q.box(0x8c857b,d,.182,.286,0,h-.172,.058)
    }
    return
  }
  cornice(p,w,h,trim,id===1?iron:white,id!==2)
  if(id===0||id===1){
    p.box(id===0?0xdfc7a6:0x6d777b,w,3.204,.055,0,.724,.025)
    p.box(trim,w,.142,.25,0,2.379,.119)
    const count=id?2:3
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*(id?10.46:5.94)
      bay(p,x,4.313,5.452,h-.467,2,wall,white,0,false,true)
      windows(p,x,3.886,3.273,3,white,1.917)
      if(id)windows(p.local(0,0,.065),x,1.22,3.038,2,trim,1.426)
    }
    const e=id?0:2.96
    if(id)windows(p,0,3.911,2.417,2,white,2.095)
    else garage(p,-4.967,2.773,grade,wood)
    doorway(p,e,.171,2.183,trim,iron)
    p.box(iron,2.768,.147,1.409,e,3.019,.688)
    if(!id)for(const x of [-2.997,2.997])glazing(p,x,3.899,.523,1.09,cream)
    if(!id)glazing(p,5.849,1.268,.882,.62,0x827564,true)
    for(const y of [7.17,10.534])windows(p,e,y,id?2.107:1.414,id?2:1,white,1.981)
    fireEscape(p,e,5.721,2,3.188,2.987,0xd3cdc2)
    return
  }
  if(id===2){
    garage(p,-2.362,2.795,grade,0x544a43)
    garage(p,.764,2.799,grade,cream)
    doorway(p,3.425,grade(3.425)+.114,1.133,cream,trim)
    for(const y of [2.873,5.903]){
      for(const x of [-1.93,1.93])windows(p,x,y+1.382,3.299,3,iron,2.371)
      p.box(wall,w,.149,1.242,0,y,.578)
      railing(p,w-.19,0,y,1.129,white)
    }
    p.box(0xad967e,w,.164,1.461,0,h-.496,.691)
    return
  }
  if(id===4){
    for(const x of [-3.261,-.654])garage(p,x,2.451,grade,0x84766b)
    doorway(p,3.372,.217,1.823,trim,wood)
    arch(p,3.372,3.019,.068,1.065,.512,.181,trim,iron)
    windows(p,-2.875,4.054,3.206,3,trim,1.762)
    windows(p,.854,4.054,2.09,2,trim,1.31)
    bay(p,-1.964,5.361,5.642,h-.491,2,wall,trim,0,false,true)
    windows(p,2.797,7.312,2.446,2,trim)
    windows(p,2.797,10.421,2.446,2,trim)
  }else{
    const e=2.447
    bay(p,-1.972,4.913,.06,h-.357,3,wall,white,0,false,true)
    doorway(p,e,2.176,1.816,white,wood)
    stairs(p,grade,e,2.554,2.176,3.526,white,slate)
    portico(p,e,3.06,5.115,white,white,2.176)
    windows(p,e,7.336,2.88,2,white)
  }
}

// The three cross streets have different slopes. Compute garage thresholds
// against the cross-street profile, not the slope of Scott. At Grove the
// seven garage doors tuck beneath a single unbroken apartment facade.
// Mapillary compassdata 5318025601610310 / 775605087022571, marker_geo1
// 1263312411631157, 1130009515683439 and 1432409268008440.
function returnWall(p,d,end,dir,street,base){
  const at=x=>end+d/2-dir*x
  const grade=x=>street.y(at(x))+.154-base
  const local=x=>(end+d/2-x)*dir
  const q=p.local(0,0,.031)
  if(street.index===43){
    for(let i=0;i<3;i++){
      const x=d*(i-1)/3
      windows(q,x,2.442,4.517,4,wood,1.53)
      windows(q,x,5.432,4.517,4,wood,1.967)
    }
    q.box(wood,d,.305,.35,0,4.078,.119)
    q.box(wood,d,.204,.58,0,6.748,.205)
    for(let i=0;i<14;i++){
      const x=(i-6.5)*d/14
      for(const s of pair)q.box(wood,Math.hypot(1.047,d/14),.103,.122,x,3.771,.09,0,s*Math.atan(1.047*14/d))
      q.box(wood,.133,5.946,.128,x+d/28,3.962,.083)
      const y=grade(x)+1.624
      q.box(0x6c4d42,d/14+.008,y+2.927,.198,x,(y-2.927)/2,.278)
      q.box(wood,d/14+.025,.153,.374,x,y,.221)
    }
    return
  }
  if(street.index===65){
    cornice(q,d,9.48,white,0xdcd8d0,true)
    garage(q,local(124.42),3.433,grade,white,1.25)
    const x=local(128.149)
    for(const y of [1.224,4.155,7.151])windows(q,x,y,3.086,3,white,1.84)
    for(const y of [4.158,7.141])for(const a of [121.419,124.529])glazing(q,local(a),y,1.16,1.742,white)
    for(let i=0;i<10;i++)q.box(0x67676a,.03,1.85,.062,x+(i-4.5)*.31,1.231,.236)
    q.rod(white,[local(133.329),4.353,.034],[local(133.329),4.353,.217],.507)
    q.rod(0x272923,[local(133.329),4.353,.215],[local(133.329),4.353,.277],.344)
    q.box(0xf2efeb,.43,9.461,.37,local(134.601),4.671,.128)
    q.box(0x946456,.741,1.457,.782,local(134.601),9.962,-.564)
    return
  }
  if(dir===-1){
    const gray=0x9ea1af
    q.panel('clapboard',gray,0,5,.017,d,10,[0,0,1,3.691],.739)
    q.panel('clapboard',0x48474e,0,-.071,.056,d,4.684,[0,0,1,1.731],.441)
    for(const y of [2.341,5.987])q.box(white,d,.159,.409,0,y,.144)
    cornice(q,d,9.878,white,cream,true)
    for(const a of [116.88,120.38,123.083,127.63,130.38,134.121])glazing(q,local(a),7.781,1.144,2.067,white)
    for(const a of [117.83,122.19,130.28,134.11]){
      windows(q,local(a),4.207,2.872,3,white,1.771)
      q.box(white,3.149,.13,.433,local(a),5.311,.165)
      glazing(q.local(0,0,.074),local(a),1.16,.888,1.168,gray)
    }
    doorway(q,local(126),grade(local(126))+.167,1.567,white,wood)
    dormer(q,.042,10.081,.997,white)
    return
  }
  cornice(q,d,12.421,white,cream,true)
  const plaster=0xeedcc3
  for(const y of [2.356,5.386,8.601])q.box(cream,d,.137,.326,0,y,.151)
  for(const a of [109.997,112.573,115.15,117.723,120.298,125.72,128.822]){
    const x=local(a)
    garage(q,x,a<122?2.329:2.471,grade,wood,1.425)
  }
  for(const a of [110.488,116.188,128.275,135.812]){
    const x=local(a)
    bay(q,x,3.58,5.374,12.138,2,plaster,white,0,false,true)
    windows(q,x,3.873,2.767,3,white,1.799)
  }
  for(const y of [3.884,7.052,10.333]){
    for(const a of [120.27,124.874,132.221])glazing(q,local(a),y,1.22,1.423,white)
    glazing(q,local(122.502),y-.674,.842,1.337,white,true)
  }
}

export function scottWest(street,block,road){
  const north=block.index===3,row=footprintRow(3,block.index,1)
  // The missing flat between the paired steps and the teal turret fills
  // the ten-metre break in the city row. Keep the actual driveway gap at 34.
  const lots=north?[
    [9.76,20.16,row[0][2]],[20.16,32.05,row[1][2]],
    row[2],row[3],[50.06,60.11,12.21],...row.slice(4)
  ]:row
  const offsets=north?[2.966,3.033,3.183,3.183,3.115,3.096,3.38,3.473,3.227]:
    [.128,.296,.428,.112,.193,2.455]
  for(const [i,[start,end,h]] of lots.entries()){
    const a=i===0?9.76:start,b=i===lots.length-1?93.92:Math.min(end,lots[i+1][0])
    const center=(a+b)/2,w=b-a-.064,set=offsets[i]
    const base=block.y(center)+.154,grade=x=>block.y(center-x)+.154-base
    const p=street.local(-center,base,-set)
    const corner=i===0?1:i===lots.length-1?-1:0
    const [cross,limit]=north?(corner===1?[43,103.18]:[52,113.48]):(corner===1?[52,108.71]:[65,119.26])
    const d=corner?block.x-9.76-set-limit:11.18
    contact(p,grade,0,.166,w+.22,1.629)
    if(north)victorian(p,w,h,grade,d,i)
    else flats(p,w,h,grade,d,i)
    if(corner){
      const side=p.local(corner*w/2,0,-d/2,corner*Math.PI/2)
      returnWall(side,d,limit,corner,road.blocks[cross],base)
    }
  }
  // The access lane slots between the blue and lilac houses. Two pairs
  // of garage doors beneath the white apartments share their aprons.
  const link=(a,b,z,back)=>{
    const y1=block.y(a)+.173,y2=block.y(b)+.173
    street.face('ground',0xafa79b,[-a,y1,z],[-b,y2,z],[-b,y2,back],[-a,y1,back],[0,0,(b-a)/3,(z-back)/3])
  }
  if(north)link(31.927,35.576,1.15,-6.433)
  else{
    link(51.49,56.897,1.294,-.091)
    link(65.53,70.821,1.294,-.091)
  }
  // Place the trees seen in the panoramas on clear pavement between cuts.
  let state=314+block.index*1171
  const random=()=>{state=state*16807%2147483647;return state/2147483647}
  // The short red section at 61 m is occupied by a hydrant.
  for(const [at,height] of north?[[17.78,5.562],[41.88,6.282]]:[[16.03,7.697],[26.751,8.007],[39.491,7.593],[73.382,6.887]]){
    const x=-at,z=2.623
    const level=a=>block.y(-a)+.154
    street.face('ground',0x4c3832,[x-.527,level(x-.527)+.015,z+.569],[x+.527,level(x+.527)+.015,z+.569],[x+.527,level(x+.527)+.015,z-.569],[x-.527,level(x-.527)+.015,z-.569])
    contact(street,level,x,z,2.418,1.65)
    tree(street.local(x,level(x),z),height,random,false,'d',north?7:13)
  }
  if(north){
    const z=-6.38,base=block.y(33.8)
    street.box(wood,3.784,3.07,.162,-33.805,base+1.479,z)
    for(const x of [32.317,35.241])planter(street,a=>block.y(-a)+.154,-x,-2.731,4)
    const r=block.y(83.22)
    street.box(wood,1.04,3.7,.178,-83.26,r+1.707,-4.814)
    for(let j=0;j<18;j++)street.box(0x694e3f,.136,2.976,.072,-35.432+j*.192,base+1.52,z+.106)
  }
}

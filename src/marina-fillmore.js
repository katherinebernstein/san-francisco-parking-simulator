// Fillmore, from Filbert up to Union. The lot edges and median heights
// come from 04-015. Local +x runs uphill on the east side, downhill on
// the west side. Grade the doors individually on this 8% stretch.
// Reference views by marker_geo1, 2026-10-05, Mapillary CC BY-SA 4.0
// 2446778892397435, 1717793266638258, 2360451718140772, 1703605934511876,
// 1703463011422622, 1792697185278575, 1140422665568273, 1185627443991659,
// 1186433080586136, 29786872360949890, 1660127662477663. All lettering,
// interiors and geometry are drawn here. No street imagery is loaded.
import * as T from 'three'
import {canvas} from './shapes.js'
import {contact,planter} from './scenery-garden.js'
import {bay,sash,shingles} from './taylor.js'

const pair=[-1,1],ivory=0xf1ebdd,stone=0xd3cbb9,iron=0x24262a,cream=0xefe0b9,
  wine=0x86303b,oak=0x9d6541,brass=0xbd985d,teal=0x43726a,green=0x31524f,
  ink=0x1f2831,mint=0xc2d3c8,navy=0x294968,scarlet=0xc83943
const lettering={
  shake:'SHAKE SHACK',
  menu:'BURGERS    FROZEN CUSTARD    FRIES    SHAKES    HOT DOGS    CONCRETES',
  bakana:'BAKANA',
  monogram:'B',
  postal:'THE POSTAL CHASE',
  services:'MAIL BOXES    •    PACKING    •    COPIES    •    NOTARY',
  salma:'Salma Team   |   COMPASS',
  harper:'Harper 67',
  salon:'kosa salon',
  bar:'MAUNA LOA',
  agent:'ENGEL & VÖLKERS',
  liquor:'LIQUOR',
  michaelis:'MICHAELIS',
  wine:'WINE  &  SPIRITS',
  3059:'3059',
  3047:'3047',
  3049:'3049',
  3045:'3045',
  spa:'SPA',
  radiance:'RADIANCE',
  hardware:'FREDERICKSEN',
  tools:'HARDWARE',
  filbert:'SPELLBOUND'
}
const words=Object.keys(lettering)

// Interior elevations sit behind the modeled merchandise and glass.
// Keep the parcel cubbies, clothes rails, salon stations and kitchen
// in one texture, with the paint and bottle shelves on the cow atlas.
const shops=['parcels','dresses','salon','grill']
function shopInteriors(){
  const [map,g]=canvas(1024,512)
  const rect=(c,...r)=>{g.fillStyle=c;g.fillRect(...r)}
  shops.forEach((shop,slot)=>{
    g.save()
    g.translate((slot%2)*512,Math.floor(slot/2)*256)
    g.beginPath();g.rect(0,0,512,256);g.clip()
    const palette=['#714438','#685759','#b3a077','#705447']
    rect(palette[slot],0,0,512,256)
    if(shop==='parcels'){
      for(let i=0;i<18;i++)for(let j=0;j<10;j++){
        const x=1+i*18,y=23+j*16
        rect((i+j)%2?'#837a69':'#7c7364',x,y,17,15)
        rect('#292929',x+2,y+6,4,2)
        rect('#e9decb',x+8,y+5,7,4)
      }
      for(let i=0;i<4;i++){
        const y=164-i*35
        rect('#2c3440',338,y-32,181,34)
        for(let j=0;j<4;j++){
          const x=341+j*43,h=18+((i*5+j*7)%13)
          rect((i+j)%4?'#b08a55':'#ac613a',x,y-h,41,h)
          rect('#e9cc98',x+17,y-h,7,9)
          rect('#efe9dd',x+2,y-11,14,9)
        }
      }
      rect('#3a465d',0,180,512,76)
      rect('#a33734',0,180,512,8)
    }else if(shop==='dresses'){
      rect('#302e30',0,40,512,171)
      rect('#b5ac8b',0,47,512,4)
      const colors=['#bd6740','#43635a','#f1ebe0','#5e5e72','#c5a969','#80323d']
      for(let i=0;i<26;i++){
        const x=7+20*i,hem=135+i%4*13
        rect('#c9b36b',x,49,2,17)
        g.fillStyle=colors[(i*5)%6]
        g.beginPath()
        for(const [dx,y] of [[0,61],[13,68],[8,105],[17,hem],[-12,hem],[-7,105],[-14,72]])g.lineTo(x+dx,y)
        g.fill()
        rect('#1e181833',x-5,76,4,hem-77)
      }
    }else if(shop==='salon'){
      for(let j=0;j<5;j++){
        const x=j*104
        rect('#3d3528',x+10,34,80,117)
        rect('#557076',x+15,39,70,107)
        rect('#b9c5b999',x+19,39,16,107)
        rect('#fff8cb',x+8,33,83,5)
        rect('#3b3229',x,150,103,75)
        rect('#d0ab74',x,150,103,6)
        rect('#201d1d',x+18,137,59,44)
        rect('#1d1919',x+42,179,9,34)
      }
    }else{
      rect('#bdb1a1',0,35,512,151)
      for(let i=0;i<26;i++){
        rect('#6b645d',20*i,26,1,155)
        rect('#6b645d',0,28+i*6,512,1)
      }
      rect('#382e27',2,90,508,61)
      for(let i=0;i<5;i++){
        const x=37+i*92
        rect('#272827',x,32,84,53)
        rect('#b7cf73',x+14,37,56,3)
        for(let j=0;j<9;j++)rect('#d2c49b',x+8,45+4*j,48+(7*j)%19,1)
        rect('#edce99',x-11,110,32,5)
        rect('#d7b874',x-11,116,32,2)
        rect('#956040',x-11,119,32,6)
      }
      rect('#754f32',0,151,512,105)
      for(let j=0;j<40;j++)rect('#553a26',j*13,156,3,98)
    }
    for(let i=0;i<5;i++){
      const x=55+i*101,lamp=g.createRadialGradient(x,42,4,x,78,87)
      lamp.addColorStop(0,'#ffcf855c');lamp.addColorStop(1,'#ffb75c00')
      rect(lamp,x-96,0,192,185)
    }
    g.restore()
  })
  return new T.MeshBasicMaterial({map,vertexColors:true})
}

export function fillmoreMaterials(){
  const [map,g]=canvas(1024,words.length*72)
  g.fillStyle='#fff'
  g.textAlign='center'
  g.textBaseline='middle'
  words.forEach((key,i)=>{
    const word=lettering[key]
    const font=['BAKANA','B','Harper 67','MAUNA LOA','LIQUOR'].includes(word)?'bold 68px Georgia':
      key==='postal'?'italic 900 68px Arial':key==='shake'||key==='salon'?'65px Arial':'bold 64px Arial'
    g.font=font
    g.save()
    g.translate(512,i*72+38)
    g.scale(994/g.measureText(word).width,1)
    g.fillText(word,0,0)
    g.restore()
  })
  return {fillmoreType:new T.MeshBasicMaterial({map,alphaTest:.36,vertexColors:true}),
    fillmoreRoom:shopInteriors(),shingles:shingles()}
}
function type(p,key,x,y,z,w,h,tint=ivory){
  const i=words.indexOf(String(key))
  p.panel('fillmoreType',tint,x,y,z,w,h,[0,1-(i+1)/words.length,1,1-i/words.length])
}
function crown(p,w,y,tone=ivory){
  p.box(tone,w,.128,.211,0,y-.32,.057)
  p.box(tone,w,.178,.52,0,y-.075,.176)
  const n=Math.round(w/.61)
  for(let i=0;i<n;i++)p.box(tone,.1,.163,.31,w*((i+.5)/n-.5),y-.223,.138)
}
function pane(p,x,y,w,h,tone=ivory){
  sash(p,x,y,w,h,tone,false,false,true)
  const shade=(Math.floor(Math.abs(p.x+p.z+x*7+y*3))%5)*.133
  if(shade)p.panel('light',0xb3a590,x,y+h*(1-shade)/2,.144,w,h*shade,undefined,.519)
}
function wall(p,w,d,h,color){
  p.box(color,w,h+1.62,d,0,h/2-.81,-d/2)
}
function room(p,w,y,h,z,style=0){
  const i=shops.indexOf(style)
  if(i<0)p.panel('cowRoom',0xf7e6d8,0,y,z,w,h,[style*.25+.003,.004,style*.25+.247,.246],.65)
  else{
    const u=(i%2)/2,v=i<2?.5:0
    p.panel('fillmoreRoom',0xf2d5c2,0,y,z,w,h,[u+.002,v+.003,u+.498,v+.497],.57)
  }
}
function door(p,x,y,tone,w=1.12,number){
  const q=p.local(x,y,0)
  q.box(iron,w+.144,2.64,.105,0,1.24,.072)
  q.box(tone,w,2.36,.118,0,1.17,.105)
  q.panel('light',0x64524b,0,1.66,.171,w-.24,1.065,undefined,.28)
  q.panel('glass',0xb1cdd6,0,1.66,.18,w-.24,1.065)
  q.box(tone,w-.17,.046,.091,0,1.72,.166)
  q.box(tone,.043,1.08,.091,0,1.66,.166)
  q.box(brass,.062,.214,.107,w*.38,1.027,.182)
  for(const s of pair)q.box(cream,.1,2.81,.207,s*(w/2+.1),1.276,.116)
  q.box(cream,w+.36,.108,.233,0,2.62,.125)
  if(number)type(q,number,0,2.479,.145,.44,.174)
}

// A recessed show window. Move the glass, threshold and return jambs
// back together at the entrance. Sills step with the individual panes.
function display(p,w,h,grade,tone,n,entry,style=0){
  const span=w/n
  room(p,w,h/2,h+.51,-1.023,style)
  for(let i=0;i<n;i++){
    const x=span*(i+.5-n/2),y=grade(x),door=i===entry,z=door?-.51:.015
    p.box(tone,.12,h+1,.215,x-span/2+.057,(h-1)/2,0)
    p.box(iron,span,.09,1.134,x,y-.047,-.507)
    p.panel('glass',0x92aec1,x,(h+y)/2,z,span-.11,h-y)
    p.box(tone,span,.085,.131,x,h-.466,z+.038)
    if(door){
      for(const s of pair)p.box(tone,.105,h-y,.644,x+s*(span/2-.063),(h+y)/2,-.224)
      p.box(tone,span,.205,.13,x,y+.098,z)
      p.box(brass,span-.247,.131,.046,x,y+.125,z+.071)
      p.box(tone,span,.102,.09,x,y+2.212,z)
      p.rod(brass,[x+.34,y+.89,z+.093],[x+.34,y+1.38,z+.093],.023)
    }else{
      p.box(tone,span,.935,.18,x,y+.062,.028)
      p.box(tone,span,.073,.266,x,y+.532,.066)
      if(style==='dresses'){
        p.rod(brass,[x,y+.46,-.63],[x,y+1.85,-.63],.018)
        const fabric=[wine,cream,ink][i%3]
        p.rod(fabric,[x,y+.841,-.63],[x,y+1.378,-.63],.281,true)
        p.rod(fabric,[x,y+1.731,-.63],[x,y+1.295,-.63],.216,true)
        p.box(brass,.348,.046,.323,x,y+1.312,-.63)
      }else{
        p.box(oak,span,.069,.47,x,y+.772,-.54)
        if(style==='parcels'){
          p.box(0xaa814f,.573,.378,.341,x,y+1,-.536)
          p.box(ivory,.184,.122,.029,x-.116,y+1.045,-.359)
        }else if(style!=='grill'){
          for(let j=-1;j<2;j++)p.box([wine,cream,green][j+1],.213,.18+.096*((i+j+2)%3),.198,x+j*.295,y+.91,-.536)
        }
      }
      p.rod(iron,[x,h,-.64],[x,h-.5,-.64],.012)
      p.globe(0xffce88,x,h-.563,-.64,.099,.104,.099)
    }
  }
  p.box(tone,.117,h+1,.21,w/2-.055,(h-1)/2,.021)
}

// The former grocery at 3060 is open under both street elevations.
// The dining room is behind the patio, not on the column line.
function restaurant(p,w,d,grade,sideGrade,top){
  const low=grade(-w/2),floor=low+.63,soffit=top-2.46,left=-w/2,right=left+9.83
  const mid=(left+right)/2
  p.box(teal,w,top-soffit,d,0,(top+soffit)/2,-d/2)
  p.box(0x583928,9.83,.11,d,mid,soffit-.05,-d/2)
  p.box(teal,w-10.93,soffit+1.7,d-1.3,right/2+w/4+.55,(soffit-1.7)/2,-(d+1.3)/2)
  const side=p.local(left,0,-d/2,-Math.PI/2)
  for(const [q,width,x] of [[p,w,mid-.206],[side,d,0]]){
    q.box(green,width+.28,.236,.498,0,top-.89,.108)
    q.box(0x55837a,width+.41,.099,.578,0,top-.738,.143)
    q.box(green,width+.24,.091,.305,0,top,-.017)
    type(q,'shake',x+.312,top-1.738,.091,4.94,.98,0xfff9e6)
    type(q,'shake',x+.349,top-1.791,.058,4.94,.98,0x152d2b)
    const icon=q.local(x-2.64,top-1.719,.102)
    for(const s of pair){
      icon.box(0x8dbf52,.457,.042,.061,0,s*.159,0)
      for(let i=0;i<7;i++){
        const edge=k=>[.232*Math.cos(Math.PI*k/7),s*(.158+.147*Math.sin(Math.PI*k/7)),0]
        icon.rod(0x8dbf52,edge(i),edge(i+1),.024)
      }
    }
    icon.box(0x8dbf52,.566,.057,.061,0,0,0)
    if(q===p)type(q,'menu',-.53,top-.388,.03,w-2.19,.42)
    const lamps=Math.round(width/2.61)
    for(let i=0;i<lamps;i++){
      const at=width*((i+.5)/lamps-.5)
      q.rod(iron,[at,top-.107,0],[at,top+.085,.655],.024)
      q.rod(iron,[at,top+.085,.655],[at,top-.072,.634],.104)
      q.globe(0xffeab5,at,top-.072,.631,.081,.043,.081)
    }
  }
  for(const x of [left+.15,right-.12])p.box(teal,.295,soffit+1.32,.286,x,soffit/2-.66,-.125)
  for(const x of [right+.46,right+3.585,w/2-.32])p.box(teal,.793,soffit+1.24,1.339,x,soffit/2-.62,-.659)
  for(const x of [right+2.034,right+5.176]){
    const q=p.local(x,0,0)
    display(q,2.446,soffit-.155,gradeAt=>grade(gradeAt+x),green,2,-1,'grill')
    for(const s of pair){
      q.box(green,2.443,.088,.103,0,top-1.716+s*.408,.047)
      q.box(green,.088,.82,.103,1.181*s,top-1.716,.047)
    }
  }
  p.box(teal,9.84,soffit+1.73,d-6.7,mid,soffit/2-.865,-(d+6.7)/2)
  display(p.local(mid,0,-5.62),9.83,soffit-.055,()=>floor,ink,8,3,'grill')
  display(p.local(right,0,-3.55,-Math.PI/2),4.125,soffit-.054,()=>floor,green,4,1,'grill')
  p.box(teal,1.113,soffit+1.7,d-5.604,right+.548,(soffit-1.7)/2,-(d+5.604)/2)
  p.box(0x806650,9.83,1.55,5.69,mid,floor-.775,-2.866)
  // Rail, steps and the planting at the downhill end of the terrace.
  for(let j=0;j<3;j++)p.box(stone,2.216,.32,.324,left+1.516,low+.011+j*.164,.835-j*.315)
  for(const [q,width,x] of [[p,6.92,mid+1.374],[side,5.517,d/2-2.78]]){
    q.box(green,width,.274,.189,x,floor+.11,0)
    q.box(iron,width,.059,.096,x,floor+1.004,0)
    const n=Math.ceil(width/.23)
    for(let i=0;i<=n;i++)q.box(iron,.032,.856,.032,x+width*(i/n-.5),floor+.581,0)
  }
  for(let i=0;i<4;i++){
    const x=left+1.22+i*2.41
    p.box(oak,.932,.082,1.316,x,floor+.773,-2.37)
    p.box(iron,.143,.761,.144,x,floor+.39,-2.37)
    for(const s of pair){
      p.box(oak,.377,.083,1.347,x+s*.747,floor+.435,-2.37)
      for(const z of [-1.87,-2.857])p.box(iron,.09,.45,.095,x+s*.747,floor+.213,z)
    }
    p.box(iron,.063,.087,5.79,x,soffit-.122,-2.94)
    for(let j=0;j<4;j++){
      const z=-.74-j*1.314
      p.rod(iron,[x,soffit-.117,z],[x,soffit-.655,z],.013)
      p.globe(0xffcc84,x,soffit-.75,z,.127,.12,.127)
    }
  }
  for(let i=0;i<3;i++)planter(p,grade,left+3.47+i*.653,.48,i+3)
  contact(side,sideGrade,0,.1,d,1.44)
}

function clapboard(p,w,from,to,tint){
  const n=Math.ceil((to-from)/.207)
  for(let i=0;i<n;i++)p.box(tint,w,.022,.049,0,from+i*(to-from)/n,.008)
}
function gable(p,w,d,at,peak,tint,trim){
  const half=w/2,slope=peak-at
  for(const s of pair){
    p.face('shingles',tint,[s<0?-half:0,at,.026],[s<0?0:half,at,.026],[0,peak,.026],[0,peak,.026],[0,0,half/3,slope/2.2])
    p.face('stone',iron,[0,peak,.149],[s*half,at,.149],[s*half,at,-d],[0,peak,-d])
    p.box(trim,Math.hypot(half,slope)+.235,.155,.463,s*w/4,(peak+at)/2,.142,0,-s*Math.atan2(slope,half))
  }
}
function panelBay(p,x,w,low,top,floors,body,tone,accent){
  bay(p,x,w,low,top,floors,body,tone,-1,false,true)
  const rise=(top-low)/floors
  for(let i=0;i<floors;i++){
    const y=low+i*rise+.361
    p.box(tone,w*.5,.374,.101,x,y,.776)
    p.box(accent,w*.454,.248,.063,x,y,.81)
  }
}

// Two bay stacks face Fillmore. The taller third one wraps the corner,
// presenting a diagonal face and an attic light towards the intersection.
function bakana(p,w,d,grade,sideGrade,top){
  const h=3.82,eave=top-2.254
  const q=p.local(w/2,0,-d/2,Math.PI/2),slate=0x829394
  p.box(mint,w,eave-h,d,0,(eave+h)/2,-d/2)
  p.box(mint,w,h+1.25,d-1.108,0,(h-1.25)/2,-(d+1.108)/2)
  for(const [r,width] of [[p,w],[q,d]]){
    r.panel('shingles',mint,0,(eave+h)/2,.014,width,eave-h,[0,0,width/3,(eave-h)/2.2])
    r.box(ivory,width,.193,.336,0,h+.016,.092)
    crown(r,width,eave)
    for(const y of [5.947,9.831])pane(r,0,y,1.318,1.861)
  }
  gable(p,w,d,eave,top,mint,ivory)
  pane(p,0,eave+.655,1.238,.884)
  panelBay(p,-3.489,3.039,h,eave-.433,2,mint,ivory,slate)
  panelBay(q,d*.318,2.794,h,eave+.537,2,mint,ivory,slate)
  const corner=p.local(w/2-.241,0,-.241,Math.PI/4)
  panelBay(corner,0,3.062,h,eave,2,mint,ivory,slate)
  panelBay(corner,0,3.074,eave,eave+1.58,1,mint,ivory,slate)
  for(const y of [h,eave-3.937,eave])corner.box(ivory,1.76,.137,.989,0,y,-.046)
  // Plate glass turns the corner into two smaller residential windows.
  q.box(mint,1.127,h+1.45,.136,-d/2+.56,(h-1.45)/2,-.07)
  q.box(slate,d,1.859,.131,0,-.359,.009)
  pane(q,-d*.315,1.827,1.28,1.891)
  pane(q,d*.204,1.685,1.076,.884)
  // 2201 Filbert occupies the last few feet of this return.
  const shop=d*.356
  door(q.local(0,0,.103),shop,sideGrade(shop),0x492f3f,1.348)
  q.box(0x514940,2.37,.528,.484,shop,2.649,.213)
  type(q,'filbert',shop,2.655,.467,1.927,.294)
  for(const s of pair){
    q.rod(iron,[d*.351+s*.821,2.909,0],[d*.351+s*.821,3.21,.399],.024)
    q.rod(iron,[d*.351+s*.821,3.214,.399],[d*.351+s*.821,3.087,.399],.085)
  }
  contact(q,sideGrade,0,.21,d,1.16)
  const shopWidth=w-2.966,cx=1.483,bottom=grade(cx)
  p.box(mint,shopWidth,1.241,1.221,cx,h-.638,-.491)
  display(p.local(cx,0,0),shopWidth,h-1.216,x=>grade(cx+x),slate,6,2,'dresses')
  for(const s of pair)door(p,-3.899+s*.667,grade(-3.899+s*.667),ink,1.053,s===1?3059:null)
  p.box(ivory,.224,h+1,1.267,-w/2+.104,(h-1)/2,-.451)
  const canopy=p.local(cx-shopWidth/12,bottom+2.771,0)
  canopy.box(iron,2.966,.734,1.926,0,0,.931)
  for(const s of pair){
    canopy.box(iron,.046,2.632,.046,1.456*s,-1.615,1.847)
    const cheek=canopy.local(s*1.49,0,.944,s*Math.PI/2)
    type(cheek,'bakana',0,0,0,1.554,.272)
  }
  canopy.rod(ivory,[0,0,1.897],[0,0,1.933],.307)
  canopy.rod(iron,[0,0,1.934],[0,0,1.954],.276)
  type(canopy,'monogram',0,0,1.965,.261,.362)
  for(let j=0;j<8;j++)for(const s of pair){
    const x=cx+shopWidth*((2.063+j*.11)/6-.5)
    for(let k=0;k<5;k++)p.rod(iron,[x,bottom+.017+k*.47,.133],[x+.197*s,bottom+.487+k*.47,.133],.012)
  }
}
function balcony(p,x,y,w,z,tone){
  p.box(tone,w,.084,z,x,y,z/2)
  p.box(tone,w,.052,.055,x,y+.891,z)
  const n=Math.ceil(w/.156)
  for(let j=0;j<=n;j++)p.box(tone,.033,.86,.032,x+w*(j/n-.5),y+.452,z)
  for(const s of pair){
    p.box(tone,.057,.053,z,x+s*w/2,y+.891,z/2)
    p.rod(tone,[x+s*w*.428,y-.62,.083],[x+s*w*.428,y,z-.092],.036)
  }
}
function postalChase(p,w,d,grade,top){
  const body=0x95cec0,blue=0x447e8c,h=3.984,eave=top-1.066
  wall(p.local(0,0,-1.11),w,d-1.11,h,body)
  p.box(body,w,eave-h,d,0,(eave+h)/2,-d/2)
  gable(p,w,d,eave,top+1.164,body,ivory)
  crown(p,w,eave)
  for(const s of pair){
    panelBay(p,s*w*.24,3.298,h,eave-.15,2,body,ivory,blue)
    pane(p,.412*s,eave+.606,.551,.87)
    p.box(wine,w*.469,.187,.159,s*w*.24,h+3.098,.789)
  }
  for(const y of [h+.26,h+3.562,eave]){
    balcony(p,0,y,2.542,1.301,green)
    if(y===eave)continue
    const rise=y===h+.26?3.302:eave-y
    for(const s of pair)p.rod(green,[-.835+s*.27,y,1.382],[.835+s*.27,y+rise,1.382],.037)
    for(let j=1;j<=11;j++)p.box(green,.54,.038,.056,1.67*(j/12-.5),y+rise*j/12,1.379)
  }
  const width=w-1.61
  display(p.local(-.805,0,0),width,2.937,x=>grade(x-.805),navy,5,2,'parcels')
  p.box(blue,1.658,h+1,1.149,w/2-.824,(h-1)/2,-.564)
  door(p,w/2-.82,grade(w/2-.82),navy)
  p.box(body,width,1.132,1.165,-.805,3.474,-.551)
  const fascia=p.local(-.805,3.361,0)
  fascia.box(ivory,width,.999,1.086,0,0,.534)
  for(const s of pair)fascia.box(s>0?scarlet:navy,width,.183,1.11,0,s*.437,.533)
  type(fascia,'postal',0,0,1.091,width-.334,.732,scarlet)
  type(fascia,'services',0,.435,1.111,width-.659,.198)
  for(const s of pair)type(fascia.local(s*width/2,0,.528,s*Math.PI/2),'postal',0,0,.009,1.01,.394,scarlet)
}

function stoop(p,x,w,y,n,tone){
  const step=.255,rise=.175
  for(let i=0;i<n;i++)p.box(tone,w,.312+i*rise,step+.008,x,y+i*rise/2-.111,(n-i-.5)*step)
  for(const s of pair){
    const dx=x+s*(w/2-.064)
    for(const i of [0,n-1])p.rod(iron,[dx,y+i*rise,(n-i-.5)*step],[dx,y+.905+i*rise,(n-i-.5)*step],.024)
    p.rod(iron,[dx,y+.82,n*step],[dx,y+.82+n*rise,0],.031)
  }
  return y+.044+(n-1)*rise
}
function victorian(p,w,d,grade,driveway,h,sign){
  const pale=driveway!=null,wallColor=pale?0xe1e8e2:0xe3bc68,tone=pale?ivory:cream
  const body=p.local(0,0,-1.818),eave=pale?h-1.34:h+.749
  wall(body,w-.408,d-1.818,eave,wallColor)
  clapboard(body,w-.418,2.036,eave-.134,pale?0xbac3bd:0xaf883c)
  const x=pale?1.689:2.307
  const landing=stoop(body,x,1.987,grade(x),pale?11:10,pale?0x777775:0xa34537)
  door(body,x,landing,pale?0x3773a3:oak,1.622,pale?3049:3045)
  if(pale){
    const garageWidth=3.213,base=grade(driveway)
    p.box(0x53555b,w-2.927,3.458,1.8,-1.428,.906,-.956)
    const q=p.local(driveway,base,0)
    q.box(iron,garageWidth+.163,2.539,.074,0,1.138,-.035)
    q.box(0x5e6162,garageWidth,2.383,.085,0,1.189,.005)
    for(let j=0;j<5;j++)q.box(0x413f43,garageWidth,.026,.036,0,.405+j*.393,.052)
    type(q,'3047',0,2.525,.067,.465,.228)
    for(let i=0;i<16;i++){
      const pt=j=>[x+Math.cos(Math.PI*j/16),landing+2.171+Math.sin(Math.PI*j/16),.202]
      body.rod(ivory,pt(i),pt(i+1),.124)
    }
    gable(body,w-.359,d-1.818,eave,h+.531,wallColor,ivory)
    pane(body,0,eave+.53,1.473,.522)
    p.box(0x55555a,.29,3.806,2.017,w/2-.219,.925,-.997)
  }else{
    crown(body,w-.263,eave)
    const width=w-2.887,dx=-1.342
    p.box(0x633622,width,2.952,.683,dx,1.016,-1.469)
    display(p.local(dx,0,0),width,2.486,t=>grade(dx+t),cream,4,1,2)
    p.box(0x895043,width,.565,1.998,dx,2.687,-.818)
    sign(p,'Paint',dx,2.681,.193,width-.112,.485)
    for(const s of pair)p.box(cream,.15,3.286,1.928,dx+s*(width/2-.062),.921,-.877)
    for(const s of pair)body.box(tone,.155,2.83,.313,x+s*.95,landing+1.375,.193)
  }
  const bayX=pale?-1.482:-1.31
  panelBay(body,bayX,3.536,2.586,eave-.216,2,wallColor,tone,pale?0xd8dad7:0xcfa04f)
  pane(body,x,eave-1.937,1.043,2.057,tone)
  if(!pale)for(const y of [5.754,eave-.671])gable(body.local(bayX,0,.84),2.069,.447,y,y+.676,0x76492b,cream)
}

// The two halves of Fredericksen's fascia share one datum. Above it
// the rooflines diverge. A fan pediment faces the paint department and
// a projecting shop sign hangs from the taller fire-escape building.
export function hardwareDetails(p,w,top,level,grade,annex){
  if(annex){
    const x=-w*.422
    const blade=p.local(x,level+.738,1.142)
    blade.box(ivory,.193,.941,1.987,0,0,0)
    for(const s of pair){
      blade.box(iron,.246,.056,2.057,0,s*.462,0)
      blade.rod(iron,[0,s*.31,-1.155],[0,s*.31,-.902],.039)
      const face=blade.local(.103*s,0,0,s*Math.PI/2)
      type(face,'hardware',0,.121,.005,1.793,.289,iron)
      type(face,'tools',0,-.133,.005,1.372,.266,iron)
    }
    const table=p.local(-w*.229,grade(-w*.229),.503)
    table.box(oak,1.836,.123,.665,0,.793,0)
    for(const s of pair)table.box(iron,.055,1.226,.054,s*.669,.41,0,0,s*.76)
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.274
      table.rod(i%2?wine:navy,[x,.852,0],[x,1.151,0],.126)
      table.rod(cream,[x,.93,0],[x,1.076,0],.127)
    }
    return
  }
  const q=p.local(-w*.153,top-.082,.907)
  gable(q,w*.611,1.147,0,1.584,0xccb487,cream)
  q.box(cream,w*.611,.132,.345,0,0,.145)
  q.rod(wine,[0,.537,.031],[0,.537,.166],.42)
  for(let j=0;j<=10;j++){
    const t=j*Math.PI/10
    q.rod(brass,[0,.42,.182],[.496*Math.cos(t),.42+.524*Math.sin(t),.182],.024)
  }
}

// The mid-block stores have full apartments over a narrower shop and
// one or two separate residential entrances.
function shopShell(p,w,d,h,at,tint){
  wall(p.local(0,0,-1.125),w,d-1.125,at,tint)
  p.box(tint,w,h-at,d,0,(h+at)/2,-d/2)
  for(const s of pair)p.box(tint,.085,at+1,1.161,s*(w/2-.049),(at-1)/2,-.562)
}
function salma(p,w,d,h,grade){
  const wallColor=0xd6d0c6,brown=0x56473e
  shopShell(p,w,d,h,3.144,wallColor)
  clapboard(p,w,3.885,h,0xb1a99b)
  panelBay(p,1.316,3.467,3.658,h,1,wallColor,ivory,stone)
  pane(p,-1.954,5.37,1.244,2.096)
  crown(p,w,h)
  display(p,w-2.168,3.167,grade,brown,4,0,3)
  for(const s of pair){
    const x=s*(w/2-.573)
    p.box(brown,1.157,3.897,1.131,x,1.327,-.554)
    door(p,x,grade(x),0x473631,.895)
  }
  p.box(brown,w,.815,.304,0,3.442,.079)
  p.box(iron,w-1.984,.831,.344,0,3.405,.204)
  type(p,'salma',0,3.409,.397,w-2.273,.448)
}
function harper(p,w,d,h,grade){
  const body=0xb3ad9d,pink=0xe32e63
  shopShell(p,w,d,h,3.192,body)
  clapboard(p,w,3.761,h,0x999381)
  for(const s of pair){
    const x=s*w*.254
    panelBay(p,x,3.257,3.649,h-.298,2,body,stone,body)
    p.box(body,1.522,.478,.92,x,h-.076,.412)
    p.box(iron,1.637,.079,1,x,h+.154,.44)
  }
  const width=w-3.073,x=-1.536
  p.box(ivory,width,1.219,.143,x,3.091,.054)
  for(let j=0;j<14;j++)for(const y of [2.787,3.441]){
    const dx=x+width*((j+.5)/14-.5)
    p.rod(iron,[dx,y,.114],[dx,y,.145],.112)
  }
  p.box(body,3.113,4.614,1.265,width/2,1.161,-.601)
  for(const s of pair)door(p,width/2+s*.691,grade(width/2+s*.691),ink)
  const q=p.local(x,0,0)
  display(q,width,2.544,dx=>grade(x+dx),ivory,4,3,2)
  for(let j=0;j<24;j++)q.box(j%2?0x9a6a73:0xc88d9b,.195,1.938,.08,width*(-.485+j*.031),1.253,-.193)
  const dx=width*.375
  q.box(pink,width/4-.238,2.296,.153,dx,grade(x+dx)+1.158,-.351)
  q.box(0x853348,width/4-.509,1.082,.046,dx,grade(x+dx)+1.62,-.258)
  q.box(0x25513b,2.72,.413,.194,-.687,2.308,.148)
  type(q,'harper',-.677,2.316,.256,2.133,.382)
  q.rod(pink,[-1.919,2.31,.235],[-1.919,2.31,.26],.199)
}
function salon(p,w,d,h,grade){
  const trim=0x363537
  shopShell(p,w,d,h,3.118,ivory)
  display(p,w-.094,3.144,grade,ivory,7,1,'salon')
  clapboard(p,w,3.338,h,0xccc7bc)
  for(const s of pair){
    for(let i=0;i<3;i++)pane(p,s*(.935+i*1.307),4.981,.975,1.873,trim)
    p.box(ivory,2.936,3.95,.964,s*2.816,h-1.873,.458)
    const q=p.local(s*2.816,0,.956)
    for(const dx of pair)pane(q,dx*.629,h-1.858,1.034,2.274,trim)
    crown(q,3.077,h+.273)
    pane(p,.655*s,h-1.859,.921,2.241,trim)
  }
  balcony(p,0,h-3.107,2.874,1.081,stone)
  p.box(0x392b23,w*.464,.643,.276,0,3.177,.104)
  type(p,'salon',0,3.17,.252,w*.427,.564,cream)
  const x=-w*.411
  for(let i=0;i<8;i++)p.rod([ivory,navy,ivory,scarlet][i%4],[x,1.42+i*.113,.136],[x,1.533+i*.113,.136],.085)
}
function creamFlats(p,w,d,h,grade){
  const tint=0xe4d6bc,umber=0x6d4434
  shopShell(p,w,d,h,3.152,tint)
  display(p.local(-1.395,0,0),w-2.883,3.191,x=>grade(x-1.395),umber,4,3,2)
  p.box(umber,2.851,4.196,1.238,w/2-1.426,1.074,-.571)
  for(const s of pair){
    door(p,w/2-1.442+s*.622,grade(w/2-1.442+s*.622),ink,.93)
    const x=s*1.87
    const q=p.local(x,0,.597)
    p.box(tint,3.599,h-3.188,.656,x,(h+3.188)/2,.256)
    for(const y of [4.823,8.154])for(let j=-1;j<=1;j++)pane(q,j*.997,y,j?.701:1.012,1.936,umber)
    for(const y of [3.242,6.103,6.421,h-.182])q.box(umber,3.67,.132,.414,0,y,.075)
  }
}

// Union end. The liquor store's corner sign is perpendicular to the
// sidewalk. The actual shop has windows on Union, with a long side wall
// and a stepped parapet facing Fillmore.
function michaelis(p,w,d,h,grade,sideGrade){
  const body=0xe4c698,lip=0xd7b683,band=0xab2b36
  const q=p.local(w/2,0,-d/2,Math.PI/2),top=h-.182
  const corner=w/2-3.198
  p.box(body,w,top-4.416,d,0,(top+4.416)/2,-d/2)
  p.box(body,w-1.195,6.108,d,-.5975,1.368,-d/2)
  p.box(body,1.202,.607,d,w/2-.594,4.18,-d/2)
  p.box(body,.139,6.108,1.177,w/2-.068,1.368,-d+.607)
  display(q,d-.101,3.921,sideGrade,0x73322b,7,1)
  p.box(body,w-3.101,5.961,.134,-1.55,1.52,.009)
  p.box(body,3.297,.794,.213,corner+1.564,.391,-.102)
  room(p.local(w/2-1.561,0,0),2.725,2.371,3.154,.032,0)
  p.panel('glass',0xadc8ca,w/2-1.561,2.34,.059,2.669,2.98)
  for(let i=0;i<4;i++)p.box(0x712637,.081,3.094,.152,corner+.268+i*.875,2.37,.09)
  for(const [r,width,x] of [[p,3.375,corner+1.58],[q,d,0]]){
    r.box(band,width,.135,1.168,x,4.103,.482,.39)
    r.box(band,width,.302,.086,x,3.736,1.005)
  }
  type(q,'michaelis',0,3.742,1.06,3.053,.304)
  p.box(wine,.157,1.037,2.834,w/2-.409,5.194,1.349)
  for(const s of pair){
    const blade=p.local(w/2-.409+s*.081,5.194,1.349,s*Math.PI/2)
    type(blade,'liquor',0,0,.009,2.636,.916,0xffdc85)
    blade.box(brass,2.838,.041,.055,0,.502*s,0)
  }
  for(const [r,width] of [[p,w],[q,d]]){
    r.box(lip,width,.179,.201,0,top-.491,.017)
    r.box(cream,width,.096,.311,0,top,.062)
    r.box(lip,width,.174,.159,0,4.792,.064)
  }
  for(const x of [.687,2.128,5.088,7.515])pane(p,x,6.511,1.028,2.733,cream)
  for(const x of [-2.761,-1.508,1.212,3.305])pane(q,x,6.52,.846,2.497,cream)
  const oriel=p.local(-3.958,0,.742)
  p.box(body,3.357,5.914,.844,-3.958,top-2.479,.317)
  oriel.box(body,1.498,.468,.529,0,top+.559,-.234)
  for(const s of pair){
    pane(oriel,.698*s,6.422,1.03,2.791,cream)
    oriel.rod(lip,[s*.918,3.739,-.724],[s*.918,4.511,.009],.139)
  }
  oriel.box(lip,3.468,.179,.287,0,4.559,.042)
  p.box(0x405058,6.067,2.73,.098,.126,2.121,.097)
  p.panel('light',0x98c7d4,.126,2.132,.156,5.914,2.579,undefined,.588)
  // Painted skyline in the long advertisement frame.
  for(let j=0;j<23;j++){
    const height=.39+Math.sin(j*4.68)*.167+(j===13?.645:0)
    p.box(j%3?0x365961:0x63786a,.259,height,.052,j*.255-2.698,.905+height/2,.166)
  }
  type(p,'wine',-.833,2.574,.195,3.197,.713,ink)
  contact(q,sideGrade,0,.224,d,1.39)
}

function emeraldSteps(p,w,d,h,grade){
  const body=0xe4c9af
  const q=p.local(0,0,-1.591)
  wall(q,w,d-1.591,h,body)
  p.box(body,w,h-4.157,1.62,0,(h+4.157)/2,-.788)
  for(const s of pair){
    const x=s*1.854
    panelBay(p,x,3.437,4.202,h-.348,2,body,ivory,0xe2b897)
    const canopy=p.local(x,0,.809)
    gable(canopy,2.253,.263,7.187,7.677,body,ivory)
    for(let i=0;i<9;i++)canopy.box(ivory,.067,.353,.094,(i-4)*.198,4.55,.054)
  }
  const landing=stoop(q,-1.745,3.096,grade(-1.745),8,0x11774a)
  for(const s of pair)door(q,-1.777+s*.649,landing,oak,1.042)
  for(const x of [-w/2+.215,.066,w/2-.215]){
    p.box(ivory,.298,5.02,.315,x,1.665,-.115)
    p.box(0x745f57,.427,1.988,.45,x,.232,-.11)
  }
  p.box(0x644e43,3.415,2.164,1.417,1.853,.195,-.823)
  room(p.local(1.805,0,0),3.234,2.615,2.864,-.37,1)
  p.panel('glass',0x8da8bb,1.805,2.635,.021,3.271,2.908)
  for(const s of pair)p.box(ivory,4.162,.184,.173,1.796,2.631,.084,0,s*.714)
  crown(p,w,h)
}
function blueHouse(p,w,d,h,grade){
  const blue=0x405966,slate=0x354655,eave=h-1.664
  shopShell(p,w,d,eave,3.18,blue)
  display(p,w-.105,3.179,grade,blue,5,0,'salon')
  for(const s of pair){
    const x=s*1.739
    p.box(blue,2.373,eave-3.71,1.058,x,(eave+3.71)/2,.421)
    const q=p.local(x,0,.974)
    pane(q,0,5.833,1.499,2.107,slate)
    for(const z of pair)pane(q.local(z*1.213,0,-.482,z*Math.PI/2),0,5.833,.559,2.082,slate)
    q.box(slate,2.661,.124,1.246,0,eave-.224,-.469)
  }
  p.box(blue,w,.462,.222,0,3.332,.071)
  p.box(blue,.099,.787,.857,2.963,2.833,.502)
  for(const s of pair){
    const q=p.local(2.963+s*.057,2.833,.502,s*Math.PI/2)
    type(q,'spa',0,.099,.007,.477,.263)
    type(q,'radiance',0,-.115,.007,.744,.144)
  }
  crown(p,w,eave,slate)
}
function maunaLoa(p,w,d,h,grade){
  const wood=0xcb853a,wall=0x755349
  shopShell(p,w,d,h,3.181,wall)
  display(p.local(.832,0,0),w-1.748,2.767,x=>grade(x+.832),wood,4,0)
  p.box(wall,1.734,4.149,1.127,-w/2+.824,1.111,-.555)
  door(p,-w/2+.86,grade(-w/2+.86),0x633c2a)
  p.box(wood,w-1.654,.692,1.34,.781,3.01,-.546)
  type(p,'bar',.811,3.019,.151,3.813,.438,0x391d12)
  for(let i=0;i<20;i++)p.box(0xaf6b2e,.036,.913,.058,.583+i*.142,.051,.137)
  for(const s of pair){
    p.box(wall,2.423,h-3.741,.992,s*2.326,(h+3.741)/2,.456)
    const q=p.local(s*2.326,0,.966)
    for(const y of [5.779,9.458]){
      pane(q,0,y,1.669,2.238,0xb69b85)
      pane(q.local(-s*1.234,0,-.52,-s*Math.PI/2),0,y,.588,1.719,stone)
    }
    p.box(0x8e674f,2.552,.139,1.056,s*2.326,h,.451)
  }
  for(const y of [5.779,9.458])pane(p,0,y,1.24,1.91,0xc2a598)
  for(const y of [4.052,7.625]){
    p.rod(brass,[0,y,.039],[0,y,.139],.19)
    p.rod(cream,[0,y,.13],[0,y,.15],.129)
  }
  const blade=p.local(-1.237,3.596,0)
  blade.box(0x3c2723,.183,.591,2.271,0,0,1.092)
  for(const s of pair){
    type(blade.local(s*.105,0,1.159,s*Math.PI/2),'bar',0,0,.001,2.022,.446,0xff825a)
    blade.box(brass,.236,.066,2.323,0,s*.26,1.092)
  }
  crown(p,w,h,cream)
}

// The rose and cream corner above Mauna Loa has box bays on both
// street elevations and a separate pink door on the Fillmore side.
function unionCorner(p,w,d,h,grade,sideGrade){
  const rose=0xc9aaa4,band=0x8e4b48,head=3.649
  const side=p.local(-w/2,0,-d/2,-Math.PI/2)
  p.box(rose,w,h-head,d,0,(h+head)/2,-d/2)
  p.box(rose,w-1.151,head+1.57,d-1.151,.5755,(head-1.57)/2,-(d+1.151)/2)
  for(const [q,width,ground] of [[p,w,grade],[side,d,sideGrade]]){
    for(const x of [-width*.321,width*.045,width*.336]){
      const b=q.local(x,0,.826)
      q.box(rose,2.708,h-head-.526,.883,x,(h+head)/2-.141,.369)
      for(const s of pair){
        pane(b,s*.553,6.281,.878,2.107,cream)
        b.box(band,2.721,.188,.154,0,6.267+s*1.552,.058)
        pane(b.local(1.379*s,0,-.442,s*Math.PI/2),0,6.264,.468,2.078,cream)
      }
      for(const y of [4.44,4.923,7.612,8.102])b.box(cream,2.849,.118,.236,0,y,.083)
      for(let j=-4;j<=4;j++)b.box(cream,.102,.197,.139,.267*j,7.471,.119)
    }
    crown(q,width,h,cream)
    q.box(cream,width,.129,.309,0,head,.107)
    const front=q===p,at=front?-width*.274:0,span=front?width*.443:width
    display(q.local(at,0,0),span,head,dx=>ground(dx+at),ivory,front?4:7,front?-1:3,3)
    q.box(cream,span,.105,1.592,at,3.253,.702,.496)
    q.box(cream,span,.314,.078,at,2.746,1.382)
    type(q,'agent',at,2.756,1.431,4.134,.356,iron)
    contact(q,ground,0,.389,width,1.642)
  }
  p.box(rose,1.973,head+1.93,1.315,.351,(head-1.93)/2,-.576)
  door(p,.351,grade(.351),0xa32855)
  display(p.local(3.528,0,0),4.381,head,x=>grade(x+3.528),0x60433e,3,2,1)
}

export function fillmoreStreet(lot,ctx,sign){
  const {block,side,center,width:w,depth:d,driveway,height:h,corner}=ctx
  if(!lot||ctx.id!==4||block.index!==15||block.name!=='Fillmore')return false
  const west=side===1
  // Only the one garage at 3047 is modeled. A future driveway survey
  // should fall through to the district garage on any other parcel.
  if(driveway!=null&&!(west&&center>=28.34&&center<35.73))return false
  if(!corner&&(west?center<20.57||center>=82.225:center<26.7||center>=76.31))return false
  // Keep the hardware shop, its annex and the two storefronts
  // opposite on their original 04-015 profiles.
  if(west?center>=43.74&&center<58.89:center>=42.57&&center<59.49)return false
  const base=ctx.grade(0),p=lot.local(0,base,0),grade=x=>ctx.grade(x)-base
  const sideGrade=x=>corner.grade(x)-base
  if(west){
    if(center<20.57)bakana(p,w,d,grade,sideGrade,h)
    else if(center<28.34)postalChase(p,w,d,grade,h)
    else if(center<43.74)victorian(p,w,d,grade,driveway,h??9.75,sign)
    else if(center<67.2)emeraldSteps(p,w,d,h,grade)
    else if(center<74.83)blueHouse(p,w,d,h,grade)
    else if(center<82.225)maunaLoa(p,w,d,h,grade)
    else unionCorner(p,w,d,h,grade,sideGrade)
  }else if(center<26.7)restaurant(p,w,d,grade,sideGrade,h)
  else if(center<33.57)salma(p,w,d,h,grade)
  else if(center<42.57)harper(p,w,d,h,grade)
  else if(center<67.195)creamFlats(p,w,d,h,grade)
  else if(center<76.31)salon(p,w,d,h,grade)
  else michaelis(p,w,d,h,grade,sideGrade)
  contact(p,grade,0,.136,w,1.645)
  return true
}

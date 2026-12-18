import {bay as daylightBay,sash as daylightSash} from './taylor.js'

// Southwest corner of Guerrero and 22nd. The turret, bays, storefront
// widths and metal escape follow the two street-facing elevations.
const plaster=0xe6cfad,wood=0x815a43,mahogany=0x592f2a,metal=0xa89170
const dark=0x322925,sash=0x563733,cream=0xffe8be,brass=0xb58f58
const pair=[-1,1],pi=Math.PI

function sashWindow(p,x,y,z,w,h){
  p.box(wood,w+.15,h+.19,.10,x,y,z)
  p.box(0x30292a,w,h,.08,x,y,z+.05)
  const u=(y>8?.5:0)+(w>.98?0:.25),v=y>8?.733:.471
  p.panel('mission',0xb9a497,x,y,z+.099,w-.079,h-.09,[u+.095,v,u+.153,v+.108])
  p.panel('glass',0xb1c6ce,x,y,z+.112,w-.08,h-.09)
  p.box(sash,w,.052,.07,x,y+h*.214,z+.115)
  for(const side of pair)p.box(sash,.033,h*.28,.06,x+side*w*.214,y+h*.356,z+.116)
  p.box(mahogany,w+.19,.085,.21,x,y-h/2-.049,z+.073)
}

function bay(p,x,base,h,width,ornate){
  const mid=(base+h)/2,trim=ornate?wood:plaster
  const w=width*.67,r=(width-w)/2,d=.64
  p.box(plaster,w,h-base,d,x,mid,d/2)
  for(const s of pair){
    const a=p.local(x+s*(w+r)/2,0,d/2,s*Math.atan2(d,r))
    const len=Math.hypot(r,d)
    a.box(trim,len,h-base,.097,0,mid,-.02)
    for(const y of [base+1.68,h-1.57])sashWindow(a,0,y,.035,len*.67,2.14)
    for(const y of [base,mid,h])a.box(wood,len+.11,.142,.19,0,y,.03)
    p.box(trim,.14,h-base,.15,x+s*w/2,mid,d)
  }
  for(const y of [base+1.68,h-1.57])sashWindow(p,x,y,d+.01,w-.24,2.14)
  for(const y of [base,mid,h])p.box(wood,w+.13,.14,.197,x,y,d)
  if(ornate)for(const s of pair)p.rod(wood,[x-w*.41,mid+s*.38,d+.048],[x+w*.41,mid-s*.38,d+.048],.064)
}

function tower(p,h){
  const n=12,r=1.24,base=4.08,w=2*r*Math.tan(pi/n)
  for(let i=0;i<n;i++){
    const a=i*2*pi/n,face=p.local(Math.sin(a)*r,0,Math.cos(a)*r,a)
    face.box(plaster,w+.044,h-base,.179,0,(h+base)/2,-.089)
    for(const y of [base,base+.26,7.75,8.69,h-.45,h])face.box(wood,w+.096,.156,.178,0,y,.018)
    face.box(wood,.079,h-base,.13,-w/2,(h+base)/2,.01)
    if(i<=5||i===11){
      for(const y of [6,10.07])sashWindow(face,0,y,.02,w-.18,2.27)
      for(const s of pair)face.rod(wood,[-w*.45,8.22+s*.404,.068],[w*.45,8.22-s*.404,.068],.038)
    }
    const cap=w*.578
    face.face('stone',i%2?0x925737:0x9e5c3b,[-cap,h+.096,.18],[cap,h+.096,.18],[.012,h+1.86,-r],[-.012,h+1.86,-r])
    face.box(dark,w+.13,.114,.24,0,h+.04,.076)
  }
  p.rod(brass,[0,h+1.77,0],[0,h+2.22,0],.047)
  p.globe(brass,0,h+2.16,0,.094,.1,.094)
}

function escape(p){
  for(const y of [4.91,8.49]){
    p.box(metal,2.22,.078,1.03,0,y,.55)
    for(const offset of [.13,.87])p.box(metal,2.21,.047,.047,0,y+offset,1.05)
    for(let i=-6;i<=6;i++)p.rod(metal,[i*.178,y,1.05],[i*.178,y+.87,1.05],.018)
    for(const s of pair){
      p.rod(metal,[1.07*s,y+.87,.01],[1.07*s,y+.87,1.05],.027)
      p.rod(metal,[s*.89,y-.62,0],[s*.89,y,1.01],.028)
    }
  }
  for(const x of [-.29,.29])p.rod(metal,[x,4.91,1.08],[x,11.77,1.08],.025)
  for(let i=0;i<23;i++)p.box(metal,.61,.022,.053,0,5.12+i*.295,1.08)
}

function storefront(p,w,style,door,label){
  const salon=style==='salon',n=salon?3:5,tone=salon?0x34574f:0xb48061
  p.panel('room',salon?0x9b9690:0xc0aea2,0,1.64,-1.22,w,3.19,
    salon?[.01,.532,.42,.663]:style?[.127,.584,.864,.737]:[.188,.318,.814,.469],.52)
  p.box(dark,w,.07,1.33,0,.026,-.585)
  p.box(wood,w,.09,1.33,0,2.82,-.585)
  p.box(0x313635,w,.97,.125,0,3.44,.007)
  for(let i=0;i<n;i++){
    const span=w/n,x=(i+.5)*span-w/2,entry=i===door
    const y=entry?1.39:1.72,h=entry?2.76:2.05
    const z=entry?-.38:.036
    p.panel('glass',0xadb3af,x,y,z,span-.14,h-.02)
    p.box(wood,.085,3.84,.122,x-span/2,1.95,.049)
    p.box(wood,span,.064,.064,x,3.39,.075)
    if(entry){
      for(const s of pair)p.box(wood,.124,2.82,.505,x+s*(span/2-.057),1.41,-.182)
      p.box(dark,span-.11,.18,.08,x,.095,z)
      p.rod(brass,[x+.39,1.04,z+.1],[x+.39,1.6,z+.1],.027)
    }else{
      p.box(tone,span,1.03,.183,x,.137,-.098)
      p.box(cream,span-.09,.064,.216,x,.67,.004)
      p.box(0x935a39,span-.18,.067,.48,x,.946,-.602)
      p.rod(dark,[x,2.82,-.45],[x,2.27,-.45],.012)
      p.globe(0xf9c587,x,2.22,-.45,.101,.12,.101)
      p.box(0xa0664a,.188,.173,.183,x+.11,1.055,-.54)
      for(const s of pair)p.globe(0x516342,x+.11+s*.06,1.22,-.54,.087,.145,.095)
    }
  }
  const cloth=salon?0x3b3832:0x695c50
  p.box(cloth,w,.072,1.29,0,2.97,.605,.335)
  p.box(cloth,w,.284,.051,0,2.65,1.20)
  if(style)label(p,style,0,2.655,1.23,salon?w*.94:3.27,.26)
}

function cafeTable(p){
  p.rod(wood,[0,.725,0],[0,.78,0],.373)
  for(const s of pair){
    p.rod(dark,[-s*.257,.01,0],[s*.257,.741,0],.027)
    p.box(wood,.362,.052,.393,s*.59,.433,0)
    for(const z of [-.152,.152]){
      p.rod(wood,[s*.41,.01,z],[s*.786,.94,z],.021)
      p.rod(wood,[s*.79,.01,z],[s*.394,.462,z],.021)
    }
    p.box(wood,.055,.179,.387,s*.746,.834,0)
  }
}

export function plainJane(lot,{width:w,depth:d,grade,height},label){
  const base=grade(0),h=height||11.44,p=lot.local(0,base,0)
  const edge=w/2
  p.box(plaster,w,h-3.92,d,0,(h+3.92)/2,-d/2)
  p.box(plaster,w-1.4,4.48,d-1.4,-.685,1.678,-d/2-.685)
  const north=p.local(edge,0,-d/2,pi/2)
  storefront(p.local(edge-5,0,0),10,'plainJane',4,label)
  storefront(p.local(-edge+2.21,0,0),4.42,'salon',2,label)
  storefront(north,d,'',0,label)
  const entry=-edge+6.22
  p.box(0xf1e2c4,3.63,4.12,.155,entry,1.835,.01)
  p.box(0x5f5045,1.07,2.61,.11,entry,1.24,.115)
  for(const s of pair)for(let i=0;i<5;i++)p.box(0xa39b8c,1.04,.276,.085,entry+s*1.184,1.18+i*.31,.113)
  for(const [front,width] of [[p,w],[north,d]]){
    front.panel('stone',plaster,0,(h+3.92)/2,.008,width,h-3.92,[0,0,width/4,2])
    for(const y of [3.94,4.09,h-.22,h])front.box(y===h?wood:0x966f53,width,.123,.226,0,y,.038)
  }
  for(const x of [-edge+1.62,-2.38,2.38])bay(p,x,4.16,h-.22,3.03,x<-5)
  for(const x of [-5.21,0,5.15])for(const y of [6.04,9.58])sashWindow(p,x,y,.045,x===0?1.12:.58,1.94)
  for(const x of [-.43,d/2-1.65])bay(north,x,4.16,h-.22,2.83,true)
  escape(p)
  tower(p.local(edge-.484,0,-.477),h+.38)
  for(const x of [.86,3.35])cafeTable(p.local(x,grade(x)-base,1.038))
}

// The long elevations on the east side north of 23rd and the west side
// south of it each occupy a single surveyed building, not several shops.
export function guerreroPlan(plan,index,side){
  if(!plan)return plan
  if(index===46&&side===-1&&plan.some(l=>l.a===42.72)){
    return [...plan.filter(l=>l.b<=42.72),{a:42.72,b:plan.at(-1).b}]
  }
  if(index===47&&side===1&&plan.some(l=>l.b===34.8)){
    return [{a:plan[0].a,b:34.8},...plan.filter(l=>l.a>=34.8)]
  }
  return plan
}

function cornice(p,w,h,paint,trim){
  for(const [y,thickness,d] of [[4.18,.195,.341],[h-.42,.134,.258],[h-.13,.211,.486],[h,.09,.56]]){
    p.box(trim,w+.092,thickness,d,0,y,d*.33)
  }
  const n=Math.round(w/.692)
  for(let j=0;j<n;j++)p.box(paint,.135,.25,.257,w*((j+.5)/n-.5),h-.284,.216)
}

function shopBay(p,x,w,paint,entry=false){
  p.box(0x233032,w,3.42,.19,x,1.802,.099)
  p.box(paint,w,.531,.21,x,.211,.135)
  for(const s of pair)p.box(paint,.134,3.69,.266,x+s*(w-.08)/2,1.777,.123)
  p.panel('mission',0xaaa4a4,x,1.793,.208,w-.234,2.32,[.306,.096,.453,.267],.62)
  for(let j=1;j<5;j++)p.box(paint,.034,.49,.095,x+w*(j/5-.5),3.21,.229)
  p.panel('light',0xc9b48b,x,2.766,.219,w*.727,.042)
  p.panel('glass',0xb2c7be,x,1.983,.241,w-.243,2.803)
  p.box(paint,w,.075,.092,x,2.95,.26)
  if(entry){
    p.box(dark,1.25,3.36,.103,x,1.223,.233)
    p.panel('mission',0x91807a,x,1.668,.294,1.092,2.17,[.053,.085,.123,.271])
    p.panel('glass',0xa5b4ba,x,1.668,.303,1.092,2.17)
    p.box(brass,.062,.392,.082,x+.458,1.19,.307)
  }else{
    const n=Math.ceil(w/.226)
    for(let j=1;j<n;j++)p.box(0x292828,.029,2.434,.029,x+w*(j/n-.5),1.713,.282)
  }
}

// On the northeast corner there is a little projecting WINE / LIQUOR
// blade above a barred shop window. Across the street, the blue cleaners
// board sits flush on the Guerrero elevation below a pair of pale bays.
function shopSigns(front,returnWall,w,d,cleaners,label){
  if(cleaners){
    const sign=front.local(-w/2+1.27,3.165,.337)
    sign.box(0xe9dcc8,2.37,1.106,.149,0,0,0)
    label(sign,'central',0,.226,.09,2.22,.48)
    label(sign,'cleaners',0,-.239,.093,2.22,.47)
    for(const s of pair)front.box(0x5d9c99,2.45,.115,.09,s*1.534,1.742,.313)
    return
  }
  const sign=returnWall.local(-d/2+.088,3.557,1.096,pi/2)
  sign.box(0x252436,1.788,1.028,.176,0,0,0)
  for(const s of pair){
    const side=sign.local(0,0,0,s===1?0:pi)
    label(side,'wine',0,.221,.097,1.633,.458)
    label(side,'liquor',0,-.224,.097,1.633,.446)
    side.box(metal,1.823,.046,.204,0,.52*s,0)
  }
  front.box(0x6c342d,1.341,.49,.13,w/2-1.49,2.445,.253)
  for(const x of [-.386,0,.386])front.box(0xd26a4b,.25,.106,.114,w/2-1.49+x,2.445,.306)
}

export function guerrero23rd(lot,ctx,label){
  const {block,corner,side,width:w,depth:d,grade,height}=ctx
  if(block.name!=='Guerrero'||!corner)return false
  const north=block.index===46&&side===-1&&corner.side===1
  const south=block.index===47&&side===corner.side
  if(!north&&!south)return false
  const flats=south&&side===1,cleaners=south&&!flats
  const paint=flats?0x747866:north?0xe5d8c7:0x678898
  const trim=flats?0x574038:north?0xc9baa5:0xebe3c7
  const base=grade(corner.side*w*.5)
  const p=lot.local(0,base,0),q=p.local(corner.side*w*.5,0,-d/2,corner.side*pi/2)
  const h=height??(flats?12.07:9.06)
  p.box(paint,w,h+1.79,d,0,(h-1.79)/2,-d/2)
  for(const [wall,width] of [[p,w],[q,d]]){
    wall.panel('stucco',paint,0,(h-1.33)/2,.023,width,h+1.33,[0,0,width/3,h/3],.64)
    wall.box(flats?0x363b32:trim,width,1.73,.123,0,.072,.013)
    for(let i=0;i<(h-4.2)/.227;i++)wall.box(trim,width,.017,.026,0,4.2+.227*i,.032)
    cornice(wall,width,h,paint,trim)
    const n=Math.max(2,Math.round(width/(flats?5.23:6.19)))
    for(let i=0;i<n;i++){
      const x=width*((i+.5)/n-.5)
      if(flats||!i||i===n-1||cleaners){
        const span=Math.min(3.54,width/n-.263)
        daylightBay(wall,x,span,4.315,h-.219,flats?2:1,paint,trim,-1,false,true)
        if(flats){
          for(const s of pair)daylightSash(wall,x+s*.735,2.647,1.206,1.923,trim,false,false,true)
        }
      }else{
        for(const s of pair){
          const u=x+s*1.156
          daylightSash(wall,u,6.61,1.19,2.46,trim,false,false,true)
          for(const a of pair)wall.box(trim,.96,.108,.24,u+a*.452,8.047,.122,0,-a*.329)
        }
      }
    }
  }
  if(flats)return true
  if(cleaners){
    shopBay(p,-w*.24,w*.45,trim,true)
    shopBay(p,w*.236,w*.457,trim)
    for(const x of [-5.25,-2.76,-.27])daylightSash(q,x,2.09,.975,1.97,trim,false,false,true)
    shopBay(q,d/2-2.36,4.42,trim)
  }else{
    shopBay(p,w*.5-1.63,3.12,trim)
    shopBay(q,-d*.5+1.327,2.496,trim,true)
    shopBay(q,-d*.5+4.552,3.758,trim)
    for(const x of [-10.17,-3.44,3.33])shopBay(p,x,4.59,trim,x===-3.44)
    for(const x of [1.246,4.13,6.24]){
      if(x>3)daylightSash(q,x,1.875,1.587,2.307,trim,false,true,true)
      else shopBay(q,x,2.366,trim,true)
    }
  }
  shopSigns(p,q,w,d,cleaners,label)
  return true
}

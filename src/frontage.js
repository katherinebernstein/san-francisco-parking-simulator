import * as T from 'three'
import { box,mesh,panel,quad,canvas } from './shapes.js'
import { clamp } from './drive.js'

// Local +z faces the street. One shared instance buffer per finish and
// block keeps the number of draw calls independent of the number of rails.
export const detailCube=new T.BoxGeometry(1,1,1)
const stone=new T.MeshStandardMaterial({roughness:.84})
const metal=new T.MeshStandardMaterial({metalness:.46,roughness:.29})
const lit=new T.MeshBasicMaterial()
const glass=new T.MeshStandardMaterial({color:0xd6e8f1,metalness:.86,roughness:.115,transparent:true,opacity:.29,depthWrite:false})
const colors=new Map()
function part(p,tint,w,h,d,x,y,z,mat=stone){
  const item=mesh(detailCube,mat,p,x,y,z)
  item.scale.set(w,h,d)
  if(!colors.has(tint))colors.set(tint,new T.Color(tint))
  item.userData.tint=colors.get(tint)
  return item
}
function frame(p,c,x,y,z,w,h,t,d){
  for(const s of [-1,1]){
    part(p,c,t,h,d,x+s*(w-t)/2,y,z)
    part(p,c,w-2*t,t,d,x,y+s*(h-t)/2,z)
  }
}
const ivory=0xe9dac0,iron=0x222627,brass=0xc09150
const tones=[0xb5c2ba,0xe3cdb9,0xc1b4ab,0xe7c798,0xdbcab5,0xc77d66,0x9aa9b6,0xe5cbb0]
const joinery=[0x384940,0x522722,0x203439,0x573625,0x35494b,0x642d2a,0x243747,0x533529]
export function architecture(art,fronts,foliage){
  const [occlusion,paint]=canvas(128,128)
  for(let j=0;j<32;j++){
    paint.fillStyle='rgba(0,0,0,.018)'
    paint.fillRect(j,j,128-2*j,128-2*j)
  }
  const shade=new T.MeshBasicMaterial({map:occlusion,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  // Follow the graded sidewalk under the steps and planters. These soft
  // contact shadows persist when a façade falls into the shade of a block.
  function contact(p,slope,x,z,w,d){
    const a=x-w/2,b=x+w/2,f=z+d/2,r=z-d/2
    const l=slope(a)+.028,h=slope(b)+.028
    quad(p,shade,[a,l,f],[b,h,f],[b,h,r],[a,l,r])
  }
  const plaster=new T.MeshStandardMaterial({map:art.white_plaster_02})
  const steps=new T.MeshStandardMaterial({map:art.brushed_concrete})
  const signs=new Map()
  const warm=new T.MeshBasicMaterial({color:0xffd196})
  function sign(p,text,w,h,x,y,z){
    if(!signs.has(text)){
      const [map,g]=canvas(1024,104)
      g.textAlign='center';g.font='bold 74px Georgia';g.fillStyle='#fff0ca'
      g.fillText(text,512,78,960)
      signs.set(text,new T.MeshBasicMaterial({map,alphaTest:.35}))
    }
    panel(p,signs.get(text),w,h,x,y,z)
  }
  function plant(p,x,slope,z,size,seed){
    const y=slope(x)+.018
    contact(p,slope,x,z,1.22,1.18)
    part(p,seed%2?0xa55a39:0x675448,.51,.58,.51,x,y+.19,z,plaster)
    part(p,0x372e22,.45,.04,.45,x,y+.48,z)
    for(let i=0;i<7;i++){
      const a=seed+i*2.4
      const leaf=panel(p,foliage[i%3],size*.8,size,x+Math.sin(a)*.15,y+.4+size*(.45+.16*Math.cos(a)),z+Math.cos(a)*.15)
      leaf.rotation.set(Math.sin(a)*.49,a,i*1.13)
    }
  }
  function porch(p,x,w,grade,h,style,slope,u){
    const n=clamp(Math.floor((h-grade-2.23)/.17),2,6)
    const top=grade+.17*n,depth=.265*n,z0=-.43,landing=z0+depth
    const c=joinery[style]
    contact(p,slope,x,landing/2,w+.98,landing+1.19)
    // The threshold sits behind the wall. The flight passes through the
    // opening and extends onto the pavement, with solid returns on each side.
    for(let j=0;j<n;j++){
      const rise=(j+1)*.17
      part(p,0xb6aea2,w-.06,rise+.35,.27,x,grade+(rise-.35)*.5,landing-(j+.5)*.265,steps)
      part(p,0xd3cbbe,w-.04,.042,.295,x,grade+rise-.021,landing-(j+.45)*.265,steps)
    }
    part(p,0x8f8274,w,.7,.82,x,top-.35,-.835,steps)
    for(const s of [-1,1]){
      const u=x+s*(w/2-.095)
      part(p,ivory,.145,h+.3,.26,u,(h-.3)*.5,.065,plaster)
      part(p,ivory,.23,.2,.39,u,h-.13,.09)
      part(p,0x8b7966,.24,.56,.3,u,grade+.2,.07,plaster)
      const rail=x+s*(w/2-.21)
      for(let j=0;j<n;j++)part(p,iron,.036,.876,.036,rail,grade+.166+j*.17+.438,landing-(j+.45)*.265,metal)
      const r=part(p,iron,.061,.062,Math.hypot(depth,n*.17)+.12,rail,grade+.95+n*.085,landing-depth/2,metal)
      r.rotation.x=Math.atan(.17/.265)
    }
    part(p,ivory,w+.12,.16,.43,x,h,.12,plaster)
    part(p,0x302720,w-.1,h-top,.16,x,(top+h)/2,-1.19)
    frame(p,c,x,top+1.025,-1.06,1.19,2.07,.093,.16)
    // Only the timber and wrought iron of the actual door are sampled.
    const second=style>=4
    const l=u(second?.112:.089),r=u(second?.25:.213)
    quad(p,fronts[+second],[x-.51,top+.04,-1.047],[x+.51,top+.04,-1.047],[x+.51,top+2,-1.047],[x-.51,top+2,-1.047],[l,second?.077:.137,r,second?.193:.266])
    part(p,brass,.057,.26,.09,x+.415,top+.98,-.959,metal)
    part(p,iron,.03,.27,.03,x,h-.13,-.28,metal)
    part(p,iron,.26,.05,.26,x,h-.247,-.28)
    part(p,0xffd197,.156,.203,.156,x,h-.37,-.28,lit)
    part(p,iron,.2,.042,.2,x,h-.482,-.28)
  }

  function garageDoor(p,x,w,floor,h,style,u){
    const bottom=floor-.1,top=Math.min(h-.11,floor+2.47)
    part(p,0x292724,w+.12,top-bottom+.6,.19,x,(top+bottom-.6)/2,-.39)
    const a=style>=4
    quad(p,fronts[+a],[x-w/2,bottom,-.255],[x+w/2,bottom,-.255],[x+w/2,top,-.255],[x-w/2,top,-.255],[u(.38),.003,u(a?.94:.87),a?.169:.139])
    frame(p,ivory,x,(top+bottom-.6)/2,-.094,w+.23,top-bottom+.61,.12,.47)
    part(p,ivory,w+.38,.12,.54,x,top+.1,-.063)
    part(p,brass,.33,.073,.05,x+w*.33,floor+.94,-.205,metal)
  }

  function windows(p,x,w,grade,h,style,seed,u,slope){
    const n=w>4.32?3:2
    const base=grade+.56,top=h-.23,height=top-base,mid=(top+base)*.5
    const c=seed%3===0?ivory:joinery[style]
    part(p,tones[style],w,1.91,.55,x,base-.955,-.265,plaster)
    part(p,0x695747,w,height,.12,x,mid,-.68)
    const bay=seed%3===1?.46:-.13
    for(let i=0;i<n;i++){
      const wx=x+w*((i+.5)/n-.5),r=w/n
      const a=style>=4
      // Vary the curtain and sash from one opening to the next.
      const row=(seed+(a?2:1)*i)%3
      const v=a?[.28,.525,.766][row]:[.224,.47,.732][row]
      quad(p,fronts[+a],[wx-r/2,base,-.565],[wx+r/2,base,-.565],[wx+r/2,top,-.565],[wx-r/2,top,-.565],[u(a?.533:.481),v,u(a?.746:.707),v+.122])
      frame(p,c,wx,mid,bay,r,height,.085,.146)
      part(p,c,r,.055,.11,wx,top-.43,bay)
      if(seed%2)part(p,c,.047,height,.11,wx,mid,bay)
    }
    for(const s of [-1,1])part(p,tones[style],.13,height,.74+bay,x+s*(w/2-.06),mid,(bay-.6)/2,plaster)
    part(p,ivory,w+.27,.127,1.02+bay,x,base,(bay-.32)/2,plaster)
    part(p,ivory,w+.29,.14,1.05+bay,x,top,(bay-.32)/2,plaster)
    panel(p,glass,w-.16,height-.15,x,mid,bay-.032)
    if(seed%3!==0)plant(p,x+w*(seed%2?-.34:.34),slope,bay+.57,.84+(seed%4)*.13,seed)
  }

  function shopfront(p,x,w,h,seed,slope){
    const c=[0x184437,0x79352b,0x263442][seed%3]
    const title=['C A F F È','P A N E T T E R I A','L I B R I'][seed%3]
    part(p,0x3c2b21,w,h,.1,x,h/2,-1.31)
    part(p,0xb78553,w,.31,1.32,x,h-.18,-.64)
    part(p,c,w,.67,.29,x,.12,-.1)
    for(let i=0;i<4;i++){
      const a=x+w*((i+.5)/4-.5)
      const z=i===0?-.49:0
      frame(p,c,a,1.36,z,w/4,2.63,.075,.18)
      part(p,brass,w/4,.036,.08,a,2.27,z+.04,metal)
      if(i===0){
        part(p,brass,.05,.42,.115,a+w/8-.19,1.08,z+.1,metal)
        part(p,0x8d7259,w/4,.15,1.22,a,.054,-.43,steps)
      }else{
        part(p,0x68422f,w/4-.08,.87,.6,a,.47,-.64)
        part(p,0xedc78f,w/4,.074,.65,a,.91,-.64)
        part(p,iron,.015,.74,.015,a,2.49,-.61)
        mesh(new T.SphereGeometry(.145,10,6),warm,p,a,2.062,-.61)
        for(let j=0;j<7;j++)part(p,[0x737662,0xe0cb96,0x873b30,0x373e47][(j+i)%4],.135,.23+(j%3)*.07,.21,a+(j-3)*.145,1.045,-.72)
      }
      panel(p,glass,w/4-.1,2.44,a,1.39,z-.012)
    }
    const shade=part(p,c,w+.08,.068,1.69,x,2.98,.74)
    shade.rotation.x=.34
    for(let j=0;j<16;j++)part(p,ivory,w/38,.018,1.67,x+w*((j+.5)/16-.5),3.02,.755).rotation.x=.34
    part(p,c,w+.1,.35,.08,x,2.55,1.52)
    sign(p,title,w*.56,.281,x,2.53,1.564)
    for(const s of [-1,1])plant(p,x+s*(w*.5-.42),slope,.51,1.45,seed+s)
  }

  function house(p,{w,H,depth,skirt,style,u,far,wall,shop,seed,garage}){
    const family=+(style>=4),m=fronts[family]
    const bayH=family?.22:.164
    const low=Math.min(skirt(0),skirt(1))-.07,high=Math.max(skirt(0),skirt(1))
    const h=Math.min(H,Math.max(high+2.78,shop?3.45:3.11+seed%4*.14))
    const short=H<6
    const profiles=family?[0,.342,.509,.797,.96,1]:[0,.268,.436,.735,.905,1]
    const edge=(profiles[1]-.5)*w
    const tint=tones[style]
    // Solid party walls set back behind a walk-in porch. Nothing printed
    // across the opening to occlude the steps when seen from the side.
    box(p,wall,w,H+1.55,depth-1.46,0,H/2-.775,-depth*.5-.74)
    box(p,wall,w,H-h+.02,1.52,0,(h+H)/2,-.78)
    if(far){
      quad(p,m,[-w/2,low,0],[w/2,low,0],[w/2,h,0],[-w/2,h,0],[u(0),0,u(1),bayH])
    }else{
      const entry=clamp(w*profiles[1],1.54,2.42)
      const x=(entry-w)*.5
      const fill=(l,r)=>{if(r>l)part(p,tint,r-l,h+1.54,1.55,(l+r)/2,(h-1.54)/2,-.77,plaster)}
      const slope=x=>skirt(x/w+.5)
      const grade=(l,r)=>Math.max(slope(l),slope(r))+.03
      contact(p,slope,0,-.06,w+1.1,1.9)
      porch(p,x,entry,grade(-w/2,x+entry/2),h,style,slope,u)
      let l=x+entry/2,r=w/2
      if(garage!=null){
        const width=Math.min(r-l-.46,4.39),cx=clamp(garage,l+width/2+.19,r-width/2-.19)
        const a=cx-width/2,b=cx+width/2
        fill(l,a);fill(b,r)
        const threshold=grade(a,b)
        garageDoor(p,cx,width,threshold,h,style,u)
        // A solid apron meets the level door even on the steepest blocks.
        const entry=threshold-.018
        quad(p,steps,[a,slope(a)+.031,.77],[b,slope(b)+.031,.77],[b,entry,-.28],[a,entry,-.28])
        const lintel=Math.max(.08,h-threshold-2.5)
        part(p,tint,width,lintel,.56,cx,h-lintel/2,-.285,plaster)
      }else{
        fill(l,l+.23);fill(r-.23,r)
        l+=.23;r-=.23
        if(shop)shopfront(p,(l+r)/2,r-l,h,seed,slope)
        else windows(p,(l+r)/2,r-l,grade(l,r),h,style,seed,u,slope)
      }
      part(p,ivory,w+.02,.132,.37,0,h,.083,plaster)
    }
    if(short)return
    const out=far?.91:1.03+seed%4*.125
    const zs=[0,0,out,out,0,0]
    const fromV=v=>h+(H-h)*(v-bayH)/(1-bayH)
    for(let k=0;k<5;k++){
      const l=profiles[k],r=profiles[k+1],lo=(l-.5)*w,hi=(r-.5)*w
      const v1=zs[k],v2=zs[k+1]
      // Omit the old entrance photo on the flat wall above the new porch.
      const bottom=k===0&&!family?.39:k===0?.27:bayH
      quad(p,m,[lo,h,v1],[hi,h,v2],[hi,H,v2],[lo,H,v1],[u(l),bottom,u(r),.999])
      if(far||k===0||k===4)continue
      const band=new T.Group()
      p.add(band);band.position.set((lo+hi)/2,0,(v1+v2)/2);band.rotation.y=-Math.atan2(v2-v1,hi-lo)
      const span=Math.hypot(hi-lo,v1-v2)
      const rows=family?[[.275,.404],[.49,.636],[.732,.869]]:[[.217,.362],[.47,.624],[.727,.88]]
      for(const [bottom,top] of rows){
        const base=fromV(bottom),height=fromV(top)-base
        const width=span*(k===2?.845:.693)
        const mid=base+height*.5
        part(band,ivory,span+.025,.104,.26,0,base-.036,.08,plaster)
        part(band,ivory,span+.025,.084,.19,0,base+height+.075,.053)
        for(const s of [-1,1])part(band,ivory,.083,height,.12,s*(width/2+.028),mid,.045,plaster)
        part(band,joinery[style],width,.044,.06,0,base+.54*height,.029)
        panel(band,glass,width,height,0,mid,.018)
      }
      part(band,ivory,span+.061,.144,.43,0,H-.079,.11,plaster)
      part(band,ivory,span+.045,.15,.33,0,h+.055,.04,plaster)
    }
    if(far)return
    part(p,tint,w*(profiles[3]-profiles[2]),.16,out,((profiles[2]+profiles[3]-1)*.5)*w,h,out/2,plaster)
    part(p,ivory,w+.01,.14,.58,0,H-.08,.22,plaster)
    part(p,ivory,.15,H-h,.17,-w/2+.08,(h+H)/2,.04,plaster)
    if(family&&style%2===0){
      const ax=(edge-w/2)/2,span=w*.305
      for(const level of [.275,.49,.732]){
        const base=fromV(level)-.14
        part(p,iron,span,.089,1.02,ax,base,.47,metal)
        part(p,iron,span,.055,.055,ax,base+.91,.96,metal)
        for(let j=0;j<12;j++)part(p,iron,.026,.885,.026,ax+span*((j+.5)/12-.5),base+.45,.96,metal)
        for(const s of [-1,1])part(p,iron,.046,.06,1,ax+s*span/2,base+.91,.5,metal)
      }
    }
  }
  return {house}
}

import * as T from 'three'
import {canvas} from './shapes.js'
import {contact,planter} from './scenery-garden.js'
import {moultonStreet} from './moulton.js'
import {fillmoreStreet,fillmoreMaterials,hardwareDetails} from './marina-fillmore.js'

// Street references and survey limitations are listed in
// concepts/streetscape-review/cow.md. Dimensions are in chapter meters.
// Fillmore grows south. A west-side facade faces the driver with north
// to the right. Intervals follow the shared city footprint boundaries.
const ivory=0xe9e5d8, iron=0x28272b, navy=0x293e5e, wine=0x552632
const ash=0x5c6466, brass=0xb1935e, bone=0xd3ccbc, sage=0xaab1a1
const rust=0x98483e, jet=0x262227, sand=0xdbc892, plum=0x412a2b
const pair=[-1,1]

// Lower bound, upper bound, storefront, exterior, woodwork, main entrance,
// nominal height, upper storeys, bay layout. Missing intervals use the
// district renderer. A threshold can never occupy a mapped driveway.
const fronts={
  '0/-1':[
    [9,18,'Wilder',ivory,plum,-.369,8.1,1,'corner'],
    [18,26,'Wilder annex',ivory,plum,.375,7.3,1,'paired'],
    [26,35,'White Rabbit',0xe8e5dc,iron,-.19,8.2,1,'flat'],
    [35,42,'Mixt',0x505e51,0x253331,.14,4.65,0]
  ],
  '0/1':[
    [25,32,'Good Life',0xe4d19e,ivory,-.222,7.4,1,'single'],
    [32,42,'Turtle Tower',ash,ivory,.155,10.8,2,'twin']
  ],
  '11/-1':[
    [50,59,'Hot 8 Yoga',ivory,bone,-.25,5.9,0],
    [59,67,'Yoga entry',ivory,bone,.145,5.9,0],
    [67,76,'Westwood',0x4c3930,iron,-.19,5.66,0]
  ],
  '12/1':[
    [9,17,'Taqueria',0xe99d69,0x0b7354,.227,6.78,0],
    [17,24,'Taqueria entry',0xe99d69,0x0b7354,-.035,6.78,0]
  ],
  '13/-1':[
    [9,15,'Dad & Sons',0xb37656,ivory,.09,7.73,1,'twin'],
    [23,33,'Rockwell',0xd3cdbc,iron,.09,8.98,1,'paired']
  ],
  '13/1':[
    [9,23,'FedEx Office',ivory,0x302e30,.135,5.76,0],
    [23,33,'Wine display',0xdcded4,ivory,.354,12.8,2,'escape'],
    [33,42,'PlumpJack',0xdcded4,ivory,-.123,12.8,2,'apartment']
  ],
  '14/-1':[
    [9,20,'Mint',0xd9e3db,0x73ae94,.242,10.2,2,'flat'],
    [20,31,'Lilikoi',sage,0xe1dfcd,.197,10.2,2,'shutters'],
    [31,42,'Garden return',sage,0xe1dfcd,-.243,10.2,2,'shutters']
  ],
  '14/1':[
    [9,18,'Crenn',0x655e55,0x372f2d,.183,5.08,0],
    [18,26,'Tacko',0xf1e7d7,0x456168,-.186,6.13,0],
    [26,34,'Comet',sand,ivory,-.22,11.92,2,'twin'],
    [34,41,'Sugar Swede',0x939d9b,ivory,-.15,11.65,2,'single']
  ],
  '15/1':[
    [35.73,43.74,'Paint',0xe7d7ac,0x884832,.104,9.75,2,'single'],
    [43.74,51.22,'Hardware',0xd5bb8e,0x72362e,.351,8.91,1,'single'],
    [51.22,58.89,'Hardware annex',0xa69b78,0x5a3c2b,-.071,11.84,2,'escape']
  ],
  '15/-1':[
    [42,50,'Blue',0x29465a,iron,-.255,10.08,2,'twin'],
    [50,59,'Coffee',0x444550,0x292831,.211,10.1,2,'escape']
  ]
}

export function cowProfile({id,block,side,center,driveway}){
  if(id!==4||block.name!=='Fillmore'||driveway!=null)return
  const spec=fronts[block.index+'/'+side]?.find(([a,b])=>center>=a&&center<b)
  if(!spec)return
  const [,,name,wall,trim,door,top,floors,bays]=spec
  return {name,wall,trim,door,top,floors,bays}
}

const labels={
  'Wilder':['W I L D E R','#f8ead0','#482731'],
  'White Rabbit':['WHITE RABBIT','#e4d7b8','#272528'],
  'Mixt':['M I X T','#ffffed','#2e4635'],
  'Good Life':['THE GOOD LIFE PIZZA','#f4e2bb','#2d2827'],
  'Turtle Tower':['TURTLE TOWER','#fff5e0','#a83b2f'],
  'Hot 8 Yoga':['HOT  8  YOGA','#464448','#e9e6db'],
  'Westwood':['W E S T W O O D','#e7c897','#362c29'],
  'Taqueria':['TAQUERIA','#fffbea','#1e2022'],
  'Dad & Sons':['Dad & Sons Market','#972f24','#fbf3de'],
  'Rockwell':['R O C K W E L L','#dec6a0','#252324'],
  'FedEx Office':['FedEx Office','#383047','#f2efe6'],
  'Studio':['[solidcore]','#242426','#f2efe6'],
  'PlumpJack':['PlumpJack Wines & Spirits','#f9e8ce','#283e60'],
  'Lilikoi':['L I L I K O I','#ffe5ae','#24262b'],
  'Crenn':['A T E L I E R   C R E N N','#e8decf','#3b3433'],
  'Tacko':['T A C K O','#f9f3dc','#355b64'],
  'Comet':['COMET CLUB','#ffd7b4','#522522'],
  'Marina Greens':['MARINA GREENS','#f7e9cd','#613a2c'],
  'Paint':['Benjamin Moore','#fff7e7','#8f4636'],
  'Hardware':["F R E D E R I C K S E N ’ S",'#efc987','#8e463a'],
  'Blue':['3038','#f5eacf','#222328'],
  'Coffee':['C O F F E E','#f2bc80','#6c362c'],
  'Wine display':['SHOP   LOCAL','#fffbe9','#364559'],
  'Sugar Swede':['S U G A R   S W E D E','#562f39','#f3d7d7']
}
const names=Object.keys(labels)

// The bottom quarter of the lettering atlas is a set of recessed shop
// back walls. Shelves carry small objects behind the display glazing.
function backWalls(g){
  for(let i=0;i<4;i++){
    g.save()
    g.translate(512*i,768)
    const swatches=['#583f30','#806457','#686055','#a19177']
    const rect=(color,...args)=>{g.fillStyle=color;g.fillRect(...args)}
    rect(swatches[i],0,0,512,256)
    for(let k=0;k<8;k++){
      const x=k*64
      if(i===1||i===3){
        for(let j=0;j<23;j++)rect('#281a1022',x,j*11,64,1)
        rect('#302324',x+8,79+(k%2)*11,45,65)
        rect('#bfad86',x+11,82+(k%2)*11,39,59)
        rect(k%3?'#634636':'#3f4b42',x+14,85+(k%2)*11,33,53)
        for(let j=0;j<25;j++)rect(j%2?'#ffeacc44':'#21192177',x+14+(j*17)%29,99+(j*11)%39,4,5)
      }else{
        for(let j=0;j<4;j++){
          const y=62+j*40
          rect('#2d211d',x,y-3,64,41)
          for(let b=0;b<6;b++){
            const xx=x+2+b*10,h=(b*17+k*37+j)%11+14
            const tint=['#74654b','#6c402a','#40362d','#394136','#934031','#556863'][(j+k*19+b)%6]
            rect(tint,xx,y+30-h,8,h)
            if(!i)rect(tint,xx+2,y+24-h,4,6)
            rect(b%3?'#b5a375':'#f0c992',xx+1,y+19,6,7)
          }
          rect('#956b4a',x,y+31,64,4)
        }
      }
      rect('#241f1d',x,0,3,256)
      const light=g.createRadialGradient(x+32,84,7,x+32,95,74)
      light.addColorStop(0,'#ffbb634d');light.addColorStop(1,'#ffcc8200')
      rect(light,x-30,1,124,177)
    }
    rect('#261c16',0,0,512,36)
    rect('#3b261e',0,182,512,74)
    rect('#ae7744',0,181,512,4)
    for(let k=0;k<15;k++)rect('#281d19',k*35+1,190,31,57)
    g.restore()
  }
}

// Original type and foil edging share one atlas. No third-party raster art.
export function cowMaterials(){
  const [map,g]=canvas(2048,1024)
  backWalls(g)
  g.textAlign='center'
  g.textBaseline='middle'
  names.forEach((key,i)=>{
    const [name,ink,bg]=labels[key],x=(i%4)*512,y=(i>>2)*128
    g.fillStyle=bg;g.fillRect(x,y,512,128)
    const shine=g.createLinearGradient(x,y,x,y+128)
    shine.addColorStop(0,'#ffffff24');shine.addColorStop(.3,'#ffffff00')
    shine.addColorStop(1,'#00000032')
    g.fillStyle=shine;g.fillRect(x,y,512,128)
    g.fillStyle=ink
    const serif=['Good Life','Hardware','PlumpJack','Marina Greens','Crenn'].includes(key)
    g.font=key==='Dad & Sons'?'italic bold 88px Georgia':serif?'bold 84px Georgia':'bold 81px Arial'
    g.fillStyle='#140f1055';g.fillText(name,x+258,y+71,481)
    g.fillStyle=ink;g.fillText(name,x+256,y+67,481)
    if(serif)for(const h of [6,121])g.fillRect(x+4,y+h,504,2)
  })
  return {...fillmoreMaterials(),cowLettering:new T.MeshStandardMaterial({map,vertexColors:true,roughness:.69}),
    cowRoom:new T.MeshBasicMaterial({map,vertexColors:true})}
}
function sign(p,name,x,y,z,w,h,u0=0,u1=1){
  const i=names.indexOf(name)
  if(i===-1)return
  const u=i%4,v=i>>2
  p.panel('cowLettering',0xffffff,x,y,z,w,h,
    [(u+.009+.982*u0)/4,1-(v+.981)/8,(u+.009+.982*u1)/4,1-(v+.019)/8])
}

// Paper shades sit behind the blue-gray panes. Frames and lintels project
// at different depths to cut shadow lines in low evening sunlight.
function sash(p,x,y,w,h,color,mode){
  const shade=[.08,.61,.38,.88][mode%4]
  p.box(0x312e2d,w+.135,h+.158,.099,x,y,.048)
  p.panel('light',mode%3?0x414345:0x66615b,x,y,.104,w,h)
  p.panel('stone',mode%2?0xdaceb8:0xbdb5a5,x,y+h*(1-shade)/2,.116,w,h*shade)
  p.panel('glass',0xb2d9ed,x,y,.149,w,h)
  for(const s of pair){
    p.box(color,.085,h+.168,.225,x+s*(w/2+.013),y,.112)
    p.box(color,w+.193,.099,.233,x,y+s*(h/2+.019),.127)
  }
  p.box(color,w,.054,.087,x,y+h*.064,.148)
  p.box(color,w+.25,.098,.35,x,y-h/2-.102,.147)
  if(w>1.45)p.box(color,.046,h,.089,x,y,.165)
}
function bay(p,x,y,w,rise,profile,i){
  const span=w*.56,depth=.848,run=(w-span)/2
  const {wall,trim}=profile
  const q=p.local(x,y,0)
  for(const s of [-1,0,1]){
    const width=s?Math.hypot(run,depth):span
    const f=q.local(s*(w+span)/4,0,s?depth/2:depth,s*Math.atan2(depth,run))
    f.panel('stone',wall,0,rise/2,0,width,rise,[0,0,1,1.5],.7)
    sash(f,0,rise*.478,width*(s?.625:.804),rise*.639,trim,(i+3+s)%4)
    f.box(trim,width+.059,.125,.26,0,.095,.071)
    f.box(trim,width+.086,.14,.329,0,rise-.117,.075)
    f.box(wall,width+.098,.079,.371,0,rise-.031,.085)
  }
  q.box(trim,span,.13,depth,0,.041,depth*.5)
  q.box(trim,span,.107,depth,0,rise-.055,depth*.5)
  for(const s of pair){
    q.face('stone',trim,[s*span*.5,.002,0],[s*w*.5,.002,0],[s*span*.5,.002,depth],[s*span*.5,.002,depth])
    q.rod(trim,[s*span*.5,.005,depth],[s*span*.5,rise,depth],.044)
  }
}
function stairs(p,w,base,rise,n,finish){
  const span=Math.min(2.46,w*.287)
  for(let j=0;j<n;j++){
    const y=base+rise*j+.31
    p.box(finish,span,.083,1.039,0,y,.535)
    for(const h of [.142,.915])p.box(finish,span,.04,.044,0,y+h,1.024)
    for(let i=0;i<=13;i++)p.rod(finish,[span*(i/13-.5),y,1.02],[span*(i/13-.5),y+.908,1.02],.015)
    for(const s of pair){
      p.box(finish,.046,.047,1.034,s*span*.492,y+.915,.516)
      p.rod(finish,[s*span*.47,y-.321,.045],[s*span*.47,y-.016,.89],.027)
      if(j===n-1)continue
      const d=.538+s*.289
      p.rod(finish,[-span*.36,y,d],[span*.36,y+rise,d],.04)
    }
    if(j===n-1)continue
    for(let k=1;k<12;k++)p.box(finish,.06,.044,.628,span*.72*(k/12-.5),y+rise*k/12,.536)
  }
}

function upper(p,w,h,top,profile,side=false){
  const {name,wall,trim,floors}=profile
  const bays=side?'flat':profile.bays
  const rise=(top-h)/floors
  p.panel('stone',wall,0,(top+h)/2,.012,w,top-h,[0,0,w/2.5,(top-h)/2.5],.81)
  if(name.startsWith('Wilder')||name==='Hardware'){
    for(let a=h+.215;a<top;a+=.202)p.box(wall,w,.029,.056,0,a,.034)
  }
  for(let i=0;i<floors;i++){
    const y=h+rise*i
    const cy=y+rise*.469
    if(bays==='escape'||bays==='twin'){
      for(const s of pair)bay(p,s*w*.283,y,w*.333,rise,profile,i+(s+1))
      sash(p,0,cy,w*.139,rise*.502,trim,i+2)
    }else if(bays==='single'||bays==='apartment'){
      const s=bays==='apartment'?-1:1
      bay(p,-s*w*.153,y,w*.557,rise,profile,i)
      sash(p,s*w*.274,cy,w*.152,rise*.548,trim,i+3)
    }else{
      const count=bays==='paired'?4:Math.max(2,Math.round(w/2.73))
      const usable=bays==='corner'?w-1.3:w
      for(let j=0;j<count;j++){
        const fraction=bays==='paired'?[.197,.36,.641,.804][j]:(j+.5)/count
        const x=usable*fraction+w/2-usable
        const width=bays==='paired'?usable*.114:Math.min(1.47,usable/count*.482)
        const sh=rise*(bays==='shutters'?.4:.545)
        sash(p,x,cy,width,sh,trim,i+j)
        if(bays==='shutters'){
          for(const s of pair)p.box(trim,.235,sh,.124,x+s*(width*.5+.201),cy,.07)
          p.box(iron,width+.12,.078,.486,x,cy-sh*.5-.19,.246)
        }
        if(bays==='corner'){
          p.box(trim,width+.36,.152,.224,x,cy+sh/2+.131,.144)
          for(const s of pair)p.box(trim,.102,.284,.194,x+s*width*.55,cy-sh/2-.132,.121)
        }
      }
    }
  }
  if(bays==='escape')stairs(p,w,h,rise,floors,name==='Wine display'?ivory:iron)
  p.box(trim,w,.163,.386,0,h+.018,.084)
  p.box(wall,w,.21,.489,0,top-.262,.082)
  p.box(trim,w,.157,.684,0,top-.074,.135)
  for(let j=0;j<Math.round(w/.39);j++){
    p.box(trim,.088,.179,.246,-w/2+(j+.5)*w/Math.round(w/.39),top-.247,.174)
  }
}

// A recessed shop with a raised sill and a separate glazed threshold.
// Local sidewalk samples set the display ledge on each side of the entry.
function shopfront(p,w,h,grade,profile,side=false){
  const {name,wall,trim}=profile
  const wineShop=name==='PlumpJack'||name==='Wine display'
  const timber=name.startsWith('Wilder')
  const frame=wineShop?0x263442:timber?plum:name==='Taqueria'||name==='Sugar Swede'?trim:iron
  const y=Math.max(grade(-w/2),grade(w/2))+2.88
  const door=profile.door*w
  const leaf=timber?0x9e3028:frame
  const bottom=grade(door)
  const head=Math.min(h-.08,y)
  const bayTop=wineShop?h-.15:head
  const room=wineShop||timber||name==='Comet'||name==='Dad & Sons'?0:
    name.startsWith('Hardware')||name==='FedEx Office'?2:
    name.includes('Yoga')||name==='Crenn'||name==='Tacko'?3:1
  p.box(wall,w,h-bayTop,.966,0,(h+bayTop)/2,-.436)
  p.panel('cowRoom',0xe6e1d8,0,bayTop/2,-.806,w,bayTop,
    [(room+.006)/4,.003,(room+.994)/4,.246],.68)
  p.box(0x77695a,w,.086,.914,0,bottom-.063,-.442)
  const intervals=side?[[-w/2,w/2]]:[[-w/2,door-.64],[door+.64,w/2]]
  for(const [a,b] of intervals){
    const span=b-a
    if(span<.12)continue
    const n=Math.max(1,Math.round(span/(timber?1.95:1.62)))
    const sill=Math.max(grade(a),grade(b))+(wineShop?.43:.535)
    p.box(timber?ivory:trim,span,sill+1,.904,(a+b)/2,(sill-1)/2,-.399)
    p.box(frame,span,.116,.256,(a+b)/2,sill,.02)
    for(let j=0;j<n;j++){
      const width=span/n, x=a+width*(j+.5)
      const cy=(sill+bayTop)/2
      if(width<.52)continue
      p.panel('glass',0x9ac1da,x,cy,-.015,width,bayTop-sill)
      p.box(frame,width,.067,.145,x,head-.519,.033)
      p.rod(iron,[x,head,-.48],[x,head-.55,-.48],.01)
      p.globe(j%2?0xf7ba77:0xffe0a5,x,head-.64,-.48,.106,.146,.106)
      if(!wineShop)p.box(brass,.236,.089,.223,x,head-.732,-.48)
      p.box(0x785445,width-.18,.08,.416,x,sill+.46,-.512)
      if(wineShop||name==='Dad & Sons'){
        for(let k=0;k<6;k++){
          const bx=x+width*(k-2.5)*.118
          p.box(k%3?0x30382a:wine,.117,.39,.123,bx,sill+.686,-.389)
          p.box(k%2?bone:brass,.119,.148,.126,bx,sill+.675,-.386)
          p.box(0x43362e,.05,.139,.055,bx,sill+.936,-.389)
        }
        for(let k=1;k<5;k++)p.box(frame,.027,bayTop-head+.52,.084,x+width*(k/5-.5),(bayTop+head-.52)/2,.026)
        p.box(frame,width,.058,.134,x,head,.045)
      }else if(name==='Sugar Swede'){
        for(let k=0;k<4;k++){
          const bx=x+width*(k-1.5)*.201
          p.box([0xd67973,0xe8b655,0xa997a4,0xe5a2af][(k+j)%4],width*.17,.146,.161,bx,sill+.58,-.42)
          p.panel('glass',0xb5daca,bx,sill+.627,-.32,width*.192,.256)
          p.box(brass,width*.191,.045,.186,bx,sill+.778,-.42)
        }
      }else if(room===2){
        for(let k=0;k<6;k++){
          const bx=x+width*(k-2.5)*.119
          p.box([rust,navy,sand][(k+j)%3],.142,.203,.146,bx,sill+.603,-.443)
          p.box(ivory,.138,.06,.148,bx,sill+.592,-.44)
        }
      }else{
        p.box(0xb29675,width*.59,.47,.118,x,sill+.272,-.66)
        p.box(0x734f39,width*.49,.376,.12,x,sill+.271,-.65)
      }
    }
    for(let j=0;j<=n;j++)p.box(frame,.124,bayTop-sill,.183,a+span*j/n,(bayTop+sill)/2,.037)
  }
  for(const s of pair)p.box(wall,.31,h+1,.971,s*(w/2-.155),(h-1)/2,-.374)
  if(!side){
    const entry=p.local(door,bottom,-.382)
    const dh=bayTop-bottom
    entry.box(leaf,1.29,dh+.204,.12,0,dh/2-.102,0)
    entry.panel('light',0x473a32,0,1.327,.063,.858,1.504)
    entry.panel('glass',0xbde2fa,0,1.327,.093,.858,1.504)
    entry.box(brass,.82,.144,.02,0,.206,.072)
    for(const s of pair){
      entry.box(trim,.127,dh+.15,.58,s*.635,dh/2-.075,.189)
      entry.box(brass,.878,.034,.056,0,1.327+s*.757,.088)
    }
    entry.rod(brass,[.462,.88,.15],[.462,1.31,.15],.031)
    entry.box(bone,1.31,.113,.59,0,-.031,.243)
    if(dh>2.5)entry.panel('light',0x584a3e,0,(dh+2.237)/2,.079,1,dh-2.406)
  }
  p.box(frame,w,.119,.338,0,bayTop,.054)
  contact(p,grade,0,.274,w,1.46)
}
function canopy(p,x,y,width,finish,label){
  const q=p.local(x,y,0)
  q.box(finish,width,.068,1.284,0,.251,.636,.341)
  q.box(finish,width,.35,.103,0,-.121,1.226)
  q.box(bone,width,.027,.11,0,-.289,1.228)
  sign(q,label,0,-.124,1.283,Math.min(width*.918,4.71),.27)
  for(const s of pair){
    const dx=s*(width/2-.076)
    q.rod(iron,[dx,-.224,.041],[dx,.031,1.223],.019)
    q.rod(iron,[dx,.482,.042],[dx,.041,1.223],.025)
  }
}
function frontage(p,w,h,grade,profile,hardwareLevel){
  const {name,wall,trim}=profile
  const high=Math.max(grade(-w/2),grade(w/2))
  const y=high+3.199
  shopfront(p,w,h,grade,profile)
  if(name==='Marina Greens'){
    canopy(p,0,y-.124,w-.073,0x613a2c,name)
    // Two-sided green cross at the seam of the neighboring dark awning.
    const x=w*.353
    for(const dy of [.906,1.595])p.rod(iron,[x,y+dy,.14],[x,y+dy,1.623],.03)
    p.rod(0x278064,[x-.082,y+1.251,1.57],[x+.082,y+1.251,1.57],.485)
    for(const s of pair){
      const face=p.local(x+s*.092,y+1.251,1.57,s*Math.PI/2)
      face.box(ivory,.19,.646,.026,0,0,0)
      face.box(ivory,.646,.19,.027,0,0,.004)
    }
  }else if(name==='Blue'){
    const awning=p.local(profile.door*w,y-.526,0)
    const edge=(i,z)=>[1.014*Math.cos(i*Math.PI/12),.726*Math.sin(i*Math.PI/12),z]
    for(let i=0;i<12;i++){
      awning.face('stone',iron,edge(i,0),edge(i,1.144),edge(i+1,1.144),edge(i+1,0))
      awning.face('stone',iron,[0,0,1.144],edge(i,1.144),edge(i+1,1.144),[0,0,1.144])
    }
    awning.box(iron,2.03,.381,.123,0,-.161,1.086)
    sign(awning,name,0,-.123,1.158,1.48,.396)
  }else if(name==='PlumpJack'||name==='Wine display'){
    const main=name==='PlumpJack'
    canopy(p,main?0:-w*.303,y-.201,main?w-.12:w*.397,navy,main?name:null)
    if(!main){
      p.box(ivory,w*.445,h+.58,.218,w*.212,h/2-.29,.141)
      p.box(wine,1.38,2.109,.13,w*.143,high+1.553,.264)
      sign(p,name,w*.143,high+1.871,.334,1.278,.373)
      const x=w*.356
      p.box(iron,1.34,2.73,.121,x,high+1.361,.254)
      for(let j=0;j<15;j++){
        const a=Math.PI*j/15,b=Math.PI*(j+1)/15
        const edge=t=>[x+.744*Math.cos(t),high+2.654+.744*Math.sin(t),.347]
        p.rod(bone,edge(a),edge(b),.089)
      }
    }
  }else if(name.startsWith('Hardware')){
    const annex=name==='Hardware annex'
    p.box(rust,w,.87,.274,0,hardwareLevel,.185)
    sign(p,'Hardware',0,hardwareLevel,.329,w,.773,annex?0:.5,annex?.5:1)
    for(const s of pair)p.box(brass,w,.049,.341,0,hardwareLevel+s*.41,.167)
  }else if(name.startsWith('Taqueria')||name.includes('Yoga')){
    const teal=name.startsWith('Taqueria')
    for(const s of pair){
      const x=s*(w/2-.316)
      p.box(trim,.561,h+1,.436,x,(h-1)/2,.14)
      p.box(wall,.629,.77,.64,x,h-.076,.166)
      p.box(trim,.689,.14,.713,x,h+.338,.165)
    }
    p.box(wall,w*.63,.464,.383,0,h+.123,.081)
    p.box(trim,w*.652,.134,.411,0,h+.359,.106)
    p.box(trim,w,.143,.38,0,h-.064,.103)
    sign(p,name,0,h-1.226,.104,w*.695,.92)
    if(teal)canopy(p,0,y,w-1.012,jet,null)
  }else if(name==='Dad & Sons'){
    p.box(ivory,w-.064,.749,.291,0,y+.073,.176)
    sign(p,name,0,y+.073,.33,w-.26,.675)
  }else if(name==='FedEx Office'){
    canopy(p,0,y-.14,w-.26,jet,null)
    sign(p,name,0,h-.963,.117,4.81,.934)
  }else if(name==='Studio'){
    sign(p,name,0,h-.963,.117,w-.345,.934)
  }else if(['Wilder','Wilder annex','Turtle Tower','Good Life','Westwood'].includes(name)){
    const fabric=name.startsWith('Wilder')?wine:name==='Turtle Tower'?rust:jet
    canopy(p,0,y-.141,w-.36,fabric,name)
  }else{
    const width=Math.min(w*.826,5.25)
    p.box(trim,width+.087,.675,.244,0,y,.145)
    sign(p,name,0,y,.271,width,.603)
    if(name==='White Rabbit'||name==='Comet')canopy(p,0,y-.724,w-.279,jet,null)
  }
  if(['Wilder','Good Life','PlumpJack','Tacko','Coffee','Crenn'].includes(name)){
    for(const s of pair)planter(p,grade,s*w*.404,.519,s+3)
  }
}

export function cowStreet(lot,ctx){
  const profile=cowProfile(ctx)
  if(!profile||profile.name==='Paint')return fillmoreStreet(lot,ctx,sign)||moultonStreet(lot,ctx)
  const {width:w,depth:d,corner,block}=ctx
  const levels=pair.map(s=>ctx.grade(s*w/2))
  if(corner)for(const s of pair)levels.push(corner.grade(s*d/2))
  const base=Math.min(...levels)
  const grade=x=>ctx.grade(x)-base
  const p=lot.local(0,base,0)
  const cross=corner?.side??0
  const {name,wall,trim,floors}=profile
  const rise=Math.max(...levels)-base
  const top=rise+profile.top
  const hardwareLevel=name.startsWith('Hardware')?block.y(51.22)+.154-base+3.354:0
  const level=name.startsWith('Hardware')?Math.max(hardwareLevel+.585,rise+3.679):
    name==='PlumpJack'||name==='Wine display'?rise+4.503:rise+3.792
  const h=floors?level:top
  const inset=cross?.845:0
  p.box(wall,w-inset,h+2,d-.845,-cross*inset/2,(h-2)/2,-(d+.845)/2)
  for(const s of pair)if(s!==cross)p.box(wall,.109,h+1,.907,s*(w/2-.06),(h-1)/2,-.461)
  if(floors){
    p.box(wall,w-.016,top-h,d-.016,0,(top+h)/2,-d/2)
    upper(p,w,h,top,profile)
  }else p.box(trim,w,.18,d+.28,0,h-.073,-d/2+.14)
  // 3109 and 3111 share one city footprint. Keep one continuous set of
  // upper bays and grade each threshold at its own sidewalk position.
  const store=name==='Sugar Swede'?{...profile,wall:0xf0d9dd,trim:0xe4b6bd}:profile
  if(name==='Comet'){
    const green=w*.441,club=w-green
    frontage(p.local(-club/2,0,0),green,h,x=>grade(x-club/2),
      {...profile,name:'Marina Greens',door:-.147,wall:bone,trim:plum})
    frontage(p.local(green/2,0,0),club,h,x=>grade(x+green/2),{...profile,door:.146})
  }else if(name==='FedEx Office'){
    // Both tenants use 3225. The studio occupies the northern corner.
    const studio=w*.345,office=w-studio
    frontage(p.local(-studio/2,0,0),office,h,x=>grade(x-studio/2),store)
    frontage(p.local(office/2,0,0),studio,h,x=>grade(x+office/2),{...store,name:'Studio',door:.072})
  }else frontage(p,w,h,grade,store,hardwareLevel)
  if(name.startsWith('Hardware'))hardwareDetails(p,w,top,hardwareLevel,grade,name==='Hardware annex')
  if(corner){
    const q=p.local(cross*w/2,0,-d/2,cross*Math.PI/2)
    const sideGrade=x=>corner.grade(x)-base
    if(floors)upper(q,d,h,top,profile,true)
    if(name==='FedEx Office'||name==='Dad & Sons'){
      q.box(wall,d,h+2,.871,0,(h-2)/2,-.409)
      const studio=name==='FedEx Office'
      const x=studio?-d*.329:d*.326
      q.box(iron,1.2,2.65,.118,x,sideGrade(x)+1.31,.071)
      if(studio)for(let j=0;j<4;j++)sash(q,-1.2+j*1.527,rise+3.17,1.13,1.68,ivory,j)
      else q.panel('glass',0x8ca3ad,x,sideGrade(x)+1.42,.141,.96,2.18)
    }else if(name==='PlumpJack'||name==='Garden return'){
      q.box(wall,d,h+2,.871,0,(h-2)/2,-.409)
      for(const s of pair)sash(q,s*d*.297,rise+1.949,d*.216,1.445,trim,s+1)
      q.box(iron,1.778,2.778,.098,0,sideGrade(0)+1.368,.075)
      for(const s of pair)q.box(trim,.14,2.963,.26,s*.949,sideGrade(0)+1.438,.125)
      q.box(trim,2.08,.169,.315,0,sideGrade(0)+2.923,.118)
      contact(q,sideGrade,0,.238,d,1.418)
    }else{
      shopfront(q,d,h,sideGrade,store,true)
      if(name==='Wilder')canopy(q,0,rise+3.06,d-.4,wine,'Wilder')
    }
  }
  return true
}

import * as T from 'three'
import {canvas} from './shapes.js'
import {contact,planter} from './scenery-garden.js'
import {taylorStreet,pleasantEnd,shingles} from './taylor.js'
import {sacramentoStreet,alleyEnd} from './waverly.js'
import {grantStreet} from './grant.js'
import {grantDetails} from './california-grant.js'
import {stocktonMarkets,stocktonShopSigns} from './chinatown-stockton.js'

// Independent artwork for the Waverly shop fasciae. The survey is an
// offline visual reference only. Each strip has its own native aspect.
const lettering={
  playground:['WILLIE “WOO WOO”','WONG PLAYGROUND','#b98d22','#fff2c0',4],
  regent:['REGENT FLORIST','','#efe4c8','#214c55',5],
  books:['U N B O U N D   B O O K S','','#105243','#fff4ce',8],
  salon:['MZ  Beauty & Hair Salon','','#612430','#efc798',8],
  travel:['發 達 旅 行 社','FADA  TOUR  &  TRAVEL  CO.','#f7d793','#8b261c',6],
  print:['CULTURE-LITE  PRINTING  CO.','','#1c726c','#e8e4d5',9],
  wash:['日 新 洗 衣','B & B  LAUNDROMAT','#e6e5da','#892824',5],
  tea:['ZHU’S TEA','','#c6add6','#423851',6],
  hair:['MING   Beauty Salon','','#1e4668','#f9f5ee',7],
  gilded:['3 9   •   WAVERLY   PLACE','','#492822','#efd197',7],
  cafe:['N O B   H I L L   C A F E','','#182639','#f9f0dc'],
  blade:['Nob Hill','CAFE','#d7d4c7','#765530'],
  cleaners:['ECO  DRY  CLEANING','','#14243b','#f0eede'],
  number:['1125','','#19181c','#c4a773'],
  tower:['1221','','#282721','#e8e1ca'],
  cranes:['Two Cranes Tattoo','','#1c181b','#e9c995'],
  teaBar:['T I B E A R','','#b92856','#fff3df'],
  ymca:['CHINATOWN','YMCA','#1d4874','#fcf6dc'],
  forever:['大 光 明 美 容 美 髮','FOREVER  HAIR  STYLING','#292633','#ecc35f'],
  clay:['853','','#26242a','#f7e8bd'],
  monastery:['金 山 聖 寺','GOLD MOUNTAIN SAGELY MONASTERY','#ede5d7','#55392c'],
  plaque:['金 山 聖 寺','','#301e12','#e8b961'],
  memorial:['海外抗日戰爭紀念館','WWII  PACIFIC  WAR  MEMORIAL  HALL','#edeae1','#353135'],
  culture:['CHINESE CULTURE CENTER','667  GRANT  AVENUE','#f4eae2','#392739']
}
const keys=Object.keys(lettering)
const rows=keys.length
export function chinatownMaterials(){
  const [map,g]=canvas(1024,128*rows)
  g.textAlign='center'
  g.textBaseline='middle'
  keys.forEach((key,i)=>{
    const [top,bottom,bg,fg]=lettering[key],y=i*128
    g.fillStyle=bg
    g.fillRect(0,y,1024,128)
    g.fillStyle=fg
    g.font=key==='cranes'?'bold 98px Georgia,serif':key==='blade'?'italic 62px Georgia,serif':key==='cafe'?'bold 72px Georgia,serif':key==='salon'?'italic bold 84px Georgia,serif':
      (bottom?'bold 58px ':'bold 79px ')+(key==='books'?'Georgia,serif':'Arial,sans-serif')
    g.save()
    if(key==='blade'||key==='number'||key==='tower'||key==='clay'){
      g.translate(512,0)
      g.scale(key==='blade'?4:4.7,1)
      g.translate(-512,0)
    }
    if(key==='ymca'||key==='plaque'){
      g.translate(512,0)
      g.scale(key==='ymca'?2.52:1.96,1)
      g.translate(-512,0)
    }
    g.fillText(top,512,y+(bottom?38:68),947)
    if(bottom){
      g.font='bold 48px Arial,sans-serif'
      if(key==='wash')g.fillStyle='#243a76'
      g.fillText(bottom,512,y+94,977)
    }
    g.restore()
  })
  const [brick,ctx]=canvas(512,512)
  ctx.fillStyle='#c8c6be'
  ctx.fillRect(0,0,512,512)
  for(let y=0;y<24;y++)for(let x=-1;x<8;x++){
    const v=192+Math.round(31*Math.sin(y*97+((x+8)%8)*34))
    ctx.fillStyle='rgb('+v+','+(v-5)+','+(v-11)+')'
    ctx.fillRect(64*x+(y%2)*32,y*512/24,61,18.8)
  }
  brick.wrapS=brick.wrapT=T.RepeatWrapping
  const [mesh,c]=canvas(128,128)
  c.strokeStyle='#d8dcd7'
  c.lineWidth=3
  c.beginPath()
  for(let x=-128;x<256;x+=32)for(let sign of [-1,1]){
    c.moveTo(x,0);c.lineTo(x+sign*128,128)
  }
  c.stroke()
  mesh.wrapS=mesh.wrapT=T.RepeatWrapping
  return {
    grantDetails:grantDetails(),
    shingles:shingles(),
    stocktonShops:stocktonShopSigns(),
    chinatownLetters:new T.MeshBasicMaterial({map,vertexColors:true}),
    chinatownBond:new T.MeshStandardMaterial({map:brick,vertexColors:true,roughness:.9}),
    chinatownFence:new T.MeshStandardMaterial({map:mesh,vertexColors:true,alphaTest:.37,side:T.DoubleSide})
  }
}

const iron=0x2c3435, ivory=0xe6d7be, jade=0x2b6252, brass=0xc39353, red=0x96382b
function label(p,key,x,y,z,w,h){
  const i=keys.indexOf(key)
  p.panel('chinatownLetters',0xffffff,x,y,z,w,h,[.006,1-(i+.976)/rows,.994,1-(i+.024)/rows])
}

// Waverly runs south. Segment limits measured along the game block, paired
// to lotPlan's midpoints so a store never spans the reserved destination.
function frontage({id,block,center,side,driveway}){
  if(id!==5||block.name!=='Waverly'||driveway!=null)return
  if(block.index===0){
    if(side===-1){
      if(center<18)return
      if(center<26)return {wall:0xe2d4ba,sign:'regent',canopy:jade}
      if(center<34.23)return {wall:0xdcb18b,sign:'books',brick:true}
      if(center<43.06)return {wall:0xcc9969,sign:'salon',brick:true,canopy:0x6d332b}
      if(center<59.06)return
      if(center<68.85)return {wall:0xf1dfad,sign:'travel',frame:ivory}
      if(center<75.59)return {wall:0xc6aa8c,canopy:0x297978,frame:jade}
    }else{
      if(center<18.41)return
      if(center<27.06)return {wall:ivory,gallery:jade}
      if(center<39.33)return {wall:0xc18c73,canopy:red,brick:true,frame:ivory}
      if(center<46.15)return {wall:0xb07556,gallery:brass,brick:true,sign:'gilded'}
      if(center<55.66)return {wall:0xf1bf64,gallery:jade}
      if(center<69.27)return {playground:true}
      if(center<78.6)return {wall:0x9d6352,brick:true,frame:ivory}
    }
  }
  if(block.index===28&&center>60.7){
    if(side===1)return center<69.65?{wall:0xcec8b2,sign:'wash'}:
        center<79.09?{wall:0xf1ce76,sign:'print',canopy:0x35807b}:undefined
    if(center<70.67)return {wall:0xafd5bf,sign:'hair',frame:jade,canopy:0x2c5072}
    if(center<78.17)return {wall:0xafd5bf,sign:'tea',frame:jade}
  }
}

// Recessed shop floor with real returns at the party walls. Set glass
// ahead of the display so the shelves move independently as you drive by.
function shop(p,w,s,grade){
  const door=-w/2+1.12, floor=grade(door)
  const span=w-2.28
  const trim=s.gallery||s.frame||iron
  p.box(0x67533d,w,.18,.86,0,floor-.05,-.28)
  p.panel('light',s.gallery?0x8e623f:s.sign==='hair'?0x87b6bb:0xffc686,.91,1.55,-.704,span,2.88,undefined,.19)
  p.box(iron,1.56,3.31,.12,door,1.57+floor,-.57)
  p.panel('light',s.gallery?0xb24724:0xb28355,door,floor+1.42,-.507,1.23,2.53,undefined,.2)
  p.box(brass,.046,.42,.065,door+.47,1.07+floor,-.444)
  p.box(trim,1.47,.13,.16,door,2.57+floor,-.46)
  for(const x of [-w/2+.14,-w/2+2.01,w/2-.14]){
    p.box(s.wall,.29,4.4,.88,x,1.25,-.28)
    p.box(trim,.33,.24,.92,x,3.13,-.27)
  }
  const panes=Math.max(3,Math.round(span/1.24))
  for(let i=1;i<panes;i++)
    p.box(trim,.064,2.93,.13,.88+(i/panes-.5)*span,1.68,.014)
  p.box(trim,span,1.17,.19,.88,-.22,.02)
  p.box(trim,span,.09,.19,.88,2.51,.02)
  p.panel('glass',0x99b1bc,.88,1.65,.025,span,2.66)
  if(s.sign==='books'){
    const jackets=[0x8b392c,0x415466,0xc58a3d,0xeedaba,0x295757]
    for(let j=0;j<4;j++){
      const y=.64+j*.415
      p.box(0x885334,span,.046,.39,.88,y,-.41)
      const n=Math.floor(span/.19)
      for(let i=0;i<n;i++){
        const h=.22+.106*Math.abs(Math.sin(i*3.8+j))
        p.box(jackets[(i*3+j)%5],.153,h,.172,.88+span*((i+.5)/n-.5),y+h/2+.024,-.35)
      }
    }
  }else if(s.gallery||!s.sign){
    const ornate=s.gallery===brass
    for(let j=0;j<panes;j++){
      const x=.88+span*((j+.5)/panes-.5)
      p.box(0x64402e,span/panes-.035,2.53,.047,x,1.46,-.55)
      p.panel('light',ornate?0x94452a:0x706454,x,1.54,-.522,span/panes-.197,2.13,undefined,.27)
      p.box(brass,.053,.55,.093,x-.23,1.22,-.45)
    }
    for(let dx of [-1,1]){
      p.box(0xac2021,.201,1.84,.049,door+dx*.753,1.71,.19)
      for(let j=0;j<7;j++)
        p.box(brass,.086,.086,.014,door+dx*.753,.998+j*.234,.22,0,Math.PI/4)
    }
    const bars=Math.ceil(span/.166)
    for(let i=0;i<bars;i++){
      const x=.88+span*((i+.5)/bars-.5)
      if(ornate&&Math.abs(x-.88)<.61)continue
      p.box(ornate?brass:iron,.027,2.68,.04,x,1.63,.096)
    }
    for(const y of [.42,2.16,2.33])p.box(ornate?brass:iron,span,.055,.055,.88,y,.117)
    // Tall rubbed bronze bollards at the gallery entrances.
    if(s.gallery)for(let x of [-w*.31,w*.32]){
      const y=grade(x)
      p.rod(0x955744,[x,y-.04,2.57],[x,y+.85,2.57],.079)
      p.globe(0x9b5c46,x,y+.851,2.57,.085,.078,.085)
      contact(p,grade,x,2.57,.56,.58)
    }
  }else if(s.sign==='wash'){
    // Two rows of white, glass-fronted laundry machines.
    for(let j=0;j<2;j++)for(let i=0;i<panes;i++){
      const x=.88+span*((i+.5)/panes-.5),y=.824+j*.868
      p.box(0xe0e3d9,.82,.841,.361,x,y,-.432)
      p.rod(0xb4bec5,[x,y-.06,-.267],[x,y-.06,-.214],.324)
      p.rod(0x273845,[x,y-.06,-.215],[x,y-.06,-.208],.265)
      p.box(0x364955,.698,.077,.027,x,y+.314,-.247)
      p.panel('light',0x8dd4c7,x+.237,y+.314,-.226,.116,.041)
    }
  }else if(s.sign==='regent'){
    const petals=[0xc94b50,0xffdf91,0xdb9189,0xd97240]
    p.box(0x70513d,span-.13,.17,.386,.88,.605,-.319)
    for(let i=0;i<panes*2;i++){
      const x=.88+span*((i+.5)/(panes*2)-.5)
      p.rod(0xbda38d,[x,.69,-.32],[x,1.05,-.32],.161)
      for(let j=0;j<4;j++){
        const xx=x+(j-1.5)*.125
        const y=1.32+.38*Math.abs(Math.sin(i*7+j*2))
        p.rod(0x395c43,[x,1,-.32],[xx,y,-.23],.026)
        p.globe(petals[(i+j)%4],xx,y,-.23,.089,.11,.097)
      }
    }
  }else if(s.sign==='print'){
    for(let i=0;i<panes;i++){
      const x=.88+span*((i+.5)/panes-.5)
      for(let j=0;j<2;j++){
        const y=.98+j*.915
        p.box(0xe0dacb,.655,.817,.055,x,y,-.301)
        p.panel('light',(i+j)%2?0x923639:0x426663,x,y+.15,-.27,.542,.29)
        for(let k=0;k<4;k++)
          p.panel('light',0x5d5047,x,y-.068-k*.074,-.27,.532-.024*k,.027)
      }
    }
  }else if(s.sign!=='salon'){
    p.box(0x836248,span*.75,.82,.3,.88,.62,-.44)
    for(let i=0;i<panes;i++){
      const x=.88+span*((i+.5)/panes-.5)
      p.box(ivory,.48,.63,.016,x,1.56,-.29)
      p.panel('light',i%2?0x995447:0x356474,x,1.61,-.28,.412,.35)
      p.globe(0xffdfab,x,2.66,-.297,.129,.095,.129)
    }
  }
  p.box(s.gallery?0x582e22:s.canopy||trim,w-.11,.87,.33,0,3.42,.056)
  for(let j=0;j<panes;j++){
    const x=w*((j+.5)/panes-.5)
    p.box(iron,.238,.083,.166,x,2.993,.115)
    p.panel('light',0xffd396,x,2.981,.203,.179,.043)
  }
  if(s.sign){
    const sw=Math.min(w-.43,.78*lettering[s.sign][4])
    label(p,s.sign,0,3.43,.226,sw,.734)
  }
  if(s.sign==='print'){
    for(let i=0;i<8;i++){
      const a=Math.PI*(i+.5)/16
      p.box(s.canopy,w-.2,.052,.137,0,2.412+.64*Math.cos(a),.14+.64*Math.sin(a),a)
    }
    p.box(0xf0d678,w-.24,.039,.061,0,2.41,.782)
  }else if(s.canopy){
    p.box(s.canopy,w-.19,.094,1.04,0,2.84,.53,.334)
    p.box(s.canopy,w-.19,.25,.077,0,2.561,1.004)
    p.box(ivory,w-.22,.029,.079,0,2.472,1.005)
  }
  if(['regent','wash','travel'].includes(s.sign)){
    const blade=p.local(w/2-.51,4.36,.88,Math.PI/2)
    blade.box(iron,1.46,.5,.128,0,0,0)
    for(let angle of [0,Math.PI])label(blade.local(0,0,0,angle),s.sign,0,0,.067,1.414,.453)
    p.box(iron,.058,.07,1.63,w/2-.51,4.64,.78)
  }
  if(s.sign==='travel'){
    for(let j=0;j<panes;j++){
      const x=.88+span*((j+.5)/panes-.5)
      p.box(ivory,span/panes-.079,.096,.16,x,2.02,.018)
      p.box(0x958a79,span/panes-.086,.473,.155,x,2.259,.016)
      for(let i=0;i<5;i++)p.box(0x564d43,span/panes-.104,.017,.035,x,2.07+i*.085,.107)
    }
    for(let x of [-w/2+.49,w/2-.32]){
      p.rod(0x545153,[x,2.4,.191],[x,6.32,.191],.026)
      p.box(0x686562,.202,.315,.237,x,2.49,.175)
    }
    for(let y of [3.86,4.02])
      p.rod(0x4d463e,[-w/2,y,.27],[w/2,y,.27],.027)
  }
  if(s.sign==='salon'){
    for(let k=0;k<2;k++){
      const x=.88+(k-.5)*span*.5
      p.box(0x97887e,span*.5-.067,2.49,.073,x,1.251,.134)
      for(let i=0;i<31;i++)p.box(0x665951,span*.5-.079,.021,.034,x,.111+i*.078,.18)
      p.box(iron,.43,.094,.056,x,.58,.19)
    }
  }
  if(s.sign==='regent'||s.sign==='books')planter(p,grade,w/2-.51,.48,17)
}

function escape(p,y,rise,i,frame){
  const rail=frame===ivory?0xb7b1a4:iron
  p.box(rail,3.01,.092,.89,0,y,.478)
  for(let x of [-1.46,1.46]){
    p.rod(rail,[x,y-.61,.081],[x,y,.86],.037)
    p.box(rail,.05,.052,.87,x,y+.944,.48)
  }
  for(let j=-9;j<=9;j++)
    p.box(rail,.027,.94,.028,j*.163,y+.47,.9)
  p.box(rail,3,.058,.06,0,y+.945,.9)
  if(i===0)return
  const start=i%2?-1.12:.65,end=i%2?.65:-1.12
  for(let dx of [0,.47])p.rod(rail,[start+dx,y-rise,.8],[end+dx,y,.8],.036)
  for(let j=1;j<13;j++)
    p.box(rail,.51,.046,.18,start+(end-start)*j/13+.235,y-rise*(1-j/13),.8)
}

function gallery(p,w,y,rise,s){
  const r=s.gallery,bays=w>8?3:2
  p.box(ivory,w-.08,.194,1.14,0,y,.51)
  p.box(red,w-.096,.086,.16,0,y-.034,1.078)
  for(let j=0;j<=bays;j++){
    const x=(j/bays-.5)*(w-.47)
    p.box(r,.145,rise,.151,x,y+rise/2,.957)
    for(let dy of [.18,rise-.21])p.box(brass,.252,.197,.234,x,y+dy,.957)
    for(let dir of [-1,1])if(j+dir>=0&&j+dir<=bays)
      p.rod(r,[x,y+rise-.66,.946],[x+dir*.61,y+rise-.104,.946],.075)
  }
  for(let dy of [.22,.86,1.088])p.box(r,w-.33,.069,.087,0,y+dy,.972)
  for(let i=0,n=Math.floor(w/.227);i<n;i++)
    p.box(r,.043,.81,.04,(w-.46)*((i+.5)/n-.5),y+.55,.973)
  for(let j=0;j<bays;j++){
    const x=(w-.47)*((j+.5)/bays-.5)
    p.box(brass,.528,.528,.078,x,y+.54,1.008,0,Math.PI/4)
    p.box(r,.392,.392,.082,x,y+.54,1.017,0,Math.PI/4)
    p.globe(0xeaa750,x,y+.54,1.062,.088,.088,.026)
  }
}

function upper(p,w,h,s,seed){
  const base=3.86, top=h-.53
  const floors=Math.max(1,Math.round((top-base)/3.38))
  const rise=(top-base)/floors, frame=s.frame||iron
  p.panel(s.brick?'chinatownBond':'stone',s.wall,0,(h+base)/2,.001,w,h-base,
    [0,0,w/1.84,(h-base)/1.8],.76)
  p.box(ivory,w,.21,.34,0,base,.061)
  for(let i=0;i<floors;i++){
    const y=base+i*rise
    const panes=s.gallery?(w>8?3:2):Math.max(3,Math.floor(w/2.14))
    const ww=(w-.64)/panes*(s.gallery?.8:.67), wh=rise*(s.gallery?.81:.65)
    for(let j=0;j<panes;j++){
      const x=(w-.64)*((j+.5)/panes-.5)
      const cy=y+rise*(s.gallery?.493:.527)
      const n=(seed+5*j+7*i)%11
      p.box(frame,ww+.148,wh+.165,.125,x,cy,.038)
      p.panel('light',n<7?0x23313e:n<9?0xffc17c:0xbf956d,x,cy,.102,ww,wh,undefined,.52)
      if(n>6){
        p.panel('light',0x916c49,x,cy+wh*.33,.106,ww,wh*.34)
        p.panel('glass',0x7d9cad,x,cy,.118,ww,wh)
      }
      p.box(frame,.046,wh,.078,x,cy,.133)
      p.box(frame,ww,.063,.081,x,cy+.21,.136)
      p.box(ivory,ww+.294,.108,.243,x,cy-wh/2-.072,.113)
      if(s.brick)p.box(ivory,ww+.23,.158,.142,x,cy+wh/2+.122,.086)
    }
    if(s.gallery)gallery(p,w,y,rise,s)
    else escape(p,y+.285,rise,i,frame)
  }
  const eave=s.gallery?1.39:.415
  p.box(s.gallery||ivory,w,.229,eave,0,top,eave*.41)
  p.box(s.gallery?red:frame,w,.142,eave+.126,0,top+.166,eave*.41)
  p.box(s.gallery||ivory,w,.177,eave+.227,0,top+.329,eave*.41)
  if(s.gallery){
    // An open service ladder mounts directly on the projecting verandas.
    const x=w*.28
    for(let dx of [-.279,.279])p.box(jade,.051,top-base,.067,x+dx,(top+base)/2,1.224)
    for(let y=base+.176;y<top;y+=.33)
      p.box(jade,.57,.045,.052,x,y,1.224)
    for(let y=base;y<top-.43;y+=rise){
      for(let dx of [-.279,.279])p.box(jade,.042,.067,.22,x+dx,y+.67,1.132)
    }
    for(let j=0,n=Math.floor(w/.159);j<n;j++){
      const x=((j+.5)/n-.5)*w
      const lift=Math.pow(Math.abs(2*x/w),6)*.42
      p.rod(jade,[x,top+.69,0],[x,top+.355+lift,1.6],.093)
    }
  }
}

function playground(p,w,h){
  const yellow=0xffc22e, white=0xe9e8dc
  const lintel=h-1.56, half=w/2
  // A folded, yellow reveal around the street-facing recreation room.
  p.box(white,w,1.56,1.37,0,h-.78,-.594)
  p.box(yellow,w-.35,.157,1.29,0,lintel-.068,-.59)
  p.box(white,w,1.24,1.21,0,-.57,-.598)
  for(let side of [-1,1]){
    p.box(white,.29,lintel,1.33,side*(half-.145),lintel/2,-.57)
    p.box(yellow,.1,lintel,1.22,side*(half-.335),lintel/2,-.578)
  }
  const divider=half-5.16
  const left=-half+1.18,right=half-2.22
  for(const [x,width] of [[(left-half)/2,left+half],[(right+half)/2,half-right]]){
    p.box(white,width,lintel,1.41,x,lintel*.5,-.572)
    for(let i=0;i<16;i++)p.box(0xbfc4bd,width,.015,.02,x,i*.219+.108,.136)
    p.box(0xcacdcc,.164,.397,.168,x,2.35,.218)
    p.panel('light',0xffe7ac,x,2.35,.306,.133,.361)
  }
  p.panel('light',0xffd499,0,lintel/2,-1.066,w-.69,lintel,undefined,.27)
  for(let i=0;i<8;i++){
    const x=left+(right-left)*(i+.5)/8
    p.box(0x527179,.69,.942,.224,x,.657,-.862)
    p.panel('light',0xffebbc,x,lintel-.36,-.837,.78,.073)
  }
  // Vertical fins and the wire-glass transom.
  for(const [a,b,n] of [[left,divider-1.08,4],[divider+1.08,right,2]]){
    p.panel('glass',0x728487,(a+b)/2,lintel/2,-.485,b-a,lintel-.19)
    for(let i=0;i<=n;i++)p.box(white,.066,lintel,.47,a+(b-a)*i/n,lintel/2,-.42)
    for(const y of [.147,2.54,lintel-.224])p.box(white,b-a,.085,.42,(a+b)/2,y,-.42)
    for(let i=0;i<n;i++){
      const x=a+(b-a)*(i+.5)/n
      p.box(0x344246,(b-a)/n-.063,.735,.067,x,2.948,-.168,-.257)
      p.box(white,(b-a)/n-.03,.063,.092,x,2.595,-.069)
    }
    p.box(yellow,b-a,.294,.92,(a+b)/2,lintel-.216,-.431)
  }
  p.box(yellow,2.21,lintel,1.27,divider,lintel/2,-.531)
  label(p,'playground',divider,1.64,.113,1.84,.55)
  p.box(yellow,divider-left-1.08,.43,.93,(divider+left-1.08)/2,.201,-.434)
  p.box(white,.048,.58,.082,right-1.12,1.14,-.151)
  p.globe(red,divider+.672,2.83,.149,.087,.087,.061)
  for(let i=0;i<6;i++)
    p.box(0xaeb0aa,w-.18,.017,.036,0,h-1.31+i*.219,.101)
  p.box(iron,w,.115,.36,0,h+.048,-.096)
  const fence=p.local(0,h,-.47)
  fence.panel('chinatownFence',0x8b9490,0,1.27,0,w,2.54,[0,0,w,2.54])
  for(let j=0;j<=6;j++)fence.box(iron,.067,2.6,.067,w*(j/6-.5),1.3,.013)
  fence.box(iron,w,.079,.079,0,2.55,.013)
  for(let side of [-1,1]){
    const end=fence.local(side*half,0,-3,side*Math.PI/2)
    end.panel('chinatownFence',0x8b9490,0,1.27,0,6,2.54,[0,0,6,2.54])
    end.box(iron,6,.079,.079,0,2.55,0)
  }
}

export function pleasantFrontage(p,dir){
  pleasantEnd(p,dir,label)
}

export function chinatownEnd(p,lane,road){
  alleyEnd(p,lane,road,label)
}

export function chinatownStreet(lot,ctx){
  if(stocktonMarkets(lot,ctx))return true
  if(taylorStreet(lot,ctx,label))return true
  if(sacramentoStreet(lot,ctx,label))return true
  if(grantStreet(lot,ctx,label))return true
  const s=frontage(ctx)
  if(!s||ctx.corner)return false
  const {width:w,depth,seed}=ctx
  const h=ctx.height??13.5, base=ctx.grade(0), grade=x=>ctx.grade(x)-base
  const p=lot.local(0,base,0)
  const inset=s.playground?1.21:.78
  p.box(s.wall||0xdddcd4,w,h+2,depth-inset,0,h/2-1,-(depth+inset)/2)
  contact(p,grade,0,.01,w+.28,1.6)
  if(s.playground)playground(p,w,h)
  else{
    p.box(s.wall,w,h-3.68,.81,0,(h+3.68)/2,-.405)
    shop(p,w,s,grade)
    upper(p,w,h,s,seed)
  }
  return true
}

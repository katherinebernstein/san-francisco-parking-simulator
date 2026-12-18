// East side of Stockton, from Clay (+x starts here) to Sacramento. The
// four shells use the projected heights of 05-025-E. Shops and thresholds
// step with the street, independently of their shared horizontal cornices.
import * as T from 'three'
import {canvas} from './shapes.js'
import {sash} from './taylor.js'
import {arch,cornice,fireEscape} from './masonry.js'
import {contact} from './scenery-garden.js'
import {footprintRow,roofHeight} from './lot-plan.js'

const steel=0x3a3939, cream=0xf6e4c9, bronze=0x93643a, jade=0x21443f
const two=[-1,1],pi=Math.PI
// The shop names and colors are based on the survey, with simplified
// lettering. Each line is drawn separately to suit its physical sign.
const signs={
  komi:['港 美 食 品','KOMI FOOD','#155043','#fff3d6'],
  hing:['大 興 和','DAI HING WOR','#ac2e1b','#ffed9a'],
  lian:['聯 華 公 司','LIAN HUA TRADING','#da741b','#fff7d7'],
  cafe:['新 檀 島 港 式 茶 餐 廳','Cafe New Honolulu','#ba2c22','#ffdc74'],
  bakery:['G & Y   BAKERY  RESTAURANT','','#812546','#fdecda'],
  accounts:['會 計 事 務 所','','#21465d','#d8daca'],
  ginseng:['參 茸 海 味','GINSENG  •  DRIED SEAFOOD','#ae1e19','#ffe177'],
  antique:['ANTIQUE  SHOP','古 玩 玉 器','#efbb31','#88201d'],
  kellee:['Kellee Fashion','814   S T O C K T O N','#295849','#f4e8d9'],
  styling:['名 師 廊','Perfect Styling Salon','#1678bc','#f9f6da'],
  jewelry:['協 源 金 舖','HAP YUEN JEWELRY','#d72c2a','#fff3d1'],
  boutique:['伊 人 坊','K & A  Boutique','#e46e1c','#fff2d3'],
  rainbow:['彩 虹 一 小 時 沖 印','RAINBOW EXPRESS','#137c68','#ffd16a'],
  tea:['HANG AH','TEA ROOM   →','#f2dfbf','#8e3526'],
  porcelain:['古 董 珍 玩','JADE   &   PORCELAIN','#e8b52a','#b42515'],
  number:['8 2 4','','#192427','#f4dfb1'],
  hall:['DR. SUN YAT-SEN MEMORIAL HALL OF SAN FRANCISCO','','#ada79d','#292935'],
  crown:['中國國民黨駐美國總支部','','#aaa399','#182737']
}
const keys=Object.keys(signs)
const wideStart=keys.indexOf('hall'),rowHeight=96
const wideRow=Math.ceil(wideStart/2)
const bladesY=(wideRow+keys.length-wideStart)*rowHeight
const textureHeight=bladesY+240
function rect(key){
  const i=keys.indexOf(key),wide=i>=wideStart
  const row=wide?wideRow+i-wideStart:Math.floor(i/2)
  return [wide?0:i%2*512,row*rowHeight,wide?1024:512,rowHeight]
}
export function stocktonShopSigns(){
  // One small shared map. Wide inscriptions take a full row and the
  // remaining strip at the bottom holds two long corner signs.
  const [map,g]=canvas(1024,textureHeight)
  g.textAlign='center'
  g.textBaseline='middle'
  function line(str,y,size,w,font='bold'){
    g.save()
    g.font=font+' '+size+'px '+(font==='bold'?'Arial,sans-serif':'Georgia,serif')
    g.scale(Math.min(3,w/g.measureText(str).width),1)
    g.fillText(str,0,y)
    g.restore()
  }
  for(const key of keys){
    const [a,b,bg,ink]=signs[key]
    const [x,y,w]=rect(key)
    g.save()
    g.translate(x+w/2,y)
    g.fillStyle=bg
    g.fillRect(-w/2,0,w,96)
    const shade=g.createLinearGradient(0,0,0,96)
    shade.addColorStop(0,'#0003')
    shade.addColorStop(.41,'#fff1')
    shade.addColorStop(1,'#0002')
    g.fillStyle=shade
    g.fillRect(-w/2,0,w,96)
    if(key==='crown'){
      g.clearRect(-w/2,0,w,96)
      g.fillStyle='#8b8075'
      line(a,54,74,w*.967)
    }
    g.fillStyle=ink
    line(a,b?31:51,b?43:key==='crown'?74:67,w*(key==='crown'?.967:.9))
    if(b)line(b,72,29,w*.88,key==='cafe'||key==='styling'?'italic bold':'bold')
    g.restore()
  }
  for(const [i,str] of ['華埠蔘茸店','香雅茶室點心'].entries()){
    g.save()
    g.translate(512,bladesY+i*80)
    g.fillStyle=i?'#ebe0bf':'#10654c'
    g.fillRect(-512,0,1024,80)
    g.fillStyle=i?'#9a2c20':'#f6edcd'
    // On a blade the texture is rotated clockwise. Pre-rotate each glyph.
    Array.from(str).forEach((s,k)=>{
      g.save()
      g.translate(((k+.5)/str.length-.5)*972,40)
      g.rotate(-pi/2)
      g.scale(1,11.9/str.length)
      g.font='bold 64px serif'
      g.fillText(s,0,4)
      g.restore()
    })
    g.restore()
  }
  // The small, right-to-left bronze inscription follows the arch.
  g.fillStyle='#af813f'
  g.font='bold 63px serif'
  Array.from('堂念紀父國山金舊').forEach((char,i)=>g.fillText(char,i*80+40,textureHeight-38))
  return new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.32})
}

function uv(key){
  const [x,y,w,h]=rect(key)
  return [(x+3)/1024,1-(y+h-3)/textureHeight,(x+w-3)/1024,1-(y+3)/textureHeight]
}

function sign(p,key,x,y,z,w,h){
  p.panel('stocktonShops',0xffffff,x,y,z,w,h,uv(key))
}

// Steel outriggers and two independently legible faces. Lettering on
// the large corner boards reads from top to bottom in either direction.
function blade(p,key,x,y,tall=false){
  const w=tall?1.09:1.65,h=tall?5.05:.85,z=1.31
  for(const s of two)p.box(steel,.066,.066,z,x,y+s*h*.34,z*.5)
  p.box(steel,.198,h+.112,w+.119,x,y,z)
  for(const s of two){
    const q=p.local(x+s*.105,y,z,s*pi/2)
    if(!tall)sign(q,key,0,0,0,w,h)
    else{
      const v=1-(bladesY+(key==='tea'?80:0))/textureHeight,a=w/2,b=h/2
      q.face('stocktonShops',0xffffff,[-a,b,0],[-a,-b,0],[a,-b,0],[a,b,0],[.004,v-78/textureHeight,.996,v-.002])
    }
  }
}

function awning(p,key,w){
  const tint=parseInt(signs[key][2].slice(1),16)
  // The nearly vertical fascia is legible from a low driver's seat.
  const lit=key==='cafe'||key==='jewelry'||key==='ginseng'
  const top=3.74,lip=2.938
  p.box(tint,w,.081,1.149,0,top-.05,.516)
  p.box(tint,w,.273,.048,0,lip-.125,1.442)
  p.face('stocktonShops',lit?0xffe8d8:0xe0cbbe,[-w/2,lip,1.47],[w/2,lip,1.47],
    [w/2,top,1.081],[-w/2,top,1.081],uv(key),.71)
  for(const s of two){
    const x=(w/2-.027)*s
    p.box(tint,.044,top-lip,1.098,x,(top+lip)/2,.545)
    p.face('light',tint,[x,lip,1.07],[x,lip,1.468],[x,top,1.081],[x,top,1.07],undefined,.34)
  }
  if(lit)p.panel('bloom',0xb94219,0,3.285,1.608,w,1.76)
  const n=Math.ceil(w/.304)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    p.box(tint,w/n*.748,.153,.045,x,2.709,1.439,0,pi/4)
  }
  for(const s of two){
    const u=s*(w/2-.071)
    p.rod(steel,[u,2.737,.072],[u,2.962,1.439],.021)
  }
  p.box(steel,w-.34,.069,.111,0,2.83,.61)
  p.panel('light',0xffe6b2,0,2.793,.678,w-.43,.048)
  p.panel('bloom',0xffb459,0,2.758,.74,w*.883,.562)
}

// Goods sit behind the glass. Displays deliberately stop short of the
// recessed entry, including where a single fascia spans several panes.
function wares(p,key,w){
  if(key==='cafe'){
    // Steamed buns and baked rolls at the left. The café booths and
    // hanging lamps recede behind the glass to their right.
    const width=3.14,x=(width-w)/2
    for(let j=0;j<3;j++){
      const y=.604+j*.326
      p.box(cream,width,.044,.512,x,y,-.347)
      for(let i=-6;i<=6;i++)p.globe(j%2?0xf3bd66:0xffdb9f,x+i*.231,y+.095,-.246,.111,.086,.096)
    }
    for(let i=0;i<2;i++){
      const x=width-w/2+(w-width)*(.25+.5*i)
      p.box(0x75362b,1.884,.739,.21,x,.858,-.78)
      p.box(cream,1.556,.085,.461,x,.791,-.392)
      p.box(steel,.029,.639,.036,x,2.552,-.607)
      p.globe(0xff9036,x,2.163,-.607,.176,.217,.18)
      p.panel('bloom',0xf05e26,x,2.153,-.387,1.144,1.148)
      p.box(0x9e3020,.378,.54,.037,x,1.061,-.336)
      for(let j=-2;j<=2;j++)p.panel('light',cream,x,1.061+j*.073,-.313,.249,.027)
    }
  }else if(key==='ginseng'||key==='antique'||key==='porcelain'){
    const jars=key==='ginseng'
    const n=Math.floor(w/(jars?.34:.56))
    for(let j=0;j<2;j++){
      const y=.61+j*.676
      p.box(cream,w,.044,.48,0,y,-.347)
      for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5)
        if(jars){
          p.rod(i%2?0xad6533:0xa23b23,[x,y,-.29],[x,y+.454,-.29],.136)
          p.rod(0xe5af56,[x,y+.453,-.29],[x,y+.513,-.29],.141)
          p.panel('light',0xeec992,x,y+.27,-.145,.129,.123)
        }else{
          const tone=(i+j)%2?0x8fb3a8:0xefe1c8
          if(key==='porcelain'){
            p.rod(tone,[x,y+.256,-.39],[x,y+.256,-.296],.234)
            p.rod(0x465078,[x,y+.256,-.294],[x,y+.256,-.283],.174)
            p.rod(cream,[x,y+.256,-.282],[x,y+.256,-.277],.14)
            continue
          }
          p.globe(tone,x,y+.217,-.33,.165,.208,.161)
          p.rod(tone,[x,y+.317,-.33],[x,y+.57,-.33],.092)
          p.rod(0x1e4c7b,[x,y+.52,-.33],[x,y+.55,-.33],.099)
        }
      }
    }
  }else if(key==='jewelry'){
    p.box(bronze,w,.148,.48,0,.907,-.347)
    for(let i=-1;i<=1;i++){
      const x=i*w*.28
      p.globe(cream,x,1.117,-.306,.203,.239,.168)
      for(let j=-3;j<=3;j++)p.globe(0xffce63,x+j*.051,1.091+j*j*.019,-.139,.034,.037,.034)
    }
  }else if(key==='boutique'||key==='kellee'){
    const n=Math.floor(w/.17)
    p.box(bronze,w,.042,.045,0,2.01,-.39)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),length=.79+.28*Math.sin(i*7)
      p.box([0xa63d2b,0xbf8d63,0xe6cbb4,0x346275][i%4],.136,length,.397,x,1.844-length/2,-.417)
      p.rod(steel,[x,1.819,-.39],[x,2.02,-.39],.011)
    }
  }else if(['komi','hing','lian'].includes(key)){
    const n=Math.floor(w/.213)
    for(let j=0;j<3;j++){
      p.box(0x9a613c,w,.044,.329,0,.716+j*.51,-.678)
      for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5),y=.742+j*.51,h=.246+.137*Math.sin(i*3+j)**2
        const c=[0xb36037,0xa3351c,0x839d5b,0xc68e21,0xa19982][(Math.floor(i/3)+j*2)%5]
        p.box(c,.197,h,.163,x,y+h/2,-.641)
        p.panel('light',0xf1d69b,x,y+h*.443,-.554,.126,.067)
      }
    }
  }else{
    p.box(0x694131,w,.667,.438,0,.791,-.394)
    for(let i=-1;i<=1;i++){
      const x=i*w*.285
      p.box(0xb1a190,w*.241,.742,.05,x,1.95,-.832)
      p.panel('light',i%2?0xe0c8a4:0x7bada6,x,1.95,-.794,w*.21,.648)
    }
  }
}

function produce(p,grade,x,w){
  const colors=[0xeb883a,0x8eaf46,0xe7ca97,0xbe4128]
  const n=Math.floor(w/.73)
  for(let j=0;j<n;j++){
    const at=x+w*((j+.5)/n-.5),q=p.local(at,grade(at),.485)
    q.box(0x6a4026,.693,.851,.622,0,.343,0)
    for(const h of [.23,.328,.81])q.box(0xc99152,.699,.081,.659,0,h,0)
    for(let i=-1;i<=1;i++)for(const s of two)
      q.globe(colors[j%4],i*.194,.871+s*.055,s*.133,.108,.107,.121)
    q.panel('light',0xf1d48a,0,.687,.335,.247,.144)
    q.box(0x763324,.155,.03,.014,0,.69,.344)
  }
  contact(p,grade,x,.486,w,.98)
}

function shop(p,grade,x,w,key,doorOnRight=false){
  const shut=key==='rainbow',grille=key==='jewelry'||key==='accounts'
  const market=['komi','hing','lian'].includes(key)
  const door=doorOnRight?1:-1
  const doorWidth=1.23,dx=door*(w-doorWidth-.23)/2
  const y=grade(x+dx),q=p.local(x,y,0)
  const top=3.93-y
  q.box(steel,w,.21,1.19,0,top-.073,-.513)
  for(const s of two)q.box(cream,.206,top+1,1.164,s*(w/2-.102),top/2-.5,-.474)
  if(shut){
    q.box(0x797f79,w-.217,3.56,.21,0,1.365,-.19)
    for(let i=0;i<29;i++)q.box(0x9aa39e,w-.217,.041,.093,0,.073+i*.1,-.069)
    q.box(jade,w,.856,.46,0,3.316,.128)
    sign(q,key,0,3.322,.369,w-.05,.78)
    return
  }
  q.box(0xb4ac9f,w,1.11,1.217,0,-.511,-.513)
  // Each entrance meets the sloping pavement at its own threshold.
  q.box(steel,doorWidth,2.864,.138,dx,1.42,-.684)
  q.panel('light',grille?0x47474b:0xa58260,dx,1.548,-.61,doorWidth-.119,2.275,undefined,.17)
  q.box(cream,.062,.548,.08,dx+.41,1.124,-.501)
  for(const s of two)q.box(steel,.083,2.86,.84,dx+s*doorWidth/2,1.436,-.362)
  const span=w-doorWidth-.465,center=-door*doorWidth/2
  const display=q.local(center,0,0)
  const glow=market?0xffd684:grille?0xae9377:key==='cafe'?0xb87042:0xe4b687
  display.panel('light',glow,0,1.572,-.991,span,2.771,undefined,.12)
  display.box(steel,span,.442,.116,0,2.791,-.172)
  const lamps=Math.floor(span/1.32)
  for(let i=0;i<lamps;i++){
    const u=span*((i+.5)/lamps-.5)
    display.panel('light',0xffe1ae,u,2.552,-.176,.531,.069)
  }
  display.box(grille?jade:steel,span,.994,.198,0,-.039,-.023)
  const panes=Math.ceil(span/1.32)
  for(let i=1;i<panes;i++)display.box(steel,.057,2.601,.12,span*(i/panes-.5),1.591,-.012)
  display.box(steel,span,.086,.14,0,2.364,.005)
  display.panel('glass',0xc5e7fb,0,1.606,.022,span,2.478)
  wares(display,key,span)
  if(grille){
    for(const s of two)for(let j=-3;j<=3;j++){
      const u=j*span/8,d=span*.117
      display.rod(steel,[u-s*d,.46,.077],[u+s*d,2.777,.077],.014)
    }
  }
  if(market)produce(p,grade,x+center,span)
  if(key==='cafe'){
    const board=q.local(dx-door*.902,1.71,.12)
    for(const s of two){
      board.panel('light',s>0?0xf1bf74:0xe4887a,0,s*.224,0,.421,.422)
      for(let j=-2;j<=2;j++)board.box(steel,.312,.019,.01,0,s*.224+j*.069,.013)
    }
  }
  if(key==='ginseng'){
    // Narrow red borders flank the open pantry, with gold seals and
    // the small price cards on the bins below.
    for(const s of two){
      const x=s*(w/2-.149)
      q.box(0x9e2218,.293,2.231,.034,x,1.517,.148)
      for(let i=0;i<6;i++)
        q.panel('light',0xe2b465,x,.721+i*.318,.17,.129,.149)
    }
    for(let j=-1;j<=1;j++){
      const u=center+j*span*.292
      q.box(0x744429,span*.258,.598,.522,u,.257,.341)
      q.box(0xb7774c,span*.28,.112,.584,u,.589,.349)
      q.panel('light',0xeabcd0,u,.453,.616,.393,.148)
      for(let i=-2;i<=2;i++)q.globe(j?0xbf8752:0xeaac61,u+i*.143,.661,.384,.085,.061,.129)
    }
    contact(p,grade,x+center,.361,span,.877)
  }
  if(key==='accounts'){
    q.box(jade,w,1.085,.13,0,3.362,.029)
    sign(q,key,0,3.471,.103,w-.081,.634)
  }else awning(q,key,w-.048)
}

function shops(p,w,grade,entries){
  let left=-w/2
  for(const [fraction,key,right] of entries){
    const width=w*fraction
    shop(p,grade,left+width/2,width,key,right)
    left+=width
  }
}

// Alternating curtains and rolled blinds break up the rows of
// residential windows. The sequence stays fixed when a block reloads.
function casement(p,x,y,w,h,tone,lit,bay){
  sash(p,x,y,w,h,tone,lit)
  const mode=bay%5
  if(mode===1||mode===3){
    const width=w*(mode===3?.186:.301)
    for(const s of two){
      const u=x+s*(w-width)*.5
      p.panel('light',lit?0x95603d:0x2c333f,u,y,.154,width,h,undefined,.38)
      p.panel('light',lit?0x825139:0x212738,u+s*width*.197,y,.156,width*.211,h,undefined,.367)
    }
  }else if(mode===4){
    const height=h*.394,top=y+h/2
    p.panel('light',lit?0xbfa480:0x454851,x,top-height*.5,.153,w,height,undefined,.78)
    for(let i=1;i<=7;i++)
      p.panel('light',lit?0x826e57:0x2c2d32,x,top-height*i/7,.155,w,.021)
  }
}

// The two brick buildings have very different window rhythms. The
// buff-brick Clay corner has paired sashes under shallow segmental arches.
function brick(p,w,h,n,buff,returnWall=false){
  const wall=buff?0xddac76:0xbc684b,lintel=buff?0xbb895b:0xe4ba86
  const count=buff?2:4,rise=buff?3.71:3.474
  const base=returnWall?-2.1:3.72
  p.panel('chinatownBond',wall,0,(base+h)/2,.009,w,h-base,[0,0,w/2.57,(h-base)/2.46],.88)
  for(let j=0;j<count;j++)for(let i=0;i<n;i++){
    const y=h-2.672-j*rise,x=w*((i+.5)/n-.5)
    const lit=(i*4+j*7+n)%11<4
    if(buff){
      const u=Math.min(1.943,w/n*.675)
      arch(p,x,y+.946,.081,u/2,.248,.138,lintel,lit?0xcd9c66:0x343337)
      for(const s of two)casement(p,x+s*u*.247,y,u*.468,1.833,0x624437,lit,i*3+j)
      p.box(lintel,u+.348,.115,.264,x,y-1.04,.094)
    }else{
      casement(p,x,y,1.016,1.979,0xd5c5ac,lit,i+3*j)
      p.box(lintel,1.374,.111,.249,x,y+1.094,.126)
    }
  }
  for(const y of (buff?[4.11,6.43]:[4.676,h-1.281]))p.box(lintel,w,.178,.175,0,y,.062)
  cornice(p,w,h,buff?0x986543:0x9f4630,buff?0xb27a56:0x873824,true)
}

function clayCorner(p,w,h,grade){
  brick(p,w,h,7,true)
  shops(p,w,grade,[[.198,'komi',true],[.168,'hing'],[.161,'lian',true],[.473,'cafe',true]])
  fireEscape(p,w*.309,6.868,2,3.71,3.42,0x634334)
  blade(p,'cafe',w*.249,5.261)
  blade(p,'komi',-w*.444,7.275,true)
  blade(p,'komi',-w*.421,3.968)
  // Small diamond patterns run along two courses of the buff brick.
  for(let j=0;j<2;j++)for(let i=0;i<22;i++)
    p.box(0xb17e53,.218,.218,.081,w*((i+.5)/22-.5),5.922+j*3.71,.058,0,pi/4)
}

function sunHall(p,w,h,grade){
  const chalk=0xe8d9ca,ink=0x192836
  p.panel('stone',chalk,0,(3.72+h)/2,.01,w,h-3.72,[0,0,4,3])
  // The narrow second and final windows are part of the asymmetric front.
  const widths=[1.13,.74,1.32,1.49,1.33,1.23,.934]
  for(let i=0;i<7;i++)for(let j=0;j<2;j++){
    const x=w*[-.426,-.352,-.24,-.099,.096,.251,.418][i]
    const y=7.73+3.67*j,u=widths[i],lit=(i+2*j)%3===1
    arch(p,x,y+.91,.076,u/2,.142,.127,chalk,lit?0xd59560:0x414750)
    casement(p,x,y,u,1.791,0xb7a58f,lit,i+2*j)
  }
  fireEscape(p,.177*w,6.275,2,3.67,4.418,0x918880)
  for(const y of [4.182,5.502,5.827,h-.122])
    p.box(y<6?jade:chalk,w,.133,.235,0,y,.084)
  sign(p,'crown',0,h-.946,.07,w*.739,1.189)
  for(const s of two){
    const x=w*.412*s,y=h-.936
    p.rod(ink,[x,y,.027],[x,y,.126],.513)
    for(let j=0;j<6;j++)p.box(cream,.79,.062,.046,x,y,.133,0,j*pi/6)
    p.rod(cream,[x,y,.149],[x,y,.176],.214)
  }
  for(let i=0;i<17;i++){
    const x=w*((i+.5)/17-.5)
    p.panel('light',i%3?0x4c5152:0x735741,x,4.743,.054,w/17-.097,1.012,undefined,.46)
    p.box(jade,.072,1.016,.118,x+w/34,4.736,.092)
  }
  sign(p,'hall',w*.139,5.319,.231,w*.718,.511)
  const hall=w*.275,x=-w/2+hall/2
  const door=p.local(x,grade(x),0)
  // Set the doors back a metre behind the arch. The green plinth is
  // split so the entrance stays open all the way to the tiled threshold.
  door.box(chalk,hall,2.847,1.396,0,4.605,-.474)
  door.box(chalk,hall+.128,.151,.581,0,6.043,.192)
  const r=1.576
  arch(door,0,3.23,.281,r,1.215,.34,chalk,0x272329)
  door.box(jade,2*r,3.248,.123,0,1.617,-.873)
  for(const s of two){
    const u=hall*.5-r,c=s*(r+u/2)
    door.box(chalk,u,2.218,1.373,c,2.162,-.477)
    door.box(jade,u,1.914,1.427,c,.094,-.452)
    door.box(jade,u+.032,.119,1.496,c,1.077,-.431)
    door.box(chalk,.342,2.119,.271,s*(r+.177),2.144,.314)
    door.box(jade,.496,.174,.405,s*(r+.183),3.227,.37)
    door.panel('light',0xbd8959,s*.408,1.542,-.807,.699,2.043,undefined,.147)
    door.panel('light',0x735037,s*1.203,1.542,-.807,.523,2.043,undefined,.119)
    door.box(bronze,.054,.497,.065,s*.175,1.139,-.733)
    for(let j=0;j<4;j++)door.box(jade,.034,2.041,.042,s*(1.008+j*.135),1.55,-.76)
    door.box(steel,.164,.368,.142,s*2.38,2.487,.259)
    door.panel('light',0xffdfab,s*2.38,2.487,.34,.122,.302)
    door.panel('bloom',0xffb75d,s*2.38,2.487,.376,1.189,1.49)
  }
  door.box(steel,.561,.835,.058,1.99,1.532,.318)
  door.panel('light',0xc2aa82,1.99,1.532,.357,.489,.722)
  for(let i=0;i<6;i++)door.box(steel,.332-i*.009,.027,.016,1.99,1.762-i*.094,.368)
  door.box(jade,2*r,.21,.197,0,3.199,.33)
  door.box(chalk,3.236,.283,1.329,0,-.055,-.244)
  door.box(jade,2*r,.119,.155,0,2.682,-.766)
  door.box(cream,1.895,.083,.173,0,3.116,-.406)
  door.panel('light',0xffdd96,0,3.077,-.311,1.728,.055)
  door.panel('bloom',0xeeaf77,0,3.021,-.275,2.413,.996)
  for(let i=0;i<8;i++){
    const a=(i-3.5)*.262,u=i*80/1024
    door.panel('stocktonShops',0xffd799,2.138*Math.sin(a),3.558+1.581*Math.cos(a),.268,
      .397,.397,[u+.003,.002,u+.075,78/textureHeight])
  }
  const shopsWidth=w-hall
  shops(p.local(hall/2,0,0),shopsWidth,t=>grade(t+hall/2),
    [[.35,'accounts'],[.332,'ginseng',true],[.318,'antique']])
  // The roof flag above the plaque, with the canton at the hoist.
  p.rod(steel,[0,h,-.156],[0,h+2.613,-.156],.039)
  const flag=p.local(0,h+2.066,-.156)
  flag.box(0xbc3027,.761,.882,.03,-.38,0,0)
  flag.box(0x17285c,.755,.434,.046,-.38,.218,0)
  flag.rod(cream,[-.379,.218,-.032],[-.379,.218,.032],.126)
  flag.local(-.754,0,0,-.239).box(0xbc3027,.768,.88,.034,-.376,-.025,0,0,.071)
}

function arcade(p,w,h,grade){
  p.panel('stone',0xb9996f,0,(h+3.71)/2,.01,w,h-3.71,[0,0,5,1])
  cornice(p,w,h,0xb38758,0x917045)
  // A single-story row with stepped parapet and recessed roller doors.
  for(const y of [4.211,5.322])p.box(0x927348,w,.115,.251,0,y,.08)
  p.box(0xefe1bb,w,.067,.297,0,5.428,.129)
  for(let i=0;i<=4;i++){
    const x=(w-.38)*(i/4-.5)
    p.box(0xc4a87c,.358,3.73,.195,x,5.731,.064)
    p.box(cream,.419,.116,.341,x,7.561,.062)
    if(i===4)break
    const center=w*((i+.5)/4-.5)
    p.box(0x967550,3.851,.731,.136,center,6.191,.049)
    p.panel('stone',0xb79366,center,6.191,.127,3.738,.623)
    for(let j=-2;j<=2;j++){
      p.panel('light',j===i?0x9c764f:0x54545a,center+j*.843,4.761,.052,.79,.945,undefined,.381)
      p.box(bronze,.072,1.104,.123,center+j*.843+.415,4.742,.09)
      p.box(0xe3c297,.274,.274,.148,center+j*.691,6.193,.116,0,pi/4)
    }
  }
  shop(p,grade,-w*.375,w/4,'porcelain',true)
  shop(p,grade,w*.375,w/4,'kellee')
  for(const s of two){
    const x=s*w/8,y=grade(x),q=p.local(x,y,0)
    q.box(0x665347,w/4,5.19,1.137,0,1.457,-.626)
    if(s<0){
      // The tenancy at 824 is uncertain. Leave a numbered, gated
      // vestibule in the older shop bay without inventing a shop name.
      q.box(steel,4.79,3.713,.101,0,1.359,.007)
      q.panel('light',0xa8876d,0,1.653,.067,4.582,2.926,undefined,.131)
      for(let i=-4;i<=4;i++)q.box(jade,.074,3.173,.091,i*.56,1.562,.107)
      for(const i of two)q.box(cream,.036,.637,.105,i*.096,1.217,.183)
      q.box(jade,4.685,.386,.151,0,2.75,.163)
      sign(q,'number',0,2.748,.249,.95,.318)
      for(const k of two){
        q.box(jade,1.579,.296,.144,k*1.486,.105,.12)
        q.box(jade,1.579,.059,.139,k*1.486,1.09,.12)
        for(let j=-4;j<=4;j++)q.box(steel,.031,2.61,.061,k*1.486+j*.173,1.341,.179)
      }
    }else{
      q.box(0x938373,w/4-.281,3.829,.095,0,1.479,.016)
      for(let i=0;i<29;i++)q.box(0x544c43,w/4-.32,.031,.079,0,.073+i*.112,.07)
      q.box(0x40322a,.173,.189,.069,0,.144,.123)
    }
    q.box(0x927348,w/4,.293,.789,0,3.464,.252)
    q.panel('light',0xffcb71,0,3.314,.567,1.49,.064)
    q.panel('bloom',0xffad54,0,3.263,.618,1.968,1.245)
  }
}

function sacramentoCorner(p,w,h,grade){
  brick(p,w,h,7,false)
  shops(p,w,grade,[[.267,'styling'],[.235,'jewelry',true],[.249,'boutique'],[.249,'rainbow']])
  for(const s of two)fireEscape(p,w*.228*s,4.627,4,3.474,3.136,0x9d9993)
  blade(p,'jewelry',-1.115,4.266)
  blade(p,'boutique',1.329,4.384)
}

function returnWall(p,w,h,grade,clay){
  brick(p,w,h,clay?3:4,clay,true)
  fireEscape(p,clay?-2.02:1.461,clay?6.868:4.627,clay?2:4,clay?3.71:3.474,3.22,clay?0x633b2a:0x898785)
  const n=clay?2:3
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),u=w/n,y=grade(x)
    const q=p.local(x,y,.047)
    q.box(clay?0xae7d4a:0x963b2a,u,5.04,.187,0,1.461,.054)
    const lobby=!clay&&i===1
    q.box(steel,u-.163,3.676,.161,0,1.364,.191)
    q.panel('light',clay?0xc59772:lobby?0xa77948:0x805f4a,0,1.621,.279,u-.394,2.522,undefined,.172)
    if(lobby){
      for(const s of two){
        q.box(0x614332,.141,2.864,.41,s*1.04,1.422,.39)
        q.box(steel,.066,2.684,.077,s*.886,1.323,.337)
        q.box(bronze,.053,.573,.08,s*.148,1.163,.416)
        for(let j=0;j<4;j++)q.box(steel,.031,2.139,.042,s*(.196+j*.17),1.461,.356)
      }
      q.box(steel,.12,2.764,.131,0,1.362,.337)
      q.box(cream,2.246,.569,.867,0,-.158,.42)
    }else{
      const n=clay?5:3
      for(let j=0;j<n;j++){
        const x=(u-.483)*((j+.5)/n-.5)
        q.box(0x5a342a,.598,.81,.089,x,1.862,.335)
        q.panel('light',j%2?0x59878a:0xc59269,x,1.862,.389,.537,.742)
        for(let k=0;k<3;k++)q.panel('light',0xddc399,x,1.768-.067*k,.396,.415-k*.023,.029)
      }
      if(clay&&i)for(let j=-8;j<=8;j++)q.box(steel,.044,2.703,.078,j*.246,1.593,.484)
      q.box(steel,u,1.118,.531,0,-.117,.266)
      q.box(bronze,u-.07,.106,.587,0,.459,.306)
      q.box(steel,u-.236,.077,.197,0,2.421,.425)
      for(const s of two)q.box(steel,.064,2.785,.144,s*u*.147,1.526,.446)
    }
    q.panel('glass',0x9aabb7,0,1.68,.521,u-.256,2.612)
    q.box(steel,u,.828,.85,0,3.266,.434)
    if(clay||!i)sign(q,clay?i?'komi':'bakery':'rainbow',0,3.284,.869,u-.105,.702)
    else for(let j=0;j<6;j++)q.box(0x966f48,u-.17,.063,.074,0,2.919+j*.138,.881)
    q.panel('light',0xffdca1,0,2.832,.693,u*.48,.051)
    q.panel('bloom',0xffa954,0,2.786,.722,u*.84,.674)
    for(const s of two)q.box(steel,.156,3.37,.569,s*(u/2-.082),1.267,.291)
  }
  if(!clay){
    blade(p,'tea',-w*.437,6.812,true)
    sign(p,'tea',-w*.344,4.026,.257,2.741,.924)
  }
  contact(p,grade,0,.17,w,1.52)
}

export function stocktonMarkets(lot,ctx){
  const {id,block,side,a,b,width:w,depth,corner,driveway}=ctx
  if(id!==5||block.index!==25||block.name!=='Stockton'||side!==-1)return false
  const clay=b===31.33&&a<11,sac=a===72.32&&b>87
  const hall=a===31.33&&b===51.865,row=a===51.865&&b===72.32
  // 87.60–91.53 is a curb cut. Only its first 32 cm overlap this
  // corner, which has a roller shutter and no display on the pavement.
  if(!(clay||sac||hall||row)||driveway!=null)return false
  const h=ctx.height??roofHeight(footprintRow(id,block.index,side),a,b)
  const base=ctx.grade(0),p=lot.local(0,base,0),grade=x=>ctx.grade(x)-base
  const color=clay?0xc99159:sac?0x9e4834:hall?0xe6d9cd:0xbc9961
  p.box(color,w,h+2.74,depth-1.06,0,(h-2.74)/2,-(depth+1.06)/2)
  p.box(color,w,h-3.71,1.06,0,(h+3.71)/2,-.53)
  contact(p,grade,0,.046,w+.023,1.65)
  if(clay)clayCorner(p,w,h,grade)
  else if(sac)sacramentoCorner(p,w,h,grade)
  else if(hall)sunHall(p,w,h,grade)
  else arcade(p,w,h,grade)
  // Both party walls are exposed where the skyline drops to one story.
  if(sac||hall){
    const direction=sac?-1:1,low=7.12
    const end=p.local(direction*w/2,0,-depth/2,direction*pi/2)
    end.panel(sac?'chinatownBond':'stone',sac?0x985041:0xd6c8b6,0,(h+low)/2,.009,depth,h-low,[0,0,depth/2.74,(h-low)/2.58],.687)
    end.box(steel,depth,.136,.207,0,h-.099,.022)
    end.box(steel,.107,h-low,.112,depth*.267,(h+low)/2,.083)
    for(let i=0;i<4;i++)end.box(0x9d9081,.221,.072,.194,depth*.267,low+(h-low)*(i+.5)/4,.08)
  }
  if(corner){
    const q=p.local(corner.side*w/2,0,-depth/2,corner.side*pi/2)
    returnWall(q,depth,h,x=>corner.grade(x)-base,clay)
  }
  return true
}

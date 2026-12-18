import * as T from 'three'
import {twentyFirst,missionPrints,arcanaFront,missionLofts} from './mission-21st.js'
import {canvas} from './shapes.js'
import {contact,planter} from './scenery-garden.js'
import {plainJane,guerrero23rd} from './guerrero.js'
import {fairOaksAlley,fairOaksCorner} from './fair-oaks.js'

const pair=[-1,1], iron=0x232729, cream=0xe6d7b9, teal=0x244439, red=0x952126, brass=0xad7c4b
const text={
  saintJames:['SAINT JAMES CHURCH','#f1ecdd','#a88545'],
  wine:['WINE','#252436','#f3efe0'],liquor:['LIQUOR','#252436','#f3efe0'],
  central:['CENTRAL','#29628a','#fff8de'],cleaners:['CLEANERS','#29628a','#fff8de'],
  plainJane:['P L A I N    J A N E','#645950','#fff3e0'],salon:["VICTOR’S  HAIR  SALON",'#393732','#ffeed7'],
  optometry:['STAMPER OPTOMETRY','#646467','#faf9ec'],
  since:['OPTOMETRY SINCE 1913','#646467','#faf9ec'],
  arcana:['A R C A N A','#244a3d','#cbb488'],lolinda:['L O L I N D A','#85251e','#ffce88'],
  purple:['PURPLE STAR','#373044','#e8e2ca'], evergreen:['Evergreen   SUPERMARKET','#157053','#fff0c6'],
  produce:['FRESH PRODUCE     •     MEAT     •     GROCERY','#1b654b','#f5e6cd'],
  casa:['CASA','#164374','#ecf1fa'], cash:['CASHING     PAYROLL','#1a3861','#e3dfcb'],
  mission:['NEW   MISSION','#faf0c3','#221d1b'], movies:['ALAMO   DRAFTHOUSE','#f9edca','#352727'],
  theater:['A L A M O    D R A F T H O U S E','#86242b','#f6dea6'],
  bakery:['Noe Valley Bakery','#78382d','#f9ecc8'], chocolate:['CHOCOLATE COVERED','#285775','#fff5de'],
  books:['NOE   VALLEY   BOOKS','#184e65','#f2e7cc'], fiorella:['F I O R E L L A','#272825','#edcc98'],
  new:['N E W','#8f2025','#f0ddab'], bikes:['VALENCIA   CYCLERY','#9e2e24','#fff4df'],
  marsh:['THE    MARSH','#192229','#fffdec'],skin:['S K I N S P I R I T','#f5f3ee','#312e2d'],
  sushi:['S U S H I    E A S Y','#28282d','#f6dbb3'],sale:['S  A  L  E !','#f0f0e9','#c22227']
}
const keys=Object.keys(text)
// Paired rows fit above the blade letters, which begin at pixel 1536.
const rowHeight=Math.floor(1536/Math.ceil(keys.length/2))
export function missionMaterials(){
  const [map,g]=canvas(2048,2048)
  keys.forEach((k,i)=>{
    const [name,bg,fg]=text[k],x=i%2*1024,y=Math.floor(i/2)*rowHeight
    g.fillStyle=bg;g.fillRect(x,y,1024,rowHeight)
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg
    const size=Math.min(rowHeight-12,119)
    g.font=k==='saintJames'?'bold 87px Georgia':k==='evergreen'||k==='bakery'?'italic bold '+size+'px Georgia':
      k==='sale'?'italic 900 '+size+'px Arial':'bold '+size+'px Arial'
    const stretch=['wine','liquor','central','cleaners','optometry','since'].includes(k)?899/g.measureText(name).width:1
    g.save()
    g.translate(x+512,y+rowHeight/2+3)
    g.scale(stretch,1)
    g.fillText(name,0,0,973)
    g.restore()
  })
  // Neon tube outlines are redrawn at sign scale. Letter cells occupy the
  // bottom atlas row so the two faces of the blade can share one material.
  g.fillStyle='#8f2025';g.fillRect(0,1536,2048,512)
  ;[...'MISSION'].forEach((letter,i)=>{
    g.font='900 341px Arial'
    for(const [stroke,thickness] of [['#401f23',31],['#ead1ad',19],['#a53230',6]]){
      g.strokeStyle=stroke;g.lineWidth=thickness
      g.strokeText(letter,144+288*i,1765,232)
    }
  })
  const [brick,b]=canvas(512,512)
  b.fillStyle='#ad8468';b.fillRect(0,0,512,512)
  for(let j=0;j<16;j++)for(let i=-1;i<6;i++){
    b.fillStyle=['#a25e38','#a8603c','#aa673f','#a5613f','#945138'][Math.abs(i*3+j+j*i)%5]
    b.fillRect((i+j%2*.5)*512/6,j*32,83,29)
  }
  brick.wrapT=brick.wrapS=T.RepeatWrapping
  const standard=map=>new T.MeshStandardMaterial({map,vertexColors:true,roughness:.78})
  const [plaster,grain]=canvas(256,256)
  const pixels=grain.createImageData(256,256)
  let seed=56
  for(let i=0;i<pixels.data.length;i+=4){
    seed=seed*16807%2147483647
    const shade=239+seed%17
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=shade
    pixels.data[i+3]=255
  }
  grain.putImageData(pixels,0,0)
  plaster.wrapT=plaster.wrapS=T.RepeatWrapping
  const stucco=standard(plaster)
  stucco.side=T.DoubleSide
  return {missionPrints:standard(missionPrints()),missionSigns:standard(map),missionBrick:standard(brick),stucco}
}
export function missionCorner(p,block,road){
  fairOaksCorner(p,block,road,label)
}
function label(p,name,x,y,z,w,h){
  const i=keys.indexOf(name),u=(i%2)*.5,v=1-Math.floor(i/2)*rowHeight/2048
  p.panel('missionSigns',0xffffff,x,y,z,w,h,[u+.002,v-(rowHeight-4)/2048,u+.498,v-.002])
}
function lintel(p,w,h,c,z=.062){
  p.box(c,w,.168,.25,0,h-.115,z)
  p.box(c,w+.015,.096,.379,0,h+.012,z)
  p.box(iron,w,.044,.32,0,h-.226,z)
}
function windowBay(p,x,y,z,w,h,c,n=2,shade=true){
  p.box(0x273035,w+.045,h+.015,.04,x,y,z)
  for(const s of pair){
    p.box(c,.082,h+.105,.151,x+s*w*.5,y,z+.045)
    p.box(c,w+.17,.095,.185,x,y+s*h*.5,z+.04)
  }
  for(let i=1;i<n;i++)p.box(c,.043,h,.083,x+w*(i/n-.5),y,z+.047)
  p.box(c,w,.038,.089,x,y+h*.114,z+.066)
  if(shade)p.box(0xb6ab98,w-.09,h*.29,.018,x,y+h*.348,z+.029)
  p.panel('glass',0x9dbad2,x,y,z+.058,w-.082,h-.088)
}
function display(p,x,pane,site,i){
  const stocked=['evergreen','books','bakery','chocolate','purple'].includes(site)
  if(stocked){
    const rows=site==='bakery'?2:site==='books'?5:4
    const count=site==='books'?11:site==='bakery'?4:7
    for(let k=0;k<rows;k++){
      const y=.694+k*.382
      p.box(0xaf7949,pane-.034,.057,.416,x,y,-.777)
      for(let j=0;j<count;j++){
        const col=x+(j-(count-1)*.5)*pane*.91/count
        if(site==='bakery'){
          p.globe(k?0xc97b36:0xd2a05b,col,y+.127,-.717,.192,.104,.132)
        }else{
          const height=.151+.052*((k+j+i*j+3)%4)
          p.box([0x75362f,0xd2b685,0x4a6548,0xd49b4c,0x456171,0x9f4531][(i+j+k*i+k+4)%6],
            pane*.83/count,height,.169,col,y+height/2+.036,-.69)
        }
      }
    }
  }else if(site==='marsh'||site==='newMission'){
    // Framed movie posters in the two flanking bays.
    p.box(brass,pane*.731,1.531,.073,x,1.609,-.208)
    p.box(i?0x314653:0x952e29,pane*.69,1.456,.037,x,1.609,-.164)
    p.rod(i?0xac5947:0x25343a,[x,1.772,-.14],[x,1.772,-.111],.382)
    for(let k=0;k<3;k++)p.box(cream,pane*(k?.31:.57),k?.021:.096,.019,x,1.291-k*.111,-.097)
  }else{
    p.box(0xb39873,pane-.21,.078,.698,x,.981,-.938)
    for(let j=-1;j<=1;j++)p.box(0x32241e,.057,.988,.056,x+j*pane*.346,.505,-.938)
    p.box(0x5a4a3d,.221,.29,.22,x,1.168,-.985)
    for(let j=-1;j<=1;j++)p.globe(0x465332,x+.106*j,1.432-Math.abs(j)*.05,-.985,.093,.184,.121)
  }
  const y=2.36-((i+site.length)%3)*.102
  p.rod(iron,[x,2.96,-.674],[x,y,-.674],.011)
  p.globe(0xffda93,x,y,-.674,.124,.141,.124)
}
function store(p,w,c,site,doors=1){
  const n=w<8.2?4:5
  const pane=w/n,start=Math.floor((n-doors)/2)
  p.box(0x45362b,w-.08,4.24,.114,0,1.82,-1.532)
  p.box(0x997c60,w-.04,.101,1.69,0,.016,-.712)
  for(let i=0;i<n;i++){
    const x=pane*(i-(n-1)/2),door=i>=start&&i<start+doors
    const z=door?-.545:.016
    if(!door){
      p.box(c,pane,1.45,.45,x,-.098,-.21)
      display(p,x,pane,site,i)
      p.panel('glass',0x8fb3ce,x,1.773,z,pane-.093,2.283)
    }else{
      p.box(c,pane,.23,.12,x,.18,z)
      p.box(0x1f2020,pane-.085,2.463,.101,x,1.54,-1.383)
      p.box(c,pane-.077,.045,.075,x,1.061,z+.038)
      p.panel('glass',0x869891,x,1.46,z,pane-.068,2.35)
      p.rod(brass,[x+pane*.32,.865,z+.125],[x+pane*.32,1.597,z+.125],.026)
      for(const s of pair)p.box(c,.084,2.953,.691,x+s*(pane*.5-.03),1.493,-.287)
    }
    p.box(c,.086,3.361,.167,x-pane*.5,1.52,.023)
    p.box(c,pane,.11,.126,x,2.586,z+.05)
    p.box(cream,pane-.093,.287,.05,x,2.744,-.64)
    p.box(c,.043,.285,.083,x,2.749,z+.039)
  }
  p.box(c,.109,3.361,.167,w*.5-.031,1.52,.023)
  p.box(c,w,.716,.376,0,3.228,-.012)
}
function tower(p,w){
  const oxblood=0x70262a,clay=0xb64238
  // The marquee projects over the sidewalk. Its side faces and both
  // directions of the blade can be read on the approach to 22nd Street.
  p.box(red,w,10.7,.36,0,8.938,-.133)
  for(const s of pair){
    p.box(oxblood,.67,11.42,.46,s*(w*.5-.36),8.75,.091)
    p.box(clay,.132,11.42,.52,s*(w*.5-.63),8.75,.099)
    for(let i=0;i<6;i++)p.box(cream,w*.5-.33,.052,.165,s*w*.252,9.29+i*.69,.115)
    for(let i=0;i<4;i++)p.box(oxblood,.18,7.8,.278,s*(1.127+i*.431),8.34,.13)
    for(const y of [9.76,16.37])p.rod(iron,[s*3.19,y-2.93,0],[s*.31,y,2.4],.036)
  }
  p.box(iron,.92,16.86,2.84,0,12.657,1.497)
  for(const s of pair){
    const face=p.local(s*.475,0,1.497,s*Math.PI/2)
    face.box(red,2.826,16.651,.114,0,12.65,.048)
    for(let i=0;i<7;i++){
      const y=17.951-1.853*i
      face.panel('missionSigns',0xffffff,0,y,.129,2.254,1.849,
        [(288*i+4)/2048,86/2048,(288*i+284)/2048,506/2048])
      face.box(brass,2.65,.048,.049,0,y-.923,.12)
    }
    label(face,'new',0,19.586,.142,2.287,.915)
    face.box(brass,2.764,.078,.192,0,20.774,.131)
    for(const k of pair){
      face.box(cream,.053,16.549,.118,k*1.32,12.65,.13)
      face.box(red,.247,1.03,.162,k*1.152,20.779,.135)
    }
  }
  p.box(red,.934,16.68,.088,0,12.68,2.937)
  for(let i=0;i<19;i++)p.box(cream,.934,.059,.094,0,5.069+i*.86,2.966)
  p.box(oxblood,w-.44,1.581,3.092,0,4.23,1.445)
  for(const s of pair){
    const face=p.local(s*(w/2-.22),4.203,1.454,s*Math.PI/2)
    label(face,'mission',0,.247,.021,2.83,.459)
    label(face,'movies',0,-.212,.021,2.83,.459)
    for(let i=0;i<19;i++)face.globe(0xffdb90,-1.425+i*.158,.641,.089,.078,.078,.069)
    p.box(brass,w-.296,.096,3.181,0,4.195+s*.709,1.446)
  }
  label(p,'mission',0,4.474,3.006,w-.853,.512)
  label(p,'movies',0,3.972,3.006,w-.853,.489)
  for(let j=0;j<2;j++)for(let i=0;i<28;i++)p.globe(0xffde94,(i-13.5)*(w-.981)/27,3.393,.628+j*2.023,.083,.077,.083)
  store(p,w,oxblood,'newMission',3)
  label(p,'theater',0,3.112,.208,w*.784,.503)
}
function arches(p,w,h){
  const ink=0x233430
  store(p,w,0x956844,'arches')
  p.panel('missionBrick',0xffffff,0,(h+3.42)/2,.009,w,h-3.42,[0,0,w/1.56,(h-3.42)/1.56])
  label(p,'cash',-w*.246,3.199,.227,w*.474,.519)
  label(p,'casa',w*.25,3.199,.227,w*.45,.541)
  const step=w/3,r=step*.428
  for(let j=-1;j<=1;j++){
    const x=j*step,y=h-1.713
    p.box(cream,r*2,y-4.35,.113,x,(y+4.35)/2,.069)
    for(let k=0;k<16;k++){
      const point=i=>[x+r*Math.cos(i*Math.PI/16),y+r*Math.sin(i*Math.PI/16),.127]
      const a=point(k),b=point(k+1),mid=[x,y,.127]
      p.face('stone',cream,mid,a,b,mid)
      p.rod(ink,a,b,.045)
    }
    p.rod(ink,[x,y+.493,.133],[x,y+.493,.183],.166)
    for(const s of pair){
      windowBay(p,x+s*r*.477,y-1.112,.211,r*.855,2.143,ink,1,true)
      for(let k=0;k<8;k++){
        const point=i=>[x+s*r*.477+r*.429*Math.cos(i*Math.PI/8),y-.04+r*.35*Math.sin(i*Math.PI/8),.26]
        p.rod(ink,point(k),point(k+1),.042)
      }
    }
  }
  for(let j=0;j<25;j++)p.rod(teal,[-w*.49+j*(w*.98/24),h+.047,-.472],[-w*.49+j*(w*.98/24),h-.143,.366],.147)
}
function market(p,w){
  const green=0x265d41
  store(p,w,green,'evergreen')
  p.box(green,w,1.23,1.502,0,3.317,.668)
  label(p,'evergreen',0,3.472,1.435,w-.322,.749)
  label(p,'produce',0,2.933,1.452,w-.456,.258)
  for(let i=0;i<6;i++)p.box(0x31533a,w*.151,1.681,.224,(i-2.5)*w/6,5.201,.055)
  for(const s of pair){
    p.box(cream,w,.051,1.531,0,3.317+.577*s,.713)
    const side=p.local(-w*.339,4.69,1.03,Math.PI*.5*s)
    if(s===-1)side.box(green,1.926,1.387,.162,0,0,0)
    label(side,'evergreen',0,.184,.096,1.797,.512)
    label(side,'produce',0,-.272,.096,1.797,.365)
    for(let i=0;i<3;i++){
      const x=s*(1.705+i*1.197)
      p.box(0x492f1b,1.14,.811,.751,x,.407,.592)
      for(let n=0;n<2;n++){
        const y=.74+n*.441,z=.967-n*.359
        p.box(0xaf7746,1.117,.193,.457,x,y,z,.186)
        for(let a=-3;a<=3;a++)for(let b=0;b<2;b++)
          p.globe([0xbf3525,0xed9128,0x74904c,0xe8b64c,0xac3037,0x85a643][(i*2+n+(s>0?3:0))%6],
            x+a*.143,y+.147+b*.053,z+.082-b*.166,.171,.164,.176)
      }
    }
  }
}
function loft(p,w,h,lotIndex){
  const ochre=[0xeeb774,0xdbc599,0xcd8e63,0xaea690],n=lotIndex>=93&&lotIndex<133?7:4
  const stride=(h-3.85)/n,step=w/3
  for(let i=0;i<n;i++)for(let j=-1;j<=1;j++){
    const x=j*step,y=3.85+stride*(i+.5)
    const c=lotIndex>93?[0xf1e8dc,0xc76443,0xdad9cd,0xe0dfd5][(i*5+j+Math.floor(lotIndex))%4]:ochre[(j+2+i)%4]
    p.box(c,step-.053,stride-.046,.11,x,y,.017)
    windowBay(p,x,y+.212,.119,step*.619,stride*.572,iron,2,(i+j)%3!==1)
    if(lotIndex>93&&j===1){
      p.box(iron,step*.88,.078,.856,x,y-stride*.399,.4)
      p.panel('glass',0xa6c6d0,x,y-stride*.399+.503,.842,step*.87,.91)
      p.box(iron,step*.879,.049,.046,x,y-stride*.399+.971,.843)
    }
  }
}
function workshop(p,w,h,key){
  const c=key==='bikes'?0x315071:iron
  store(p,w,c,key)
  if(key!=='annex'&&key!=='workshop')label(p,key,0,3.216,.2,w*(key==='bikes'?.932:.681),.527)
  for(const s of pair)windowBay(p,w*.238*s,(h+3.43)/2,.042,w*.381,h-4.32,iron,5,false)
  if(key==='workshop'){
    p.box(red,w*.977,.112,1.727,0,3.362,.75,.381)
    p.box(red,w*.979,.288,.094,0,3.013,1.5)
    for(let j=0;j<15;j++)p.box(0x2b5036,w/15-.037,2.864,.08,(j-7)*w/15,1.513,.128)
    for(let j=0;j<10;j++)p.box(0x344239,w,.032,.066,0,.277+j*.272,.177)
  }else if(key==='annex'){
    p.box(0x423530,w-.216,.131,1.851,0,3.395,.836,.135)
    for(const s of pair)p.box(iron,.087,3.443,.112,s*w*.442,1.619,1.663)
  }else if(key==='bikes'){
    for(const s of pair)bike(p.local(s*w*.337,.657,-.323),s>0?0xf99a45:0xb33a2a)
  }
}
function bike(p,c){
  for(const s of pair){
    const point=i=>[s*.555+.339*Math.cos(i*Math.PI/8),.344+.339*Math.sin(i*Math.PI/8),0]
    for(let i=0;i<16;i++)p.rod(iron,point(i),point(i+1),.026)
    for(let i=0;i<8;i++)p.rod(cream,[s*.555,.344,0],point(i*2),.005)
  }
  const hub=[-.555,.344,0],fork=[.555,.344,0],seat=[-.184,.804,0],axle=[-.052,.319,0],stem=[.408,.85,0]
  for(const [a,b] of [[hub,seat],[hub,axle],[seat,axle],[seat,stem],[axle,stem],[fork,stem]])p.rod(c,a,b,.023)
  p.rod(iron,stem,[.355,1.015,0],.023)
  p.rod(iron,[.355,1.015,-.172],[.355,1.015,.172],.022)
  p.box(iron,.24,.063,.137,-.204,.859,0)
}
// The two Cyclery addresses straddle the 1071 shop. The southern store
// has blue kickplates, a high transom and the sale banner in the survey.
function valencia(p,w,h,site){
  const sale=site==='cycleSale'
  const finish=sale?0xe6e7e1:0x898275, trim=sale?0xf7f2e8:0xb6ab96
  store(p,w,sale?0x246087:iron,site)
  const start=sale?5.043:3.622
  const count=sale?1:2
  const stride=(h-start)/count
  p.box(finish,w,h-3.488,.187,0,(h+3.488)*.5,.081)
  for(let j=0;j<count;j++){
    const y=start+j*stride
    windowBay(p,0,y+stride*.478,.211,w*.16,stride*.499,trim,2)
    for(const s of pair){
      const q=p.local(s*w*.298,y,.144)
      const span=w*.282
      q.box(finish,span,stride,.564,0,stride*.5,.275)
      windowBay(q,0,stride*.478,.585,span*.756,stride*.499,trim,2)
      q.box(trim,span+.16,.113,.885,0,.041,.319)
      q.box(trim,span+.19,.144,.924,0,stride-.054,.327)
      for(const dir of pair)q.box(trim,.071,stride,.113,span*.479*dir,stride*.5,.576)
    }
    p.box(trim,w,.141,.311,0,y,.217)
  }
  if(sale){
    p.box(finish,w,.783,.299,0,3.226,.063)
    windowBay(p,0,3.538,.268,w*.748,1.021,trim,12,false)
    label(p,'sale',0,3.548,.398,w*.481,.915)
    label(p,'bikes',0,4.53,.226,w*.703,.543)
    for(const s of pair)bike(p.local(s*w*.337,.657,-.323),s>0?0x729acc:0xb33a2a)
  }else{
    p.box(iron,w-.086,.126,1.143,0,3.499,.523,.149)
    p.box(iron,w-.091,.57,.094,0,3.154,1.072)
    label(p,'sushi',0,3.154,1.128,w*.565,.435)
    for(const s of pair){
      const x=w*.398*s
      p.rod(iron,[x,3.424,.762],[x,2.58,.762],.022)
      p.globe(0xd65031,x,2.41,.762,.197,.318,.197)
      for(const dy of [-.31,.31])p.box(iron,.177,.051,.167,x,2.41+dy,.762)
    }
  }
}
function noe(p,w,h,site){
  const frame={fiorella:0x252824,chocolate:0x234e76,bakery:0x71342c,books:0x234253,skin:0xece9df}[site]
  const plaster=site==='books'?0xb1c7c7:site==='chocolate'?0xc6af8d:0xf2ede1
  store(p,w,frame,site)
  if(site==='skin'){
    label(p,site,0,3.24,.206,w*.623,.451)
    windowBay(p,0,4.171,.11,w*.897,.963,plaster,10,false)
    for(let k=0;k<3;k++)p.box(plaster,w*(1-k*.187),.246,.374,0,h+.173*k,.103)
    for(const s of pair)p.box(plaster,.33,h+.69,.42,s*(w/2-.171),(h-.59)*.5,.119)
    return
  }
  // Recessed side lights, angled cheeks and a freestanding central bay.
  const n=h>=9?2:1, stride=(h-3.502)/n, mid=w*.313
  for(let i=0;i<n;i++){
    const y=3.502+stride*(i+.5)
    p.box(plaster,w,stride,.199,0,y,.04)
    p.box(plaster,mid,stride,1.051,0,y,.599)
    windowBay(p,0,y,1.126,mid-.28,stride*.632,plaster,2)
    for(const s of pair){
      const wing=p.local(s*(mid*.5+.418),y,.625,s*.846)
      wing.box(plaster,1.318,stride,.249,0,0,-.088)
      windowBay(wing,0,0,.061,.893,stride*.632,plaster,1)
      windowBay(p,w*.375*s,y,.152,w*.185,stride*.632,plaster,2)
      p.box(plaster,.145,stride,.208,s*(w/2-.112),y,.208)
    }
    p.box(plaster,mid+1.842,.17,1.351,0,y-stride/2+.095,.606)
    p.box(cream,w,.076,.551,0,y-stride/2+.038,.18)
  }
  lintel(p,mid+1.704,h,plaster,1.092)
  if(site==='fiorella'){
    const rise=1.182,spread=w*.42
    p.face('stone',plaster,[-spread,h,.191],[spread,h,.191],[0,h+rise,.191],[-spread,h,.191])
    for(const s of pair)p.box(plaster,Math.hypot(spread,rise)+.169,.211,.529,
      s*spread/2,h+rise/2,.239,0,-s*Math.atan2(rise,spread))
    for(let i=-3;i<=3;i++)p.box(iron,.881,.046,.026,0,h+.409+i*.067,.213)
  }
  p.box(frame,w-.18,.108,1.617,0,3.343,.742,.227)
  p.box(frame,w-.179,.444,.092,0,2.987,1.504)
  label(p,site,0,2.991,1.562,w*.614,.426)
  for(const s of pair)p.rod(iron,[s*w*.426,3.912,0],[s*w*.426,3.181,1.515],.021)
}
export function missionSite(block,side,center){
  if(block===45&&side===1&&center>9.75&&center<27.86)return 'plainJane'
  if(block===118){
    if(side===-1&&center>104.61&&center<112.19)return 'fiorella'
    if(side===1&&center>53.08&&center<68.05)return center<60.88?'bakery':'chocolate'
  }
  if(block===119&&side===1){
    if(center>82.67&&center<89.36)return 'books'
    if(center>112.71&&center<120.36)return 'skin'
  }
  if(block===54){
    if(side===-1&&center>16.42&&center<25.01)return 'bikes'
    if(side===-1&&center>=25.01&&center<34.70)return 'sushi'
    if(side===-1&&center>=34.70&&center<43.40)return 'cycleSale'
    if(side===1&&center>31.73&&center<43.23)return 'marsh'
  }
  if(block!==0)return
  if(side===1){
    if(center>27.34&&center<35.08)return 'arcana'
    if(center>=35.08&&center<52.36)return center<43.72?'lolinda':'purple'
    if(center>=68.36&&center<84.28)return center<76.32?'workshop':'annex'
    if(center>=84.28&&center<93.14)return 'newMission'
    if(center>=93.14&&center<132.95)return 'vida'
  }else if(side===-1){
    if(center>56.21&&center<64.04)return 'arches'
    if(center>=64.04&&center<74.94)return 'evergreen'
  }
}

export function missionStreet(lot,ctx){
  const {id,block,side,center,width:w,depth,grade,corner,driveway,height}=ctx
  if(id!==2)return false
  if(fairOaksAlley(lot,ctx))return true
  if(driveway!=null)return false
  if(twentyFirst(lot,ctx,label))return true
  if(guerrero23rd(lot,ctx,label))return true
  if(block.name==='Guerrero'&&corner?.side===1&&missionSite(block.index,side,center)==='plainJane'){
    plainJane(lot,ctx,label)
    return true
  }
  if(corner)return false
  if(block.name!==({0:'Mission',54:'Valencia',118:'24th',119:'24th'})[block.index])return false
  const site=missionSite(block.index,side,center)
  if(!site)return false
  const lofts=site==='lolinda'||site==='purple'
  // One level catwalk across both storefronts despite the rising sidewalk.
  const base=lofts?grade(center-43.7225)+.035:Math.max(grade(-w*.5),grade(w*.5))
  const align=site==='arcana'||lofts
  const p=lot.local(0,base,align?(ctx.setback??0):0),h=site==='fiorella'?10.18:height||8.4
  if(lofts){
    missionLofts(p,w,h,depth,site==='lolinda',label)
    contact(p,x=>grade(x)-base,0,.25,w,1.45)
    return true
  }
  const tone=site==='newMission'?red:site==='evergreen'?0x466344:site==='workshop'?0x59564e:0xc5b9a3
  p.box(tone,w,h+1,depth-1.767,0,(h-1)*.5,-depth/2-.8835)
  p.box(tone,w,h-3.451,1.838,0,(h+3.451)*.5,-.92)
  p.box(iron,w,.809,1.835,0,-.41,-.915)
  p.panel('stone',tone,0,(h+3.451)*.5,.001,w,h-3.451,[0,0,w/3,(h-3.451)/3])
  if(site==='newMission')tower(p,w)
  else if(site==='arches')arches(p,w,h)
  else if(site==='evergreen')market(p,w)
  else if(site==='cycleSale'||site==='sushi')valencia(p,w,h,site)
  else if(block.index===118||block.index===119)noe(p,w,h,site)
  else if(site==='arcana')arcanaFront(p,w,h,label)
  else if(site==='workshop'||site==='annex'||site==='bikes'||site==='marsh')
    workshop(p,w,h,site)
  else {
    store(p,w,iron,site)
    loft(p,w,h,center)
  }
  if(site!=='arcana')lintel(p,w,h,cream)
  if(site==='arcana')for(const s of pair)planter(p,x=>grade(x)-base,s*w*.37,.548,2)
  contact(p,x=>grade(x)-base,0,.25,w,1.45)
  return true
}

import {canvas} from './shapes.js'
import {contact} from './scenery-garden.js'
import {curbZ} from './drive.js'

// The announcement lives in the bakery window. Keep it out of the driver's
// parking-sign search, the curb display and the enforcement rules.
const card={offset:1.68,base:1.6,width:.69,size:.8625,depth:.091}
export const millMessage = ['Back','Summer','2027','We’ve missed you, The Mill.','♥ Your neighbors']
export function millNote(road) {
  if (road.chapter?.id!==3) return
  const b=road.blocks.find(b=>b.name==='Divisadero' && b.z===0)
  if(!b)return
  const at=(43.3+50.6)/2
  return {...b.world(at+card.offset,curbZ(-1)-3.66+card.depth),
    height:b.y(at)+.154+card.base,yaw:-Math.PI/2,width:card.width,size:card.size,
    kind:'bakery',label:'The Mill · 736 Divisadero St'}
}

function poster(){
  const [map,g]=canvas(800,1000), red='#b93a24', ink='#42281c', paper='#fff0cf'
  g.fillStyle=paper
  g.fillRect(0,0,800,1000)
  g.strokeStyle=red
  for(const [pad,line] of [[25,5],[36,2]]) {
    g.lineWidth=line
    g.strokeRect(pad,pad,800-2*pad,1000-2*pad)
  }
  g.textAlign='center'
  const write=(text,font,color,y,width=694)=>{
    g.fillStyle=color;g.font=font;g.fillText(text,400,y,width)
  }
  write('T H E   M I L L','bold 40px Arial',ink,109)
  // A scored sourdough boule, with a little heart rising instead of steam.
  g.save()
  g.translate(400,278)
  g.fillStyle=red
  g.fill(new Path2D('M0 -70 C-7 -86 -47 -95 -38 -122 C-33 -139 -11 -133 -2 -116 C9 -145 39 -141 39 -120 C41 -102 18 -85 0 -70'))
  g.strokeStyle=ink;g.lineJoin='round';g.lineCap='round';g.lineWidth=7
  const loaf=new Path2D('M-144 20 C-157 -71 -38 -72 21 -64 Q130 -63 145 12 C154 84 -128 87 -144 20Z')
  g.fillStyle='#e8a24b';g.fill(loaf);g.stroke(loaf)
  g.stroke(new Path2D('M-143 20 Q-21 69 144 12 M-65 -62 Q-28 -49 -16 -12 M-9 -66 Q29 -54 39 -16 M44 -62 Q86 -50 94 -24'))
  g.lineWidth=3
  for(const s of [-1,1]) {
    g.save();g.scale(s,1)
    g.stroke(new Path2D('M181 -4 L269 -32 M177 -30 L223 -60 M184 19 L238 27'))
    g.restore()
  }
  g.restore()
  write(millMessage[0],'italic bold 106px Georgia',red,435)
  write(millMessage[1],'bold 137px Georgia',red,561)
  write(millMessage[2],'bold 147px Georgia',red,692)
  g.fillStyle=ink;g.fillRect(136,759,528,3)
  write(millMessage[3],'italic 52px Georgia',ink,838)
  write(millMessage[4],'italic bold 48px Georgia',red,920)
  let seed=736
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<60000;i++){
    g.fillStyle=i%2?'#70361012':'#fff7d514'
    g.fillRect(random()*800,random()*1000,random()*2,random()*2)
  }
  return map
}

export function millArt(){
  const [brick,g]=canvas(1024,512)
  g.fillStyle='#d4b99a';g.fillRect(0,0,1024,512)
  for(let j=0;j<16;j++)for(let i=-1;i<12;i++){
    g.fillStyle=['#a34d35','#884132','#a54a31','#9d4935','#aa5036','#97402a','#9b412a'][Math.abs((11*i+j*7+i*j*j)%7)]
    g.fillRect(i*1024/12+(j%2)*1024/24,j*32,82,29)
  }
  const [name,m]=canvas(1536,128)
  m.drawImage(g.canvas,0,0,1024,96,0,0,1536,128)
  m.fillStyle='#fff7e9'
  m.strokeStyle='#fff7e9';m.lineWidth=9;m.strokeRect(7,9,1522,110)
  m.textAlign='center';m.font='94px Arial';m.fillText('T H E   M I L L',768,97)
  return {name,brick,poster:poster()}
}

// One story, red brick, a framed painted name, ten transoms, paired doors,
// white window returns and two pendant lamps. Proportions from the bakery's
// pre-fire exterior photograph. The sign and interior are original artwork.
export function bakery(street,w,level){
  const y=level(0),p=street.local(0,y,0),grade=x=>level(x)-y
  const ivory=0xfff6de, iron=0x393028,oak=0xae683b,brick=0x93412b
  const edge=w/2
  p.box(brick,w,7,10,0,1.8,-7.8)
  p.box(0x4a3027,w,1,3,0,4.79,-1.47)
  p.box(0x483321,w,1.4,3,0,-.69,-1.47)
  p.panel('millBrick',0xffffff,0,4.767,.04,w,.968)
  p.panel('millName',0xffffff,0,4.787,.046,w-.78,.486)
  p.box(ivory,w,.166,.48,0,5.224,.109)
  p.box(0x624636,w,.069,.534,0,5.337,.12)
  for(let i=0;i<16;i++)p.box(ivory,.086,.132,.237,(i-7.5)*.438,5.093,.112)
  const front=w*.426
  for(const s of [-1,1]){
    const x=s*(edge+front)*.5
    p.box(brick,edge-front,6.1,2.91,x,1.2,-1.442)
    for(let i=0;i<4;i++)p.panel('millBrick',0xffffff,x,.164+1.18*i,.02,edge-front,1.18,[0,0,.219,1])
    p.box(ivory,.119,4.117,.32,front*s,2.157,-.023)
    p.box(ivory,.132,2.407,.93,1.023*s,1.356,-.281)
    p.box(ivory,.068,2.39,.131,s*2.083,1.333,.036)
    p.box(ivory,2.05,.236,.34,s*2.07,.136,-.024)
    const lamp=2.62*s
    p.rod(iron,[lamp,3.62,-.85],[lamp,2.11,-.85],.012)
    p.globe(0xffe6b8,lamp,2.14,-.85,.279,.185,.279)
    // Wood slats on the bread cases, a lower shelf and ceramic cups.
    p.box(0x65402c,1.89,.79,.78,s*2.13,.4,-1.347)
    for(let j=0;j<15;j++)p.box(j%2?0xa6683c:oak,.119,.77,.037,s*(1.25+j*.125),.4,-.949)
    p.box(0xdeac72,1.955,.047,.86,s*2.13,.81,-1.35)
    for(let i=0;i<5;i++){
      const x=s*(1.42+i*.34)
      p.globe(0xc68a4c,x,.913,-1.24,.321,.181,.368)
      for(let j=-1;j<=1;j++)p.box(0xf4cc8b,.025,.018,.173,x+j*.065,.994-.015*Math.abs(j),-1.264,0,.12)
    }
    for(const h of [1.11,1.45,1.79,2.13]){
      p.box(oak,1.94,.033,.39,s*2.14,h,-2.43)
      for(let j=0;j<7;j++){
        const x=s*(1.4+j*.241)
        p.box(j%3?ivory:0x8d5631,.155,j%2?.198:.15,.145,x,h+.12,-2.4)
      }
    }
    for(let j=0;j<4;j++)p.box(ivory,.046,2.233,.098,s*(.053+j*.29),1.266,-.645)
    for(const h of [.234,2.29])p.box(ivory,1,.147,.112,s*.49,h,-.642)
    p.box(oak,1,.135,.12,s*.49,.146,-.618)
    p.box(0xbb8848,.037,.36,.093,s*.114,1.28,-.533)
  }
  for(let j=1;j<10;j++)p.box(ivory,.059,1.19,.15,front*(j/5-1),3.602,.019)
  for(const h of [2.53,2.72,2.915,4.209])p.box(ivory,front*2,.139,.282,0,h,.028)
  p.box(ivory,front*2,.139,.93,0,2.371,-.29)
  p.box(0xb4a187,w,.119,2.7,0,2.73,-1.45)
  p.box(0xb4a187,w,4.42,.085,0,2.17,-2.75)
  p.panel('room',0xc2a484,0,1.43,-2.691,2.22,2.69,[.19,.33,.8,.485])
  for(let i=-4;i<=4;i++)p.box(0x855334,.166,.17,2.54,.74*i,3.75,-1.43)
  p.panel('glass',0xcfe0e4,0,3.61,-.035,front*2,1.29)
  for(const s of [-1,1])p.panel('glass',0xc4d7ec,s*2.11,1.26,-.018,2.02,2.269)
  p.panel('glass',0x8f9292,0,1.243,-.667,1.996,2.176)
  p.box(0xbbab88,1.97,.088,1.095,0,.045,-.17)
  contact(p,grade,0,.15,w,1.21)
  const {offset:x,base:h,width,size,depth}=card
  p.panel('millPoster',0xffffff,x,h,depth,width,size)
  for(const s of [-1,1])p.box(0xccae7d,.14,.038,.007,x+.259*s,h+size/2,depth+.009,0,s*-.23)
}

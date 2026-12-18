import {stocktonLettering} from './stockton-signs.js'
import {sidingMaterial} from './postcard-row.js'
import {unionPaint} from './union-at-columbus.js'
import {cowMaterials} from './cow-streets.js'
import {moultonMaterials} from './moulton.js'
import {lindenMaterials} from './linden.js'
import {schoolName,stopName,steinerBrick} from './hayes.js'
import {missionMaterials} from './mission-streets.js'
import {chinatownMaterials} from './chinatown-streets.js'
import * as T from 'three'
import {canvas} from './shapes.js'
import {tenants} from './divisadero.js'
import {marketLettering} from './market.js'
import {millArt} from './mill.js'

// These are fictional local businesses. All lettering, awning cloth and
// illuminated blades in one district share an atlas, including at night.
const shops = {
  1: ['CAFFÈ','MERCATO','PANE','LIBRI','GELATI','VINO','PANINI','PIZZA','THE PRESS','OSTERIA','PASTA','FIORI','TOSCA','OLIVA','ROSSO','TRATTORIA'],
  2: ['LA LUNA','MERCADO','FLORES','CAFÉ SOL','LIBROS','EL FARO','PAN DULCE','SOMBRA','CASA AZUL','RECORDS','VERDE','LA PALMA','MESA','EL GATO','FRUTAS','LA BRISA'],
  3: ['LINEN','THE BINDERY','BLOOM','COFFEE','FOLIO','PANTRY','VINTAGE','GROVE','PAPER & INK','RECORDS','LOOM','GOLDEN HOUR','PLANTS','BREAD','VERBENA','GLASS HOUSE'],
  4: ['SAIL LOFT','BISTRO','GELATO','OYSTERS','FINE GOODS','LINEN','SALT & SEA','FLOWERS','DRIFT','WEST BAY','THE CELLAR','COFFEE','CANVAS','PROVISIONS','SANDSTONE','COPPER'],
  5: ['春 茶','金 山','明 月','海 鮮','玉 庭','麵 家','花 店','書 店','餅 家','香 港','點 心','茶 樓','藥 房','小 館','禮 品','銀 河']
}
const paints = {
  1: [0x20463b,0x673027,0x253744,0x782c27,0x313a3a,0x47342e,0x253345,0x705732],
  2: [0x116564,0x693c41,0xb45231,0x173945,0x305a55,0xc57a34,0x6f2139,0x295259],
  3: [0x172d2b,0x63392e,0x3d4649,0x9e5e33,0x293447,0x5a3040,0x344b42,0x244657],
  4: [0x254460,0x26453b,0x812f28,0x253443,0x3c4741,0x74644e,0x5b2b31,0x21372b],
  5: [0x9a281d,0x123834,0x772521,0x144e4f,0x782623,0x21364c,0x263734,0x9a3c24]
}
export const paint = (id,i) => paints[id][i%8]
export const label = i => [(i%4+.012)/4, 1-(Math.floor(i/4)+.975)/8, (i%4+.988)/4, 1-(Math.floor(i/4)+.025)/8]
export const blade = i => [(i+.01)/16,.006,(i+.99)/16,.494]
function lettering(id) {
  const [map,g] = canvas(2048,1024)
  shops[id].forEach((word,i)=>{
    const ink = '#' + paint(id,i).toString(16).padStart(6,'0')
    g.save()
    g.translate(i%4*512, Math.floor(i/4)*128)
    g.fillStyle = ink
    g.fillRect(0,0,512,128)
    g.fillStyle = i%3 ? '#fbe8c3' : '#f6f2df'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = id===5 ? 'bold 76px serif' : i%3===0 ? 'italic 75px Georgia' : i%3===1 ? 'bold 63px Arial' : '59px Georgia'
    g.fillText(word,256,68,435)
    if (i%3===2) {
      g.lineWidth = 2
      g.strokeStyle = '#d9b47e'
      g.strokeRect(13,11,486,106)
    }
    g.restore()
    g.save()
    g.translate(i*128,512)
    g.fillStyle = i%2 ? '#1f1a19' : ink
    g.fillRect(0,0,128,512)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineWidth = 4
    g.shadowBlur = 15
    g.shadowColor = i%4===1 ? '#4df6d8' : '#ff2600'
    g.strokeStyle = i%4===1 ? '#86f6df' : '#ffa142'
    g.strokeRect(9,11,110,490)
    g.fillStyle = i%4===1 ? '#9fffe5' : '#ffebae'
    if (id===5) {
      g.font = 'bold 81px serif'
      const text = ['春風茶莊','金山商行','明月酒家','海鮮酒樓','玉庭餐廳','廣記麵家','百合花店','文華書店','新興餅家','香港美食','手工點心','龍鳳茶樓','永安藥房','江南小館','精美禮品','銀河餐廳'][i]
      for (let j=0;j<4;j++) g.fillText(text[j],64,j*116+82,91)
    } else {
      g.rotate(-Math.PI/2)
      g.font = 'bold 60px Georgia'
      g.fillText(word,-256,66,438)
    }
    g.restore()
  })
  return map
}

const numbers=Object.keys(tenants)
export function streetLabel(address) {
  const i=numbers.indexOf(String(address))
  return [((i%4)+.008)/4,1-(Math.floor(i/4)+.97)/8,((i%4)+.992)/4,1-(Math.floor(i/4)+.03)/8]
}
function streetLettering() {
  const [map,g]=canvas(2048,1024)
  g.textAlign='center'
  g.textBaseline='middle'
  numbers.forEach((number,i)=>{
    const [name,color]=tenants[number], x=i%4*512, y=Math.floor(i/4)*128
    g.fillStyle='#'+color.toString(16).padStart(6,'0')
    g.fillRect(x,y,512,128)
    g.fillStyle=number==='608'?'#953333':'#fff4df'
    g.font=['528','661','728','531'].includes(number)?'bold 66px Georgia':'bold 67px Arial'
    g.fillText(name,x+256,y+67,476)
  })
  return map
}

// Repeating cast-plaster screen. The pale raised rim catches light in
// front of a darker cavity, with real openings between the petals.
function rosette(){
  const [map,g]=canvas(256,256)
  map.wrapS=map.wrapT=T.RepeatWrapping
  g.translate(128,128)
  g.lineJoin='round'
  for(const [color,line,offset] of [['#9b9288',22,3],['#e4ded1',18,0],['#fff9e9',5,-3]]){
    g.save()
    g.translate(0,offset)
    g.strokeStyle=color;g.lineWidth=line
    g.strokeRect(-128,-128,256,256)
    for(let i=0;i<8;i++){
      g.beginPath();g.moveTo(0,-22)
      g.bezierCurveTo(-38,-56,-26,-76,0,-97)
      g.bezierCurveTo(26,-76,38,-56,0,-22)
      g.stroke()
      g.beginPath();g.arc(0,-107,23,0,Math.PI*2);g.stroke()
      g.rotate(Math.PI/4)
    }
    g.beginPath();g.arc(0,0,21,0,Math.PI*2);g.stroke()
    g.restore()
  }
  return map
}

function bloom() {
  const bytes=new Uint8Array(64*64*4)
  for(let y=0;y<64;y++) for(let x=0;x<64;x++) {
    const r=Math.hypot(x-31.5,y-31.5)/32
    bytes.set([255,255,255,Math.round(180*Math.max(0,1-r)**3)],4*(x+64*y))
  }
  const map=new T.DataTexture(bytes,64,64)
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
}

function closure() {
  const [map,g]=canvas(1024,240)
  g.fillStyle='#372f2c'
  g.fillRect(0,0,1024,120)
  g.textAlign='center'
  g.fillStyle='#e3c49b'
  g.font='bold 76px Georgia'
  g.fillText('STOCKTON STREET TUNNEL',512,87,962)
  g.fillStyle='#ec5d17'
  g.fillRect(0,120,1024,120)
  g.fillStyle='#241e19'
  g.font='900 96px Arial'
  g.fillText('TUNNEL CLOSED',512,215,953)
  return map
}

function ambient() {
  const [map,g] = canvas(128,128)
  for (let i=0;i<30;i++) {
    g.fillStyle='rgba(0,0,0,.021)'
    g.fillRect(i,i,128-2*i,128-2*i)
  }
  return map
}

const byArt = new WeakMap()
export function finishes(art,id) {
  if (!byArt.has(art)) byArt.set(art, new Map())
  const cache = byArt.get(art)
  if (cache.has(id)) return cache.get(id)
  const night = id===5
  const plain = props => new T.MeshStandardMaterial({roughness:.79,...props})
  const surface = (map, props) => plain({vertexColors:true,map, ...props})
  const glow = (map=null) => new T.MeshBasicMaterial({vertexColors:true,map,side:T.DoubleSide})
  const m = {
    trim: plain({roughness:.7}),
    branch: plain({map:art.bark_platanus}),
    post: plain({metalness:.36,roughness:.42}),
    globe: new T.MeshBasicMaterial({vertexColors:true}),
    stone: surface(art.white_plaster_02, {side:T.DoubleSide}),
    ground: surface(art.brushed_concrete,{side:T.DoubleSide}),
    leaf: surface(art.leaves,{alphaTest:.44,side:T.DoubleSide,roughness:1}),
    glass: surface(null,{transparent:true,opacity:night?.15:.27,metalness:.89,roughness:.12,depthWrite:false}),
    contact: new T.MeshBasicMaterial({map:ambient(),vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
    sign: glow(lettering(id)),
    light: glow(),
  }
  for (const name of ['marina','edwardian','mission','hayes','cow','chinatown']) {
    if (art[name]) m[name] = surface(art[name], {roughness:.85})
  }
  m.room=art.venue?glow(art.venue):m.light
  if(id===1){
    m.stockton=glow(stocktonLettering())
    m.unionPaint=unionPaint()
  }
  if(id===3){
    m.clapboard=sidingMaterial()
    Object.assign(m,lindenMaterials())
    const brick=steinerBrick()
    brick.wrapS=brick.wrapT=T.RepeatWrapping
    m.steinerBrick=surface(brick)
    m.wells=surface(schoolName())
    m.hayesStop=glow(stopName())
    m.shelterGlass=surface(null,{side:T.DoubleSide,transparent:true,opacity:.36,metalness:.48,roughness:.11,depthWrite:false})
    // Balance the warm plaster map for the painted apartment facades.
    m.stucco=surface(art.white_plaster_02,{color:new T.Color(2.82,3.13,3.73)})
    m.divisadero=glow(streetLettering())
    m.harding=surface(rosette(),{roughness:.9,side:T.DoubleSide,alphaTest:.38})
    const bakery=millArt()
    m.millBrick=surface(bakery.brick)
    m.marketName=surface(marketLettering())
    m.millName=surface(bakery.name)
    m.millPoster=glow(bakery.poster)
  }
  if(night) {
    m.closure=glow(closure())
    m.bloom=bloom()
  }
  if(id===2)Object.assign(m,missionMaterials())
  if(id===4)Object.assign(m,cowMaterials(),moultonMaterials())
  if(id===5)Object.assign(m,chinatownMaterials())
  cache.set(id,m)
  return m
}

import {cowStreet} from './cow-streets.js'
import {moultonPlan} from './moulton.js'
import {postcardRow} from './postcard-row.js'
import {valparaisoStreet,valparaisoEnd} from './valparaiso.js'
import {lindenStreet,lindenPlan,lindenGarden,biergarten} from './linden.js'
import {patriciasGreen} from './patricias-green.js'
import {hayesTerrace,terraceRise} from './hayes-terrace.js'
import {fultonApartments,fultonRow} from './alamo-fulton.js'
import {scottWest} from './alamo-scott.js'
import {steinerNorth,hayesEast} from './alamo-steiner.js'
import {wellsSchool,pierceApartments,steinerApartments,steinerBrickFlats,hayesWalkup} from './hayes.js'
import {missionStreet,missionCorner} from './mission-streets.js'
import {guerreroPlan} from './guerrero.js'
import {fairOaksEnd,fairOaksLimit} from './fair-oaks.js'
import {chinatownStreet,pleasantFrontage,chinatownEnd} from './chinatown-streets.js'
import {californiaGrant} from './california-grant.js'
import {sacramentoPlan} from './waverly.js'
import {sceneryBatch} from './scenery-mesh.js'
import {finishes} from './scenery-finishes.js'
import {building} from './scenery-fronts.js'
import {frontages} from './divisadero.js'
import {footprintRow,lotPlan,roofHeight} from './lot-plan.js'
import {harding} from './harding.js'
import {market} from './market.js'
import {bakery} from './mill.js'
import {boundaryPark,buildPark,furniture,lanterns} from './scenery-garden.js'
import {sidewalkWidth as setbacks} from './network.js'

const custom={1:valparaisoStreet,2:missionStreet,3:lindenStreet,4:cowStreet,5:chinatownStreet}
const shopping={
  1:['Grant','Stockton','Columbus','Union'],
  2:['Mission','Valencia','24th','Castro'],
  3:['Divisadero','Hayes','Fillmore','Gough'],
  4:['Fillmore','Chestnut','Union','Lombard'],
  5:['Waverly','Grant','Stockton','Washington','Clay','Sacramento']
}

function perpendicular(road,block,side,end) {
  const joint=block.world(end?block.length:0)
  const forward=block.vertical ? side<0 : side>0
  return road.blocks.find(b=>{
    if (b.vertical===block.vertical) return false
    const q=b.local(joint)
    return Math.abs(q.z)<.01 && Math.abs(q.x-(forward?0:b.length))<.01
  })
}

// Vertical streets own both returns of a corner building. On short alleys
// two returns may meet back to back, leaving no unusable sliver between.
function depthOn(street,eastEnd=false) {
  // Both Taylor apartment buildings turn up Pleasant. Reserve their long
  // side walls in both block plans so the uphill lots do not overlap them.
  if(eastEnd&&street.name==='Pleasant'&&street.index===52)return 25.7
  // The two shops east of Guerrero wrap around to the next 23rd St lot.
  if(!eastEnd&&street.name==='23rd'&&street.index===107)return 15.43
  const width=street.hi-street.lo-2*setbacks
  return width<25.4?width/2:9.49
}
function returnDepth(road,block,end,cross) {
  if (!cross || cross.legacy) return 0
  if(road.chapter.id===3&&block.index===53&&!end&&cross.index===7)return 16.16
  const d=road.destination
  if (cross.index===d.block && d.side===(end?1:-1) &&
      d.at-d.width/2<cross.lo+setbacks+.1 && cross.z===block.z) return 11
  return depthOn(block,end)
}

function apron(p,block,side,start,end) {
  for (let a=start;a<end;a+=2) {
    const b=Math.min(end,a+2)
    const x=-side*a,r=-side*b, y=block.y(a)+.144,h=block.y(b)+.144
    p.face('ground',0xbcb2a4,[x,y,.124],[r,h,.124],[r,h,-10],[x,y,-10],[a/4,0,b/4,2.5])
  }
}

function garageAt(zones,a,b,side) {
  const mid=(a+b)/2
  let widest=1.178, position=null
  for(const zone of zones) {
    if (zone.kind!=='driveway') continue
    const left=Math.max(a,zone.x0), right=Math.min(b,zone.x1)
    if(right-left>widest) {
      widest=right-left
      position=side*(mid-(left+right)/2)
    }
  }
  return position
}

function neighborhood(id,name,x,z) {
  const nearby=id===5 && (x>540 || ['Waverly','Grant','Stockton','Spofford'].includes(name))
  const avenue=shopping[id].includes(name) && (id!==5 || nearby)
  const painted=id===3 && name==='Steiner' && z<210
  const source=['','edwardian','mission','hayes','cow','chinatown'][id]
  const chance=painted?1:nearby?.91:id===5?0:id===2&&x<600?.41:id===3?.81:.72
  return {avenue,painted,source,chance,nobHill:id===5&&!nearby}
}

// Called once for each nearby side and re-created deterministically when
// revisiting. Geometry is already in world space, ready for block culling.
export function buildStreetscape(parent,road,block,side,art) {
  const id=road.chapter.id
  const mats=finishes(art,id)
  const {world,finish}=sceneryBatch(parent,mats)
  const {index,angle,vertical,lo,hi,length,name}=block
  let state=13+id*45943+(index+1)*5879+(side+1)*2099
  const random=()=>{ state=state*16807%2147483647; return state/2147483647 }
  const {z,zones}=block.sides.find(s=>s.side===side)
  const front=Math.abs(z)+setbacks
  const origin=block.world(0,front*side)
  const p=world.local(origin.x,0,origin.z,-angle+(side===1?Math.PI:0))
  if(side===1) closedEnds(world,road,block,random,mats)
  const terraces=id===3&&index===66
  if(terraces)hayesTerrace(world,block,side,random)
  const park=boundaryPark(road,block,side)
  if(park) {
    if(park.name==='Patricia’s Green')patriciasGreen(world,road,random)
    else if(park.name!=='Alamo Square')buildPark(p,road,block,side,park,random)
    finish()
    return
  }
  if(id===3&&index===32&&side===-1){
    biergarten(p,block)
    furniture(p,block,side,random,id,{at:18.791,width:2.16},false)
    finish()
    return
  }
  const district=neighborhood(id,name,block.x,block.z)
  const surveyed=id===3 && name==='Divisadero'
  const guerreroCorner=id===2&&index===45&&side===1
  const taylor=id===5&&name==='Taylor'&&index===6
  const linden=id===3&&index===78
  const plaza=id===3&&side===1&&[72,73].includes(index)
  const residential=id===1&&[33,34,37,40,41,44,45,71,72,77,78].includes(index)||
    id===3&&(name==='Linden'||[5,6,8,9,65,66,67,68].includes(index))||id===4&&name==='Moulton'
  const footprints=footprintRow(id,index,side)
  const d=road.destination
  const reserve=d.block===index && d.side===side?d:null
  const left=perpendicular(road,block,side,false), right=perpendicular(road,block,side,true)
  const start=lo+setbacks+(vertical?0:returnDepth(road,block,false,left))
  // The school's long north wall continues around the bend at Roach.
  const limit=id===2?fairOaksLimit(index,side):null
  const end=limit??(id===1&&index===77&&side===1?58:hi-setbacks-(vertical?0:returnDepth(road,block,true,right)))
  // PROXY and the play yard above Waverly each have a sunken forecourt.
  const yard=id===5&&index===59&&side===-1
  const apronStart=plaza&&index===73?38.73:id===3&&index===67&&side===1?74.87:lo+setbacks-.08
  apron(p,block,side,apronStart,yard?34.74:limit??hi-setbacks+.08)

  let previous=-1
  function lots(startAt,endAt) {
    const span=endAt-startAt
    if (span<4.76) return
    let plan=surveyed?frontages(block,side,startAt,endAt):
      district.painted&&index!==8?null:lotPlan(footprints,startAt,endAt)
    if(id===4)plan=moultonPlan(plan,index,side,startAt,endAt)
    // Both east corners of Fillmore between Filbert and Union occupy
    // a single wide building, with shared upper walls over the shops.
    if(id===4&&index===15&&side===-1){
      if(plan?.[1]?.b===26.7)plan.splice(0,2,{a:startAt,b:26.7})
      if(plan?.at(-2)?.a===76.31)plan.splice(-2,2,{a:76.31,b:endAt})
    }
    if(id===2)plan=guerreroPlan(plan,index,side)
    if(id===5)plan=sacramentoPlan(plan,index,side,startAt,endAt)
    if(linden||plaza)lindenPlan(plan,index,side)
    if(terraces){
      const wide=plan.findIndex(lot=>lot.a===67.75)
      if(wide!==-1)plan.splice(wide,2,{a:67.75,b:84.3})
    }
    // Plain Jane and the salon share a continuous upper story. Preserve
    // the wide corner footprint instead of splitting it into two houses.
    if(guerreroCorner&&plan?.[1]&&plan[1].b===footprints[0][1]){
      plan.splice(0,2,{a:startAt,b:plan[1].b})
    }
    // One continuous cornice over the shops on the east side, and one
    // shingled residence around the northwest corner of Pleasant.
    if(taylor&&side===-1&&plan?.[1]?.b===29.6)plan.splice(0,2,{a:startAt,b:29.6})
    if(taylor&&side===1&&plan?.at(-2)?.a===24.83)plan.splice(-2,2,{a:24.83,b:endAt})
    const count=plan?.length??Math.max(1,Math.round(span/(district.avenue?9.42:8.47)))
    const average=span/count
    let a=startAt
    for(let i=0;i<count;i++) {
      const b=plan?plan[i].b:i===count-1?endAt:startAt+average*(i+1)+(random()-.5)*1.084
      const address=plan?.[i].address
      const center=(a+b)/2, width=b-a-.026
      const grade=x=>block.y(center-side*x)+.154+(terraces?terraceRise(center-side*x,side)+.039:0)
      const cross=vertical?(a===start?left:b===end&&!limit?right:null):null
      const monastery=id===5&&index===30&&side===1&&b===end
      const depth=monastery?16.644:cross?depthOn(cross,side===1):9.7+random()*3.3
      const outside=a===start?side:-side
      const school=id===1&&index===41&&side===1&&a===start
      const onGreen=plaza&&(index===72?b===end:a===start)||id===3&&b===end&&(index===77||index===87&&side===-1)
      const onGough=id===3&&(index===36||index===79&&side===-1&&b<=34.61)
      const sacramento=id===5&&name==='Sacramento'&&[59,60].includes(index)
      const set=cross||surveyed||school||linden||onGreen||onGough||sacramento||(id===4&&[0,11,12,13,14,15,22,23,47,49,50,51,53].includes(index))?0:random()*.449
      const corner=cross&&!cross.legacy?{
        side:outside,
        grade:x=>{
          const distance=front+depth/2+outside*x
          return cross.y(side>0?cross.length-distance:distance)+.154
        }
      }:null
      const seed=Math.floor(random()*100003)
      const source=random()<district.chance && mats[district.source]?district.source:
        random()<(id===4?.74:.48)?'marina':'edwardian'
      let slot=district.painted?i%4:Math.floor(random()*4)
      if (previous===slot) slot=(slot+1)%4
      previous=slot
      const driveway=garageAt(zones,a,b,side)
      // Keep the Chinatown shop atlas off residential Nob Hill blocks.
      const shop=!district.painted && driveway==null &&
        (surveyed?address!==undefined:random()<(district.avenue?.83:corner?.36:.061))&&!district.nobHill&&!residential
      const lot=p.local(-side*center,0,-set)
      // The lobby and tower at 1221 Jones span the junction and this
      // first adjoining lot. The Pleasant chunk owns the whole building.
      if(id===5&&name==='Jones'&&index===3&&side===1&&b===23){
        a=b
        continue
      }
      if(address===616) harding(lot,width,grade)
      else if(address===550) market(lot,width,grade)
      else if(address===736) bakery(lot,width,grade)
      else {
        const millNeighbor=surveyed&&side===-1&&block.z===0&&(b===43.3||address===728)
        const height=district.painted?undefined:roofHeight(footprints,a,b)
        const ctx={block,side,a,b,center,width,depth,grade,corner,setback:set,seed,id,source,slot,shop,driveway,address,height,millNeighbor,road}
        if(terraces)hayesWalkup(lot,ctx,i)
        else if(!custom[id]?.(lot,ctx))building(lot,ctx)
      }
      a=b
    }
  }
  if(id===5&&index===67){
    // One mesh owns all four corners, including both non-playable returns.
    if(side===1)californiaGrant(world,block,road.blocks[31])
    else lots(start,75.2)
  }else if(id===5&&index===31){
    lots(start,side===1?72.91:49.5)
  }else if(id===3&&index===43&&side===-1){
    lots(start,98.7)
    fultonApartments(p,block)
  }else if(id===3&&index===44&&side===-1){
    fultonRow(p,block)
  }else if(id===3&&index===52){
    lots(start,side===1?108.71:113.48)
  }else if(id===3&&index===43&&side===1){
    lots(start,103.18)
  }else if(id===3&&index===65&&side===-1){
    lots(start,119.26)
  }else if(id===3&&side===1&&(index===3||index===4)){
    scottWest(p,block,road)
  }else if(id===3&&index===7&&side===-1){
    steinerNorth(p,block,road)
  }else if(id===3&&index===6&&side===-1){
    wellsSchool(world,road,random)
  }else if(id===3&&index===67&&side===1){
    hayesEast(p,block)
  }else if(id===3&&index===9&&side===1){
    steinerBrickFlats(world,road)
    lots(32.22,end)
  }else if(id===3&&index===6&&side===1){
    pierceApartments(world,road)
    lots(29.48,end)
  }else if(id===3&&index===66&&side===1){
    lots(start,113.47)
  }else if(id===3&&index===8&&side===-1){
    postcardRow(p,block,road.blocks[53])
    steinerApartments(world,road)
  }else if(id===3&&index===68&&side===-1){
    lots(21.65,end)
  }else if(id===2&&side===-1&&(index===104||index===106)){
    missionCorner(p,block,road)
  }else if(id===5&&(index===59&&side===1||index===60)){
    // The row facing the end of Waverly spans two Sacramento blocks.
    // Leave both ends of the row to the junction's single mesh.
    if(index===59)lots(start,77.78)
    // Gold Mountain's long return from Grant fills the north side.
    else if(side===1)lots(20.26,end)
  }else if (reserve) {
    lots(start,reserve.at-reserve.width/2)
    lots(reserve.at+reserve.width/2,end)
  } else lots(start,end)

  const theater=surveyed && block.z===105 && side===-1
  const mill=surveyed && block.z===0 && side===-1
  const postOffice=id===4&&index===47&&side===1
  const church=id===2&&index===46&&side===1
  const clear=id===3&&index===44&&side===-1?{at:15.7,width:1}:
    id===4&&index===15&&side===-1?{at:18.23,width:16.94}:
    id===3&&index===67&&side===1?{at:124.9,width:21.6}:church?{at:65.25,width:11.8}:postOffice?{at:73.18,width:5.81}:theater?{at:69,width:6.5}:mill?{at:47,width:5}:guerreroCorner?{at:18.81,width:18.1}:
    taylor&&side===-1?{at:23.8,width:10}:reserve
  if(linden)lindenGarden(p,block,side,random)
  else if(!terraces)furniture(p,block,side,random,id,clear,district.avenue&&!(id===3&&residential))
  if (id===5 && side===-1 && ['Waverly','Grant'].includes(name)) {
    const along=world.local(block.x,0,block.z,-angle)
    lanterns(along,block,random)
  }
  finish()
}

// A street may end against a continuous row on the cross street. Fill the
// gap behind the detour barrier once, from the approaching street's chunk.
// At park approaches the same landing meets a stone stair in the lawn.
function closedEnds(world,road,block,random,mats) {
  for(const lane of block.lanes) {
    if (lane.continues || lane.endCurb?.park) continue
    const {dir,to}=lane
    if(road.chapter.id===5&&block.index===31&&dir===1)continue
    if(lane.endCurb){
      if(road.chapter.id===1){
        valparaisoEnd(world,road,lane)
        continue
      }
      const {back}=lane.endCurb
      const {x,z}=block.world(back,-.66)
      if(road.chapter.id===2){
        fairOaksEnd(world.local(x,block.y(back)+.154,z,dir===1?Math.PI:0),lane)
        continue
      }
      if(road.chapter.id===5&&block.vertical){
        chinatownEnd(world.local(x,block.y(back)+.154,z,dir===1?Math.PI:0),lane,road)
        continue
      }
      pleasantFrontage(world.local(x,block.y(back)+.154,z,-dir*Math.PI/2),dir)
      continue
    }
    const edge=block.vertical?road.zs:road.xs
    if ((block.vertical?to.z:to.x)===(dir>0?edge.at(-1):edge[0])) continue
    const index=dir>0?block.length:0
    const y=block.y(index)
    const {x,z}=block.world(index+dir*15.7,-.66)
    const p=world.local(x,y,z,-block.angle-dir*Math.PI/2)
    const park=road.chapter.parks?.find(k=>x>k.x0&&x<k.x1&&z>k.z0&&z<k.z1)
    p.face('ground',0xb5ad9e,[-10.47,.147,3.21],[10.47,.147,3.21],[10.47,.147,-3.77],[-10.47,.147,-3.77],[0,0,6,2])
    if (park) {
      parkEntrance(p)
      continue
    }
    const id=road.chapter.id
    // Only the north portal lies inside this slice of the district.
    if (id===5 && block.name==='Stockton' && dir===1 && block.toStreet==='Sacramento') {
      tunnel(p)
      continue
    }
    const hood=neighborhood(id,block.name,x,z)
    for(const s of [-1,1]) {
      const seed=Math.floor(random()*100003)
      const source=mats[hood.source] && random()<hood.chance?hood.source:'edwardian'
      building(p.local(s*5.214,0,0),{width:10.413,depth:6.86,grade:()=>.154,corner:null,
        seed,id,source,slot:(block.index+(s>0?1:0))%4,shop:hood.avenue&&random()<.64,driveway:null})
    }
  }
}

function parkEntrance(p) {
  const stone=0xaa9b86, trim=0xe0ccac, iron=0x25302e
  for (const s of [-1,1]) {
    p.box(stone,8.86,1.37,.69,s*6.129,.239,1.26)
    p.box(trim,8.98,.121,.781,s*6.129,.936,1.26)
    for (const x of [1.913,9.98]) {
      p.box(stone,.559,1.77,.83,x*s,.472,1.26)
      p.box(trim,.687,.15,.96,x*s,1.341,1.26)
    }
    p.rod(iron,[s*1.913,1.38,1.26],[s*1.913,3.02,1.26],.06)
    p.rod(iron,[s*1.913,3,1.26],[s*1.913,3.13,1.26],.186)
    p.globe(0xffe6b8,s*1.913,3.327,1.26,.225,.246,.225)
    p.rod(iron,[s*1.422,1.12,2.11],[s*1.422,1.653,.201],.039)
    for(let i=0;i<4;i++) p.rod(iron,[s*1.422,.109,2.11-i*.64],[s*1.422,1.12+i*.178,2.11-i*.64],.026)
  }
  for(let i=0;i<5;i++) {
    p.box(stone,3.43,1.321,.44,0,-.37+i*.129,2.109-i*.409)
    p.box(trim,3.47,.057,.448,0,.308+i*.129,2.117-i*.409)
  }
}

function tunnel(p) {
  const pier=0x958776, belt=0xc6b7a3
  p.box(0x16171b,21,11.04,.47,0,5.338,-2.163)
  p.panel('stone',0x312e2b,0,3.994,-1.917,13.81,8.13,[0,0,4,2],.14)
  for (let i=-10;i<=10;i++) p.box(0x303337,.114,5.8,.158,i*.601,2.816,-1.459)
  for (const y of [.245,1.11,1.391,2.71,3.25,4.43]) p.box(0x262725,12.416,.12,.19,0,y,-1.344)
  for (const s of [-1,1]) {
    p.box(pier,4.24,10.92,2.218,s*8.308,5.348,-.9)
    const pillar=p.local(s*8.17,0,.29)
    for (let j=0;j<12;j++) {
      pillar.box(j%3===0?0xa8967f:0xb3a48e,1.811,.776,.492,0,.427+.791*j,0)
    }
    for (const y of [.42,1.154,8.663,9.417]) pillar.box(belt,2.089,.234,.791,0,y,0)
    pillar.box(0x302e2b,.403,1.236,.294,0,5.2,.37)
    pillar.globe(0xffd290,0,5.3,.618,.251,.481,.211)
    for (let j=0;j<6;j++) p.box(belt,.76,.531,.72,s*6.398,.266+j*.55,.211)
  }
  const arch=(angle,radius,z)=>[Math.cos(angle)*6*radius,3.296+Math.sin(angle)*4.44*radius,z]
  for (let i=0;i<27;i++) {
    const a=Math.PI*i/27,b=Math.PI*(i+1)/27
    const l=arch(a,1,0), r=arch(b,1,0)
    p.face('stone',pier,l,r,[r[0],10.24,0],[l[0],10.24,0])
    p.face('stone',0x63594f,l,r,arch(b,1,-1.93),arch(a,1,-1.93))
    const v=i===13?1.21:1.147
    p.face('stone',i%2===0?belt:0xb6a894,arch(a+.002,1,.562),arch(b-.002,1,.562),arch(b-.002,v,.562),arch(a+.002,v,.562))
    p.face('stone',0x998d80,l,r,arch(b,1,.562),arch(a,1,.562))
  }
  p.box(pier,21,1.314,2.37,0,10.127,-.915)
  p.box(belt,21.16,.335,2.8,0,10.672,-.811)
  p.box(belt,21.16,.234,2.7,0,10.274,-.815)
  p.box(0x403938,9.2,1,.24,0,9.308,.225)
  p.panel('closure',0xffffff,0,9.308,.355,9.1,.92,[.005,.505,.995,.995])
  p.panel('closure',0xffffff,0,2.314,-1.19,4.19,.541,[.005,.005,.995,.495])
}

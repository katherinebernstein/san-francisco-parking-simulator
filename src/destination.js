// Coordinates follow the same local street axes as district.json. The
// corner door faces Washington Square on the southwest side of Union/Stockton.
export const destination={
  name:'Original Joe’s', address:'601 Union St',
  neighborhood:'North Beach / Russian Hill', chapter:'The Hill',
  // Start in the eastbound lane alongside the west end of the awning.
  startX:414, frontage:17.1,
  door:{x:430.5,z:10.1},corner:{x:441,z:0},height:11.96
}
export function atRestaurant(pos,target=destination){
  if(target.origin)return Math.hypot(pos.x-target.door.x,pos.z-target.door.z)<19
  const {door,corner,frontage}=destination
  const onUnion=pos.x>=door.x-frontage&&pos.x<=door.x+2&&pos.z>=-7.42&&pos.z<=6.1
  const onStockton=Math.abs(pos.x-corner.x)<5&&Math.abs(pos.z-door.z)<6
  return onUnion||onStockton&&Math.hypot(pos.x-door.x,pos.z-door.z)<=12.8
}
export function checkArrival(p,pos,target=destination){
  if(p.arrived||!atRestaurant(pos,target))return false
  p.arrived=true
  return true
}

// Estimate walking along the street grid. On a parallel street, reach
// Union or Stockton first instead of cutting diagonally through a building.
export function walkMeters(point,street='Union'){
  const {x,z}=point,{door,corner}=destination
  const dx=Math.abs(x-door.x),dz=Math.abs(z-door.z)
  if(street==='Filbert'||street==='Green'){
    const crossing=corner.x-7.5
    return dz+Math.abs(x-crossing)+Math.abs(crossing-door.x)
  }
  if(!['Stockton','Union'].includes(street)){
    const crossing=7.5
    return dx+Math.abs(z-crossing)+Math.abs(crossing-door.z)
  }
  return dx+dz
}

// Keep simulation seconds independent of each reservation's wall clock.
export const chapters=[
  {id:1,...destination,offset:0,crossing:'Union & Stockton'},
  {id:2,chapter:'The Matinée',neighborhood:'Mission / Noe Valley',name:'Foreign Cinema',address:'2534 Mission St',art:'mission',offset:-(7*60+52)*60,brunch:true},
  {id:3,chapter:'First Seating',neighborhood:'Alamo Square / Hayes Valley',name:'Nopa',address:'560 Divisadero St',art:'hayes',offset:(63*1440-112)*60},
  {id:4,chapter:'Golden Hour',neighborhood:'Cow Hollow / Marina',name:'Balboa Cafe',address:'3199 Fillmore St',art:'cow',offset:-22*60},
  {id:5,chapter:'After Dark',neighborhood:'Chinatown / Nob Hill',name:'Mister Jiu’s',address:'28 Waverly Place',art:'chinatown',offset:(68-1440)*60}
]

export function chapterData(id,data){
  return {...chapters[id-1],...data[id]}
}
export function venue(chapter,blocks){
  if(!chapter)return chapters[0]
  if(chapter.id===1){
    const b=blocks.find(b=>b.name==='Union'&&b.x+b.length===destination.corner.x)
    return {...chapters[0],block:b.index,at:b.local(destination.door).x}
  }
  const {block,side,at:entrance}=chapter.door
  const street=blocks[block],width=16
  const at=[3,4].includes(chapter.id)?street.lo+3.66+width/2:entrance
  // The lot controls scenery clearance and camera framing. The GPS and
  // walking route go to the actual entrance, including the two corner doors.
  const z=side>0?9.76:-11.08
  const lot=street.world(at,z)
  const [dx,dz]=({2:[0,0],3:[4.51,-.145],4:[6.97,-1.65],5:[-2,-.472]})[chapter.id]
  const door=street.world(at-side*dx,z-side*dz)
  // Approach in a legal travel lane, close enough to see the address.
  const dir=street.oneWay||side,lane=street.lanes[dir>0?0:1]
  const s=Math.max(10,lane.along(lot)-(chapter.id===3?15.5:13))
  const origin={...lane.point(s),a:lane.a}
  const {blocks:records,parks,...info}=chapter
  return {...info,block,side,at,width,height:12.8,door,lot,origin,dir,frontage:width}
}

// Shortest walk on the undirected street graph. Pedestrians can walk
// against traffic but cannot cut through a missing block or tunnel.
export function walkingRoutes(blocks,target){
  const key=q=>q.x+','+q.z
  const costs=new Map(),links=new Map()
  // Both sidewalks lead to a corner entrance. Forcing a player on Greenwich
  // through the middle of the intersection added 44 m at Balboa's own door.
  const home=blocks[target.block],entries=new Map()
  const corners=new Set(home.lanes.map(lane=>key(lane.from)))
  for(const b of blocks){
    const q=b.local(target.door)
    if(b===home||b.vertical!==home.vertical&&Math.abs(q.z)<13&&q.x>=0&&q.x<=b.length&&
       b.lanes.some(lane=>corners.has(key(lane.from))))entries.set(b,q)
  }
  for(const b of blocks)for(const lane of b.lanes){
    lane.startKey=key(lane.from)
    if(!links.has(lane.startKey))links.set(lane.startKey,[])
    links.get(lane.startKey).push([key(lane.to),b.length])
    const entrance=entries.get(b)
    if(entrance)costs.set(lane.startKey,Math.min(costs.get(lane.startKey)??Infinity,
      lane.along(target.door)+Math.abs(entrance.z)))
  }
  // Both the Valparaiso steps and the open street beside Patricia’s
  // Green are connections on foot only, never through lanes.
  const path=target.id===1?['Valparaiso','Roach','Taylor']:
    target.id===3?['Octavia','Hayes','Linden']:null
  if(path){
    const [street,start,end]=path
    const before=blocks.find(b=>b.name===street&&b.toStreet===start)
    const after=blocks.find(b=>b.name===street&&b.fromStreet===end)
    if(before&&after){
      const a=before.lanes[0].to,b=after.lanes[1].to
      const length=Math.hypot(a.x-b.x,a.z-b.z,before.y(before.length)-after.y(0))
      links.get(key(a)).push([key(b),length])
      links.get(key(b)).push([key(a),length])
    }
  }
  const queue=[...costs.keys()]
  for(const id of queue)for(const [neighbor,length] of links.get(id)){
    const distance=costs.get(id)+length
    if(distance<(costs.get(neighbor)??Infinity)){costs.set(neighbor,distance);queue.push(neighbor)}
  }
  return (point,b)=>{
    const q=b.local(point),entrance=entries.get(b)
    if(entrance)return Math.abs(q.x-entrance.x)+Math.abs(q.z-entrance.z)
    const along=Math.min(...b.lanes.map(l=>Math.abs(l.along(point))+costs.get(l.startKey)))
    return along+Math.abs(q.z)
  }
}

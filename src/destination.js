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

// A walk can start anywhere across the roadway, even in a turn. Route
// along the edges of the sidewalks instead of snapping to whichever
// centerline is nearest (that used to add two street crossings in one frame).
export function walkingRoutes(blocks,target){
  const {door}=target
  const streets=blocks.map(({lanes})=>{
    const {from:a,to:b}=lanes[0]
    // The 6.10 / 7.42 m half roads include another 3.66 m of sidewalk.
    const r={left:a.x-9.76,right:b.x+11.08,top:a.z-11.08,bottom:b.z+9.76}
    // Recessed entrances can sit just behind either building line.
    if(door.x>=a.x-13&&door.x<=b.x+13&&door.z>=a.z-13&&door.z<=b.z+13){
      r.left=Math.min(r.left,door.x);r.right=Math.max(r.right,door.x)
      r.top=Math.min(r.top,door.z);r.bottom=Math.max(r.bottom,door.z)
    }
    return r
  })
  // Coordinate compression keeps this to a few hundred intersections.
  // Split also at the door and the ends of pedestrian-only connections.
  const axis=(k,lo,hi)=>[...new Set([door[k],...streets.flatMap(r=>[r[lo],r[hi]]),
    ...blocks.flatMap(b=>b.lanes.map(l=>l.from[k]))])].sort((a,b)=>a-b)
  const xs=axis('x','left','right'),zs=axis('z','top','bottom'),width=xs.length
  const key=q=>xs.indexOf(q.x)+zs.indexOf(q.z)*width
  const links=new Map()
  function link(i,j,length){
    if(!links.has(i))links.set(i,new Map())
    if(!links.has(j))links.set(j,new Map())
    links.get(i).set(j,length);links.get(j).set(i,length)
  }
  for(const r of streets){
    const x0=xs.indexOf(r.left),x1=xs.indexOf(r.right),z0=zs.indexOf(r.top),z1=zs.indexOf(r.bottom)
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      const i=x+z*width
      if(x<x1)link(i,i+1,xs[x+1]-xs[x])
      if(z<z1)link(i,i+width,zs[z+1]-zs[z])
    }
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
      link(key(a),key(b),Math.hypot(a.x-b.x,a.z-b.z,before.y(before.length)-after.y(0)))
    }
  }
  const costs=new Float64Array(width*zs.length).fill(Infinity)
  const queue=[key(door)]
  costs[queue[0]]=0
  for(const i of queue)for(const [j,length] of links.get(i)){
    const d=costs[i]+length
    if(d<costs[j]){costs[j]=d;queue.push(j)}
  }
  // In each street cell a shortest axis-aligned route can bend at one
  // of its four corners. The adjacent cells agree on every shared edge.
  return ({x,z})=>{
    const col=xs.findLastIndex(v=>v<=x),row=zs.findLastIndex(v=>v<=z)
    let best=Infinity
    for(let j=Math.max(0,row);j<=row+1&&j<zs.length;j++)
      for(let i=Math.max(0,col);i<=col+1&&i<width;i++)
        best=Math.min(best,costs[j*width+i]+Math.abs(xs[i]-x)+Math.abs(zs[j]-z))
    return best
  }
}

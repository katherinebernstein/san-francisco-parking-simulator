export const sidewalkWidth=3.66
export const missionAlley=block=>block.name==='Quane'||block.name==='Ames'

// The original Union Street district can also be loaded without chapter data.
const unionParks=[{name:'Washington Square',x0:294,x1:441,z0:-105,z1:0}]
export function parkFrontage({world,length},side,parks=unionParks){
  const {x,z}=world(length*.5,side*11.4)
  return parks.find(p=>x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1)
}

// Poles and regulatory signs need intact sidewalk. The closest usable
// point is either the desired site or the edge of an excluded interval.
function poleSite(block,side,at,occupied=[]){
  const {zones}=block.sides.find(k=>k.side===side)
  const cuts=zones.filter(z=>z.kind==='driveway'||z.kind==='ramp').map(z=>[z.x0-.32,z.x1+.32])
  for(const sign of block.signs)if(sign.side===side)cuts.push([sign.at-1,sign.at+1])
  for(const x of occupied)cuts.push([x-1.3,x+1.3])
  const lo=block.lo+.5,hi=block.hi-.5
  return [at,lo,hi,...cuts.flat()].filter(x=>x>=lo&&x<=hi&&!cuts.some(([a,b])=>x>a&&x<b))
    .sort((a,b)=>Math.abs(a-at)-Math.abs(b-at))[0]
}

export function streetSupports(block,destination){
  const {oneWay,lo,hi,length,index,legacy}=block
  const {id}=destination
  const count=Math.max(2,Math.ceil(length/45))
  const eastDoor=block.name==='Stockton'&&block.z===0
  const dinner=legacy&&block.name==='Union'&&block.x+length===destination.corner.x
  const sites=!legacy?Array.from({length:count},(_,i)=>11+(length-22)*i/(count-1)):
    index?[eastDoor?22:11,length*.4,length*.7,length-(dinner?28:11)]:[9,41,75,96.82,133.95]
  // A support at the exact midpoint would bisect the Waverly storefront.
  if(id===5&&index===destination.block)sites[1]=42
  // The middle span of Fulton must clear the view down Pierce.
  if(id===3&&index===44)sites[3]=137.38
  const entry=oneWay?poleSite(block,-oneWay,oneWay===1?hi-3:lo+3):undefined
  const spans=sites.map(()=>[])
  for(const {side,z} of [...block.sides].sort((a,b)=>a.side-b.side)){
    const used=oneWay===-side&&entry!=null?[entry]:[]
    for(const [i,at] of sites.entries()){
      // Leave the view of the Balboa Cafe corner open.
      const target=id===4&&block.index===0&&side===1&&!i?at+8:at
      const x=poleSite(block,side,target,used)
      if(x==null)continue
      used.push(x)
      spans[i].push([x,block.y(x)+6.55,z+side*.54])
    }
  }
  return {entry,anchors:spans.filter(k=>k.length===2)}
}

// Confirmed T junctions have a continuous sidewalk across the missing arm.
// Pleasant has one at both ends, including Jones on the district boundary.
export function endCurb(lane,parks){
  if(lane.continues)return null
  const {block,dir}=lane
  const {x,z}=lane.point(block.length+1,0)
  const park=parks?.some(p=>(p.name==='Alamo Square'||p.name==='Patricia’s Green')&&
    x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1)
  // Spofford meets a row of shops at Clay. Its other end faces Old
  // Chinatown Lane, beyond the playable edge on Washington.
  const chinatown=block.name==='Waverly'||block.name==='Spofford'&&dir===1
  if(!park&&!chinatown&&!missionAlley(block)&&!['Pleasant','Valparaiso','Roach'].includes(block.name))return null
  const edge=dir===1?block.length+block.lo:block.hi-block.length
  return {edge,back:edge+dir*sidewalkWidth,park}
}

// Decompose the area outside the paved network into axis-aligned boxes.
// A park or T junction can interrupt a grid street. Empty space between two
// intersections is never a drivable road just because they share an axis.
export function obstacles(blocks){
  const surfaces=[]
  for(const b of blocks){
    const {x,z,length,vertical}=b
    // At an elbow like Roach & Valparaiso neither road continues across
    // the junction. Include the pavement out to both visible curb faces.
    const [end,start]=b.lanes.map(l=>l.endCurb?
      Math.abs(l.endCurb.edge-(l.dir===1?length:0)):l.continues?0:10.5)
    surfaces.push(vertical?[x-6.1,x+7.42,z-start,z+length+end]:[x-start,x+length+end,z-7.42,z+6.1])
  }
  const edges=[...new Set(surfaces.flatMap(s=>s.slice(0,2)))].sort((a,b)=>a-b)
  const plots=[]
  for(let i=1;i<edges.length;i++){
    const left=edges[i-1],right=edges[i]
    const intervals=surfaces.filter(([a,b])=>a<right&&b>left).sort((a,b)=>a[2]-b[2])
    let top=-1e4
    const add=bottom=>plots.push([(left+right)/2,(top+bottom)/2,(right-left)/2,(bottom-top)/2])
    for(const [,,a,b] of intervals){
      if(a>top)add(a)
      top=Math.max(b,top)
    }
    add(1e4)
  }
  return plots
}

// Find a short legal circuit past the door. From any side street, default
// to the next turn on the shortest return to the restaurant approach.
export function suggestRoutes(lanes,door){
  const approach=lanes.find(l=>l.block.index===door.block&&l.dir===door.dir)
  const incoming=new Map(lanes.map(l=>[l,[]]))
  for(const lane of lanes)for(const option of lane.options)incoming.get(option.lane).push({lane,option})
  const distance=new Map([[approach,0]])
  const queue=[approach]
  for(const current of queue){
    const cost=distance.get(current)+current.block.length
    for(const {lane,option} of incoming.get(current)){
      if(cost>=(distance.get(lane)??Infinity))continue
      distance.set(lane,cost)
      lane.suggested=option
      queue.push(lane)
    }
  }
  const cost=o=>(distance.get(o.lane)??Infinity)+o.lane.block.length
  approach.suggested=approach.options.slice().sort((a,b)=>cost(a)-cost(b))[0]
}

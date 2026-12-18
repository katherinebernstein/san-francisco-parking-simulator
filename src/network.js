export const sidewalkWidth=3.66

// Test the missing arm of a T junction, not the whole street. At a park
// the crossing street's curb runs straight through the missing arm.
export function parkCurb(lane,parks){
  if(lane.continues||!parks)return null
  const {block,dir}=lane
  const {x,z}=lane.point(block.length+1,0)
  if(!parks.some(p=>p.name==='Alamo Square'&&x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1))return null
  const edge=dir===1?block.length+block.lo:block.hi-block.length
  return {edge,back:edge+dir*sidewalkWidth}
}

// Decompose the area outside the paved network into axis-aligned boxes.
// A park or T junction can interrupt a grid street. Empty space between two
// intersections is never a drivable road just because they share an axis.
export function obstacles(blocks){
  const surfaces=[]
  for(const b of blocks){
    const {x,z,length,vertical}=b
    const [end,start]=b.lanes.map(l=>l.continues||l.parkCurb?0:10.5)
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

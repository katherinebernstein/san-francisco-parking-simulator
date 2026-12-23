// District coordinates: east is +x, south is +z. Every block also has a
// street-local frame so the same tire, apron and sign checks work both ways.
import {venue,walkingRoutes,walkMeters} from './destination.js'
import {bounds,center,clamp,curbSections,curbGaps,curbZ,directionAt,inspect,intersects,terrain,crosswalks,onCrosswalk} from './drive.js'
import {obstacles,endCurb,parkFrontage,suggestRoutes} from './network.js'
import {parkingSigns,withDinnerZone,stageStacks} from './parking-signs.js'
import {noticesFor,movingDay} from './schedule.js'

function sections(record,side,lo,hi,park){
  const zones=record.curbs.filter(c=>c[0]===side)
  // At alley seams prefer the cut or restriction over an overlapping permit.
  const breaks=[...new Set([lo,hi,...zones.flatMap(c=>c.slice(1,3).map(v=>clamp(v,lo,hi)))])].sort((a,b)=>a-b)
  const result=[]
  for(let i=1;i<breaks.length;i++){
    const x0=breaks[i-1],x1=breaks[i]
    const kinds=zones.filter(c=>c[1]<x1&&c[2]>x0).map(c=>c[3])
    let kind=['transit','driveway','noParking','accessible','special','passenger','loading','permit','general'].find(k=>kinds.includes(k))||'noParking'
    // DataSF groups curb ramps and garage cuts under one policy. Both
    // 23rd St landings at Guerrero extend past the usual 13 m threshold.
    // The north one runs straight to the blue space beside the church.
    const atGuerrero=record.name==='23rd'&&(
      side===-1&&record.toStreet==='Guerrero'&&x0>record.length-20||
      side===1&&record.fromStreet==='Guerrero'&&x1<15)
    // The 24.5 ft cut beside the red corner building on Waverly is the
    // Sacramento landing (Public Works ramp 24988000-NE-Right).
    const atSacramento=record.name==='Waverly'&&record.toStreet==='Sacramento'&&side===-1&&x1===hi
    // The mural wraps around the Steiner & Grove landing. There is no
    // driveway through the raised garden on this side of the house.
    const atGrove=record.name==='Steiner'&&record.toStreet==='Grove'&&side===-1&&x0>record.length-16
    if(kind==='driveway'&&(x1<13||x0>record.length-13||atGuerrero||atSacramento||atGrove))kind='ramp'
    // Park paths have no garage aprons. The entrance across from the church
    // on Filbert and the hydrant near Scott & Hayes have painted red curb.
    if(kind==='driveway'&&park){
      const red=park.name==='Washington Square'&&record.name==='Filbert'&&x0<74.03&&x1>69.12||
        park.name==='Alamo Square'&&record.name==='Scott'&&record.toStreet==='Hayes'&&x0<94.46&&x1>89.15
      kind=red?'noParking':'ramp'
    }
    if(result.at(-1)?.kind===kind)result.at(-1).x1=x1
    else result.push({x0,x1,side,kind})
  }
  return result
}

function profile(block,union){
  const {lo,hi,length,heights:[start,end]}=block
  // Flat junctions and eased transitions keep the two road surfaces joined.
  const transition=5
  const ramp=x=>x<transition?x*x/(2*transition):x-transition/2
  function y(x){
    if(x<=lo)return start
    if(x>=hi)return end
    if(union){
      const t=clamp(Math.min(x-lo,hi-x)/6,0,1)
      const base=x<length/2?start:end
      return base+(union.y(x)-base)*t*t*(3-2*t)
    }
    if(block.profile?.length){
      const a=block.profile
      let i=1
      while(i<a.length-1&&a[i].x<x)i++
      const left=a[i-1],right=a[i]
      const l=i===1?lo:left.x,r=i===a.length-1?hi:right.x
      return left.y+(right.y-left.y)*clamp((x-l)/(r-l),0,1)
    }
    const t=x<hi-transition?ramp(x-lo)/(hi-lo-transition):1-ramp(hi-x)/(hi-lo-transition)
    return start+(end-start)*t
  }
  return {y,slope:x=>(y(x+.25)-y(x-.25))/.5}
}

function makeBlock(record,index,data,legacy,parks){
  const first=legacy&&index===0
  const {x,z,name,length,vertical}=record
  const lo=vertical?6.1:7.42,hi=length-(vertical?7.42:6.1)
  const angle=vertical?Math.PI/2:0
  const local=q=>vertical?{x:q.z-z,z:x-q.x}:{x:q.x-x,z:q.z-z}
  const pose=q=>({...q,...local(q),a:q.a-angle})
  const world=(along,offset=0)=>vertical?{x:x-offset,z:z+along}:{x:x+along,z:z+offset}
  const walks=!first?[{x0:lo+.15,x1:lo+2.55},{x0:hi-2.55,x1:hi-.15}]:crosswalks
  const zones=side=>{
    if(!first){
      const park=parkFrontage({world,length},side,parks)
      const list=sections(record,side,lo,hi,park)
      return legacy?withDinnerZone(record,side,list):list
    }
    const list=curbSections(data,side)
    list[0].x0=lo;list.at(-1).x1=hi
    return list
  }
  const sides=[1,-1].map(side=>({side,z:curbZ(side),zones:zones(side)}))
  // Grant runs north. The edge of this slice also closes eastbound
  // Filbert beyond Stockton, leaving westbound traffic a route home.
  const oneWay=record.oneWay??(name==='Grant'||name==='Filbert'&&x===441?-1:0)
  const suffix=({Pacific:' Ave',Grant:' Ave','San Jose':' Ave',Waverly:' Place',Codman:' Pl',Sproule:' Ln',Broadway:''})[name]??' St'
  const block={...record,label:name+suffix,legacy,oneWay,index,lo,hi,angle,local,world,pose,sides,walks,posts:legacy?noticesFor(record):[]}
  Object.assign(block,profile(block,first?terrain(data.profile):null))
  block.lanes=[1,-1].map(dir=>{
    const a=angle+(dir===1?0:Math.PI),offset=dir===1?1.48:2.45
    const point=(s,r=offset)=>world(dir===1?s:length-s,r*dir)
    return {block,dir,a,offset,point,from:point(0,0),to:point(length,0),
      along:q=>dir===1?local(q).x:length-local(q).x}
  })
  return block
}

export function createDistrict(data,extra,chapter=null){
  const base={name:'Union',x:0,z:0,length:data.length,vertical:false,heights:[0,data.profile.at(-1).y]}
  const legacy=chapter?.id>1?[]:[base,...extra]
  if(chapter?.id===1){
    const i=legacy.findIndex(b=>b.name==='Green'&&b.x===441&&b.z===105)
    if(i>=0)legacy[i]={...legacy[i],oneWay:1}
  }
  const blocks=[...legacy,...chapter?.blocks??[]].map((b,i)=>makeBlock(b,i,data,i<legacy.length,chapter?.parks))
  const destination=venue(chapter,blocks)
  const distances=chapter?walkingRoutes(blocks,destination):null
  stageStacks(blocks.slice(legacy.length),chapter?.id)
  if(destination.origin)movingDay(blocks,destination)
  for(const block of blocks)block.signs=parkingSigns(block)
  const signs=blocks.flatMap(b=>b.signs)
  const posts=signs.filter(k=>k.kind==='moving')
  const all=blocks.flatMap(b=>b.lanes)
  const lanes=all.filter(q=>!q.block.oneWay||q.dir===q.block.oneWay)
  for(const lane of all){
    lane.continues=all.some(o=>o.a===lane.a&&o.from.x===lane.to.x&&o.from.z===lane.to.z)
    lane.endCurb=endCurb(lane,chapter?.parks)
    lane.options=lanes.filter(q=>q.block!==lane.block&&q.from.x===lane.to.x&&q.from.z===lane.to.z)
      .map(q=>({lane:q,turn:Math.round(Math.sin(q.a-lane.a))})).sort((a,b)=>a.turn-b.turn)
  }
  if(destination.origin)suggestRoutes(lanes,destination)
  const xs=[...new Set(all.map(q=>q.to.x))].sort((a,b)=>a-b)
  const zs=[...new Set(all.map(q=>q.to.z))].sort((a,b)=>a-b)
  const plots=obstacles(blocks)
  const minX=xs[0]-10.5,maxX=xs.at(-1)+10.5,minZ=zs[0]-10.5,maxZ=zs.at(-1)+10.5
  function boundary(p,b,pad=0){
    if(b.x0<minX+pad||b.x1>maxX-pad||b.z0<minZ+pad||b.z1>maxZ-pad)return 'end'
    for(const [x,z,l,w] of plots)if(intersects(p,b,x,z,l+pad,w+pad))return 'curb'
    for(const block of blocks){
      if(!block.oneWay)continue
      const q=block.local(b)
      if(Math.abs(q.z)<7.43&&q.x>block.lo+1&&q.x<block.hi-1&&
          Math.cos(p.a-block.angle)*directionAt(block,q.x)<-.65&&p.gear===1)return 'oneWay'
    }
    return null
  }
  function at(point){
    let best=Infinity,block
    for(const b of blocks){
      const {x,z}=b.local(point)
      const dx=x-clamp(x,0,b.length),d=dx*dx+z*z
      if(d<best){best=d;block=b}
    }
    return block
  }
  function ground(x,z=0){
    const q={x,z},b=at(q),t=b.local(q).x
    const slope=b.slope(t)
    return {y:b.y(t),dx:b.vertical?0:slope,dz:b.vertical?slope:0}
  }
  function frame(p){
    const point=center(p)
    let block=at(point)
    // At a junction the cross street can be closer while a bumper still
    // overlaps the approach. Keep measuring against that curb until clear.
    if(Math.abs(Math.cos(p.a-block.angle))<.5){
      const edge=curbZ(-1),width=curbZ(1)-edge
      for(const b of blocks){
        if(b.vertical===block.vertical)continue
        const {x,z}=b.local(point)
        if(x<b.lo-3||x>b.hi+3||z<edge-3||z>edge+width+3)continue
        const q=b.pose(p)
        if(intersects(q,bounds(q),(b.lo+b.hi)/2,edge+width/2,(b.hi-b.lo)/2,width/2)){
          block=b
          break
        }
      }
    }
    const local=block.pose(p)
    return {block,local,gaps:curbGaps(local)}
  }
  function walk(point){
    return distances?distances(point):walkMeters(point,at(point).name)
  }
  function verdict(p,cars=[]){
    const {block,local}=frame(p)
    const pt=center(p)
    const parked=cars.filter(c=>c.parked&&c.block===block).map(c=>({...block.local(c),side:c.side}))
    // The active street determines curb rules. A bumper can also extend
    // onto a different arm of the intersection before the car turns.
    const crossing=blocks.some(b=>onCrosswalk(b.pose(p),b.walks))
    const result=inspect({...local,offset:destination.offset},data,{block,parked,crossing,walkDistance:walk(pt)})
    return {...result,street:block.label,blockPosition:center(local).x}
  }
  return {chapter,blocks,lanes,xs,zs,posts,signs,plots,destination,cars:[],at,frame,ground,walk,verdict,boundary,
    y:(x,z=0)=>ground(x,z).y,grade(p){
      const {x,z}=center(p),g=ground(x,z)
      return g.dx*Math.cos(p.a)+g.dz*Math.sin(p.a)
    }}
}

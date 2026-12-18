import {clamp,wheelbase,rearOffset,carContact,center,setSignal,directionAt} from './drive.js'

// A tangent arc joins the two offset traffic lanes. Distance along it is
// measured in metres, negative on approach and increasing through the turn.
export function bend(from,option){
  const {lane:to,turn}=option
  const radius=turn===1?5.5:8.6
  const angle=from.a,c=Math.cos(angle),s=Math.sin(angle)
  const start=turn?-turn*to.offset-radius:0
  const end=turn?turn*from.offset+radius:0
  const length=turn?Math.PI*radius/2:0
  function point(t){
    if(t<=0)return {...from.point(from.block.length+start+t),a:angle}
    if(t>=length)return {...to.point(end+t-length),a:to.a}
    const arc=t/radius
    return {...from.point(from.block.length+start+radius*Math.sin(arc),
      from.offset+turn*radius*(1-Math.cos(arc))),a:angle+turn*arc}
  }
  function position(q){
    const dx=q.x-from.to.x,dz=q.z-from.to.z
    const x=dx*c+dz*s-start,y=(dz*c-dx*s-from.offset)*turn
    if(!turn||x<0)return x
    if(y>radius)return length+y-radius
    return Math.atan2(x,radius-y)*radius
  }
  return {point,position,from,to,start,end,length,turn}
}

export function approaching(district,p){
  const b=district.at(p),cos=Math.cos(p.a-b.angle)
  if(Math.abs(cos)<.83)return null
  const lane=b.lanes[cos>0?0:1]
  if(!lane.options.length||directionAt(b,b.local(center(p)).x)===-lane.dir)return null
  const distance=b.length-lane.along(p)
  return distance<25&&distance>4?lane:null
}

// Test the two swept vehicle bodies once per pair of intended routes.
// Opposite through lanes and disjoint right turns can proceed together.
function pathsOverlap(path,other){
  const poses=[]
  for(let t=-13-other.start;t<=other.length+11-other.end;t+=.75)poses.push(other.point(t))
  for(let t=-13-path.start-rearOffset;t<=path.length+11-path.end;t+=.75){
    const q=path.point(t),at=center(q)
    if(poses.some(car=>carContact(q,at,car,.5)))return true
  }
  return false
}

export function turnGuide(district){
  let lane=null,path=null,chosen=null,locked=false
  let checked=null,conflict=false
  function clear(){lane=path=chosen=null;locked=false}
  function select(turn){
    if(!lane||locked)return false
    const option=lane.options.find(q=>q.turn===turn)
    if(!option)return false
    chosen=option;path=bend(lane,chosen);checked=null
    return true
  }
  function signal(p,dir,assist){
    // A late blinker must not contradict the committed turn or silently
    // choose a route one junction later. Manual and parking signals toggle.
    if(assist&&p.gear===1&&!p.parking){
      if(locked)return false
      if(select(dir)){setSignal(p,dir);return true}
    }
    setSignal(p,p.signal===dir?0:dir)
    return true
  }
  function update(p,input,assist,dt=1/60){
    // Read the driver's hands before a turn or lane guide writes to input.
    if(assist)parkingSteering(district,p,input,dt)
    if(p.gear!==1||p.parking){clear();return}
    if(!lane){
      lane=approaching(district,p)
      if(!lane)return
      // Follow Union to Joe's. The suggested loop leaves the block
      // open for another pass in front of the entrance.
      const {x,z}=lane.to
      const suggested=district.chapter?.id>1?null:x===441&&z===0?'Stockton':
        x===441&&z===105?'Green':
        x===294&&z===105?'Powell':
        z===0?'Union':''
      const fallback=lane.suggested||lane.options.find(o=>o.lane.block.name===suggested&&
        o.lane.dir===(suggested==='Union'||suggested==='Stockton'?1:-1))||
        lane.options.find(o=>!o.turn)||lane.options.at(-1)
      if(!p.signal||!select(p.signal))select(fallback.turn)
    }
    const distance=lane.block.length-lane.along(p)
    if(distance>27){clear();return}
    if(!assist){
      locked=false
      if(distance<5||district.at(p)!==lane.block)clear()
      return
    }
    const t=path.position(p)
    if(t>path.length+10){
      // Hand back a straight wheel. Even a one-degree steering angle,
      // held by parking assist, would arc into the curb on the next block.
      if(locked){
        if(Math.cos(p.a-path.to.a)>.9998)p.a=path.to.a
        p.steer=0
      }
      clear()
      return
    }
    // A driver can take over even in the last few metres of a guided turn.
    if(input.steer||input.driverSteering&&p.steer!==0){
      // Yield the wheel without losing the selected exit on a small trim.
      // Straight ahead has no blinker from which to restore the choice.
      if(!locked&&(Math.abs(p.steer)>.28||travelLane(district,p)?.lane!==lane))clear()
      return
    }
    if(!locked){
      // Leave the driver in control while maneuvering at the curb.
      const offset=lane.block.local(p).z*lane.dir-lane.offset
      if(Math.abs(p.steer)>.28||Math.abs(offset)>1.75){
        clear()
        return
      }
      if(distance>17)return
      if(distance<=10){locked=true;setSignal(p,path.turn)}
    }
    // Pure pursuit at the rear axle. The player still controls both
    // pedals, and all steering limits and collision checks remain active.
    const q=path.point(t+3.3)
    const dx=q.x-p.x,dz=q.z-p.z
    const lateral=dz*Math.cos(p.a)-dx*Math.sin(p.a)
    input.steer=clamp(Math.atan2(2*wheelbase*lateral,dx*dx+dz*dz)/.625,-1,1)
    input.lockSteer=true
    input.driverSteering=false
    input.corner=!!path.turn&&t<path.length
  }
  // Probe the selected curve, so a queue on a cross street does not
  // stop a car that will turn away from it.
  function cruiseLimit(p){
    // A driver already committed to this junction can still be entirely
    // outside our swept path. Respect the same stop line as other traffic
    // until they clear the crossing, then resume the selected route.
    let limit=Infinity
    if(path&&!locked){
      const crossing=district.cars.find(c=>c.crossing&&
        c.crossing.x===lane.to.x&&c.crossing.z===lane.to.z)?.crossingPath
      if(crossing&&crossing!==checked){
        checked=crossing
        conflict=pathsOverlap(path,crossing)
      }
      if(crossing&&conflict){
        const remaining=lane.block.length-lane.along(p)-rearOffset-13
        limit=Math.sqrt(7*Math.max(0,remaining))
      }
    }
    const nearby=district.cars.filter(c=>Math.abs(c.x-p.x)<21&&Math.abs(c.z-p.z)<21)
    const start=path?.position(p)
    for(let d=.4;d<=15;d+=.4){
      const q=path&&p.gear===1&&start> -12?path.point(start+d):
        {x:p.x+Math.cos(p.a)*d,z:p.z+Math.sin(p.a)*d,a:p.a}
      const at=center(q)
      if(nearby.some(c=>carContact(q,at,c,.18)))return Math.min(limit,Math.sqrt(7*Math.max(0,d-1.6)))
    }
    return limit
  }
  return {clear,update,select,signal,cruiseLimit,get lane(){return lane},get choice(){return chosen},get locked(){return locked}}
}

// Only capture a travel lane. Deliberate moves at the curb, reversing,
// and turning the wheels while stopped all belong to the driver.
export function travelLane(road,p){
  if(p.gear!==1)return null
  const block=road.at(p)
  const dir=Math.cos(p.a-block.angle)>0?1:-1
  if(directionAt(block,block.local(center(p)).x)===-dir)return null
  const lane=block.lanes[dir===1?0:1]
  const error=p.a-lane.a,offset=block.local(p).z*dir-lane.offset
  if(Math.cos(error)<.86||Math.abs(offset)>1.65)return null
  return {lane,error,offset}
}

// Parking is a steering handoff, independent of the legality or occupancy
// of the space. A small course correction at speed must not switch modes.
function parkingSteering(road,p,input,dt){
  const steering=Math.abs(input.steer)>.09
  if(!p.parking){
    const reversing=p.gear<0&&(input.gas||steering||p.v<-.02)
    let towardCurb=false
    if(steering&&p.gear===1){
      const pos=center(p),block=road.at(pos),along=block.local(pos).x
      // Both curbs are accessible on a one-way street. Don't count a
      // steering input in the middle of the intersection as pulling over.
      towardCurb=along>block.lo&&along<block.hi&&(input.steer>0||directionAt(block,along)!==0)
    }
    p.curbSteerTime=towardCurb?(p.curbSteerTime||0)+dt:0
    const signaling=p.signal*input.steer>0
    const threshold=signaling||p.v<.1 ? .1 : .15+clamp((p.v-3.25)*.084,0,.48)
    if(!reversing&&p.curbSteerTime<threshold)return
    p.parking={holdAngle:true,aligned:0,leftLane:false}
    p.curbSteerTime=0
    p.cruise=0
  }
  const maneuver=p.parking
  if(steering)maneuver.holdAngle=p.gear<0||p.v<=1.15
  if(p.gear!==1){maneuver.aligned=0;return}
  // At a crawl, keep a wheel angle set at rest. Once rolling, release
  // toward neutral wheels, never countersteer back to the lane center.
  if(p.v>1.15&&p.gasTime>1.75)maneuver.holdAngle=false
  const line=travelLane(road,p)
  if(!line||Math.abs(line.offset)>=1.15)maneuver.leftLane=true
  // Accelerating straight along the block after backing up is enough
  // to rejoin traffic, even a little off center. Keep curb angles intact.
  const aligned=line&&Math.cos(line.error)>.9985&&
    (Math.abs(line.offset)<.75||input.gas&&p.v>3.6)
  maneuver.aligned=aligned&&!steering&&Math.abs(p.steer)<.05?
    maneuver.aligned+Math.max(0,p.v)*dt:0
  // When pulling back into traffic, catch a shallow merge so the driver
  // doesn't have to match the lane heading to the exact degree.
  const merging=maneuver.leftLane&&line&&p.v>1.15&&!steering&&!input.brake&&Math.abs(line.offset)<1.15&&
    Math.cos(line.error)>.9&&line.offset*Math.sin(line.error)<-.075
  if(merging||maneuver.aligned>=.75){p.parking=null;return}
  if(!maneuver.holdAngle&&!input.steer&&!input.driverSteering&&p.v>.02)input.lockSteer=true
}

export function centerLane(road,p,input){
  if(p.parking||input.lockSteer||input.steer||input.brake||(!p.cruise&&p.v<=1.15))return
  const line=travelLane(road,p)
  if(!line)return
  // Aim a few metres ahead on the lane centerline, returning smoothly
  // through neutral. Never move the car sideways or bypass collision tests.
  const {offset,error}=line
  const ahead=clamp(3.4+Math.abs(p.v)*.21,3.5,5.6)
  const lateral=-offset*Math.cos(error)-ahead*Math.sin(error)
  input.steer=clamp(Math.atan2(2*wheelbase*lateral,ahead*ahead+offset*offset)/.625,-1,1)
  input.lockSteer=true
  input.driverSteering=false
  input.centering=true
}

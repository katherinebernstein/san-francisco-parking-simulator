import {carContact,center,clamp,curbZ,parkedLength,spawn} from './drive.js'
import {restrictedDuringStay} from './schedule.js'
import {bend} from './junctions.js'

function stalls(block,offsetTime,random){
  const slots=[]
  for(const {side,zones} of block.sides){
    // On a one-way street both curbs face the same direction.
    const lane=block.lanes[(block.oneWay||side)===1?0:1]
    const offset=(curbZ(side)-side*1.29)*lane.dir
    for(const {kind,x0,x1} of zones){
      if(!['permit','general'].includes(kind)||x1-x0<4.85)continue
      const count=Math.max(1,Math.floor((x1-x0)/5.7)),width=(x1-x0)/count
      const postAt=x=>block.posts.find(k=>(k.side??1)===side&&x+parkedLength>k.start&&x-parkedLength<k.end)
      for(let i=0;i<count;i++){
        let x=x0+(i+.5)*width
        // Reserve only the posted space, not the entire length of curb.
        const post=postAt(x)
        if(post&&restrictedDuringStay(post,offsetTime))continue
        const left=block.walks[0].x1+2.24,right=block.walks[1].x0-2.24
        if(x<left||x>right)continue
        // Even on a completely full block, drivers leave uneven gaps.
        // Keep each car inside its bay and on the same side of every sign.
        if(random){
          const shift=(random()*2-1)*Math.min(.32,(width-4.85)/2)
          const shifted=clamp(x+shift,left,right)
          if(postAt(shifted)===post)x=shifted
        }
        const s=lane.dir===1?x:block.length-x
        slots.push({lane,s,side,offset,post,...lane.point(s,offset),a:lane.a})
      }
    }
  }
  return slots
}

function transition(lane,start,offset,span,delta){
  return t=>{
    const u=clamp(t/span,0,1)
    const a=lane.a+Math.atan(6*u*(1-u)*delta/span)
    return {...lane.point(start+t,offset+delta*u*u*(3-2*u)),a}
  }
}
const span=10.5
// Validate a merge with the same clearance that the driver will require
// while executing it. Otherwise a parked neighbor can stop it halfway.
const brakingMargin=.24
// A left curb on a one-way street is across the full travel lane. Spread
// that merge out so a turning bumper stays inside the gutter.
const mergeLength=slot=>slot.offset<0?16:span
function maneuver(slot,leaving){
  const {lane,s,offset}=slot,span=mergeLength(slot)
  return leaving?transition(lane,s,offset,span,lane.offset-offset):
    transition(lane,s-span,lane.offset,span,offset-lane.offset)
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function generator(seed){
  let state=seed>>>0
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
}

// All cars, including drivers waiting to merge and cars pulling in, live
// in this one array. A change of occupancy never pops a mesh in or out.
export function createTraffic(district,seed,replay=null){
  const random=generator(seed)
  const pick=list=>list[Math.floor(random()*list.length)]
  // Fine spacing must not reroll the vacancies or the route choices.
  const spacing=district.chapter&&!replay?generator(seed^0xa35c18b9):null
  const slots=district.blocks.flatMap(b=>stalls(b,district.destination.offset,spacing)),cars=[]
  const moving=new Set()
  const target=district.chapter?Math.min(16,9+Math.round(district.blocks.length/18)):8
  let serial=0
  function vehicle(){
    const car={seed:(++serial+seed%41)%89,speed:0,cruise:4.1+random()*2.15,parked:false,side:0}
    cars.push(car)
    return car
  }
  function settle(car,slot){
    moving.delete(car)
    Object.assign(car,{x:slot.x,z:slot.z,a:slot.a,block:slot.lane.block,side:slot.side,
      parked:true,slot,speed:0,job:null,pass:null,signal:0,braking:false})
  }
  function route(car,lane,s,player){
    let next=pick(lane.options)
    // Some outlying drivers head back toward the active part of town.
    // Only change their next junction choice, never their position.
    if(player&&lane.options.length>1&&distance(lane.to,player.pos)>220&&random()<.5){
      const gap=o=>distance(o.lane.to,player.pos)
      next=lane.options.reduce((a,b)=>gap(a)<gap(b)?a:b)
    }
    const path=bend(lane,next)
    moving.add(car)
    Object.assign(car,{lane,block:lane.block,path,t:s-lane.block.length-path.start,checked:false,pass:null})
  }
  function start(lane,s){
    const car=vehicle()
    route(car,lane,s)
    Object.assign(car,car.path.point(car.t),{speed:car.cruise})
  }
  if(replay){
    for(const slot of slots)if(!replay.reserve(slot))settle(vehicle(),slot)
    return {cars,slots,step(){}}
  }
  // A dinner rush. Leave one legal dated gap in the neighborhood, and
  // guarantee alternatives uphill even with an unlucky random draw.
  const open=new Set([pick(slots.filter(k=>k.post&&k.lane.block.index!==0))])
  const expanded=district.chapter?.id>1
  if(expanded){
    const options=slots.filter(k=>district.walk(k)>165&&district.walk(k)<440)
    for(let n=0;n<3;n++)open.add(pick(options.length?options:slots))
  }
  for(const name of ['Union','Green','Filbert']){
    const options=slots.filter(k=>k.lane.block.name===name&&district.walk(k)>285)
    if(options.length)open.add(pick(options))
  }
  for(const slot of slots){
    const walk=district.walk(slot)
    const vacancy=walk<160?.002:walk<265?.012:.05
    if(!open.has(slot)&&random()>=vacancy)settle(vehicle(),slot)
  }
  if(!expanded){
    const laneAt=(index,dir)=>district.blocks[index].lanes[dir===1?0:1]
    start(laneAt(0,-1),24+random()*31)
    // A follower turns onto Union behind the player.
    const feeder=laneAt(3,1)
    start(feeder,15+random()*25)
    const follower=cars.at(-1)
    const path=bend(feeder,feeder.options.find(o=>o.lane.block.index===0))
    follower.t+=follower.path.start-path.start;follower.path=path
    if(random()<.6)start(laneAt(0,1),33+random()*18)
    start(laneAt(1,1),40+random()*57)
    start(laneAt(2,-1),25+random()*69)
    for(const lane of district.lanes){
      // The original oncoming car would start right beside Joe's.
      if(district.chapter&&lane.block.index===district.destination.block&&lane.dir<0)continue
      if(lane.block.x===294&&lane.dir<0&&!lane.block.vertical)start(lane,lane.block.name==='Union'?14+random()*9:30+random()*45)
      if(lane.block.x===294&&lane.block.name==='Union'&&lane.dir===1)start(lane,19+random()*15)
    }
  }
  if(district.chapter){
    const origin=district.destination.origin??spawn(district.destination.startX)
    const street=district.at(origin)
    const approach=street.lanes[Math.cos(origin.a-street.angle)>0?0:1]
    // Use actual driving positions, not block endpoints. Give the first
    // intersection some traffic, then spread the rest across the district.
    const candidates=[]
    for(const lane of district.lanes){
      if(!lane.options.length||lane.block.length<42||lane===approach)continue
      const s=15+random()*(lane.block.length-30),pos=lane.point(s),gap=distance(pos,origin)
      if(gap<25)continue
      const crossing=lane.to.x===approach.to.x&&lane.to.z===approach.to.z
      // On Waverly both approaches feed the same one-way street. Don't
      // force a lead car on that exact route at the start of every drive.
      const feedsOnlyExit=approach.options.length===1&&lane.options.length===1&&
        approach.options[0].lane===lane.options[0].lane
      candidates.push({lane,s,pos,gap,visible:lane.block===street||crossing&&!feedsOnlyExit})
    }
    function fill(pool,count){
      while(pool.length&&count>0&&moving.size<target){
        const [{lane,s,pos}]=pool.splice(Math.floor(random()*pool.length),1)
        if([...moving].some(c=>c.lane===lane||distance(c,pos)<22))continue
        start(lane,s)
        count--
      }
    }
    fill(candidates.filter(c=>c.visible&&c.gap<105),1)
    const local=[...moving].filter(c=>distance(c,origin)<105).length
    fill(candidates.filter(c=>c.gap<105),3-local)
    fill(candidates.filter(c=>c.gap>=105&&c.gap<220),4)
    fill(candidates.filter(c=>c.gap>=220),target)
  }
  const byLane=new Map(district.lanes.map(l=>[l,[]]))
  for(const slot of slots)byLane.get(slot.lane).push(slot)
  let departure=37+random()*18,time=0
  function nearby(car,r=45){
    return cars.filter(other=>other!==car&&Math.abs(other.x-car.x)<=r&&Math.abs(other.z-car.z)<=r)
  }
  function blocked(q,car,player,margin,close){
    if(carContact(player.pose,player.pos,q,margin))return true
    return close.some(other=>other!==car&&carContact(q,q,other,margin+.08))
  }
  function available(slot,car,player,leaving){
    const span=mergeLength(slot)
    if(slot.s<15+(leaving?0:span)||slot.s>slot.lane.block.length-15-(leaving?span:0))return false
    if(leaving){
      // Allow for the signal and the first part of the merge. A snapshot
      // of an empty lane can miss a driver rapidly closing from behind.
      const {lane}=slot
      const speed=player.pose.v*Math.cos(player.pose.a-lane.a)
      const lead=slot.s-lane.along(player.pos)
      if(speed>.5&&lead>0&&lead<8+speed*4.5&&
        Math.abs(lane.block.local(player.pos).z*lane.dir-lane.offset)<3.2)return false
    }
    if(cars.some(c=>c!==car&&(c.slot===slot||c.job?.slot===slot)))return false
    const path=maneuver(slot,leaving),close=nearby(slot,span+10)
    for(let i=0;i<=span*4;i++)if(blocked(path(i*.25),car,player,brakingMargin,close))return false
    return true
  }
  function release(player){
    const candidates=cars.filter(c=>c.parked&&c.slot&&distance(c,player.pos)<135&&available(c.slot,c,player,true))
    const nearby=candidates.filter(c=>distance(c,player.pos)<65)
    const street=district.at(player.pos)
    const inView=nearby.filter(c=>c.block===street&&distance(c,player.pos)>20)
    const car=pick(inView.length&&random()<.6?inView:nearby.length?nearby:candidates)
    if(!car)return
    const {slot}=car
    route(car,slot.lane,slot.s)
    car.job={slot,start:slot.s,point:maneuver(slot,true),leaving:true}
    car.parked=false;car.slot=null;car.signal=-Math.sign(slot.offset);car.wait=1.35
  }
  function considerParking(car,s,player){
    if(car.job||car.pass||car.checked||moving.size<=target-2)return
    for(const slot of byLane.get(car.lane)){
      const span=mergeLength(slot)
      if(slot.s-s<span+5||slot.s-s>span+5.2)continue
      if(!available(slot,car,player,false))continue
      car.checked=true
      if(random()<(moving.size>=target+2?1:.53)){
        car.job={slot,start:slot.s-span,point:maneuver(slot,false),leaving:false}
        car.signal=Math.sign(slot.offset)
      }
    }
  }
  function ahead(car,d){
    const t=car.t+d,s=t+car.lane.block.length+car.path.start
    if(car.job&&s>=car.job.start)return car.job.point(car.job.leaving?s-car.job.start:Math.min(mergeLength(car.job.slot),s-car.job.start))
    if(car.pass){
      const {begin,end,out,back}=car.pass
      if(s<begin+span)return out(s-begin)
      if(s<end)return {...car.lane.point(s,car.lane.offset-2.85),a:car.lane.a}
      return back(s-end)
    }
    return car.path.point(t)
  }
  function tryPass(car,s,player,close){
    if(car.pass||car.job||s<14||Math.abs(player.pose.v)>.38)return
    const lane=car.lane,lead=lane.along(player.pos)-s
    if(lead<5||lead>17||s+lead+span+7>lane.block.length-12)return
    const r=lane.block.local(player.pos).z*lane.dir
    if(r<lane.offset-.28||r>lane.offset+2.15)return
    const end=s+lead+5
    car.pass={begin:s,end,out:transition(lane,s,lane.offset,span,-2.85),
      back:transition(lane,end,lane.offset-2.85,span,2.85)}
    for(let i=1;i<=end+span-s;i++){
      if(blocked(ahead(car,i),car,player,.4,close)){
        car.pass=null;return
      }
    }
    if(cars.some(o=>!o.parked&&o.lane.block===lane.block&&o.lane!==lane&&lane.along(o)>s&&lane.along(o)<end+55))car.pass=null
  }
  // One driver commits to a junction at a time. A blocked approach
  // waits before the crosswalk, leaving the intersecting lane clear.
  const entering=new Map()
  function yieldAtCorner(car,s,player){
    const lane=car.lane,d=lane.block.length-s
    if(car.crossing&&s>11&&(lane.to.x!==car.crossing.x||lane.to.z!==car.crossing.z)){
      entering.delete(car.crossing)
      car.crossing=car.crossingPath=null
    }
    if(d>20||car.crossing)return Infinity
    const key=district.lanes.find(l=>l.to.x===lane.to.x&&l.to.z===lane.to.z).to
    const stop=Math.sqrt(5*Math.max(0,d-13))
    if(entering.has(key))return stop
    if(d>15)return stop
    // A moving player may be clear of the junction now but already on
    // course to enter it before this driver can get across.
    const {pos,pose}=player
    if(pose.v>.5){
      const dx=key.x-pos.x,dz=key.z-pos.z,c=Math.cos(pose.a),s=Math.sin(pose.a)
      const ahead=dx*c+dz*s
      if(ahead>0&&ahead<6+pose.v*3.5&&Math.abs(dx*s-dz*c)<5)return stop
    }
    // Don't queue up across the intersection behind a stopped driver.
    function clear(path){
      for(let t=-1;t<=path.length+11;t+=1){
        const q=path.point(t)
        if(carContact(player.pose,player.pos,q,.38))return false
        if(cars.some(o=>o!==car&&!o.parked&&carContact(q,q,o,.24)))return false
      }
      return true
    }
    if(!clear(car.path)){
      const alternative=lane.options.map(o=>bend(lane,o)).find(clear)
      if(!alternative)return stop
      car.t+=car.path.start-alternative.start;car.path=alternative
    }
    // Keep the committed path until the rear of the car is clear, even
    // after route() has assigned its approach to the next intersection.
    car.crossing=key;car.crossingPath=car.path;entering.set(key,car)
    return Infinity
  }
  function advance(car,dt,player){
    const s=car.t+car.lane.block.length+car.path.start
    if(car.wait>0){car.wait-=dt;return}
    if(car.pass&&s>=car.pass.end+span)car.pass=null
    const close=nearby(car)
    considerParking(car,s,player)
    if(!car.pass&&!car.job&&distance(car,player.pos)<18)tryPass(car,s,player,close)
    const job=car.job
    let limit=job?2.05:car.pass?3.8:car.t>-4&&car.path.turn?3.25:car.cruise
    limit=Math.min(limit,yieldAtCorner(car,s,player))
    if(job&&!job.leaving)limit=Math.min(limit,Math.sqrt(Math.max(0,3*(job.slot.s-s)))+.08)
    if(!job)car.signal=car.pass?(s<car.pass.end?-1:1):car.t>-7?car.path.turn:0
    // Look down the curved path, then verify the actual next pose as well.
    for(let d=.65;d<=10;d+=.85){
      if(blocked(ahead(car,d),car,player,brakingMargin,close)){
        limit=Math.min(limit,Math.sqrt(4.6*Math.max(0,d-2.1)))
        break
      }
    }
    car.braking=limit<car.speed-.2||limit===0
    car.speed+=clamp(limit-car.speed,-4.8*dt,1.8*dt)
    const step=Math.min(car.speed*dt,job&&!job.leaving?Math.max(0,job.slot.s-s):Infinity)
    const q=ahead(car,step)
    if(blocked(q,car,player,.09,close)){
      car.speed=0;car.braking=true;return
    }
    Object.assign(car,q);car.t+=step
    if(job&&s+step>=job.start+mergeLength(job.slot)-.00001){
      if(!job.leaving){settle(car,job.slot);return}
      car.job=null;car.signal=0
    }
    if(car.t>=car.path.length)route(car,car.path.to,car.path.end+car.t-car.path.length,player)
  }
  function step(p,dt){
    time+=dt
    const player={pose:p,pos:center(p)}
    if(time>=departure){
      if(moving.size<target+3)release(player)
      departure=time+19+random()*19
    }
    for(const car of moving)advance(car,dt,player)
  }
  return {cars,slots,step}
}

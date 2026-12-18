import {
  axes, bounds, clamp, halfLength, halfWidth, carContact, parked,
  parkedLength, parkedWidth, wheelbase
} from './drive.js'

// Minimize the separation between the oriented player box and a parked car.
// For disjoint rectangles, a closest pair contains a vertex. Edge midpoints
// resolve ties so a parallel car reads as "right", rather than a corner.
const samples=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
const bodyRadii=Math.hypot(halfLength,halfWidth)+Math.hypot(parkedLength,parkedWidth)
const trafficHorizon=1.7
function contact(p,b,car){
  const angle=car.a||0
  const {c,s}=axes(p.a-angle)
  const xx=car.x-b.x,zz=car.z-b.z
  const dx=xx*Math.cos(angle)+zz*Math.sin(angle),dz=zz*Math.cos(angle)-xx*Math.sin(angle)
  let best=Infinity,f=0,r=0
  function record(d,front,right){
    if(d>=best-1e-8)return
    best=d;f=front;r=right
  }
  for(const [i,j] of samples){
    const u=i*halfLength,v=j*halfWidth
    const x=Math.abs(c*u-s*v-dx)-parkedLength
    const z=Math.abs(s*u+c*v-dz)-parkedWidth
    record(Math.hypot(Math.max(0,x),Math.max(0,z)),u,v)

    const a=dx+i*parkedLength,h=dz+j*parkedWidth
    const forward=a*c+h*s,right=h*c-a*s
    const x1=clamp(forward,-halfLength,halfLength),z1=clamp(right,-halfWidth,halfWidth)
    record(Math.hypot(forward-x1,right-z1),x1,z1)
  }
  const end=Math.abs(f)>halfLength*.7?(f>0?'front':'rear'):''
  const side=Math.abs(r)>halfWidth*.68?(r>0?'right':'left'):''
  // A small yaw makes the nearest point jump to the bumper corner. Use
  // projected overlap to keep the longer bumper readout in that case.
  const inLane=Math.abs(dz*c-dx*s)<halfWidth+parkedWidth*Math.abs(c)+parkedLength*Math.abs(s)
  const aligned=inLane&&Math.abs(c*dx+s*dz)>halfLength+parkedLength*Math.abs(c)+parkedWidth*Math.abs(s)
  const zone=best>1.85&&aligned&&end?end:[end,side].filter(Boolean).join(' ')||'front'
  return {gap:best,zone,end:aligned?end:''}
}

// Sweep the *whole* car along the current steering arc, including the end
// swinging out in the opposite direction. Gravity can move us against gear.
function future(p,d){
  const k=Math.tan(p.steer)/wheelbase,a=p.a+k*d
  if(Math.abs(k)<1e-6)return {x:p.x+d*Math.cos(p.a),z:p.z+d*Math.sin(p.a),a}
  return {x:p.x+(Math.sin(a)-Math.sin(p.a))/k,z:p.z+(Math.cos(p.a)-Math.cos(a))/k,a}
}
// Compare the two bodies at the same instant. Only extrapolate a moving
// driver a short time ahead, even if the player is barely creeping.
function predicted(car,t){
  if(car.parked||!car.speed)return car
  if(t>trafficHorizon)return null
  const a=car.a||0,d=car.speed*t
  return {a,x:car.x+Math.cos(a)*d,z:car.z+Math.sin(a)*d}
}
export function sense(p,cars=parked){
  const b=bounds(p),speed=Math.abs(p.v),moving=speed>.018
  const direction=moving?Math.sign(p.v):p.gear
  const range=clamp(speed*1.15,2.25,6)
  const clearance=Math.max(range+.95,4.6),radius=clearance+bodyRadii
  const close=[]
  for(const car of cars){
    if(Math.abs(car.x-b.x)>radius||Math.abs(car.z-b.z)>radius)continue
    const result=contact(p,b,car)
    if(result.gap<=clearance)close.push({...result,car})
  }
  const lights={}
  let threat=null
  if(moving&&close.length){
    for(let d=.06;d<=range+.06;d+=.12){
      const q=future(p,d*direction),box=bounds(q)
      const hit=close.find(({car})=>{
        const next=predicted(car,d/speed)
        return next&&carContact(q,box,next)
      })
      if(hit){threat={...hit,until:d};break}
    }
    // Also catch a rapidly narrowing corner gap on a near miss.
    if(!threat){
      const q=future(p,.28*direction),box=bounds(q)
      for(const obj of close){
        if(obj.gap>.8)continue
        const next=predicted(obj.car,.28/speed)
        if(!next||contact(q,box,next).gap>=obj.gap-.045)continue
        if(!threat||obj.gap<threat.gap)threat={...obj,until:obj.gap}
      }
    }
  }
  // A vehicle closing from behind is significant even before Reverse
  // starts moving. Don't beep for a safe parallel pass in another lane.
  if(p.gear<0){
    for(const item of close){
      if(!item.car.speed||item.car.parked||!item.zone.startsWith('rear'))continue
      const car=item.car
      const dv=car.speed*Math.cos((car.a||0)-p.a)-p.v
      if(dv<=.2||item.gap>dv*trafficHorizon+.6)continue
      const t=Math.min(trafficHorizon,(item.gap+.45)/dv)
      const q=future(p,t*p.v)
      if(!carContact(q,bounds(q),predicted(car,t),.14))continue
      // A swinging front corner can be more urgent. Keep the rear light
      // on, but only label a distance as rear traffic if it belongs to it.
      lights[item.zone]=Math.max(lights[item.zone]||0,2)
      if(!threat||threat.car===car||item.gap<threat.gap)threat={...item,until:.4,incoming:true}
    }
  }
  let nearest=null
  const ends={}
  for(const obj of close){
    // At parking speed, keep aligned bumpers in view from about 15 feet.
    if(obj.gap>(obj.end&&speed<4.5?4.6:1.85))continue
    if(obj.end)ends[obj.end]=Math.min(ends[obj.end]??Infinity,obj.gap)
    if(!nearest||obj.gap<nearest.gap)nearest=obj
    if(obj.gap<=1.85)lights[obj.zone]=Math.max(lights[obj.zone]||0,obj.gap<.36?3:obj.gap<.9?2:1)
  }
  if(threat)lights[threat.zone]=Math.max(lights[threat.zone]||0,threat.gap<.55||threat.until<speed*.52?3:2)
  const attention=threat||nearest
  const opposite=attention?.zone.startsWith('front')?'rear':'front'
  return {
    incoming:!!attention?.incoming,lights,zone:attention?.zone||'',gap:attention?.gap??Infinity,
    other:ends[opposite]==null?'':opposite+' · '+distanceLabel(ends[opposite]),
    beep:threat?clamp(.105+Math.min(threat.gap,threat.until)/(1+speed*.55)*.32,.14,.72):0
  }
}

export function distanceLabel(m){
  const inches=Math.round(m/.0254)
  if(inches<1)return '<1 in'
  return inches<24?inches+' in':Math.floor(inches/12)+' ft '+inches%12+' in'
}

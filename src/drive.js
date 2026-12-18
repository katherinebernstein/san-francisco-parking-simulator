// Metres, seconds. Local +x downhill from Taylor, +z towards the south curb.
// The player is tracked at the rear axle so a reversing arc pivots naturally.
import {destination,walkMeters} from './destination.js'
import {assistedSpeed} from './assist.js'
import {clock,restrictedDuringStay,signs,overlapsStay,postedHours,wallTime} from './schedule.js'
export {signs}
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function terrain(records) {
  // Cubic Hermite, level cross streets with continuous tangents.
  const a=records.map(p=>({...p}))
  a[0].s=0;a.at(-1).s=0
  a.splice(1,0,{x:5,y:-.015,s:-.012})
  a.splice(-1,0,{x:141,y:-15.31,s:-.009})
  for(let i=1;i<a.length-1;i++)a[i].s??=(a[i+1].y-a[i-1].y)/(a[i+1].x-a[i-1].x)
  function y(x){
    if(x<=0)return 0
    if(x>=147)return -15.342-Math.max(x-155,0)*.08
    const i=a.findIndex(k=>k.x>=x),p=a[i-1],q=a[i],d=q.x-p.x,t=(x-p.x)/d
    return p.y+(q.y-p.y)*t*t*(3-2*t)+d*t*(1-t)*(p.s*(1-t)-q.s*t)
  }
  return {y, slope:x=>(y(x+.75)-y(x-.75))/1.5}
}
export const curbZ=side=>side===1?6.10:-7.42
export const crosswalks=[{x0:7.7,x1:10.1},{x0:136.9,x1:139.3}]
export function curbSections(data,side){
  const sections=data.curbs.filter(k=>k.side===side).map(k=>({...k}))
  // Stage the entire posted 20-foot moving space between the two driveway
  // cuts. The original inventory leaves only 4 m here. Keep the snapshot intact.
  if(side===1){
    const post=signs[0]
    const i=sections.findIndex(k=>k.kind==='permit' && k.x0<post.x && post.x<k.x1)
    if(sections[i-1]?.kind==='driveway' && sections[i+1]?.kind==='driveway'){
      sections[i-1].x1=sections[i].x0=post.start
      sections[i+1].x0=sections[i].x1=post.end
    }
  }
  // The two short corner cuts in the combined "Driveways & Curb Ramps"
  // inventory are modeled as pedestrian ramps beside the marked crossings.
  const first=sections[0],last=sections.at(-1)
  for(const k of [first,last])if(k.kind==='driveway')k.kind='ramp'
  return [
    {kind:'noParking',x0:crosswalks[0].x0,x1:first.x0},
    ...sections,
    {kind:'noParking',x0:last.x1,x1:crosswalks[1].x1}
  ]
}
export const isRed=kind=>kind==='noParking'||kind==='transit'
export const parked=[
  ...[16,33.78,51.95,57.45,78.15,83.58,104.1].map((x,i)=>({x,z:5.01,side:1,seed:[2,7,4,1,5,3,8][i]})),
  ...[16.91,23.47,40.82,49.8,77.02,82.78,92.32,104.7,110.64,116.69,122.45,129.98].map((x,i)=>({x,z:-6.3,side:-1,seed:17+i}))]
export const wheelbase=2.6,halfWidth=.90,halfLength=2.16,rearOffset=1.26
export const parkedLength=2.235,parkedWidth=.90 // half-extents
const eps=1e-8
// Ground point in car coordinates of a rear wheel after reversing a given
// distance at fixed steering. The camera can then project the tracks into video.
export function reverseTrack(steer,distance,side){
  const k=Math.tan(steer)/wheelbase,alpha=k*distance
  const c=Math.cos(alpha),s=Math.sin(alpha)
  return {x:side*halfWidth*c+(Math.abs(k)<1e-6?0:(1-c)/k),
    z:rearOffset-side*halfWidth*s+(Math.abs(k)<1e-6?distance:s/k)}
}
export const axes=a=>({c:Math.cos(a),s:Math.sin(a)})
// Through lanes use block.oneWay. At a garage approach the rule can
// change before the next intersection, for both driving and parking.
export function directionAt(block,x){
  if(!block?.oneWay||x>=(block.oneWayEnd??Infinity))return 0
  return block.oneWay
}
export function center(p){const {c,s}=axes(p.a);return {x:p.x+rearOffset*c,z:p.z+rearOffset*s}}
export function bounds(p){
  const {x,z}=center(p), {c,s}=axes(p.a),dx=halfLength*Math.abs(c)+halfWidth*Math.abs(s),dz=halfWidth*Math.abs(c)+halfLength*Math.abs(s)
  return {x,z,x0:x-dx,x1:x+dx,z0:z-dz,z1:z+dz}
}
// Separating axes for the rotated player body and any axis-aligned rectangle.
export function intersects(p,b,x,z,l=parkedLength,w=parkedWidth){
  const dx=x-b.x,dz=z-b.z
  if(Math.abs(dx)>=b.x1-b.x+l-eps||Math.abs(dz)>=b.z1-b.z+w-eps)return false
  const {c,s}=axes(p.a)
  return Math.abs(dx*c+dz*s)<halfLength+l*Math.abs(c)+w*Math.abs(s)-eps
      &&Math.abs(dz*c-dx*s)<halfWidth+w*Math.abs(c)+l*Math.abs(s)-eps
}
// Transform both vehicles into the other vehicle's frame. The same box
// test works for a passing car, a turning car and a parallel parked car.
export function carContact(p,b,car,pad=0){
  const dx=b.x-car.x,dz=b.z-car.z
  if(Math.abs(dx)>5+pad||Math.abs(dz)>5+pad)return false
  const {c,s}=axes(car.a||0),a=p.a-(car.a||0)
  const l=parkedLength+pad,w=parkedWidth+pad
  const x=dx*c+dz*s,z=dz*c-dx*s,u=Math.cos(a),v=Math.sin(a)
  return Math.abs(x)<l+halfLength*Math.abs(u)+halfWidth*Math.abs(v)-eps &&
    Math.abs(z)<w+halfLength*Math.abs(v)+halfWidth*Math.abs(u)-eps &&
    Math.abs(u*x+v*z)<halfLength+l*Math.abs(u)+w*Math.abs(v)-eps &&
    Math.abs(u*z-v*x)<halfWidth+w*Math.abs(u)+l*Math.abs(v)-eps
}
export function collision(p,padding=0,world){
  const b=bounds(p)
  if(world?.boundary){
    const edge=world.boundary(p,b,padding)
    if(edge)return edge
    for(const car of world.cars)if(carContact(p,b,car,padding))return car.parked?'car':'traffic'
    return null
  }
  if(b.x0<-.5+padding||b.x1>140-padding)return 'end'
  if(b.z0<curbZ(-1)+padding-eps||b.z1>curbZ(1)-padding+eps)return 'curb'
  for(const car of parked){
    if(intersects(p,b,car.x,car.z,parkedLength+padding,parkedWidth+padding))return 'car'
  }
  return null
}

// A rotating bumper can pass through a corner with both endpoints clear.
// Bound the travel of any point from the midpoint of a time interval. If
// the expanded obstacles miss, discard the entire interval. Otherwise search
// earlier times first. Only an unpadded contact counts as a collision.
const reach=Math.hypot(halfLength+rearOffset,halfWidth)
function sweep(p,step,da,world){
  const travel=Math.abs(step)*(1+Math.abs(da)/2)+reach*Math.abs(da)
  function along(t){
    const a=p.a+da*t/2
    return {x:p.x+step*t*Math.cos(a),z:p.z+step*t*Math.sin(a),a:p.a+da*t,gear:p.gear}
  }
  function first(lo,hi){
    const t=(lo+hi)/2,mid=along(t),pad=travel*(hi-lo)/2
    if(!collision(mid,pad,world))return null
    if(pad<.00005){
      const kind=collision(mid,0,world)||collision(along(hi),0,world)
      return kind?{kind,t,clear:along(lo)}:null
    }
    return first(lo,t)||first(t,hi)
  }
  return first(0,1)
}
const limit=18*.0254
export function wheelDegrees(steer){
  return Math.sign(steer)*Math.round(Math.abs(steer)*180/Math.PI)
}
function inches(gap){
  // Never show a legal-looking "18 in" for a gap over the limit.
  return Math.max(0,gap>limit+eps?Math.ceil(gap/.0254-eps):Math.round(gap/.0254))
}
export function curbGaps(p){
  const {c,s}=axes(p.a)
  const side=center(p).z>(curbZ(1)+curbZ(-1))/2?1:-1
  const curb=curbZ(side)
  // Evaluate the curb-side tire edge at each axle, independent of steering.
  const rear=(curb-p.z)*side-halfWidth*Math.abs(c)
  const front=rear-side*wheelbase*s
  const clearance=Math.max(rear,front)
  return {side,curb,front,rear,clearance,inches:inches(clearance),
    label:'Front '+inches(front)+' in · Rear '+inches(rear)+' in'}
}

// The monitor, sign reader and officer all use the same rotated footprint.
// Only the part inside the eight-foot curb lane counts, excluding tangency.
const lane=8*.3048
export function curbHit(p,b,{curb,side},i,j){
  return intersects(p,b,(i+j)/2,curb-side*lane/2,(j-i)/2,lane/2)
}

// Crosswalks run from curb to curb, including the gaps between stripes.
// Test the rotated body against the full width, even mid-turn.
export function onCrosswalk(p,walks){
  const b=bounds(p),left=curbZ(-1),right=curbZ(1)
  return walks.some(({x0,x1})=>intersects(p,b,(x0+x1)/2,(left+right)/2,(x1-x0)/2,(right-left)/2))
}

export function inspect(p,data,context={}){
  const {block}=context
  const b=bounds(p),gaps=curbGaps(p)
  const {side,curb,clearance}=gaps
  const hit=(i,j)=>curbHit(p,b,gaps,i,j)
  const zones=(block?block.sides.find(k=>k.side===side).zones:curbSections(data,side)).filter(k=>hit(k.x0,k.x1))
  const post=(block?.posts||signs).find(k=>(k.side??1)===side&&hit(k.start,k.end))
  const drives=zones.filter(k=>k.kind==='driveway')
  // A resident requests a tow in the full-width obstruction scenario.
  const across=drives.some(k=>hit(k.x0,k.x0+1e-7)&&hit(k.x1-1e-7,k.x1))
  const issues=[],lines=[],towReasons=[]
  function cite(reason,detail=reason,tow=false){
    issues.push(reason)
    lines.push(detail)
    if(tow)towReasons.push(reason)
  }
  const {c,s}=axes(p.a)
  const slope=(block||terrain(data.profile)).slope(b.x)
  const uphill=c*slope>0, curbSide=c<0?-side:side
  const grade=Math.abs(slope)
  const wheel=wheelDegrees(p.steer)*curbSide
  const skew=Math.asin(Math.abs(s))*180/Math.PI
  const walks=block?.walks||crosswalks
  const intersection=b.x0<walks[0].x0-eps||b.x1>walks[1].x1+eps
  const crossing=context.crossing??onCrosswalk(p,walks)
  // A corner projecting into a bay doesn't clear the through lane. Apply
  // the same center test across the entire road, including at the crossing.
  const inTraffic=(curb-b.z)*side>lane+eps
  const double=inTraffic&&(context.parked||parked).some(car=>car.side===side && b.x0<car.x+parkedLength-eps &&
    b.x1>car.x-parkedLength+eps)
  if(post&&restrictedDuringStay(post,wallTime(p))){
    cite('Active moving permit','Moving tow-away · '+post.dates.replaceAll(' ','\u00a0')+' · '+post.hours.replaceAll(' ','\u00a0'),true)
  }
  for(const {kind,rules} of zones){
    if(kind!=='evening')continue
    const {tow:towWindow,sweep,extra}=rules
    const now=wallTime(p)
    if(overlapsStay(towWindow,now))cite('Posted no stopping','Your stay overlaps the '+postedHours(towWindow,'–')+' no-stopping zone',true)
    for(const sweeping of [sweep,extra])if(sweeping&&overlapsStay(sweeping,now))cite('Street cleaning','Street cleaning · '+postedHours(sweeping,'–'))
  }
  if(drives.length)cite('Blocking a driveway',across?'Driveway fully blocked · tow requested':'Blocking part of a driveway',across)
  if(zones.some(k=>k.kind==='ramp'))cite('Blocking a curb ramp')
  if(zones.some(k=>k.kind==='noParking'))cite('Red curb · no parking')
  if(zones.some(k=>k.kind==='transit'))cite('Red curb · transit stop')
  for(const [kind,reason] of [['loading','Commercial loading zone'],['passenger','Passenger loading zone'],
    ['accessible','Accessible space · placard required'],['special','Reserved curb']]){
    if(zones.some(q=>q.kind===kind))cite(reason)
  }
  if(crossing)cite('Blocking a crosswalk')
  if(intersection)cite('Blocking the intersection')
  if(double)cite('Double parked','Double parked · blocking traffic',true)
  else if(inTraffic)cite('Blocking a travel lane','Blocking a travel lane · towed',true)
  const dir=directionAt(block,b.x)
  if((dir?c*dir<0:curbSide<0) && Math.abs(c)>eps)cite('Facing against traffic')
  if(skew>6+eps)cite('Not parallel with the curb','Not parallel · '+Math.ceil(skew-eps)+'° off')
  if(!(block&&intersection)&&(b.z0<curbZ(-1)-eps||b.z1>curbZ(1)+eps))cite('Over the curb')
  if(clearance>limit+eps)cite('More than 18 inches from the curb','Over 18 in · '+gaps.label)
  // Apply the hill rule to curbside parking, using the same displayed wheel
  // direction as the dashboard. A level intersection has no uphill curb.
  if(grade>.03 && zones.length && Math.abs(c)>eps){
    if(uphill && wheel>=0)cite('Turn wheels away from the curb uphill')
    if(!uphill && wheel<=0)cite('Turn wheels toward the curb downhill')
  }
  const success=!issues.length
  const walkSeconds=(context.walkDistance??walkMeters(b))/1.28
  const walk=Math.round(walkSeconds/6)/10
  const points=success?{
    walk:Math.round(400*clamp((900-walkSeconds)/840,0,1)),
    placement:Math.round(250-125*Math.abs(clearance-.15)-450*Math.abs(s)),
    time:Math.max(0,200-40*Math.floor((p.time+1e-7)/45)),
    composure:Math.max(0,150-25*p.honks-40*p.bumps)
  }:null
  const score=success?Object.values(points).reduce((a,b)=>a+b,0):0
  return {title:success?'Parked.':towReasons.length?'Towed.':'Ticketed.',success,issues,lines,towReasons,
    walk,walkSeconds,score,points,permitName:post?.name,
    gary:success&&!!post?.gary&&p.time>=post.expires,inches:gaps.inches}
}
export function crashReport(street='Union St',traffic=false){
  const issues=['You hit a '+(traffic?'car in traffic':'parked car')+' on '+street.replace(/ St$/,' Street')+'.']
  return {title:'Crashed.',street,crash:true,success:false,issues,lines:issues,towReasons:[],score:0,gary:false}
}
// Roll once at the end of each successful player drive, including the first.
export function neighborKnocks(result,demo,random=Math.random){
  return result.success&&!demo&&random()<1/3
}

export function dinner(result,seconds,target=destination){
  if(target.id>1){
    const meal=target.brunch?'brunch':'dinner'
    if(result.crash)return {time:'No '+meal,text:'You missed '+meal+'. Your friends sent a photo of the empty chair.'}
    const elapsed=seconds+result.walkSeconds
    const food=target.brunch?['Coffee just arrived. You made it for brunch.','You missed the first round of coffee. Your eggs are still hot.','They saved you the last bite of French toast.']:
      ['You made it just as they brought the menus.','You missed the apps, but made it for the entrées.','They saved you a plate. You ate it while they split the check.']
    const after=result.success?'':result.title==='Towed.'?' After '+meal+', you took a cab to the impound lot.':' You found the ticket on the way back.'
    return {time:clock(target.offset+elapsed)+' at '+target.name,text:food[elapsed<180?0:elapsed<420?1:2]+after}
  }
  if(result.crash)return {time:'No dinner',text:'You missed dinner. Your friends sent a photo of the tiramisu.'}
  const time=clock(seconds+result.walkSeconds)
  const elapsed=seconds+result.walkSeconds+1e-7
  const text=elapsed<180?'You made it for dinner. There’s still bruschetta.':
    elapsed<360?'You missed the apps, but made it for the entrées.':
    elapsed<600?'You got the last bite of pasta. Everyone else ordered tiramisu.':
    'They saved you a plate. You ate it while they split the check.'
  const after=result.success?'':result.title==='Towed.'?' After dinner, you took a cab to the impound lot.':' You found the ticket on the way back.'
  return {time:time+' at '+destination.name,text:text+after}
}
export function spawn(x=6.65){return {x,z:1.48,a:0,steer:0,v:0,cruise:0,parking:null,curbSteerTime:0,gas:0,brake:1,gear:1,time:0,signal:0,hold:.45,bumps:0,honks:0,contact:null,blink:0,signalArmed:false,signalHeading:0}}
export function setSignal(p,direction){
  p.signal=direction
  p.blink=p.time
  p.signalArmed=false
  p.signalHeading=p.a
}
function updateSignal(p){
  if(!p.signal)return
  const steering=p.steer*p.signal
  // A real turn arms the cancel mechanism. At road speed even a shallow
  // steering angle can turn the car substantially. Ignore small corrections.
  const turned=(p.a-p.signalHeading)*p.signal*p.gear
  if(Math.abs(p.v)>.02&&(steering>=.17||steering>.05&&turned>.2))p.signalArmed=true
  if(p.signalArmed&&steering<=.05)setSignal(p,0)
}
export function drive(p,input,dt,terrain){
  p.time+=dt
  const approach=(a,b,r)=>a+clamp(b-a,-r*dt,r*dt)
  p.gas=approach(p.gas,input.brake?0:input.gas,input.gas?1.85:6)
  p.brake=approach(p.brake,input.brake,input.brake?6:10)
  const s=input.steer
  // At road speed a short key press should make a small heading correction.
  // Keep full lock at parking speed and let guided curves use their own radius.
  const manual=input.assisted&&p.gear>0&&(!input.lockSteer||input.driverSteering)
  const rate=manual?1.12*clamp(2.15/Math.max(1,p.v),.27,1):input.centering?2.25:1.12
  const range=manual?Math.min(.625,Math.atan(3.3*wheelbase/Math.max(1,p.v*p.v))):.625
  if(s||input.lockSteer)p.steer=approach(p.steer,s*range,rate)
  else if(!input.assisted&&Math.abs(p.v)>.24)p.steer=approach(p.steer,0,Math.min(1,Math.abs(p.v)*.135))
  updateSignal(p)
  if(input.brake&&Math.abs(p.v)<.075){p.v=0;p.hold=.42}
  p.hold-=dt
  if(p.hold>0&&!input.gas&&Math.abs(p.v)<.06)return
  const initialSpeed=p.v
  if(input.assisted)p.v=assistedSpeed(p,input,dt)
  else{
    const hill=-9.81*(terrain.grade?terrain.grade(p):terrain.slope(p.x+rearOffset*Math.cos(p.a))*Math.cos(p.a))
    const crawl=clamp((.84-p.gear*p.v)*1.6,0,1.18)
    let v=p.v+dt*(hill+p.gear*(p.gas*3.8+crawl)-p.v*(.27+Math.abs(p.v)*.019))
    v=approach(v,0,p.brake*9+.22)
    p.v=clamp(v,-3.25,8.94)
  }
  const step=p.v*dt,da=step*Math.tan(p.steer)/wheelbase
  const impact=step&&sweep(p,step,da,terrain)
  if(impact){
    const {kind,t,clear}=impact
    const speed=Math.abs(initialSpeed+(p.v-initialSpeed)*t)
    Object.assign(p,clear)
    p.cruise=0;p.v=0
    if(kind==='traffic'&&speed>1.05)return 'trafficCrash'
    if(kind==='car'&&speed>1.05)return 'crash'
    if(p.contact!==kind){
      p.contact=kind
      p.touch={x:p.x,z:p.z,speed}
      if(kind==='car'||kind==='traffic')p.bumps++
      return kind
    }
  }else{
    const next={x:p.x+step*Math.cos(p.a+da/2),z:p.z+step*Math.sin(p.a+da/2),a:p.a+da}
    if(p.contact&&Math.hypot(next.x-p.touch.x,next.z-p.touch.z)>.16)p.contact=null
    Object.assign(p,next)
  }
}

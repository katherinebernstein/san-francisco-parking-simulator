import {postedHours,postedDays,stackRules} from './schedule.js'
import {halfLength} from './drive.js'

const residential=(until,hours=2)=>({color:'green',lines:[hours+' HOUR','PARKING',postedHours({from:8,to:until}),'MON - SAT','EXCEPT VEHICLES WITH','AREA A PERMITS']})
const permit=residential(21)
const cache=new Map()
function plates({tow,sweep,extra,variant}){
  const key=JSON.stringify([tow,sweep,extra,variant])
  if(!cache.has(key)){
    const red={color:'red',layout:'tow',lines:['TOW-AWAY','NO STOPPING',postedHours(tow),postedDays(tow),'VEHICLES WILL BE TOWED']}
    const clean=rule=>({color:'red',layout:'sweeping',lines:['NO PARKING',postedHours(rule),postedDays(rule),'STREET CLEANING']})
    const green=residential(tow.from,variant===2?4:2)
    const boards=[[red,clean(sweep),green],[clean(sweep),red,green],[red,green,clean(sweep)],[red,clean(sweep),green,extra&&clean(extra)]]
    cache.set(key,boards[variant])
  }
  return cache.get(key)
}
const bus={color:'red',lines:['MUNI','BUS STOP','45','UNION','NO PARKING']}
const loading={color:'yellow',lines:['30 MIN','COMMERCIAL','LOADING ONLY','6 PM TO 8 AM','MON THRU FRI','ALL DAY SAT & SUN']}
const passenger={color:'white',lines:['5 MIN','PASSENGER','LOADING ONLY','6 PM TO 8 AM','MON THRU FRI','ALL DAY SAT & SUN']}

// Staged stretches of unpainted curb. Set the same boundaries for the
// street, traffic, sign placement and the officer checking both bumpers.
// Street, west/north intersection, curb side, local start and end in metres.
const dinnerZones=[
  ['Union',294,0,1,120,128.98],
  ['Stockton',441,0,1,41.59,50.59],
  ['Green',294,105,-1,77.6,86.6],
  ['Powell',294,0,-1,75.09,86.97],
  ['Union',441,0,1,91.71,104.96],
  ['Filbert',294,-105,1,11.37,20.37],
  ['Green',0,105,1,41.62,50.62],
  ['Green',441,105,-1,62.21,71.21],
  ['Taylor',0,-105,1,77.23,86.23],
  ['Union',147,0,1,90.21,99.21],
  ['Mason',147,0,-1,55.71,64.71]
]
export function withDinnerZone(block,side,zones){
  const section=dinnerZones.find(([street,x,z,s])=>street===block.name&&x===block.x&&z===block.z&&s===side)
  if(!section)return zones
  const [,,,,x0,x1]=section
  return zones.flatMap(zone=>{
    if(zone.x0>x0||zone.x1<x1)return zone
    const parts=[]
    if(zone.x0<x0)parts.push({...zone,x1:x0})
    parts.push({x0,x1,side,kind:'evening',rules:stackRules(1,dinnerZones.indexOf(section)%4)})
    if(zone.x1>x1)parts.push({...zone,x0:x1})
    return parts
  })
}

// Only convert a single car-length of intact, otherwise parkable curb.
// Preserve the actual driveway, loading and ramp boundaries in the data.
export function stageStacks(blocks,id){
  let n=0
  for(const block of blocks){
    if(block.index>5&&block.index%3!==0)continue
    for(const side of block.sides){
      const {zones}=side
      if(block.oneWay&&block.oneWay!==side.side)continue
      const lo=block.walks[0].x1+.1,hi=block.walks[1].x0-.1
      const zone=zones.filter(z=>['permit','general'].includes(z.kind)&&Math.min(z.x1,hi)-Math.max(z.x0,lo)>=8.4)
        .sort((a,b)=>(b.x1-b.x0)-(a.x1-a.x0))[0]
      if(!zone)continue
      const x0=Math.max(zone.x0,lo),end=Math.min(zone.x1,hi)
      const x1=end-x0<14?end:x0+8.8
      const parts=[{...zone,x0,x1,kind:'evening',rules:stackRules(id,n++%4)}]
      if(zone.x0<x0)parts.unshift({...zone,x1:x0})
      if(x1<zone.x1)parts.push({...zone,x0:x1})
      zones.splice(zones.indexOf(zone),1,...parts)
      break
    }
  }
}

export function parkingSigns(block){
  const signs=[]
  function add(at,side,offset,kind,boards,post,zone){
    const stack=boards.length>=3
    const height=post?1.775:stack?2.56+(boards.length-3)*.326:2.38
    const width=post ? .48 : stack ? .57 : .47
    const panelHeight=post ? .73 : stack ? .63 : .64
    const pitch=panelHeight+.025
    const angle=side===1?(block.oneWay===-1?2.54:-2.54):(block.oneWay===1?-.602:.602)
    const label=post?['Temporary no parking',post.dates,post.hours,post.name].join(', '):
      boards.map(b=>b.lines.join(', ')).join('. ')
    signs.push({...post,...block.world(at,offset),at,offset,side,kind,boards,stack,label,
      start:post?.start??zone.x0,end:post?.end??zone.x1,
      width,panelHeight,pitch,angle,yaw:angle-block.angle,base:height,
      height:block.y(at)+height,size:stack?panelHeight+(boards.length-1)*pitch:panelHeight})
  }
  for(const post of block.posts)add(post.x,post.side??1,post.z,'moving',[],post)
  for(const {side,z,zones} of block.sides){
    const place=(at,kind,boards,zone)=>add(at,side,z+.52*side,kind,boards,null,zone)
    for(const zone of zones){
      const {kind,x0,x1,rules}=zone
      const span=x1-x0,mid=(x0+x1)/2
      // Set the pole toward the far end so it stays in the windshield
      // on approach instead of disappearing behind the passenger pillar.
      if(kind==='evening'){
        // On the approach to Nopa keep the doorway visible past the pole.
        const nearDoor=block.index===0&&block.name==='Divisadero'
        const along=nearDoor?x0+1.2:side===1?x1-2.35:x0+2.35
        place(along,kind,plates(rules),zone)
      }
      if((kind==='loading'||kind==='passenger')&&span>=2*halfLength){
        // Keep the address visible from across Waverly.
        const waverly=block.name==='Waverly'&&block.index===0&&kind==='passenger'
        const count=Math.ceil(span/12)
        for(let i=0;i<count;i++){
          const at=waverly&&i===count-1?x1-2.35:x0+(i+.5)*span/count
          place(at,kind,[kind==='loading'?loading:passenger],zone)
        }
      }
      if(kind==='transit'&&block.legacy&&block.index===0)place(mid,kind,[bus],zone)
    }
    // Avoid putting a resident sign in the middle of a driveway or on top
    // of a moving notice. Keep the shorter runs between driveways uncluttered.
    for(const zone of zones){
      const {kind,x0:start,x1:end}=zone
      const x0=Math.max(start,block.walks[0].x1),x1=Math.min(end,block.walks[1].x0)
      if(!['permit','general'].includes(kind)||x1-x0<5)continue
      const count=Math.ceil((x1-x0)/40)
      for(let i=0;i<count;i++){
        // The trees are planted at the midpoint. Put the sign nearer the
        // approach end, with room to see it before passing the space.
        const span=(x1-x0)/count
        const offset=Math.min(2.5,span/2-2.32)
        let at=x0+(i+.5)*span-side*offset
        if(signs.some(k=>k.side===side&&Math.abs(k.at-at)<7))at=x0+(i+1)*span-2.32
        if(signs.some(k=>k.side===side&&Math.abs(k.at-at)<(k.kind==='permit'?28:7)))continue
        place(at,'permit',[permit],zone)
      }
    }
  }
  return signs
}

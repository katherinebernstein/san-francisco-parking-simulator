// Game-local wall time. Use UTC arithmetic so the player's time zone never
// changes what the paper signs, dashboard and parking officer see.
const start=Date.UTC(2026,8,12,18,52)/1000
export const stayMinutes=90
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const days='Sun Mon Tue Wed Thu Fri Sat'.split(' ')
const clockHour=h=>h%12||12
const period=h=>h<12?'AM':'PM'

// The fictional hours on the dinner route. The residential limit is two
// hours, so the guest's 90-minute visit can only conflict with the red plates.
const weekdays='SUNDAY MONDAY TUESDAY WEDNESDAY THURSDAY FRIDAY SATURDAY'.split(' ')
export const towWindow={from:19,to:22,day:0,except:true}
export const sweeping={from:7,to:9,day:2,except:false}
export const postedDays=rule=>(rule.except?'EXCEPT ':'')+weekdays[rule.day]
export const postedHours=({from,to},join=' TO ')=>clockHour(from)+' '+period(from)+join+clockHour(to)+' '+period(to)

export function overlapsStay(rule,seconds){
  const now=at(seconds)
  const midnight=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate())/1000-start
  // A stay can cross midnight. Leaving exactly at the start or arriving
  // exactly at the end does not use any of the restricted interval.
  for(const day of [0,1]){
    const matches=(now.getUTCDay()+day)%7===rule.day
    if(rule.except?matches:!matches)continue
    const date=midnight+day*86400
    if(restrictedDuringStay({begins:date+rule.from*3600,expires:date+rule.to*3600},seconds))return true
  }
  return false
}
function at(seconds){
  // A sum of 60 simulation steps can fall just short of the next second.
  return new Date((start+Math.floor(seconds+1e-7))*1000)
}
export function clock(seconds){
  const t=at(seconds),h=t.getUTCHours()
  return clockHour(h)+':'+String(t.getUTCMinutes()).padStart(2,'0')+' '+period(h)
}
export function dashboardTime(seconds){
  const t=at(seconds)
  return days[t.getUTCDay()]+' '+months[t.getUTCMonth()]+' '+t.getUTCDate()+'   '+clock(seconds)
}
function notice(x,day,number,name,gary=false,from=17,to=21){
  const feet=20
  const date=new Date(day+'T00:00:00Z')
  const midnight=date.getTime()/1000-start
  const dates=months[date.getUTCMonth()].toUpperCase()+' '+date.getUTCDate()+', '+date.getUTCFullYear()
  const hours=postedHours({from,to},' – ')
  return {x,z:gary?6.67:6.73,number,name,gary,dates,hours,feet,
    start:x-feet*.3048/2,end:x+feet*.3048/2,
    begins:midnight+from*3600,expires:midnight+to*3600}
}
export const signs=[
  notice(25.14,'2026-09-12','08421','R. Chen'),
  notice(64.89,'2026-08-15','06175','G. Patterson',true),
  notice(93.35,'2026-09-13','08517','S. Diaz')
]
// Staged notices. Coordinates are local to each street, in the same
// frame as its curbs. The placard and enforcement use the same interval.
const districtNotices=[
  ['Stockton',441,0,57.4,1,12,'08438','J. Ng'],
  ['Green',294,105,60.8,-1,12,'08432','M. Rossi'],
  ['Powell',294,0,24.9,-1,13,'08524','T. Lee'],
  ['Stockton',441,-105,59.3,-1,12,'08419','K. Patel'],
  ['Union',441,0,59.5,1,12,'08416','A. Ortiz'],
  ['Filbert',294,-105,95.9,1,13,'08536','V. Yu'],
  ['Union',147,0,101.3,-1,12,'08442','D. Chang'],
  ['Filbert',147,-105,53.3,1,11,'08364','S. Kim']
]
export function noticesFor({name,x,z}){
  if(name==='Union'&&x===0)return signs
  return districtNotices.filter(([street,a,b])=>street===name&&a===x&&b===z)
    .map(([,,,at,side,day,number,owner])=>({
      ...notice(at,'2026-09-'+day,number,owner),side,z:side===1?6.73:-8.05
    }))
}
export function restrictedDuringStay(post,seconds){
  return seconds<post.expires-1e-7 && seconds+stayMinutes*60>post.begins+1e-7
}

export const wallTime=p=>p.time+(p.offset??0)

// The red plate can start partway through the visit. A permit on a green
// plate never overrides a red plate. Both drawing and enforcement use these.
export function stackRules(id=1,variant=0){
  const from=[0,19,12,18,19,20][id]
  const to=[0,22,16,21,22,23][id]
  return {
    tow:{...towWindow,from:from-(variant===2?1:0),to:to+(variant===1&&to<23?1:0)},
    sweep:{...sweeping,day:[2,4,1,3][variant]},
    extra:variant===3?{...sweeping,day:5,from:5,to:7}:null,
    variant
  }
}

// Preserve the original moving-day puzzle on the Hill. New neighborhoods
// use their reservation date for a mix of current, past and future permits.
export function movingDay(blocks,target){
  const owners=['J. Torres','V. Lee','A. Davis','M. Shah','L. Moreno','D. Chen']
  let n=0
  for(const b of blocks){
    if(!b.index||b.index%6!==1)continue
    for(const {side,z,zones} of b.sides){
      const zone=zones.find(k=>['permit','general'].includes(k.kind)&&k.x1-k.x0>=13)
      if(!zone)continue
      const x=(zone.x0+zone.x1)/2
      const date=at(target.offset+[0,1,0,-1][n%4]*86400).toISOString().slice(0,10)
      const from=target.brunch?10:17
      const post=notice(x,date,String(10000*target.id+b.index),owners[n%owners.length],false,from,from+5)
      b.posts.push({...post,side,z:z+.62*side})
      n++
      break
    }
  }
}

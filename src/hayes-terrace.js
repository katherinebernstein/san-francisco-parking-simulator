// Hayes between Scott and Pierce has two grades. The curb follows the
// road, while the sidewalks rise behind dark retaining walls. The north
// profile approximates the 3 m survey along the lawn edge. The south
// one follows the separate run of entry landings.
import {curbZ} from './drive.js'
import {tree} from './scenery-garden.js'
import trees from './street-trees.json' with {type:'json'}

export function terraceRise(x,side){
  if(side<0)return Math.max(0,Math.min((x-14)*.0346,(135-x)*.097,3.046))
  return Math.max(0,Math.min((x-21)*.043,(113.47-x)*.094,2.29))
}

const rail=0x304040
function railing(p,a,b,z,y){
  for(const h of [.134,.601,1.069])p.rod(rail,[a,y(a)+h,z],[b,y(b)+h,z],.035)
  p.rod(rail,[a,y(a)-.056,z],[a,y(a)+1.082,z],.044)
}

export function hayesTerrace(world,block,side,random){
  const p=world.local(block.x,0,block.z)
  const park=side<0,start=park?14:21,end=park?135:113.47
  const grade=x=>block.y(x)+.1585
  const top=x=>grade(x)+.032+terraceRise(x,side)
  const z=curbZ(side)+side*1.21,back=curbZ(side)+side*(park?3.72:4.531)
  const flight=z+side*1.235
  // The short red stretches divide the parked cars at each stair.
  const stairs=block.sides.find(s=>s.side===side).zones.filter(k=>k.kind==='noParking'&&k.x0>30&&k.x1<110)
    .map(({x0})=>{
      const a=x0+.19,b=a+terraceRise(a,side)*2.31
      return {a,b}
    })
  function length(a,b){
    const n=Math.ceil((b-a)/1.762)
    for(let i=0;i<n;i++){
      const x=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n
      const q=top(x),y=top(r)
      p.face('stone',park?0x547567:0x545654,[x,grade(x)-.171,z],[r,grade(r)-.171,z],
        [r,y,z],[x,q,z],[x/3,0,r/3,(y-grade(r))/3],.62)
      p.face('ground',0xd2c7b9,[x,q,z],[r,y,z],[r,y,back],[x,q,back],[x/3,0,r/3,1])
      p.box(0xaaa699,Math.hypot(r-x,y-q)+.012,.093,.224,(x+r)/2,(y+q)/2-.041,z,0,Math.atan2(y-q,r-x))
      railing(p,x,r,z,top)
    }
    p.rod(rail,[b,top(b)-.043,z],[b,top(b)+1.067,z],.044)
  }
  let left=start
  for(const {a,b} of stairs){
    length(left,a)
    left=b
    const n=Math.ceil((top(b)-grade(a))/.168),run=(b-a)/n,rise=(top(b)-grade(a))/n
    const slope=x=>grade(a)+(x-a)*rise/run
    p.face('ground',0xb2a695,[a,top(a),flight],[b,top(b),flight],[b,top(b),back],[a,top(a),back])
    p.face('stone',0x656762,[a,grade(a)-.13,flight],[b,grade(b)-.13,flight],[b,top(b),flight],[a,top(a),flight])
    p.face('stone',0x58635e,[a,grade(a)-.13,z],[a,grade(a)-.13,flight],[a,top(a),flight],[a,top(a),z])
    for(let i=0;i<n;i++){
      const x=a+run*(i+.5),y=grade(a)+rise*(i+1),h=y-grade(x)+.165
      p.box(0x83827a,run,h,1.228,x,y-h/2,(z+flight)/2)
      p.box(0xc7baaa,run+.017,.043,1.247,x-.009,y+.012,(z+flight)/2)
    }
    railing(p,a,b,flight,top)
    // Keep the opening at sidewalk level on the curb-facing side.
    const at=Math.min(b-.24,a+1.042)
    railing(p,at,b,z,slope)
    p.rod(rail,[a,top(a),z],[a,top(a),flight],.052)
    p.rod(rail,[a,top(a)+1.069,z],[a,top(a)+1.069,flight],.035)
  }
  length(left,end)
  if(park)return
  for(const [x,kind,d] of trees['3/66/1']){
    if(stairs.some(({a,b})=>x>a-.642&&x<b+.642))continue
    const t=x>start&&x<end?top(x):grade(x)
    const loc=p.local(x,t,z+.86)
    loc.box(0x4f4937,1.11,.045,1.017,0,.007,0,0,Math.atan2(top(x+.54)-top(x-.54),1.08))
    tree(loc,Math.min(11,4+d*.234+random()),random,false,kind,d)
  }
}

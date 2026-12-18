import streetTrees from './street-trees.json' with {type:'json'}
// In façade coordinates +Z points out toward the curb.
const wood = 0x946443, iron = 0x28332e
const leaves = [0xb2c499,0x81a479,0x83966b,0xbac695]
const autumn = [0xf69853,0xdc8c43,0xffc283,0xb57143]
const pair = [-1,1]

export function contact(p, grade, x, z, w, d) {
  const l=x-w/2,r=x+w/2,a=z+d/2,b=z-d/2
  const left=grade(l)+.026, right=grade(r)+.026
  p.face('contact',0xffffff,[l,left,a],[r,right,a],[r,right,b],[l,left,b])
}

export function planter(p, grade, x, z, seed) {
  const y = grade(x)
  contact(p,grade,x,z,1.12,1.03)
  const color = [0x975239,0x545650,0xb4835f,0x374847][seed%4]
  p.box(color,.47,.56,.47,x,y+.21,z)
  p.box(color,.54,.081,.54,x,y+.463,z)
  p.box(0x342820,.46,.034,.46,x,y+.493,z)
  const size = .71+.128*(seed%5)
  for(let j=0;j<7;j++) {
    const a = j*2.4 + seed
    p.foliage(leaves[j%4], x+.14*Math.sin(a), y+.45+size*(.43+.14*Math.cos(a)), z+.13*Math.cos(a),size*.77,size,a,.57*Math.sin(a),Math.cos(a)*.77)
  }
}

function palm(p, h, random) {
  p.rod(0xa4826c,[0,-.2,0],[.13,h,0],.28,true)
  for (let j=0;j<7;j++) {
    p.rod(0x775639,[.13,h-.77+j*.108,0],[.13,h-.62+j*.108,0],.21+j*.013,true)
  }
  for (let i=0;i<23;i++) {
    const a=i*2.399, r=1.1+random()*1.25, rise=.9-i*.058
    const limb=p.local(.13,h,0,a)
    const tip=rise*2-.93
    limb.rod(0x8a844b,[0,.03,0],[0,rise,r*.56],.033)
    limb.rod(0x8a844b,[0,rise,r*.56],[0,tip,r],.019)
    const tint = i>19 ? 0xa68046 : leaves[i%4]
    limb.foliage(tint,0,rise*.54,r*.31,.87,Math.hypot(r*.68,rise),0,Math.atan2(r*.56,rise),0)
    limb.foliage(tint,0,(rise+tip)*.5,r*.78,.69,Math.hypot(r*.59,tip-rise),0,Math.atan2(r*.44,tip-rise),0)
  }
}

const crowns={d:[0x67854b,0x7e9c65,0x51764b,0x699957],a:[0xcbd482,0xc0cb61,0xb3ba72,0x90b563],
  c:[0x526a56,0x688063,0x748764,0x54694c],w:[0x98ac60,0xacbe74,0x99ac75,0xb1c274]}
export function tree(p,h,random,fall,habit='b',diameter=0) {
  const palette = fall ? autumn : crowns[habit]||leaves
  const thick=diameter ? diameter*.0127 : h*.027
  const branches=habit==='d'?9:habit==='a'?5:6
  const tilt = random()*.36-.18
  p.rod(0xbda693,[0,-.41,0],[tilt,h*.49,0],thick,true)
  for (let j=0;j<branches;j++) {
    const a=j*2.4, reach=h*(.115+random()*.15)*(habit==='c'?.86-j*.121:habit==='w'?1.25:1)
    const x=Math.cos(a)*reach, z=Math.sin(a)*reach, y=h*(habit==='c'?.46+j*.096:.58+random()*.235)
    const joint=[x*.53+tilt,h*(.445+random()*.063),z*.51]
    p.rod(0x9a7a64,[tilt,h*(.325+.12*random()),0],joint,h*.013,true)
    p.rod(0xc0a78e,joint,[x,y,z],h*.009,true)
    if(habit==='w'){
      for(let k=0;k<4;k++){
        const angle=a+(k-1.5)*.47,tx=x+h*.103*Math.cos(angle),tz=z+h*.103*Math.sin(angle)
        const end=y-h*(.19+.17*random())
        p.rod(0x836e53,[x,y,z],[tx,y-.11*h,tz],.0043*h,true)
        for(let n=0;n<3;n++){
          p.foliage(palette[(k+n)%4],tx,y-(y-end)*(n+.55)/3,tz,h*.139,h*.244,angle+1.57,.23*random(),.16*random())
        }
      }
    }
    for (let i=0;i<(habit==='a'?6:8);i++) {
      const aa=6.28*random(), r=h*random()*.165, size=h*(.284+random()*.129)
      p.foliage(palette[i%4],x+Math.cos(aa)*r,y+h*(random()*.29-.092),z+Math.sin(aa)*r,size,size,aa,random()*1.7-.84,random()*2-1)
    }
  }
}

// Repeatedly clipped crowns along the east curb of Steiner. Branches
// fan out below the foliage, leaving the garage openings visible.
function clippedTree(p,rng){
  const y=3.84+.41*rng(),r=1.849+.18*rng()
  p.rod(0xbda693,[0,-.25,0],[.09,2.69,0],.143,true)
  for(let i=0;i<9;i++){
    const angle=i*2.4,x=Math.cos(angle),z=Math.sin(angle)
    p.rod(0xac9179,[.054,1.69+rng()*.59,0],[x*1.147,y-.23,z*.984],.071,true)
    for(let j=0;j<9;j++){
      const a=angle+j*.273,v=(j-4)/4,d=r*Math.sqrt(1-v*v)*(.52+rng()*.24)
      const size=1.34+rng()*.49
      p.foliage(crowns.d[(i+j)%4],Math.cos(a)*d,y+v*.934,Math.sin(a)*d,size,size,a+.23,rng()-.5,rng()*2-1)
    }
  }
}

function bench(p) {
  for (const s of pair) {
    p.box(iron,.113,.63,.51,s*.76,.109,0)
    p.box(iron,.068,.56,.071,s*.76,.683,-.253,-.18)
  }
  for (let j=-2;j<=2;j++) p.box(wood,1.96,.065,.094,0,.449,j*.104)
  for (let j=0;j<3;j++) p.box(wood,1.96,.106,.057,0,.635+j*.129,-.199-j*.025,-.18)
}

function newsRack(p, color) {
  p.box(0x424446,.48,.051,.43,0,.026,0)
  p.box(color,.216,.56,.25,0,.317,0)
  p.box(color,.507,.65,.423,0,.89,0)
  p.box(0x283236,.423,.397,.035,0,.854,.209)
  p.box(0xe5dbc6,.318,.288,.019,0,.84,.226)
  for (let i=0;i<4;i++) p.box(0x514d49,.263,i===0?.036:.013,.015,0,.932-i*.038,.234)
  p.box(0xaaa49b,.26,.036,.064,0,1.102,.214)
}

function hydrant(p) {
  const white=0xe5dac5
  p.rod(white,[0,-.14,0],[0,.72,0],.147)
  for (const y of [.09,.17,.48,.674]) p.rod(white,[0,y,0],[0,y+.044,0],.173)
  for (const s of pair) {
    p.rod(white,[0,.42,0],[s*.247,.42,0],.08)
    p.rod(iron,[s*.213,.42,0],[s*.261,.42,0],.09)
  }
  p.rod(white,[0,.7,0],[0,.824,0],.17,true)
  p.rod(white,[0,.8,0],[0,.864,0],.057)
}

export function furniture(p, block, side, random, id, reserve, avenue) {
  const zones = block.sides.find(k=>k.side===side).zones
  const free = x => !zones.some(k=>['driveway','ramp','transit'].includes(k.kind) && k.x0<x+1 && k.x1>x-1)
    && !block.signs?.some(s=>Math.sign(s.offset)===side && Math.abs(s.at-x)<2.1)
    && !(reserve && Math.abs(x-reserve.at)<reserve.width*.5+1.7)
  const grade = x => block.y(-side*x)+.154
  const records=streetTrees[[id,block.index,side].join('/')]
  const row=id===3&&block.index===8&&side===-1
  const planted=[]
  function plant(at,kind,diameter,rng){
    const x=-side*at,z=2.6,foot=p.local(x,grade(x),z)
    contact(p,grade,x,z,2.6,1.94)
    const l=x-.635,r=x+.635
    p.face('ground',0x49372b,[l,grade(l)+.017,z+.58],[r,grade(r)+.017,z+.58],[r,grade(r)+.017,z-.58],[l,grade(l)+.017,z-.58])
    const h=diameter?Math.min(12.6,4+diameter*.235+rng()*.82):5.6+rng()*2.13
    if(row&&at<=62.7)clippedTree(foot,rng)
    else if(kind==='p')palm(foot,Math.max(6.5,h),rng)
    else tree(foot,h,rng,id===3&&kind==='a'&&rng()<.24,kind,diameter)
    planted.push(at)
  }
  if(records){
    let state=731+id*1283+block.index*4817+side*29
    const rng=()=>{state=state*16807%2147483647;return state/2147483647}
    for(const [position,kind,diameter] of records){
      // The first well fits in the narrow strip beside 720's driveway.
      const at=row?({21.9:22.81,31.7:31.94,40:39.852}[position]??position):position
      if(at<block.lo+3.5||at>block.hi-3.5||!free(at)||planted.some(a=>Math.abs(a-at)<3.7))continue
      plant(at,kind,diameter,rng)
    }
  }
  let count=0
  for (let at=block.lo+6+random()*4; at<block.hi-5; at+=11+random()*7) {
    if (!free(at)||planted.some(a=>Math.abs(a-at)<2)) continue
    const x=-side*at, z=2.6, base=grade(x), foot=p.local(x,base,z)
    const choice=random()
    if (choice<.62 && (!avenue || id!==5)) {
      if(records)continue
      plant(at,id===4&&random()<.28?'p':'b',0,random)
    } else if (count===0 || choice>.92) {
      contact(p,grade,x,z,.78,.75)
      hydrant(foot)
    } else if (avenue && choice<.75) {
      for (let j=0;j<3;j++) {
        const cx=x+j*.56
        contact(p,grade,cx,z,.82,.81)
        newsRack(p.local(cx,grade(cx),z),[0x266579,0x894431,0xe4a345][j])
      }
    } else if (avenue) {
      contact(p,grade,x,z,2.2,1.15)
      bench(foot)
    }
    count++
  }
}

// A festoon uses actual catenary-like spans, folded metal caps and glowing
// paper globes. Wires meet the two walls, clear of traffic and street signs.
export function lanterns(p, block, random) {
  for (let at=block.lo+12;at<block.hi-8;at+=17+random()*6) {
    const y=block.y(at)+8.18+random()*.55
    const pt=i=>[at+.31*i, y-1.33*Math.sin(Math.PI*i/14), -11.65+22.1*i/14]
    for (let i=1;i<=14;i++) {
      const [x,h,z]=pt(i)
      p.rod(0x272523,pt(i-1),pt(i),.017)
      if (i<2 || i>12) continue
      p.rod(iron,[x,h,z],[x,h-.237,z],.014)
      for (const dy of [.255,.766]) p.rod(0xc78929,[x,h-dy,z],[x,h-dy-.06,z],.131)
      p.globe(i%2 ? 0xff6b26 : 0xf44c16,x,h-.54,z,.233,.288,.233)
      for(const s of pair) {
        const facing=p.local(x+s*.239,h-.54,z,s*Math.PI/2)
        facing.panel('bloom',0xff711e,0,0,0,1.58,1.58)
      }
      p.rod(0xd6a12b,[x,h-.81,z],[x,h-1.041,z],.033,true)
    }
  }
}

export function boundaryPark(road, block, side) {
  const q=block.world(block.length*.5,side*11.4)
  return road.chapter.parks?.find(r=>q.x>r.x0 && q.x<r.x1 && q.z>r.z0 && q.z<r.z1)
}

// Triangulate the lawn in sectors from the adjacent streets to one shared
// hilltop. Approaches above and below the park meet the exact sidewalk
// profile, including streets interrupted by a mid-park T junction.
export function buildPark(p, road, block, side, park, random) {
  const {x0,x1,z0,z1} = park
  const center = block.local({x:(x0+x1)/2,z:(z0+z1)/2})
  const borders = road.blocks.filter(b => b.x>=x0 && b.z>=z0 &&
    b.x+(b.vertical?0:b.length)<=x1 && b.z+(b.vertical?b.length:0)<=z1)
  const summit = borders.reduce((sum,b)=>sum+b.y(b.length/2),0)/Math.max(1,borders.length)
    +.55
  const a = block.vertical ? block.z-z0 : block.x-x0
  const b = block.vertical ? z1-block.z-block.length : x1-block.x-block.length
  const start = a<.01 ? block.lo+3.56 : 0
  const end = b<.01 ? block.hi-3.56 : block.length
  const depth = Math.abs(center.z)-Math.abs(block.sides.find(s=>s.side===side).z)-3.66
  const world = (u,t) => {
    const along = start+(end-start)*u
    const x = -side*(along*(1-t)+center.x*t)
    const y = (block.y(along)+.155)*(1-t)+summit*t+1.36*Math.sin(Math.PI*t)
    return [x,y,.105-(depth+.105)*t]
  }
  const strips = Math.ceil((end-start)/3.15), rows = Math.max(8,Math.ceil(depth/3.12))
  const lawn=[0x89904a,0x868d48,0x8b924b,0x899349]
  for (let i=0;i<strips;i++) {
    const u0=i/strips, u1=(i+1)/strips
    const path=i===Math.floor(strips*.5)
    for(let j=0;j<rows;j++) {
      const t0=j/rows,t1=(j+1)/rows
      const walk=path||j===1||j===rows-1
      p.face('ground',walk?0xc8b699:lawn[(i*7+j*11)%4], world(u0,t0),world(u1,t0),world(u1,t1),world(u0,t1))
    }
    if (path) continue
    if (i%6===2) bench(p.local(...world((i+.5)/strips,.68/rows)))
    if (i%3===0) {
      const mature = random()>.53
      const pos = world((i+.42)/strips, (mature?2.7:.62)/rows)
      tree(p.local(...pos),6.4+random()*5.8,random,false)
    }
    if (i%5===1 && rows>12) {
      const pos = world((i+.4)/strips, .29+random()*.31)
      tree(p.local(...pos),8+random()*6.2,random,random()>.66)
    }
    if (park.name==='Huntington Park') {
      const a=world(u0,0),b=world(u1,0)
      for (const h of [.21,.86,.982]) p.rod(iron,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.025)
      for(let j=0;j<14;j++) {
        const [x,y,z]=world((i+j/14)/strips,0)
        p.box(iron,.025,1.12,.025,x,y+.542,z)
      }
    }
  }
}

export {tree as gardenTree,palm as gardenPalm,bench as parkBench}

import {sceneryBatch} from './scenery-mesh.js'
import {finishes} from './scenery-finishes.js'
import {gardenTree,parkBench} from './scenery-garden.js'

// Union St, Powell to Stockton. Points are local meters on the same lawn
// surface used by scene.js. The X-shaped walks frame an open central lawn.
export function washingtonSquare(chunk,block,art,h){
  const {world,finish}=sceneryBatch(chunk,finishes(art,1))
  const p=world.local(block.x,0,block.z,-block.angle)
  let state=18974
  const rand=()=>{state=state*16807%2147483647;return state/2147483647}
  const foot=(x,z,angle=0)=>p.local(x,h(x,z),z,angle)
  // Tree positions are inferred from 01-008 and 01-017 panoramas.
  // Keep the view from Union to the Filbert bell towers open.
  for(const [x,z,height,habit] of [
    [72,-14,9.7,'w'],[104,-14,11.8,'c'],[119,-16,9.1,'d'],
    [128,-13,8.8,'b'],[134,-21,11.6,'d'],[124,-27,12.2,'b'],
    [132,-38,10.2,'w'],[136,-49,12.8,'d'],[130,-58,9.3,'b'],
    [120,-65,11.1,'d'],[133,-72,10.8,'b'],[123,-86,12.9,'d'],
    [112,-92,10.9,'w'],[98,-88,12.3,'b'],[92,-94,9.8,'d'],
    [51,-92,11.4,'d'],[42,-89,13.6,'w'],[33,-93,12.4,'b'],
    [18,-87,10.8,'w'],[22,-77,12.5,'d'],[32,-66,11.4,'b'],
    [39,-56,9.8,'d'],[45,-47,12.1,'c'],[53,-37,9.3,'w'],
    [58,-24,11.6,'b']
  ]){
    gardenTree(foot(x,z),height,rand,false,habit)
    const r=1.68
    const point=(u,v)=>[u,h(u,v)+.056,v]
    p.face('contact',0xffffff,point(x-r,z+r),point(x+r,z+r),point(x+r,z-r),point(x-r,z-r))
  }

  // Globe lamps border the path entrances, with taller grouped fixtures
  // across the square on the Filbert side.
  for(const [x,z] of [
    [76,-11],[104,-11],[121,-11],[135,-29],[135,-65],
    [113,-95],[88,-95],[56,-95],[34,-95],[30,-74],[55,-32]
  ])globeLamp(foot(x,z))
  for(const [x,z] of [[45,-95],[107,-91]])fieldLamp(foot(x,z))

  for(const [x,z,a] of [
    [79,-11,0],[82,-11,0],[100,-11,0],[109,-11,0],[114,-11,0],
    [135,-34,-1.57],[135,-46,-1.57],[135,-59,-1.57],
    [100,-94,0],[103,-94,0],[47,-94,0],[50,-94,0],
    [29,-70,2.28],[51,-43,2.28],[118,-31,-.94]
  ]){
    parkBench(foot(x,z,a))
    const pt=(u,v)=>{
      const dx=u*Math.cos(a)+v*Math.sin(a),dz=v*Math.cos(a)-u*Math.sin(a)
      return [x+dx,h(x+dx,z+dz)+.046,z+dz]
    }
    p.face('contact',0xffffff,pt(-1.46,.73),pt(1.46,.73),pt(1.46,-.73),pt(-1.46,-.73))
  }

  // Low shrub beds bordered by timber posts and a single dark rail.
  function bed(ax,az,bx,bz){
    const n=Math.ceil(Math.hypot(bx-ax,bz-az)/1.48)
    const pt=(i,y)=>{const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;return [x,h(x,z)+y,z]}
    for(let i=0;i<=n;i++){
      p.rod(0x957c57,pt(i,-.17),pt(i,.55),.045)
      if(!i)continue
      p.rod(0x403d30,pt(i-1,.408),pt(i,.408),.016)
      for(let j=0;j<4;j++){
        const [x,y,z]=pt(i-(j+.5)/4,.31)
        for(let k=0;k<3;k++)
          p.foliage([0x778d47,0xb6b765,0x526339][k],x,y+rand()*.155,z+(az<-50?.62:-.62),
            .83,.57+rand()*.39,k*1.04,.28+rand()*.53,rand()*.56)
      }
    }
  }
  bed(96,-13.03,115,-13.03)
  bed(119,-11,130,-11)
  bed(27,-96.1,53,-96.1)
  bed(86,-96.1,106,-96.1)

  // The small planted triangle across the diagonal from the main lawn.
  const corners=[[10,-14],[38,-14],[10,-43]]
  const rim=corners.map(([x,z])=>[x,h(x,z)+.103,z])
  p.face('ground',0x6c823e,...rim,rim[2],[0,0,7,7])
  for(let j=0;j<3;j++){
    const [x,z]=corners[j],[tx,tz]=corners[(j+1)%3]
    bed(x,z,tx,tz)
  }
  for(const [x,z,height] of [[13,-17,10.78],[23,-17,9.91],[30,-16.7,9.18],[15,-26,12.43],[12,-35,10.17]]){
    gardenTree(foot(x,z),height,rand,false,'d')
  }

  finish()
}

const iron=0x2e3937
function globeLamp(p){
  const collar=(y,h,r)=>p.rod(iron,[0,y,0],[0,y+h,0],r)
  collar(-.17,.31,.209)
  collar(.14,.51,.149)
  collar(.65,.089,.166)
  collar(.73,3.26,.071)
  collar(3.82,.066,.111)
  collar(3.9,.108,.128)
  collar(4.003,.069,.173)
  p.globe(0xfff5d8,0,4.324,0,.237,.312,.237)
  collar(4.558,.058,.179)
  collar(4.611,.038,.093)
  p.globe(iron,0,4.68,0,.044,.073,.044)
}

function fieldLamp(p){
  p.rod(0x666961,[0,-.16,0],[0,9.06,0],.094,true)
  for(const [x,y] of [[0,9.05],[-.36,8.6],[.36,8.6]]){
    p.rod(iron,[0,y-.13,0],[x,y,0],.043)
    p.box(iron,.337,.282,.189,x,y,.072,.5)
    p.box(0xbfc7b5,.285,.208,.026,x,y-.053,.167,.5)
  }
}

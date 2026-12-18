// The northern plaza crosses the former roadway between Hayes and Linden.
// South of Linden, the green continues west of the playable Octavia lane.
import {gardenTree,parkBench} from './scenery-garden.js'
import {sidewalkWidth} from './network.js'

const iron=0x3c4341,granite=0xb2a998,grass=0x91a462
function paving(p,y,x0,x1,z0,z1,color,delta=0){
  p.face('ground',color,[x0,y(z1)+delta,z1],[x1,y(z1)+delta,z1],
    [x1,y(z0)+delta,z0],[x0,y(z0)+delta,z0],[0,0,(x1-x0)/3,(z1-z0)/3])
}
function lamp(p){
  p.rod(iron,[0,0,0],[0,3.89,0],.075)
  p.rod(iron,[0,-.1,0],[0,.48,0],.17)
  for(const x of [-.425,.425]){
    p.rod(iron,[0,3.29,0],[x,3.76,0],.049)
    p.rod(iron,[x,3.73,0],[x,3.91,0],.105)
    p.globe(0xffedc2,x,4.123,0,.188,.29,.188)
    p.rod(iron,[x,4.36,0],[x,4.418,0],.226)
  }
}
function bollard(p){
  p.rod(iron,[0,-.1,0],[0,.84,0],.087)
  p.rod(0xd4cdb5,[0,.68,0],[0,.736,0],.09)
  p.rod(0x515656,[0,.84,0],[0,.89,0],.105)
}
function lowPlanting(p,y,x,z,n){
  for(let i=0;i<n;i++){
    const a=i*2.4,r=Math.sqrt(i/n)*.96
    p.foliage(i%3?0x88985e:0x657e4f,x+r*Math.cos(a),y+.28,z+r*Math.sin(a),.86,.73,a,.46,.38)
  }
}

// The fenced climbing dome is at the Fell end of the lawn.
function playground(p,y,z){
  paving(p,y,-9.26,-2.52,z-4.32,z+4.32,0x5d9285,.083)
  for(const side of [-1,1]){
    const x=side===1?-2.52:-9.26
    for(let i=-21;i<=21;i++){
      const a=z+i*.204
      if(side===1&&i<-14)continue
      p.rod(iron,[x,y(a)+.08,a],[x,y(a)+1.027,a],.029)
    }
    const a=z+(side===1?-14:-21)*.204,b=z+4.284
    p.rod(iron,[x,y(a)+1.025,a],[x,y(b)+1.025,b],.044)
    const t=z+side*4.284
    p.rod(iron,[-9.26,y(t)+1.025,t],[-2.52,y(t)+1.025,t],.044)
    for(let i=0;i<33;i++)p.rod(iron,[-9.26+i*.204,y(t)+.08,t],[-9.26+i*.204,y(t)+1.025,t],.029)
  }
  const dome=p.local(-5.89,y(z),z)
  const vertex=(i,j)=>{
    const angle=(i+j*.5)*Math.PI/5,r=2.75*Math.cos(j*Math.PI/6)
    return [r*Math.cos(angle),.046+2.54*Math.sin(j*Math.PI/6),r*Math.sin(angle)]
  }
  for(let j=0;j<3;j++)for(let i=0;i<10;i++){
    const a=vertex(i,j),b=vertex(i+1,j),top=vertex(i,j+1)
    if(j)dome.rod(0xf2b258,a,b,.06)
    dome.rod(0xb84c36,a,top,.073)
    if(j<2)dome.rod(0x6c4860,b,top,.064)
  }
}

export function patriciasGreen(world,road,random){
  const north=road.blocks[31],south=road.blocks[32]
  const a=north.world(north.lanes[0].endCurb.back).z
  const b=south.world(south.lanes[1].endCurb.back).z
  const half=(6.1+7.42)/2+sidewalkWidth
  const plaza=world.local(south.x+.66,0,a)
  const len=b-a,low=south.y(0)+.1585,high=north.y(north.length)+.1585
  const grade=z=>high+(low-high)*z/len
  paving(plaza,grade,-half,half,0,len,0xbfb8a8)
  for(const z of [.51,len-.5]){
    for(let i=-5;i<=5;i++)bollard(plaza.local(i*1.804,grade(z),z))
    for(const x of [-8.8,8.8])lamp(plaza.local(x,grade(z),z===.51?2.44:len-2.44))
  }
  // Keep the path along the east edge open, with a paved central square
  // and a row of seats facing the lawn.
  for(const [lo,hi] of [[3,12.3],[17.03,len-3.1]]){
    paving(plaza,grade,-8.2,3.48,lo,hi,grass,.052)
    for(const x of [-8.26,3.54])paving(plaza,grade,x-.12,x+.12,lo,hi,granite,.083)
    for(const z of [lo,hi])paving(plaza,grade,-8.36,3.66,z-.137,z+.137,granite,.089)
    for(const x of [-7.1,2.35]){
      const z=x<0?lo+1.45:hi-1.48
      gardenTree(plaza.local(x,grade(z),z),6.7+random()*2.2,random,false,'d',12)
      lowPlanting(plaza,grade(z),x,z,15)
    }
    for(const z of [lo+1.47,hi-2.2])parkBench(plaza.local(4.47,grade(z),z,-Math.PI/2))
  }
  for(const z of [6.4,13.7,21.3,26.2]){
    gardenTree(plaza.local(9.13,grade(z),z),5.1+random()*1.8,random,false,'a',9)
    lowPlanting(plaza,grade(z),9.13,z,13)
  }
  const park=world.local(south.x-9.76,0,south.z)
  const y=z=>south.y(z)+.1585,start=south.lo+sidewalkWidth,end=south.hi-sidewalkWidth
  for(let z=start;z<end;z+=2){
    const stop=Math.min(end,z+2)
    paving(park,y,-9.49,0,z,stop,0xb9af99)
    paving(park,y,-9.49,-2.15,z,stop,grass,.052)
    paving(park,y,-2.34,-2.09,z,stop,granite,.083)
  }
  for(const z of [start+1.2,end-1.2]){
    for(let i=1;i<=5;i++)bollard(park.local(-i*1.69,y(z),z))
    lamp(park.local(-.84,y(z),z))
  }
  for(let i=0;i<6;i++){
    const z=start+3.76+i*4.79
    const x=i<4?-7.24:-.794
    gardenTree(park.local(x,y(z),z),6.3+2.6*random(),random,false,'d',11)
    lowPlanting(park,y(z),x,z,16)
    if(i===0||i===2||i===3)parkBench(park.local(-1.56,y(z),z,-Math.PI/2))
  }
  playground(park,y,end-6.86)
}

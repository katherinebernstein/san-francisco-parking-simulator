import {sceneryBatch} from './scenery-mesh.js'

const cream=0xf1e6cd,stone=0xe6d9c4,edge=0xfff2d6,shadow=0x95866f
const granite=0xada9a3,iron=0x443b32,dark=0x2f2723,bronze=0x846037
const sides=[-1,1],pi=Math.PI

// Filbert Street, north face, opposite Washington Square. The six infill
// lots between the school and the rectory are one church precinct.
export function filbertChurch(chunk,block,materials){
  const {world,finish}=sceneryBatch(chunk,materials)
  const center=10+7*(block.length-20)/15
  const p=world.local(block.x+center,block.y(center)+.16,block.z-16.2)
  const grade=x=>block.y(x+center)-block.y(center)
  function arc(q,c,x,y,z,r,t,whole=false){
    const n=whole?40:Math.max(7,Math.ceil(r*5))
    const point=a=>[x+Math.cos(a)*r,y+Math.sin(a)*r,z]
    for(let i=0;i<n;i++){
      const step=pi*(whole?2:1)/n
      q.rod(c,point(i*step),point((i+1)*step),t)
    }
  }
  function cross(q,x,y,z,h){
    q.box(bronze,h*.104,h,h*.107,x,y+h*.5,z)
    q.box(bronze,h*.63,h*.114,h*.113,x,y+h*.68,z)
    q.box(edge,h*.042,h,.025,x,y+h*.5,z+h*.057)
    q.box(edge,h*.63,h*.042,.025,x,y+h*.68,z+h*.059)
  }
  function arch(q,x,y,z,w,h,c=dark){
    const r=w*.5,t=h-r
    q.box(c,w,t,.09,x,y+t/2,z)
    const at=a=>[x+r*Math.cos(a),y+t+r*Math.sin(a),z+.045]
    for(let j=0;j<5;j++){
      const a=j*pi/10
      q.face('stone',c,at(pi-a),at(a),at(a+pi/10),at(pi-a-pi/10))
    }
    arc(q,cream,x,y+t,z+.104,r+.038,w*.072)
    q.box(cream,w*1.31,.112,.235,x,y,z+.065)
    for(const s of sides){
      const a=x+s*(r+w*.069)
      q.rod(edge,[a,y,z+.104],[a,y+t,z+.104],w*.079)
      q.box(stone,w*.249,w*.164,w*.242,a,y+t,z+.091)
    }
  }
  function gable(q,x,y,z,r,h){
    for(const s of sides){
      const a=x+s*r,mid=x+s*r*.5
      q.face('stone',stone,[x,y-.08,z],[a,y-.08,z],[a,y,z],[x,y+h,z],[0,0,3,3])
      const angle=-s*Math.atan2(h,r),w=Math.hypot(r,h)
      q.box(shadow,w,.51,.46,mid,y+h*.5,z+.11,0,angle)
      q.box(cream,w+.19,.264,.79,mid,y+h*.5+.27,z+.19,0,angle)
      for(let j=.5;j<w/.58;j++){
        const u=j*.58/w
        q.box(cream,.286,.442,.36,x+s*r*u,y+h*(1-u)-.41,z+.064)
      }
    }
  }
  // Stone cap and steep octagonal spire. A ring of recessed arches is
  // visible from both side streets when the player turns onto Filbert.
  function spire(q,x,y,z,r,h){
    const ring=(a,k,dy)=>[x+k*r*Math.cos(a),y+dy,z+k*r*Math.sin(a)]
    for(let j=0;j<8;j++){
      const a=(j+.5)*pi/4,b=a+pi/4
      q.face('stone',j%2?stone:cream,ring(a,1,0),ring(b,1,0),ring(b,.052,h),ring(a,.052,h))
      q.rod(edge,ring(a,1,0),ring(a,.052,h),r*.034)
    }
    cross(q,x,y+h,z,r*.877)
  }
  function bell(q,y,r,h,n){
    const d=r*Math.cos(pi/8),w=2*r*Math.sin(pi/8)
    for(let i=0;i<8;i++){
      const wall=q.local(0,y,0,i*pi/4)
      wall.box(stone,w+.02,h,.42,0,h*.5,d-.21)
      for(const [dy,c,t] of [[.12,shadow,.29],[.43,cream,.53],[h-.7,shadow,.28],[h-.39,cream,.64],[h-.09,edge,.51]]){
        wall.box(c,w+t*.38,.257,t,0,dy,d-.06)
      }
      for(let j=0;j<n;j++)arch(wall,w*((j+.5)/n-.5),.96,d+.019,w*.68/n,h-2.1)
    }
  }

  // Continuous foundation on a sloped block. The central stairs end within
  // the forecourt and leave a clear path along the public sidewalk.
  p.box(stone,35,26,29,0,11,-14.5)
  p.panel('stone',edge,0,13,.018,35,21.4,[0,0,8,5],.94)
  p.box(granite,35,4.28,.42,0,.125,.028)
  for(const [y,d,h,c] of [[2.3,.8,.34,stone],[10.03,.72,.45,stone],[10.47,.81,.19,edge],[15.58,.54,.25,cream]]){
    p.box(c,35,h,d,0,y,.19)
  }
  for(let j=0;j<13;j++){
    const step=2.28-j*.171,w=5.6+j*.344
    p.box(granite,w,step+1.05,.362,0,(step-1.05)/2,1.245+j*.351)
    p.box(0xc3bdb0,w,.073,.407,0,step,1.245+j*.351)
  }
  for(const s of sides){
    p.rod(iron,[s*2.07,3.21,1.19],[s*3.57,1.132,5.51],.044)
    for(let i=0;i<=4;i++){
      const x=s*(2.07+.375*i),y=2.28-.52*i,z=1.19+1.08*i
      p.rod(iron,[x,y-.18,z],[x,y+.94,z],.042)
    }
    arch(p,5.47*s,4.07,.078,.626,4.16)
    for(let j=0;j<5;j++){
      const x=s*(2.32+j*.31),z=.205+j*.193
      p.rod(j%2?shadow:stone,[x,2.28,z],[x,9.23,z],.174)
      p.box(cream,.422,.341,.509,x,9.28,z)
      p.box(cream,.403,.55,.39,x,2.59,z)
      arc(p,j%2?0xcebb9f:cream,0,9.29,z,Math.abs(x),.184)
    }
    p.box(0x513628,2.069,5.87,.13,s*1.043,5.185,.215)
    for(let i=0;i<2;i++)for(let j=0;j<6;j++){
      const x=s*(.568+i*.938),y=2.81+j*.874
      p.box(0x93724c,.838,.754,.094,x,y,.321)
      p.box(0x543c2a,.678,.612,.12,x,y,.358)
    }
  }
  arch(p,0,2.21,.079,4.38,9.25,0x8b785f)
  p.box(cream,4.36,.44,.34,0,8.402,.253)
  for(let j=0;j<14;j++){
    const a=pi*(j+.5)/14
    p.box(dark,.14,.25,.192,1.726*Math.cos(a),9.11+1.68*Math.sin(a),.16,0,a-pi/2)
  }
  cross(p,0,8.68,.213,1.69)
  for(let j=-7;j<=7;j++)arch(p,j*1.015,12.96,.079,.674,2.11)
  // Rose window. Dark glazing sits behind a pair of concentric rings and
  // twelve stone petals. Each petal shares a cusp with its neighbors.
  const rose=p.local(0,19.912,.14)
  for(let j=0;j<24;j++){
    const at=a=>[3.27*Math.cos(a),3.27*Math.sin(a),.001]
    rose.face('stone',0x2b3039,[0,0,0],at(j*pi/12),at((j+1)*pi/12),[0,0,0])
  }
  for(const r of [.48,2.81,3.29,3.56])arc(rose,cream,0,0,.098,r,r===3.29?.196:.096,true)
  for(let j=0;j<12;j++){
    const a=j*pi/6
    for(const s of sides){
      const pt=(r,t)=>[r*Math.cos(a+t*s),r*Math.sin(a+t*s),.103]
      rose.rod(edge,pt(.48,.26),pt(2.33,.22),.074)
      rose.rod(edge,pt(2.33,.22),pt(2.83,0),.086)
      rose.rod(cream,pt(2.33,.22),pt(3.26,.26),.057)
    }
  }
  gable(p,0,23.81,.19,8.6,5.33)
  cross(p,0,29.4,.23,2.7)

  for(const s of sides){
    const tower=p.local(12.58*s,0,1.04)
    tower.box(stone,9.8,30.5,10,0,13.25,-5)
    tower.panel('stone',edge,0,13.56,.009,9.81,26.8,[0,0,3,7],.94)
    tower.box(granite,9.83,4.28,.392,0,.125,.087)
    for(const [y,d,h,c] of [[2.3,.81,.34,stone],[10.03,.79,.46,stone],[10.47,.817,.19,edge],[15.57,.53,.254,cream],[27.83,1,.42,cream]]){
      tower.box(c,9.76,h,d,0,y,.18)
    }
    const base=grade(12.58*s)
    arch(tower,0,base+.035,.279,3.32,7.68-base,0x765e44)
    tower.box(0x725c45,3.22,5.15-base,.095,0,(5.15+base)/2,.387)
    for(let j=0;j<9;j++)tower.box(0x574133,.046,5.15-base,.041,(j-4)*.367,(5.15+base)/2,.451)
    tower.box(edge,3.96,.24,.505,0,5.216,.417)
    arc(tower,cream,0,6.02,.474,2.062,.115)
    for(const r of [1.231,1.523])arc(tower,stone,0,11.11,.183,r,.108,true)
    for(let j=-2;j<=2;j++)arch(tower,j*1.31,13.18,.107,.772,2.01)
    for(const a of sides){
      const x=a*4.036
      tower.box(0xdfd2b9,1.153,30.45,.93,x,13.26,.206)
      tower.box(granite,1.284,4.267,1.18,x,.114,.211)
      for(const h of [2.32,9.94,10.41,27.65])tower.box(cream,1.531,.286,1.43,x,h,.201)
      for(const h of [17.11,21.76])arch(tower,a*2.518,h,.061,.345,1.628)
      tower.box(cream,.86,.962,1.54,x,9.324,.65)
      tower.rod(stone,[x,10.46,1],[x,12.001,1],.419,true)
      tower.globe(stone,x,12.155,1,.252,.322,.252)
    }
    gable(tower,0,26.83,.31,4.083,2.91)
    const belfry=tower.local(0,0,-4.664)
    bell(belfry,28.04,4.902,8.103,2)
    bell(belfry,36.08,3.744,6.33,2)
    bell(belfry,42.34,2.68,5.69,1)
    spire(belfry,0,48.03,0,2.8,8.6)
    for(const a of sides)for(const b of sides){
      const t=belfry.local(a*3.946,0,b*3.946)
      t.box(stone,1.566,4.361,1.566,0,30.441,0)
      arch(t,0,28.99,.802,.678,2.975)
      t.box(cream,1.818,.292,1.818,0,32.622,0)
      spire(t,0,32.764,0,.976,3.225)
    }

    // Low flanking wings return to the neighboring lot lines.
    const wing=p.local(21.44*s,grade(21.44*s),-1.58)
    wing.box(0xdcccb1,7.857,14,16,0,6,-8)
    wing.box(granite,7.86,2.21,.344,0,.16,.058)
    for(const y of [1.32,5.26,9.21,12.95])wing.box(cream,7.882,.269,.502,0,y,.11)
    for(const y of [1.75,5.87,9.71])for(let j=-1;j<=1;j++)arch(wing,j*2.27,y,.019,1.218,2.56,0x485051)
    wing.box(0x976148,7.9,.325,16.73,0,13.3,-7.86)
  }
  finish()
}

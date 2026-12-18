import {terraceRise} from './hayes-terrace.js'
import * as T from 'three'
import scan from './alamo-elevation.json' with {type:'json'}
import {sceneryBatch} from './scenery-mesh.js'
import {finishes} from './scenery-finishes.js'
import {gardenTree,parkBench} from './scenery-garden.js'
import {canvas} from './shapes.js'

// Local survey meters. x increases from Scott to Steiner, z from Fulton to
// Hayes. The four edges meet the backs of the sidewalks, not the road axis.
const west=11.08,east=293-9.76,north=9.76,south=210-11.08
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const mix=(a,b,t)=>a+(b-a)*t
function ease(value){
  const t=clamp(value,0,1)
  return t*t*(3-2*t)
}

export function surveyHeight(x,z){
  const u=clamp(x/3,0,97),v=clamp(z/3,0,70)
  const i=Math.min(96,Math.floor(u)),j=Math.min(69,Math.floor(v))
  const row=k=>mix(scan.ground[k][i],scan.ground[k][i+1],u-i)*.1
  return mix(row(j),row(j+1),v-j)
}

export function parkGround(road){
  const {blocks:b}=road
  const line=(first,last,n)=>n<=b[first].length?b[first].y(n):b[last].y(n-b[first].length)
  return (x,z)=>{
    const dx=Math.min(x-west,east-x),dz=Math.min(z-north,south-z),d=Math.min(dx,dz)
    const terrain=surveyHeight(x,z)
    if(d>=8)return terrain
    // At each corner both slabs extend 2.34 m beneath the grass.
    // Ease away from the higher slab, keeping the corner continuous.
    const northSouth=dx===x-west?line(3,4,z):line(7,8,z)
    const eastWest=dz===z-north?b[44].y(x):line(66,67,x)
    // Retain the surveyed high edge above Hayes on the Scott side
    // instead of flattening the lawn all the way to the lower roadway.
    if(z>south-8&&x>14&&x<135){
      const walk=eastWest+.26+terraceRise(x,-1)
      return mix(walk,terrain,ease((d-1.15)/6.85))
    }
    const high=Math.max(northSouth,eastWest)
    const street=mix(high,dx<dz?northSouth:eastWest,ease((Math.max(dx,dz)-4)/4))
    const overlap=ease((Math.abs(dx-dz)-.05)/3.9)
    return mix(mix(high,street,overlap)+.26,terrain,ease((d-3.5)/4.5))
  }
}

function grass(rand){
  const [texture,g]=canvas(512,512)
  g.fillStyle='#d8dace';g.fillRect(0,0,512,512)
  for(let i=0;i<40000;i++){
    const x=rand()*512,y=rand()*512
    g.fillStyle=i%3?'rgba(61,69,36,.28)':'rgba(252,242,204,.64)'
    g.fillRect(x,y,.65+rand()*1.5,1.8+rand()*4)
  }
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  return new T.MeshStandardMaterial({map:texture,vertexColors:true,roughness:.98,side:T.DoubleSide})
}

// Build the park once. A single indexed surface has continuous normals even
// when the nearest road changes and street chunks are evicted behind the car.
export function alamoSquare(scene,road,art){
  const group=new T.Group()
  group.name='Alamo Square · Scott to Steiner'
  group.position.x=149
  scene.add(group)
  const height=parkGround(road)
  let state=7673
  const rand=()=>{state=state*16807%2147483647;return state/2147483647}
  const {world:p,finish}=sceneryBatch(group,finishes(art,3))
  const positions=[],colors=[],uv=[],indices=[],tint=new T.Color()
  const nx=136,nz=95
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=mix(west,east,i/nx),z=mix(north,south,j/nz)
    positions.push(x,height(x,z),z);uv.push(x/6,z/6)
    const light=.94+.048*Math.cos(z*.49+x*.17)+.065*Math.cos(x*.11-z*.16)+rand()*.074
    const dry=clamp(.29+.18*Math.sin(.07*x+.19*z)+.13*Math.sin(.18*x-.087*z),0,1)
    tint.setRGB(mix(.18,.48,dry),mix(.37,.46,dry),mix(.067,.14,dry)).multiplyScalar(light)
    colors.push(tint.r,tint.g,tint.b)
    if(i<nx&&j<nz){
      const a=j*(nx+1)+i
      indices.push(a,a+nx+1,a+1,a+nx+1,a+nx+2,a+1)
    }
  }
  const ground=new T.BufferGeometry()
  for(const [name,array,size] of [['position',positions,3],['color',colors,3],['uv',uv,2]])ground.setAttribute(name,new T.Float32BufferAttribute(array,size))
  ground.setIndex(indices);ground.computeVertexNormals()
  const lawn=new T.Mesh(ground,grass(rand))
  lawn.receiveShadow=true;group.add(lawn)
  // Drape detail on the exact rendered triangles, even where a path
  // crosses an abrupt change in the elevation samples.
  function pt(x,z,dy=0){
    const u=clamp((x-west)/(east-west)*nx,0,nx),v=clamp((z-north)/(south-north)*nz,0,nz)
    const i=Math.min(nx-1,Math.floor(u)),j=Math.min(nz-1,Math.floor(v))
    const a=j*(nx+1)+i,fx=u-i,fz=v-j
    const y=k=>positions[k*3+1]
    const h=fx+fz<=1?(1-fx-fz)*y(a)+fx*y(a+1)+fz*y(a+nx+1):
      (fx+fz-1)*y(a+nx+2)+(1-fz)*y(a+1)+(1-fx)*y(a+nx+1)
    return [x,h+dy,z]
  }
  // The small stone retaining lip follows the grade. Face returns drop
  // below the sidewalk to hide small differences in road triangulation.
  function edge(x,z,dx,dz,count){
    for(let i=0;i<count;i++){
      const a=x+i*dx,b=z+i*dz,c=a+dx,d=b+dz
      p.face('stone',0xb8ac94,pt(a,b,-.68),pt(c,d,-.68),pt(c,d,.063),pt(a,b,.063))
      const f=pt(a,b,.049),g=pt(c,d,.049)
      p.rod(0xb9ac96,f,g,.102)
    }
  }
  for(const x of [west,east])edge(x,north,0,(south-north)/nz,nz)
  for(const z of [north,south])edge(west,z,(east-west)/nx,0,nx)

  // Approximate walks. Fit them to the sampled terrain, preserving an open
  // eastern lawn and the central grove. Position each small slab independently.
  const paths=[]
  function walk(points,width){
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
    const steps=Math.ceil(curve.getLength()/.84)
    let prev
    for(let i=0;i<=steps;i++){
      const {x,z}=curve.getPoint(i/steps),t=curve.getTangent(i/steps)
      const a=pt(x+t.z*width/2,z-t.x*width/2,.087),b=pt(x-t.z*width/2,z+t.x*width/2,.087)
      if(prev)p.face('ground',0xc0ac89,prev[0],prev[1],b,a,[0,0,.86,.64])
      paths.push([x,z,width/2]);prev=[a,b]
    }
  }
  walk([[west,107],[26,108],[65,89],[98,65],[129,55],[164,64],[204,90],[240,102],[265,105],[east,105]],2.45)
  walk([[17,north],[39,36],[65,89],[76,123],[87,157],[112,179],[145,193],[147,south]],2.17)
  walk([[153,north],[135,39],[129,55],[128,96],[123,143],[145,193]],2.58)
  walk([[east,192],[240,177],[210,157],[204,126],[204,90],[229,41],[262,north]],2.32)
  walk([[west,189],[46,179],[87,157]],2.1)
  for(const [x,z,a] of [[277,97,-1.57],[277,112,-1.57],[17,98,1.57],[17,114,1.57],[215,157,1.06],[233,94,1.05],[115,175,1.41]]){
    parkBench(p.local(...pt(x,z,.015),a))
  }

  for(const [x,z,h] of scan.crowns){
    if(paths.some(([u,v,r])=>(x-u)**2+(z-v)**2<(r+.28)**2))continue
    const tree=p.local(...pt(x,z))
    if(h>16)windTree(tree,h,rand)
    else gardenTree(tree,h,rand,false,(x<31||z<24)&&h>7?'w':'b')
    // Bake shade into the lawn. Separate planar quads can hang in the
    // air or disappear into this steep grade.
    const r=clamp(h*.37,3.4,7.1),light=ground.attributes.color
    const col=(x-west)*nx/(east-west),row=(z-north)*nz/(south-north)
    for(let j=Math.max(0,Math.floor(row)-4);j<=Math.min(nz,row+4);j++){
      for(let i=Math.max(0,Math.floor(col)-4);i<=Math.min(nx,col+4);i++){
        const k=j*(nx+1)+i
        const d=((positions[3*k]-x)**2+(positions[3*k+2]-z)**2)/(r*r)
        if(d<1){
          const shade=.42+.58*ease(Math.sqrt(d))
          light.setXYZ(k,light.getX(k)*shade,light.getY(k)*shade,light.getZ(k)*shade)
        }
      }
    }
  }
  // At Pierce the footpath climbs between low, spreading banks of
  // shrubs. Leave a sight line up the path from the opposite crosswalk.
  const foliage=[0x879467,0x6d853f,0x617a54,0x9ba265]
  for(const [x,z,r,h] of [[137,195,4.6,1.3],[142,196,2.91,.86],[153,195,3.84,1.41],
    [159,194,4.45,1.59],[166,195,3.46,1.09],[178,195,3.36,1.18]]){
    for(let i=0;i<79;i++){
      const a=i*2.4,d=Math.sqrt(rand()),u=x+r*d*Math.cos(a),v=z+2.26*d*Math.sin(a)
      if(paths.some(([tx,tz,w])=>(u-tx)**2+(v-tz)**2<(w+.7)**2))continue
      const tall=h*(1.39-d*.82),level=pt(u,v)[1]
      p.foliage(i%16?foliage[i%4]:0xb2838d,u,level+tall*.35,v,1.49,tall*1.72,a,rand()-.5,rand()-.5)
    }
  }
  parkBench(p.local(...pt(164,197.76,.018)))
  finish()
  return group
}

// The main stem forks below a broad, wind-shaped crown. Clusters share
// rising limbs with flattened tops and project farther inland (east).
function windTree(p,h,rand){
  const bark=0x665043,bough=0x735c4b,colors=[0x506445,0x47623e,0x688351,0x536d41]
  const trunk=h*.363,lean=h*(.025+rand()*.042)
  p.rod(bark,[0,-.45,0],[lean,trunk,0],h*.022,true)
  for(let k=0;k<5;k++){
    const a=k*2.4+.13
    p.rod(bark,[Math.cos(a)*h*.036,-.21,Math.sin(a)*h*.036],[lean*.22,h*.094,0],.221,true)
  }
  for(let i=0;i<8;i++){
    const angle=i*2.399+rand()*.4,scale=i<6?.187+rand()*.144:.094
    const u=Math.cos(angle)*h*scale,v=Math.sin(angle)*h*scale
    const crown=[u+lean*1.64,h*(i<6?.695+rand()*.141:.905),v]
    const fork=[u*.48+lean,trunk+h*(.094+rand()*.11),v*.46]
    p.rod(bark,[lean*.925,trunk*.923,0],fork,.011*h,true)
    p.rod(bough,fork,crown,.0074*h,true)
    for(let k=0;k<8;k++){
      const r=h*(.03+.092*rand()),a=k*2.4,dx=Math.cos(a)*r,dz=Math.sin(a)*r
      const x=crown[0]+dx,z=crown[2]+dz,y=crown[1]+h*(rand()*.055-.018)
      const width=h*(.174+.134*rand()),depth=h*(.115+.061*rand())
      p.foliage(colors[k%4],x,y,z,width,depth,a,rand()*.83-.3,rand()*.6-.3)
      if(k%2===0)p.foliage(colors[(k+1)%4],x,y+.029*h,z,width,width*.78,a,1.25+rand()*.6,.18)
    }
  }
}

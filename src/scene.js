import {finishes} from './scenery-finishes.js'
import {washingtonSquare} from './washington-square.js'
import {filbertChurch} from './north-beach.js'
import {stocktonBlock,replacesFront} from './stockton.js'
import {alamoSquare} from './alamo-square.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { curbZ, isRed, clamp } from './drive.js'
import {missionAlley,sidewalkWidth,streetSupports} from './network.js'
import { asset } from './asset.js'
import { std,mesh,box,pole,canvas,panel,quad } from './shapes.js'
import { metalPlate, movingPlate } from './sign-art.js'
import { architecture,detailCube } from './frontage.js'
import {buildStreetscape} from './scenery.js'
import {originalJoes} from './original-joes.js'
import {buildRestaurant,loadVenueArt} from './restaurants.js'

// The sun is the only directional shadow caster. Fade it before the edge of
// the cached map can enter the view (80 m half-width, 32 m between updates).
// Keep snapping active even if a future Three version changes this chunk.
const intensity='directionalLightShadow.shadowIntensity,'
if(T.ShaderChunk.lights_fragment_begin.includes(intensity)){
  T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(intensity,
    'directionalLightShadow.shadowIntensity * (1.0 - smoothstep(28.0, 45.0, length(geometryPosition))),')
}

function alignShadowMap(sun){
  // Keep the light's grid fixed in world space across block boundaries.
  const {camera,mapSize}=sun.shadow
  const step=(camera.right-camera.left)/mapSize.x
  const rotation=new T.Matrix4().lookAt(sun.position,sun.target.position,sun.up)
  const point=sun.target.position.clone().applyMatrix4(rotation.clone().transpose())
  point.x=Math.round(point.x/step)*step
  point.y=Math.round(point.y/step)*step
  const shift=point.applyMatrix4(rotation).sub(sun.target.position)
  sun.position.add(shift)
  sun.target.position.add(shift)
}

export function districtArtJobs(art,chapter){
  if(!chapter.art)return []
  const jobs=[chapter.art,chapter.id===5?'eve':'ridge'].filter(name=>!art[name]).map(async name=>{
    const map=await new T.TextureLoader().loadAsync(asset('/art/'+name+'.png'))
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=8
    art[name]=map
  })
  if(!art.venue)jobs.push(loadVenueArt(chapter.id).then(data=>Object.assign(art,data)))
  return jobs
}
export function baseArtJobs(textures){
  const loader=new T.TextureLoader()
  const names=['edwardian.png','marina.png','leaves.png','telegraph.png','visitor.png',
    ...['white_plaster_02','asphalt_02','asphalt_02-n','worn_asphalt','fabric_leather_01','fabric_leather_01-n','bark_platanus','brushed_concrete','concrete_pavement_02','concrete_pavement_02-n'].map(n=>n+'.jpg')]
  return names.map(async file=>{
    const t=await loader.loadAsync(asset('/art/'+file))
    if(!file.includes('-n.'))t.colorSpace=T.SRGBColorSpace
    if(file.endsWith('.jpg'))t.wrapS=t.wrapT=T.RepeatWrapping
    t.anisotropy=file==='leaves.png'?2:8
    textures[file.split('.')[0]]=t
  })
}
function batch(group,scene){
  group.updateMatrixWorld(true)
  const batches=new Map(), details=new Map()
  group.traverse(o=>{
    if(!o.isMesh)return
    if(o.geometry===detailCube){
      if(!details.has(o.material))details.set(o.material,[])
      details.get(o.material).push(o)
      return
    }
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
    g.applyMatrix4(o.matrixWorld)
    if(!batches.has(o.material))batches.set(o.material,[])
    batches.get(o.material).push(g)
  })
  // Window frames, steps and balusters reuse a single vertex buffer.
  // Batch by material within each street so offscreen blocks can be culled.
  for(const [mat,list] of details){
    const inst=new T.InstancedMesh(detailCube,mat,list.length)
    for(const [i,item] of list.entries()){
      inst.setMatrixAt(i,item.matrixWorld)
      inst.setColorAt(i,item.userData.tint)
    }
    inst.castShadow=inst.receiveShadow=true
    inst.computeBoundingSphere()
    scene.add(inst)
  }
  for(const [m,gs] of batches){
    const o=mesh(mergeGeometries(gs),m,scene);o.castShadow=o.receiveShadow=true
    if(m.transparent)o.castShadow=false
    gs.forEach(g=>g.dispose())
  }
}
function sky(scene,art,id){
  const material=new T.ShaderMaterial({
    uniforms:{land:{value:id===1?art.telegraph:id===5?art.eve:art.ridge},chapter:{value:id}},
    vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);}',
    fragmentShader:`uniform sampler2D land; uniform float chapter; varying vec3 ray;
    void main(){
      vec3 d=normalize(ray);
      float a=atan(d.z,d.x);
      float u=a*1.26+.46;
      float h=asin(d.y);
      float v=h*2.58+.431;
      vec3 photo=texture2D(land,vec2(u,v)).rgb;
      vec3 sky=mix(vec3(.97,.83,.67),vec3(.135,.39,.785),smoothstep(-.045,.32,h));
      sky=mix(sky,vec3(.035,.17,.46),smoothstep(.25,1.18,h));
      sky+=pow(max(0.,dot(d,normalize(vec3(-1.,.36,.29)))),24.)*vec3(.9,.65,.3);
      vec3 diffuse=mix(vec3(.19,.17,.145),sky,smoothstep(-.13,.025,h));
      float f=smoothstep(.0,.09,u)*(1.-smoothstep(.88,1.,u))*smoothstep(.0,.08,v)*(1.-smoothstep(.87,1.,v));
      if(chapter>1.5){
        // Keep the horizon distant and blend its atmospheric haze into
        // the scene fog. The two halves meet over the roofs behind us.
        float r=abs(fract(a*0.318309886+.164)*2.-1.);
        float elevation=h*1.63+.405;
        photo=texture2D(land,vec2(r,elevation)).rgb;
        f=smoothstep(.0,.12,elevation)*(1.-smoothstep(.57,.97,elevation));
        if(chapter>4.5){
          diffuse=mix(vec3(.042,.04,.057),vec3(.008,.016,.046),smoothstep(-.06,.34,h));
          photo=mix(photo,vec3(.041,.05,.087),.25);
        }else{
          vec3 mist=chapter>2.5?vec3(1.,.75,.57):vec3(.8,.87,.96);
          if(chapter>2.5)diffuse=mix(diffuse,vec3(1.,.58,.31),.38*(1.-smoothstep(.015,.27,h)));
          photo=mix(photo,mist,.47);
        }
      }
      gl_FragColor=vec4(mix(diffuse,photo,f),1.);
      #include <colorspace_fragment>
    }`,side:T.BackSide,depthWrite:false})
  const sky=mesh(new T.SphereGeometry(530,48,28),material,scene);sky.frustumCulled=false;sky.renderOrder=-10
}
// A single repeating track bed avoids subpixel depth fighting between
// the polished rails, flangeways, and the narrow slot for the cable grip.
function cableTrack(){
  const [map,g]=canvas(512,256)
  map.wrapS=T.RepeatWrapping
  g.scale(512/3,256/1.68)
  g.translate(0,.84)
  function band(y,w,color){
    g.fillStyle=color
    g.fillRect(0,y-w/2,3,w)
  }
  band(0,1.68,'#75716b')
  for(let i=0;i<6400;i++){
    g.fillStyle=i%2?'#2323212e':'#ddd8ca30'
    g.fillRect((i*1.319)%3,Math.sin(i*79)*.85,.016,.009)
  }
  g.fillStyle='#46433f'
  g.fillRect(0,-.84,.017,1.68)
  band(0,.155,'#4a4743')
  band(0,.107,'#a7a49c')
  band(0,.035,'#201e1d')
  for(const s of [-1,1]){
    // Inner faces 3 ft 6 in apart. The groove sits inside each rail.
    band(s*.55,.153,'#393734')
    band(s*.565,.063,'#b9b8b1')
    band(s*.55,.019,'#e0ded3')
    band(s*.513,.038,'#1f1f20')
    band(s*.832,.016,'#46433f')
  }
  return std(0xffffff,{map,roughness:.64,side:T.DoubleSide})
}

export function buildStreet(scene,d,road,art) {
  let seed=1297
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}

  const metal=std(0x52534d,{metalness:.35}),black=std(0x212225),cream=std(0xe5dac5),white=std(0xf5f0db),brick=std(0x996752)
  const pave=std(0xc6bcaf,{map:art.concrete_pavement_02,normalMap:art['concrete_pavement_02-n'],normalScale:new T.Vector2(.42,.42),side:T.DoubleSide})
  const concrete=std(0xc8c3b9,{map:art.brushed_concrete,side:T.DoubleSide}), red=std(0xe44738,{map:art.brushed_concrete,side:T.DoubleSide})
  const stripe=std(0xffc34d,{side:T.DoubleSide}),cw=std(0xefeade,{side:T.DoubleSide}),tar=std(0x514d49,{side:T.DoubleSide})
  let stopPaint
  const orangeCone=std(0xed7627)
  const colors={loading:stripe,accessible:std(0x3477d8,{side:T.DoubleSide}),passenger:cw,special:red}
  const asphalt=std(0xc5c6c9,{map:art.asphalt_02,normalMap:art['asphalt_02-n'],normalScale:new T.Vector2(.37,.37),roughness:.94,side:T.DoubleSide})
  const gutter=std(0xbdb7ae,{map:art.worn_asphalt,side:T.DoubleSide})
  const bark=std(0xab9687,{map:art.bark_platanus})
  const fronts=[art.edwardian,art.marina].map(map=>std(0xffffff,{map,roughness:.88,side:T.DoubleSide}))
  const sides=[0xc0ab97,0xe6ddd4,0x888787,0xb1ae9f,0xc39978].map(c=>std(c,{map:art.white_plaster_02}))
  const id=road.chapter.id,night=id===5
  const waverlyPaving=night?std(0xc88577,{map:art.brushed_concrete,normalMap:art['concrete_pavement_02-n'],normalScale:new T.Vector2(.18,.18),roughness:.88,side:T.DoubleSide}):null
  const track=id===1||night?cableTrack():null
  const alamo=id===3?alamoSquare(scene,road,art):null
  sky(scene,art,id)
  const chunks=new Map(),plates=new Map()
  const lamp=new T.MeshBasicMaterial({color:0xffe1a6})
  // Unit coordinates double as texture coordinates for the rounded faces.
  const plate=new T.Shape()
  plate.moveTo(.07,0);plate.lineTo(.93,0);plate.quadraticCurveTo(1,0,1,.06)
  plate.lineTo(1,.94);plate.quadraticCurveTo(1,1,.93,1)
  plate.lineTo(.07,1);plate.quadraticCurveTo(0,1,0,.94)
  plate.lineTo(0,.06);plate.quadraticCurveTo(0,0,.07,0)
  const galvanized=std(0xaaaead,{metalness:.48,roughness:.53})
  const leafMats=[0x83a074,0x90ad70,0xb8c797].map(color=>std(color,{map:art.leaves,alphaTest:.49,side:T.DoubleSide,roughness:1}))
  const fronts3D=architecture(art,fronts,leafMats)
  function buildBlock(block){
    const {lo,hi,length,y,index,legacy}=block
    seed=1297+index*113
    const chunk=new T.Group()
    chunk.name=block.label+' '+index
    const dinner=legacy&&block.name==='Union'&&block.x+length===road.destination.corner.x
    const church=legacy&&index===17&&block.name==='Filbert'
    if(church)filbertChurch(chunk,block,finishes(art,id))
    const stockton=legacy&&[7,8,9,14,19].includes(index)
    if(stockton)stocktonBlock(chunk,road,block,finishes(art,id))
    const parkSide=legacy&&block.x===294&&(block.name==='Union'||block.name==='Filbert')
    const eastPark=block.name==='Stockton'&&block.z<0
    const eastDoor=block.name==='Stockton'&&block.z===0
    const group=new T.Group()
    group.position.set(block.x,0,block.z);group.rotation.y=-block.angle
    const curbZones=side=>block.sides.find(k=>k.side===side).zones
    // Pavement follows a continuous cubic elevation profile, with separate curb geometry.
    function strip(a,b,l,r,m,h=.001,repeat=3){
      for(let i=a;i<b-.001;i+=1.5){
        const j=Math.min(b,i+1.5),p=(x,z)=>[x,y(x)+h,z]
        const uv=m===track?[i/repeat,0,j/repeat,1]:[i/repeat,-r/repeat,j/repeat,-l/repeat]
        quad(group,m,p(i,r),p(j,r),p(j,l),p(i,l),uv)
      }
    }
    const livingAlley=id===3&&block.name==='Linden'&&index===78
    const serviceLane=missionAlley(block)
    const waverly=block.name==='Waverly'
    if(waverly){
      // Both blocks got colored concrete, ornamental lamps and buried
      // utilities in the Waverly Place streetscape reconstruction.
      strip(lo,hi,curbZ(-1),curbZ(1),waverlyPaving,0,3.18)
      for(let x=lo+3.18;x<hi-.02;x+=3.18)strip(x,x+.021,-7.42,6.1,tar,.006)
    }else if(serviceLane){
      // Shared concrete drive and scored aprons. Keep the outer strips
      // flush so an oncoming car can pass on the existing driving line.
      strip(lo,hi,-3.53,2.55,concrete,0,3.4)
      for(const [l,r] of [[curbZ(-1),-3.53],[2.55,curbZ(1)]]){
        strip(lo,hi,l,r,gutter,0,3.75)
        for(let x=lo+3.9;x<hi-.04;x+=3.9)strip(x,x+.031,l,r,tar,.009)
      }
    }else if(livingAlley){
      // Linden transitions from blacktop to a shared concrete surface
      // at the eastern end. Keep the curb paint and collision line legible.
      strip(lo,81,curbZ(-1),curbZ(1),asphalt,0,4.65)
      strip(81,hi,curbZ(-1),curbZ(1),pave,0,3.8)
      for(let x=81;x<hi-2;x+=3.22)strip(x,x+.026,-7.42,6.1,tar,.006)
    }else strip(lo,hi,curbZ(-1),curbZ(1),asphalt,0,4.65)
    for(const walk of block.walks){
      const cross=walk.x0<length/2?block.fromStreet:block.toStreet
      const school=id===2&&(block.name==='23rd'&&['Fair Oaks','Guerrero'].includes(cross)||
        cross==='23rd'&&['Fair Oaks','Guerrero'].includes(block.name))||
        id===3&&(block.name==='Hayes'&&['Scott','Pierce','Steiner'].includes(cross)||
          cross==='Hayes'&&['Scott','Pierce','Steiner'].includes(block.name))
      for(let z=-6.95;z<5.9;z+=1.5)strip(walk.x0,walk.x1,z,z+.69,school?stripe:cw,.012)
    }
    const alley=serviceLane||['Valparaiso','Roach','Linden','Moulton','Waverly','Spofford'].includes(block.name)
    const california=night&&block.name==='California'
    const cable=california||id===1&&block.name==='Mason'&&[5,6,44,45].includes(index)
    if(cable)for(const z of [-2.19,.97]){
      // Split at the same grade transitions as the asphalt.
      for(const [a,b] of [[0,lo],[lo,hi],[hi,length]])strip(a,b,z-.84,z+.84,track,.02)
      if(california&&index===67)strip(length,length+147,z-.84,z+.84,track,.02)
    }
    if((!block.oneWay&&!alley)||block.oneWayEnd){
      const start=block.oneWayEnd??12
      for(const z of [-.48,-.74])strip(start,length-12,z,z+.098,stripe,.012)
      for(let i=start+3;i<length-12;i+=5.9)box(group,cream,.096,.02,.09,i,y(i)+.021,-.565)
    }
    if(block.oneWayEnd){
      // The westbound arrows continue past the last garage exit.
      for(const x of [23,block.oneWayEnd-7]){
        const at=(u,v)=>[x+u,y(x+u)+.018,-2.45+v]
        strip(x,x+2.48,-2.61,-2.29,cw,.018)
        quad(group,cw,at(0,.77),at(0,-.77),at(-1.55,-.025),at(-1.55,.025))
      }
    }
    if(id===4&&block.name==='Moulton'||id===3&&[6,66,67].includes(index)){
      // At Moulton and the T facing the park on Pierce, orient
      // the pavement stencil in the travel direction on the local grade.
      if(!stopPaint){
        const [map,g]=canvas(512,256)
        g.fillStyle='#efeade'
        g.textAlign='center'
        g.font='900 297px Arial'
        g.fillText('STOP',256,234,495)
        stopPaint=std(0xffffff,{map,alphaTest:.52})
      }
      for(const {dir,offset} of block.lanes){
        const cross=dir===1?block.toStreet:block.fromStreet
        const stop=id===4?['Fillmore','Webster'].includes(cross):
          block.name==='Pierce'?cross==='Hayes':cross==='Pierce'
        if(!stop)continue
        const limit=dir===1?hi-3:lo+3
        const at=(u,v)=>{
          const x=limit-dir*u
          return [x,y(x)+.018,dir*(offset+v)]
        }
        quad(group,cw,at(.2,-1.73),at(.2,1.73),at(0,1.73),at(0,-1.73))
        quad(group,stopPaint,at(3.524,-1.322),at(3.524,1.322),at(1,1.322),at(1,-1.322))
      }
    }
    for(const {side,z,zones} of block.sides){
      for(const zone of zones){
        const {x0:a,x1:b,kind}=zone
        const top=(kind==='driveway'||kind==='ramp')?.034:.158
        const m=colors[kind]||(isRed(kind)?red:concrete)
        strip(a,b,z-side*.31,z+.02*side,gutter,.007,2.1)
        strip(a,b,z,z+side*.19,m,top,1.7)
        // Short white bay marks distinguish the ends of a signed space
        // where the neighboring curb is also unpainted.
        if(kind==='evening')for(const x of [a,b]){
          strip(x-.045,x+.045,z-side*.08,z-side*.78,cw,.016)
          strip(x-.045,x+.045,z-side*1.92,z-side*2.35,cw,.016)
        }
        // Beside Alamo Square the sidewalks descend on both axes.
        // Stop each slab at its building line and close the exposed step
        // so it cannot project through a garage, hydrant or street sign.
        const hillside=id===3&&(index===6||index===8&&side===-1||
          (index===66||index===67)&&side===1||index===68&&side===-1)
        const outside=z+side*(hillside?sidewalkWidth:6)
        strip(a,b,z+side*1.42,outside,pave,.1585,3.7)
        if(hillside)for(let i=a;i<b-.001;i+=1.5){
          const j=Math.min(i+1.5,b)
          quad(group,concrete,[i,y(i)-.31,outside],[j,y(j)-.31,outside],
            [j,y(j)+.1585,outside],[i,y(i)+.1585,outside],[i,.1,j,.47])
        }
        for(let i=a;i<b-.001;i+=.85){
          const j=Math.min(i+.85,b)
          quad(group,m,[i,y(i),z],[j,y(j),z],[j,y(j)+top,z],[i,y(i)+top,z],[i,.3,j,.45])
          quad(group,pave,[i,y(i)+top,z+side*.19],[j,y(j)+top,z+side*.19],[j,y(j)+.1585,z+side*1.42],[i,y(i)+.1585,z+side*1.42],[i/3.7,(z+.19*side)/3.7,j/3.7,(z+1.42*side)/3.7])
        }
        if(kind==='ramp'){
          // A yellow tactile strip distinguishes a corner ramp from a garage cut.
          const p=(x,r)=>[x,y(x)+.04+(r-.19)*.101,z+side*r]
          quad(group,stripe,p(a+.06,.24),p(b-.06,.24),p(b-.06,.88),p(a+.06,.88))
        }
        if(kind==='driveway'){
          // Continue the actual cut through the sidewalk. The dark joints let
          // a driver line up a bumper with the apron even in the mirror.
          strip(a,b,z+side*1.42,z+side*5.1,concrete,.166,2.3)
          for(const x of [a,b]){
            box(group,concrete,.032,.139,1.48,x,y(x)+.084,z+side*.73)
            strip(x-.026,x+.026,z+side*1.4,z+side*5.1,tar,.176)
          }
        }
      }
    }
    for(let i=0;i<(legacy?44:12);i++){
      let x=lo+rand()*(hi-lo-3),z=rand()*11-6
      for(let j=0;j<7;j++){
        const nx=x+.35*rand(),nz=z+(rand()-.49)*.35
        pole(group,tar,[x,y(x)+.004,z],[nx,y(nx)+.004,nz],.004+rand()*.008,.009,4)
        x=nx;z=nz
      }
    }
    // Each wall folds in 3D along its photographed projecting window stack.
    const order=[5,2,7,0,4,1,6,3,7,2,4,0,5,3,6,1]
    let f=index*5
    function house(a,b,z,side,H,depth,far=false){
      const w=b-a-.025,x=(a+b)/2,ground=y(x)+.14,style=order[f++%order.length],family=style>>2,slot=style%4
      const wall=sides[f%sides.length]
      const p=new T.Group();group.add(p);p.position.set(x,ground,z);p.rotation.y=side>0?Math.PI:0
      const cuts=family?[0,441,889,1328,1774]:[0,441,885,1328,1774]
      const u=r=>(cuts[slot]+2+r*(cuts[slot+1]-cuts[slot]-4))/1774
      const skirt=r=>y(x-side*w*(r-.5))+.14-ground
      const garage=x-side*w*.14
      const apron=curbZones(side).find(k=>k.kind==='driveway'&&k.x0<garage+w*.22&&k.x1>garage-w*.22)
      fronts3D.house(p,{w,H,depth,skirt,style,u,far,wall,seed:f+index*17,
        garage:apron?side*(x-(apron.x0+apron.x1)/2):null})
    }
    if(legacy){
    if(!index){
    for(const b of d.buildings){
      const split=Math.max(1,Math.round((b.x1-b.x0)/8.8)),width=(b.x1-b.x0)/split
      for(let i=0;i<split;i++){
        const x=b.x0+i*width,z=b.side*Math.max(Math.abs(b.z),Math.abs(curbZ(b.side))+3.04)
        house(x,x+width,z,b.side,b.height,b.depth)
      }
    }
    for(const [a,b,z] of [[72,82,12.8],[92,96.7,11.9],[86,93.1,-16]])house(a,b,z,Math.sign(z),10.85,11)
    }else{
      // Use the measured curb cuts to choose which fronts have ground-floor garages.
      for(const side of [-1,1]){
        const start=block.vertical?10.65:10,finish=length-(block.vertical?11.94:10)
        const count=Math.round((finish-start)/8.4),width=(finish-start)/count
        for(let i=0;i<count;i++){
          const a=start+i*width
          if(replacesFront(index,side,i,count))continue
          if(church&&side===-1&&i>=4&&i<10)continue
          if(parkSide&&side===(dinner?-1:1)||eastPark&&side===1)continue
          if(eastDoor&&side===1&&i<2)continue
          // Leave the corner to the cross-street frontage. Extending the
          // party wall past it hides the entire first house on the return.
          const l=!block.vertical&&i===0?12.76:a
          const r=!block.vertical&&i===count-1?length-11.48:a+width
          house(l,r,curbZ(side)+side*(3.6+rand()*.8),side,10.4+rand()*4.5,10+rand()*4)
        }
      }
    }
    // Southwest of Union & Stockton. Align the corner canopy with the
    // same point used by the GPS and the estimate on the dinner receipt.
    if(dinner){
      const {door,height}=road.destination
      const base=block.y(length)+.16
      const facade=new T.Group()
      group.add(facade);facade.position.set(door.x-block.x,base,door.z);facade.rotation.y=Math.PI
      originalJoes(facade,height,art,cream,leafMats)
      const bronze=std(0x836239),glass=std(0x263138,{metalness:.46,roughness:.2})
      const warm=new T.MeshBasicMaterial({color:0xffd694})
      // Leave the ground floor open behind the glass. The banquettes,
      // pendants and back bar move independently in a passing driver's view.
      const leather=std(0x852f23,{roughness:.52}),walnut=std(0x49271c)
      const lamp=std(0xffcf87,{emissive:0xffa241,emissiveIntensity:.63})
      const linen=std(0xe9d8b8,{map:art.fabric_leather_01,emissive:0x442b1a})
      box(facade,walnut,18.2,.24,7.51,8,-.075,-2.65)
      box(facade,walnut,18.2,3.42,.32,8,1.48,-6.26)
      box(facade,walnut,.27,3.42,7.28,16.98,1.48,-2.65)
      const [litWall,ctx]=canvas(1024,256)
      const glow=ctx.createRadialGradient(514,102,6,514,102,388)
      glow.addColorStop(0,'#ffc27a');glow.addColorStop(.35,'#b66836');glow.addColorStop(1,'#412619')
      ctx.fillStyle=glow;ctx.fillRect(0,0,1024,256)
      const plaster=new T.MeshBasicMaterial({map:litWall})
      for(let j=0;j<6;j++){
        const x=.51+j*3
        panel(facade,plaster,2.9,1.95,x,1.99,-6.07)
        for(const u of [-.87,.87]){
          box(facade,walnut,.64,.83,.069,x+u,1.92,-5.99)
          box(facade,cream,.52,.68,.02,x+u,1.92,-5.949)
          box(facade,glass,.396,.472,.019,x+u,1.92,-5.93)
        }
        box(facade,bronze,.08,.42,.18,x,2,-5.91)
        box(facade,warm,.195,.265,.22,x,2.21,-5.79)
      }
      box(facade,leather,17.6,1.08,.26,8,.56,-5.77)
      box(facade,walnut,18,.22,.93,8,.95,-4.48)
      for(let i=0;i<8;i++){
        const x=2.08+i*1.96
        box(facade,leather,.32,1.16,1.48,x-.91,.59,-.04)
        for(let j=0;j<5;j++)box(facade,leather,.37,.49,.237,x-.91,.941,-.578+.265*j)
        box(facade,linen,.93,.116,1.13,x,.85,-.05)
        for(const dx of [-.245,.245]){
          mesh(new T.CylinderGeometry(.16,.105,.034,12),cream,facade,x+dx,.925,-.035)
          pole(facade,bronze,[x+dx,.91,.29],[x+dx,1.03,.29],.013)
          pole(facade,cream,[x+dx,1.025,.29],[x+dx,1.12,.29],.043,.053)
        }
        pole(facade,bronze,[x,3.16,-.06],[x,1.966,-.06],.017)
        mesh(new T.CylinderGeometry(.146,.287,.275,16),lamp,facade,x,1.891,-.06)
        mesh(new T.SphereGeometry(.102,10,7),warm,facade,x,1.78,-.06)
      }
      // Continue the dining room up Stockton behind the second row of bays.
      box(facade,walnut,18.2,.28,9.63,8,-.085,-11.08)
      box(facade,walnut,18.2,3.38,.21,8,1.58,-15.82)
      box(facade,walnut,.22,3.4,9.65,5.01,1.58,-11.08)
      for(let j=0;j<3;j++){
        const z=-7.85-3.08*j
        panel(facade,plaster,2.96,2.64,4.88,1.64,z).rotation.y=-Math.PI/2
        box(facade,leather,1.47,1.08,.39,-.1,.52,z-.93)
        box(facade,linen,1.1,.15,.88,-.1,.87,z)
        pole(facade,bronze,[0,3.16,z],[0,2.1,z],.017)
        mesh(new T.CylinderGeometry(.146,.287,.275,16),lamp,facade,0,1.965,z)
      }
    }
    }else{
      for(const side of [-1,1])buildStreetscape(chunk,road,block,side,art)
      const site=road.destination
      if(index===site.block){
        const lot=new T.Group()
        chunk.add(lot)
        lot.position.set(site.lot.x,y(site.at)+.16,site.lot.z)
        lot.rotation.y=-block.angle+(site.side===1?Math.PI:0)
        buildRestaurant(lot,id,site.width,site.height,art,x=>y(site.at-site.side*x)-y(site.at))
      }
    }
    function tree(x,z,height,detail=true){
      const base=y(x)+.16
      box(group,tar,1.08,.042,1,x,base,z)
      const h=height*.44
      pole(group,bark,[x,base,z],[x+.09,base+h,z-.1],.18,.106)
      for(let i=0;i<6;i++){
        const angle=i*2.4,r=height*(.16+rand()*.14)
        const tip=[x+Math.cos(angle)*r,base+h+height*(.13+rand()*.22),z+Math.sin(angle)*r]
        pole(group,bark,[x+.07,base+h*(.68+rand()*.28),z-.08],tip,.077,.024)
        for(let j=0;j<(detail?26:6);j++){
          let radius=height*(detail?.226:.29),a=rand()*6.28
          const size=radius*(1.15+.5*rand())
          const clump=panel(group,leafMats[j%3],size,size,tip[0]+Math.sin(a)*radius*rand(),tip[1]+(rand()-.392)*1.36,tip[2]+Math.cos(a)*radius*rand())
          clump.rotation.set(rand()*1.4-.72,a,rand()*1.8-.9)
        }
      }
    }
    // Keep the staged tree wells and utility poles off the lowered cuts.
    if(legacy){
    if(!index)for(const t of d.trees){
      const side=Math.sign(t.z)
      const x=t.x===60.17?58.55:t.x===85.06?84.65:t.x
      tree(x,curbZ(side)+side*.83,t.z<0?6.9:5.35)
    }
    else for(const side of [-1,1])for(const k of curbZones(side)){
      if(stockton&&(index===9||side===-1))continue
      if(church&&side===-1&&k.x1>52&&k.x0<83)continue
      if(dinner&&side===1&&k.x1>103||eastDoor&&side===1&&k.x0<20)continue
      if(k.kind==='permit'&&k.x1-k.x0>6&&rand()<.69)tree((k.x0+k.x1)/2,curbZ(side)+side*.87,5+rand()*2,false)
    }
    if(dinner){
      // Washington Square, bounded by Union, Stockton, Filbert and the
      // closed diagonal stretch of Columbus. Interpolate the corner grades.
      const grass=std(0x829554,{map:art.white_plaster_02,side:T.DoubleSide})
      const dirt=std(0xdac9ae,{map:art.brushed_concrete,side:T.DoubleSide})
      const h=(x,z)=>{
        const t=clamp((x-7.42)/133.48,0,1),u=clamp((-z-7.42)/91.48,0,1)
        return y(x)*(1-u)+(-29.645+6.974*t)*u+.14
      }
      const pt=(x,z,lift=0)=>[x,h(x,z)+lift,z]
      const verts=(a,b,c,d,m)=>quad(group,m,a,b,c,d,[0,0,2,2])
      for(let i=0;i<13;i++)for(let j=0;j<9;j++){
        const x=1+10.8*i,z=-9-j*10
        verts(pt(x,z),pt(x+10.8,z),pt(x+10.8,z-10),pt(x,z-10),x>62+z*.84?grass:pave)
      }
      for(const [a,b,c,d,w,m] of [[56,-8,-23,-99,12,asphalt],[63,-9,138,-98,3.4,dirt],[16,-96,138,-10,3.4,dirt]]){
        for(let i=0;i<16;i++){
          const x=a+(c-a)*i/16,z=b+(d-b)*i/16,dx=(c-a)/16,dz=(d-b)/16
          verts(pt(x-w,z,.115),pt(x+w,z,.115),pt(x+dx+w,z+dz,.115),pt(x+dx-w,z+dz,.115),m)
        }
      }
      washingtonSquare(chunk,block,art,h)
      // A street fair at the Powell approaches keeps the playable road
      // graph out of the plaza. The return loop goes by Stockton.
      for(const z of [-11,-95]){
        const byUnion=z===-11
        const base=byUnion?y(0):-29.645
        box(group,orangeCone,13,.34,.26,0,base+.7,z)
        for(let j=-2;j<=2;j++)box(group,white,.22,1.04,.23,j*2.98,base+.52,z)
        for(let i=0;i<4;i++){
          const xx=-4.65+i*3.1,zz=z+(byUnion?-5:5)
          mesh(new T.ConeGeometry(2.19,1.25,4),i%2?red:white,group,xx,base+2.93,zz).rotation.y=Math.PI/4
          box(group,cream,2.9,1,1.7,xx,base+.52,zz)
          for(const v of [-1,1])pole(group,black,[xx+v*1.46,base,zz],[xx+v*1.46,base+2.36,zz],.035)
        }
      }
      // Continue the closed Columbus arm behind the Union barricade.
      // Cover the space under both angled returns all the way to the
      // back of the block. The old rectangular strip left open sky here.
      strip(11,102,8,51,asphalt,.01,4.65)
      for(let i=0;i<7;i++)house(30+i*10,40+i*10,43,1,11+i%3,9,true)
      for(const z of [-10,10]){
        box(group,orangeCone,14,.28,.22,56,y(56)+.71,z)
        for(const i of [-6,-3,0,3,6])box(group,white,.19,1,.2,56+i,y(56)+.5,z)
      }
    }
    }
    // Timber poles, paired trolley wires and hanging cross spans.
    function wire(a,b,slack,r=.011){
      let last=a
      for(let k=1;k<=12;k++){
        const t=k/12,pt=a.map((q,i)=>q+(b[i]-q)*t-(i===1?4*t*(1-t)*slack:0))
        pole(group,black,last,pt,r,r,5);last=pt
      }
    }
    const {entry,anchors}=streetSupports(block,road.destination)
    for(const span of anchors){
      for(const [x,,z] of span){
        if(waverly){
          const base=y(x)
          for(const [a,b,r,t,m] of [[0,.28,.226,.189,black],[.28,.96,.17,.13,metal],[.96,5.24,.094,.068,black],
            [5.24,5.42,.1,.27,metal],[5.42,5.93,.218,.272,lamp],[5.93,6.12,.39,.11,black],[6.12,6.31,.067,.017,metal]]){
            pole(group,m,[x,base+a,z],[x,base+b,z],r,t,8)
          }
          for(const s of [-1,1])for(const k of [-1,1])
            pole(group,black,[x+s*.151,base+5.39,z+k*.151],[x+s*.19,base+5.96,z+k*.19],.022,.022,5)
          continue
        }
        pole(group,metal,[x,y(x),z],[x,y(x)+8.9,z],.113,.075)
        for(const h of [.28,.34,5.71,6.54,8.64])pole(group,black,[x,y(x)+h,z],[x,y(x)+h+.048,z],.119,.119)
        if(z<0){
          pole(group,metal,[x,y(x)+8.2,z],[x,y(x)+8.8,z+2.55],.044)
          box(group,metal,.43,.15,.8,x,y(x)+8.74,z+2.6)
          box(group,night?lamp:white,.35,.069,.65,x,y(x)+8.65,z+2.64)
        }
      }
      if(!alley&&!cable)wire(span[0],span[1],.47)
    }
    // Terminate at a support, or meet the next span over a through street.
    const overhead=alley||cable?[]:[-3.05,-2.47,1.38,1.96]
    if(!waverly)overhead.push(curbZ(-1)-.54)
    for(const z of overhead){
      const high=z< -6,h=high?8.59:6.16
      const along=anchors.map(([a,b])=>{
        const t=(z-a[2])/(b[2]-a[2])
        return [a[0]+t*(b[0]-a[0]),high?a[1]+2.04:a[1]+t*(b[1]-a[1])-4*t*(1-t)*.47,z]
      })
      if(block.lanes[1].continues)along.unshift([0,y(0)+h,z])
      if(block.lanes[0].continues)along.push([length,y(length)+h,z])
      for(let i=1;i<along.length;i++)wire(along[i-1],along[i],high?.58:.15,high?.021:.015)
    }
    function placard(x,z,h,w,height,t,angle){
      const p=new T.Group();p.position.set(x,y(x)+h,z);p.rotation.y=angle;group.add(p)
      box(p,metal,w+.011,height+.011,.02)
      panel(p,t.isMaterial?t:std(0xffffff,{map:t}),w,height,0,0,.014)
    }
    for(const sign of block.signs){
      const {at:x,offset:z,base,width,panelHeight,pitch,angle,boards}=sign
      const mount=new T.Group()
      mount.position.set(x,y(x),z);mount.rotation.y=angle;group.add(mount)
      const right=sign.stack?width/2+.069:0
      const top=base+sign.size/2-.04
      pole(mount,galvanized,[right,0,-.066],[right,top,-.066],.041,.041,12)
      pole(mount,galvanized,[right,top,-.066],[right,top+.04,-.066],.048,.023,12)
      if(sign.kind==='moving'){
        placard(x,z,base,width,panelHeight,movingPlate(sign),angle)
      }
      boards.forEach((board,i)=>{
        if(!plates.has(board)){
          const map=metalPlate(board)
          const reflect=night?{emissive:0xffffff,emissiveIntensity:.52,emissiveMap:map}:{}
          plates.set(board,std(0xffffff,{map,...reflect}))
        }
        const mid=base+((boards.length-1)/2-i)*pitch
        const backing=new T.ExtrudeGeometry(plate,{depth:.013,bevelEnabled:false,curveSegments:4})
        mesh(backing,metal,mount,-width/2,mid-panelHeight/2,-.012).scale.set(width,panelHeight,1)
        mesh(new T.ShapeGeometry(plate,4),plates.get(board),mount,-width/2,mid-panelHeight/2,.003).scale.set(width,panelHeight,1)
        if(sign.stack)for(const h of [mid-.19,mid+.19]){
          box(mount,galvanized,.12,.022,.032,right-.055,h,-.023)
          pole(mount,metal,[right,h-.02,-.066],[right,h+.02,-.066],.049,.049,12)
        }
      })
    }
    const stopBoard=(x,z,label,dir)=>{
      const [t,g]=canvas(768,200);g.fillStyle='#f5f3e5';g.fillRect(0,0,768,200);g.fillStyle='#242723';g.font='bold 136px Arial';g.textAlign='center';g.fillText(label,384,150,740)
      placard(x+dir*.14,z,3.84,1.57,.401,t,dir*1.57)
    }
    for(const [i,site] of [[0,anchors[0]?.[0]],[1,anchors.at(-1)?.[1]]]){
      const node=block.lanes[i].from
      const other=road.blocks.find(b=>b.vertical!==block.vertical&&b.lanes.some(k=>k.from.x===node.x&&k.from.z===node.z))
      if(other&&site)stopBoard(site[0],site[2],other.name.toUpperCase(),i?-1:1)
    }
    if(block.oneWay&&entry!=null){
      // No entry at the approach opposite the permitted direction.
      const [map,g]=canvas(256,256)
      g.fillStyle='#be2316';g.fillRect(0,0,256,256);g.fillStyle='white';g.fillRect(16,114,224,28)
      g.textAlign='center';g.font='bold 50px Arial'
      g.fillText('DO NOT',128,88);g.fillText('ENTER',128,199)
      const x=entry,z=block.oneWay===1?-7.94:6.62
      pole(group,metal,[x,y(x),z],[x,y(x)+2.72,z],.045)
      placard(x+block.oneWay*.065,z,2.3,.92,.92,map,block.oneWay*Math.PI/2)
    }
    if(parkSide){
      const dir=dinner?-1:1
      strip(-6.1,7.42,dir*(dinner?7.42:6.1),dir*14,asphalt,0,4.65)
    }
    // Horizontal streets own the flat junction squares. Extend only the
    // closed arms past them, so barriers never span a usable turning path.
    if(!block.vertical){
      if(!block.lanes[1].continues)strip(-6.1,lo,-7.42,6.1,asphalt,0,4.65)
      strip(hi,length+7.42,-7.42,6.1,asphalt,0,4.65)
    }
    for(const lane of block.lanes){
      if(lane.continues)continue
      const {dir,endCurb}=lane
      if(endCurb){
        const {edge,back}=endCurb,top=y(edge)+.158
        const band=(a,b,m,h)=>strip(Math.min(a,b),Math.max(a,b),-7.42,6.1,m,h,3.7)
        band(edge-dir*.31,edge,gutter,.007)
        quad(group,concrete,[edge,y(edge),-7.42],[edge,y(edge),6.1],
          [edge,top,6.1],[edge,top,-7.42],[0,0,6,.08])
        band(edge,edge+dir*.19,concrete,.158)
        band(edge+dir*.19,back,pave,.1585)
        // At the elbow, fill the corner between the perpendicular walks.
        if(block.name==='Roach'&&dir===1)strip(edge,back,-7.42-sidewalkWidth,-7.42,pave,.1585,3.7)
        continue
      }
      const x=dir===1?length+10.6:-10.6
      const edge=dir===1?length+(block.vertical?6.10:7.42):-(block.vertical?7.42:6.1)
      const outer=block.vertical?(dir>0?lane.to.z===road.zs.at(-1):lane.to.z===road.zs[0]):
        (dir>0?lane.to.x===road.xs.at(-1):lane.to.x===road.xs[0])
      const grantCorner=night&&dir===1&&(index===31||index===67)
      const end=grantCorner?length+147:x+dir*(outer?73:2)
      strip(Math.min(edge,end),Math.max(edge,end),-7.42,6.1,asphalt,0,4.65)
      for(const side of [-1,1]){
        const z=curbZ(side)
        // California owns the overlap of the two corner sidewalks.
        const start=grantCorner&&index===31&&side===-1?edge+7:edge
        strip(Math.min(start,end),Math.max(start,end),z,z+side*7,pave,.15,3.7)
        // Close the vertical curb past the barricades. A low camera
        // otherwise sees the horizon under these raised sidewalks.
        quad(group,concrete,[edge,y(edge)-.02,z],[end,y(end)-.02,z],
          [end,y(end)+.15,z],[edge,y(edge)+.15,z],[0,0,Math.abs(end-edge)/3.7,.05])
        if(grantCorner||!outer)continue
        // Leave the corner lot to the cross street. Otherwise the first
        // background house pushes its bay windows through the side wall.
        for(let j=0;j<6;j++){
          if(id===3&&dir===-1&&(index===3&&j<2||index===7&&side===1&&j===0))continue
          const a=x+dir*(14+j*9)
          house(Math.min(a,a+dir*9),Math.max(a,a+dir*9),z+side*4.4,side,10+rand()*5,10,true)
        }
        if(!(id===3&&index===3&&dir===-1&&side===-1))tree(x+dir*9,z+side*.75,6,false)
      }
      const orange=std(0xe47726)
      for(const z of [-5,-1.2,2.6]){
        for(const d of [-1,1]){
          box(group,metal,.088,1.15,.084,x,y(x)+.56,z+1.45*d)
          box(group,black,.84,.105,.22,x,y(x)+.05,z+1.45*d)
        }
        for(const h of [.48,1.04]){
          box(group,white,.1,.255,3.5,x,y(x)+h,z)
          for(let j=-4;j<=4;j++)box(group,orange,.108,.253,.222,x,y(x)+h,z+j*.387).rotation.x=.37
        }
      }
      const [t,g]=canvas(720,382);g.fillStyle='#edece3';g.fillRect(0,0,720,382);g.lineWidth=12;g.strokeRect(13,13,694,356)
      g.fillStyle='#191916';g.font='900 124px Arial';g.textAlign='center'
      g.fillText('DETOUR',360,150,650)
      const turns=lane.options.map(o=>o.turn)
      g.fillText(turns.length===2?'←   →':turns[0]===1?'→':'←',360,307)
      placard(x-.1*dir,dir*1.85,1.68,1.89,1,t,-dir*1.57)
    }
    batch(group,chunk)
    scene.add(chunk);chunks.set(block,chunk)
    return chunk
  }
  scene.fog=new T.FogExp2(night?0x242b41:id===2?0xe5f0fb:0xffe9d3,night?.009:.0069)
  scene.add(new T.HemisphereLight(night?0x9bbdf8:0xf6f7ff,night?0xc09374:0xe9cbae,night?.92:1.72))
  const sun=new T.DirectionalLight(night?0x98baff:id===2?0xfff2d4:0xffd49c,night?.62:id===2?3.65:3.12)
  if(night){
    const glow=new T.PointLight(0xff9144,34,17,1.65)
    const {door,at,block}=road.destination
    glow.position.set(door.x-2,road.blocks[block].y(at)+3.5,door.z)
    scene.add(glow)
  }
  sun.position.set(-21,45,28);sun.target.position.set(67,-6,0)
  sun.castShadow=true;sun.shadow.mapSize.set(4096,4096)
  Object.assign(sun.shadow.camera,{left:-80,right:80,bottom:-80,top:80,near:1,far:233})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00009;sun.shadow.normalBias=.021;sun.shadow.radius=2
  scene.add(sun,sun.target)
  function visible(q,pending){
    if(alamo)alamo.visible=Math.hypot(q.x-clamp(q.x,149,442),q.z-clamp(q.z,0,210))<165
    let dirty=false
    for(const block of road.blocks){
      const {x,z}=block.local(q),along=Math.abs(x-clamp(x,0,block.length))
      const distance=Math.hypot(z,along)
      let chunk=chunks.get(block)
      // Keep already visible blocks through small reversals at the edge
      // of the draw distance. Extend long views down the current street.
      const margin=chunk?.visible?15:0
      // Corner buildings belong to the crossing block, so load both
      // sides of an upcoming intersection before the close detail radius.
      const atCorner=Math.min(Math.abs(x),Math.abs(x-block.length))<18+margin
      const visible=Math.abs(z)<45+margin&&along<205+margin||distance<110+margin||
        atCorner&&distance<175+margin||
        // The tall apartments are visible over the crest of Hayes
        // long before the low houses on the same block.
        (id===3&&(block.index===6||block.index===8)&&distance<219+margin)||
        (id===3&&(block.index===43||block.index===44)&&distance<190+margin)||
        (id===5&&(block.index===31||block.index===67)&&distance<199+margin)||
        (id===1&&block.index===17&&distance<186+margin)||
        (id===2&&(block.index===106&&distance<216+margin||block.index===104&&distance<180+margin))
      if(visible&&!chunk){
        dirty=true
        if(pending){pending.push(block);continue}
        chunk=buildBlock(block)
      }
      if(!chunk)continue
      chunk.visible=visible
      // Discard distant per-block buffers. Shared finishes and the
      // instanced unit geometries stay alive for the next block.
      if(!visible&&distance>230&&block.index!==road.destination.block){
        chunk.traverse(o=>{
          if(o.isInstancedMesh)o.dispose()
          else if(o.isMesh)o.geometry.dispose()
        })
        scene.remove(chunk)
        chunks.delete(block)
      }
    }
    // Update the cached shadows only as the car moves into another area.
    if(dirty||Math.hypot(q.x-sun.target.position.x,q.z-sun.target.position.z)>32){
      const h=road.y(q.x,q.z)
      sun.target.position.set(q.x,h,q.z)
      sun.position.set(q.x+(id===2?48:-88),h+(id===2?95:id===4?36:51),q.z+28)
      alignShadowMap(sun)
      sun.shadow.needsUpdate=true
      return true
    }
  }
  // Use the same culling rules for the first frame and the running game.
  // Yield between batches so building a district doesn't freeze the loader.
  visible.prepare=async(q,report)=>{
    const pending=[]
    const dirty=visible(q,pending)
    let since=performance.now()
    report(0,pending.length)
    for(const [i,block] of pending.entries()){
      buildBlock(block)
      report(i+1,pending.length)
      if(performance.now()-since>20){
        await new Promise(resolve=>requestAnimationFrame(resolve))
        since=performance.now()
      }
    }
    return dirty
  }
  return visible
}

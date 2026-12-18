import * as T from 'three'
import { std,mesh,box,pole,canvas,panel,quad } from './shapes.js'

const pi=Math.PI
const lit=color=>new T.MeshBasicMaterial({color})

// Stroke the tubes in local coordinates so the curved sign is the same
// in the offline build, regardless of which script fonts are installed.
function cornerScript(){
  const [texture,g]=canvas(1536,320)
  g.fillStyle='#201f1f'
  g.fillRect(0,0,1536,320)
  for(let y=8;y<320;y+=13){
    g.fillStyle='#38332e'
    g.fillRect(0,y,1536,3)
  }
  g.scale(3,3)
  g.translate(17,10)
  const script=new Path2D(`
    M39 21 C24 8 2 44 7 66 C13 90 45 61 48 27 C50 3 22 25 29 41 Q35 56 56 46
    Q66 31 61 35 L54 63 Q69 31 74 43 Q80 48 87 39
    Q72 76 99 52 Q108 30 121 42 Q104 31 98 54 Q97 70 119 45
    C113 79 89 96 87 82 C85 71 114 67 133 42
    Q119 77 148 42 L140 61 Q162 29 161 46 Q152 74 176 48
    C186 31 199 37 192 43 Q184 30 172 53 Q167 73 194 40
    C175 84 225 36 218 15 C211 0 187 76 220 55
    M88 29 l2 -4 M134 30 l2 -4
    M267 64 C249 86 261 98 282 78 C305 54 296 8 286 12 C273 17 287 64 323 47
    C296 71 331 73 340 47 C347 27 315 35 328 46 Q337 54 352 45
    C390 21 354 65 349 52 Q345 70 381 49
    M391 27 l-5 8 M428 38 C425 27 395 40 406 47 C433 58 400 71 393 61 Q394 55 412 53 L452 43`)
  for(const [width,blur,color] of [[7,28,'#ffd461'],[4.2,11,'#fff4bb'],[2.8,1,'#fffff4']]){
    g.shadowBlur=blur;g.shadowColor=color;g.strokeStyle=color
    g.lineCap=g.lineJoin='round';g.lineWidth=width;g.stroke(script)
  }
  return new T.MeshBasicMaterial({map:texture})
}

export function originalJoes(facade,height,art,cream,leafMats){
  const trim=std(0x211b19),bronze=std(0x986e3d),walnut=std(0x4d291b)
  const stucco=std(0xe8dccc,{map:art.white_plaster_02})
  const glass=std(0x34404a,{metalness:.36,roughness:.19})
  const warm=lit(0xffe097),line=lit(0xffb037),edge=lit(0xd9651a)
  const pane=std(0xb7d9eb,{transparent:true,opacity:.19,metalness:.86,roughness:.088,depthWrite:false})
  const top=3.11,upper=height-top
  function group(x,z,rotation){
    const p=new T.Group()
    p.position.set(x,0,z);p.rotation.y=rotation;facade.add(p)
    return p
  }
  function arc(mat,r,y,h,open=false,start=-pi/2,span=pi/2){
    mesh(new T.CylinderGeometry(r,r,h,36,1,open,start,span),mat,facade,1.01,y,-1.01)
  }
  // Both streets meet the round bay tangentially, with a projecting drum
  // shading the diagonal entrance at the GPS pin.
  box(facade,stucco,16.1,upper,16.9,9.06,top+upper/2,-7.44)
  box(facade,stucco,2.02,upper,14.88,0,top+upper/2,-8.45)
  arc(stucco,2.02,top+upper/2,upper)
  arc(trim,2.035,height-.67,.54)
  arc(trim,2.1,height-.06,.12)
  arc(trim,2.97,3.7,.9)
  arc(cornerScript(),2.985,3.7,1.01,true,-pi/2-.07,pi/2+.14)
  for(let i=0;i<6;i++){
    const a=-(i+.5)*pi/12
    mesh(new T.CylinderGeometry(.068,.068,.025,12),warm,facade,1.01+2.51*Math.sin(a),3.249,-1.01+2.51*Math.cos(a))
  }
  const doorway=group(0,0,-pi/4)
  box(doorway,trim,2.91,3.27,.2,0,1.6,-.07)
  for(const sign of [-1,1]){
    const x=sign*.455
    box(doorway,walnut,.89,2.66,.14,x,1.35,.1)
    box(doorway,glass,.73,2.08,.04,x,1.45,.186)
    box(doorway,bronze,.045,.47,.067,sign*.12,1.18,.234)
    box(doorway,bronze,.8,.09,.025,x,.2,.187)
    box(doorway,stucco,.4,3.24,.24,sign*1.16,1.6,.05)
    box(doorway,trim,.15,.73,.17,sign*1.16,1.75,.22)
    box(doorway,warm,.09,.6,.04,sign*1.16,1.75,.32)
    const board=new T.Group()
    board.position.set(1.38*sign,1.043,.76);board.rotation.set(-.5,sign*.24,0)
    doorway.add(board)
    pole(doorway,bronze,[sign*1.38,0,.76],[sign*1.38,1.045,.76],.026)
    box(board,trim,.65,.44,.041,0,0,0)
    for(const x of [-.157,.157]){
      box(board,cream,.28,.395,.014,x,0,.032)
      for(let j=0;j<7;j++)box(board,bronze,.211,.006,.006,x,.111-j*.039,.041)
    }
  }
  const [glassTop,t]=canvas(512,104)
  t.fillStyle='#b9732a';t.fillRect(0,0,512,104)
  t.fillStyle='#271910';t.font='italic bold 68px Georgia';t.textAlign='center';t.fillText('Original Joe’s',256,75)
  panel(doorway,new T.MeshBasicMaterial({map:glassTop}),1.76,.35,0,2.883,.12)
  box(doorway,trim,1.96,.028,1.45,0,.04,.8)
  pole(doorway,trim,[.04,.03,1.39],[.04,3.26,1.39],.092,.092,16)
  function planter(p,x,z,w){
    box(p,trim,w,.56,.58,x,.28,z)
    box(p,walnut,w+.024,.048,.6,x,.535,z)
    for(let i=0;i<19;i++){
      const a=2.4*i
      panel(p,leafMats[i%3],.54,.67,x+Math.sin(a)*w*.43,.69+.09*Math.sin(a*7),z+.164*Math.cos(a)).rotation.y=a
    }
  }
  planter(doorway,0,1.45,.64)
  const [label,l]=canvas(1024,180)
  l.fillStyle='#241919';l.fillRect(0,0,1024,180)
  l.fillStyle='#ffe2a1';l.font='bold 94px Georgia';l.textAlign='center';l.fillText('SINCE 1937',512,120)
  const hem=new T.MeshBasicMaterial({map:label})
  const [cap,g]=canvas(512,320)
  g.fillStyle='#f4ac54';g.fillRect(0,0,512,320)
  g.fillStyle='#21120c';g.font='900 61px Arial';g.textAlign='center';g.fillText('EAT AT JOE’S',256,300,461)
  const ends=new T.MeshBasicMaterial({color:0xf4ac54,side:T.DoubleSide})
  const printed=new T.MeshBasicMaterial({map:cap})
  const lining=new T.MeshBasicMaterial({color:0xf4ac54,side:T.BackSide})
  const fabric=std(0xffd18a,{emissive:0xff852a,emissiveIntensity:.51,side:T.DoubleSide})
  function awning(p,x,w){
    const pt=(u,i)=>[x+u,2.84+.67*Math.cos(i*pi/20),.18+1.22*Math.sin(i*pi/20)]
    for(let i=0;i<10;i++){
      quad(p,fabric,pt(-w/2,i+1),pt(w/2,i+1),pt(w/2,i),pt(-w/2,i))
      for(let j=0;j<=6;j++){
        const u=(j/6-.5)*w
        pole(p,bronze,pt(u,i),pt(u,i+1),.009)
      }
      for(const s of [-1,1]){
        const u=s*w/2,a=pt(u,i),b=pt(u,i+1)
        quad(p,ends,[x+u,2.84,a[2]],[x+u,2.84,b[2]],b,a)
      }
    }
    for(const s of [-1,1]){
      // Print the outer hem only. The view through the next window
      // catches the plain lining on the other side of the canvas.
      const x0=x+s*w/2,a=s>0?1.4:.18,b=s>0?.18:1.4
      for(const face of [printed,lining])
        quad(p,face,[x0,2.62,a],[x0,2.62,b],[x0,2.84,b],[x0,2.84,a],[0,0,1,.26])
    }
    box(p,trim,w,.22,.04,x,2.73,1.385)
    panel(p,hem,1.29,.215,x,2.73,1.41)
    for(let i=-2;i<=2;i++)mesh(new T.SphereGeometry(.047,8,6),warm,p,x+i*.36,2.63,1.14)
  }
  function windowFrame(p,x,y,z,w){
    box(p,trim,w,2.11,.13,x,y,z)
    box(p,glass,w-.11,1.96,.05,x,y,z+.079)
    box(p,trim,w,.065,.11,x,y+.18,z+.124)
    box(p,trim,w+.11,.086,.24,x,y-1.07,z+.042)
  }
  for(const y of [5.98,9.4])for(let i=0;i<3;i++){
    const a=-(i+.5)*pi/6
    windowFrame(group(1.01+2.04*Math.sin(a),-1.01+2.04*Math.cos(a),a),0,y,0,1.1)
  }
  function frontage(wall,width,side){
    const span=width/3
    const heightBand=height-.67
    box(wall,trim,width,.54,.045,0,heightBand,.01)
    box(wall,trim,width,.115,.15,0,height-.06,.02)
    box(wall,trim,width,.72,.29,0,3.82,.13)
    for(const y of [3.68,4.017]){
      box(wall,edge,width,.087,.036,0,y,.296)
      box(wall,line,width,.046,.026,0,y,.321)
    }
    for(let j=-1;j<=1;j++){
      const x=j*span,w=span-.96
      box(wall,trim,w,.69,.22,x,.32,.074)
      box(wall,bronze,w,.06,.23,x,.67,.094)
      box(wall,trim,w,.72,.18,x,3.06,.07)
      panel(wall,pane,w,2.11,x,1.72,.13)
      for(let k=-2;k<=2;k++)box(wall,trim,.058,2.18,.17,x+k*w/4,1.74,.137)
      box(wall,trim,w,.08,.17,x,2.28,.137)
      for(const sign of [-1,1]){
        const u=x+sign*(span/2-.236)
        box(wall,stucco,.48,3.51,.21,u,1.739,.032)
        box(wall,trim,.48,.72,.229,u,.34,.049)
        box(wall,trim,.087,3.47,.29,u-sign*.205,1.734,.096)
      }
      awning(wall,x,w+.28)
      if(j!==0){
        const bay=span*.71
        box(wall,stucco,bay,height-4.13,.76,x,(height+4.13)/2,.378)
        box(wall,trim,bay+.02,.54,.764,x,heightBand,.38)
        for(const y of [5.98,9.4])for(const k of [-1,0,1])windowFrame(wall,x+k*bay*.295,y,.77,bay*.25)
      }else{
        for(const y of [5.98,9.4]){
          for(const dx of [-.82,.82])windowFrame(wall,dx,y,.075,1.18)
          box(wall,trim,3.17,.085,.92,0,y-1.155,.51)
          for(let k=0;k<15;k++)box(wall,trim,.027,.97,.024,-1.51+k*.215,y-.691,.962)
          for(const h of [-.24,-.94])box(wall,trim,3.14,.04,.044,0,y+h,.962)
        }
        for(const x of [-1.19,-.72]){
          box(wall,trim,.039,4.22,.043,x,6.25,.84)
          pole(wall,trim,[x,4.81,.94],[x,4.17,1.66],.018)
        }
        for(let k=0;k<13;k++)box(wall,trim,.49,.027,.029,-.956,4.31+k*.314,.84)
      }
      if(!side){
        planter(wall,x-span/2+.36,.53,1.1)
        const table=x+.16
        pole(wall,trim,[table,0,.67],[table,.76,.67],.039)
        mesh(new T.CylinderGeometry(.384,.384,.056,18),walnut,wall,table,.766,.67)
        for(const s of [-1,1]){
          const seat=table+s*.55
          box(wall,trim,.42,.053,.42,seat,.477,.67)
          box(wall,trim,.041,.26,.412,seat+s*.193,.74,.67)
          for(const i of [-1,1])for(const k of [-1,1])
            box(wall,trim,.031,i===s?.79:.45,.031,seat+i*.184,i===s?.4:.23,.67+k*.18)
        }
      }
    }
  }
  frontage(group(9.06,1.01,0),16.1,false)
  frontage(group(-1.01,-8.45,-pi/2),14.88,true)
}

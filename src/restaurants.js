import * as T from 'three'
import { canvas, panel, quad } from './shapes.js'
import { asset } from './asset.js'

// The four rooms share one texture, including in the offline edition.
export async function loadVenueArt(id) {
  if(id < 2 || id > 5)return {}
  const venue=await new T.TextureLoader().loadAsync(asset('/art/venue-interiors.png'))
  venue.colorSpace=T.SRGBColorSpace
  venue.anisotropy=8
  return {venue}
}

const cream=0xfff1d7, iron=0x292a29, brass=0xe4ae69, steel=0xb6bdbe, oak=0x74452f
const sides=[-1,1], pi=Math.PI
const standard=(settings={})=>new T.MeshStandardMaterial(settings)
const luminous=(settings={})=>new T.MeshBasicMaterial(settings)

// A single set of finishes can be reused for windows, tables and doors.
// Assemble directly in local space so the same pieces work on a return
// wall or at a 45° corner, without rebuilding the whole district.
export function buildRestaurant(parent,id,width,height,art,grade=()=>0){
  const root=new T.Group()
  root.name=['','','Foreign Cinema','Nopa','Balboa Cafe','Mister Jiu’s'][id]
  root.scale.x=width/16
  parent.add(root)
  const blocks=new T.BoxGeometry(), balls=new T.SphereGeometry(1,12,8)
  const poles=new T.CylinderGeometry(1,1,1,12), cards=new T.PlaneGeometry()
  const plaster=standard({map:art.white_plaster_02}),stone=standard({map:art.brushed_concrete})
  const enamel=standard({roughness:.52}),metal=standard({metalness:.48,roughness:.29})
  const glow=luminous(), glass=standard({transparent:true,opacity:id===5?.12:.23,depthWrite:false,metalness:.75,roughness:.12,side:T.DoubleSide})
  const leaves=standard({map:art.leaves,alphaTest:.44,side:T.DoubleSide})
  const batches=new Map(),pose=new T.Object3D()
  const [shade,ctx]=canvas(96,96)
  const fade=ctx.createRadialGradient(48,48,0,48,48,48)
  fade.addColorStop(0,'rgba(18,11,6,.69)')
  fade.addColorStop(.47,'rgba(18,11,6,.34)')
  fade.addColorStop(1,'rgba(18,11,6,0)')
  ctx.fillStyle=fade
  ctx.fillRect(0,0,96,96)
  const contact=luminous({map:shade,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
  let basis=new T.Matrix4()
  function section(x,z,turn,fn,y=0){
    const saved=basis
    basis=basis.clone().multiply(new T.Matrix4().makeRotationY(turn).setPosition(x,y,z))
    fn()
    basis=saved
  }
  function sidewalk(x,z,fn,shadow=1.4){
    const point=new T.Vector3(x,0,z).applyMatrix4(basis)
    const mid=point.x*width/16,level=grade(mid)
    const slope=grade(mid+.5)-grade(mid-.5)
    const saved=basis
    // Face the shadow down the street grade even along the return.
    basis=new T.Matrix4()
    part(cards,contact,0xffffff,point.x,level+.027,point.z,shadow,1.39,1,-pi/2,-Math.atan(slope))
    basis=saved
    section(x,z,0,fn,level)
  }
  function part(geometry,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    pose.position.set(x,y,z)
    pose.rotation.set(rx,ry,rz)
    pose.scale.set(w,h,d)
    pose.updateMatrix()
    if(!batches.has(m))batches.set(m,new Map())
    const byShape=batches.get(m)
    if(!byShape.has(geometry))byShape.set(geometry,[])
    byShape.get(geometry).push([pose.matrix.clone().premultiply(basis),c])
  }
  const block=(c,x,y,z,w,h,d,m=enamel,rx=0,ry=0,rz=0)=>part(blocks,m,c,x,y,z,w,h,d,rx,ry,rz)
  const ball=(c,x,y,z,r,h=r,m=glow)=>part(balls,m,c,x,y,z,r,h,r)
  const rod=(c,x,y,z,r,h,m=metal)=>part(poles,m,c,x,y,z,r,h,r)
  function border(c,x,y,z,w,h,t=.08,d=.14,m=enamel){
    for(const s of sides){
      block(c,x+s*(w-t)/2,y,z,t,h,d,m)
      block(c,x,y+s*(h-t)/2,z,w-t*2,t,d,m)
    }
  }

  // All lettering sits on the face that carries it, including the reverse
  // side of projecting signs. Keep the strokes crisp at grazing angles.
  const labels=new Map()
  function letters(word,x,y,z,w,h,color='#fff3cf',font='bold Arial',vertical=false){
    const key=[word,color,font,vertical].join('|')
    if(!labels.has(key)){
      const n=vertical?word.length:1
      const W=vertical?160:Math.min(1536,Math.max(320,word.length*119))
      const H=vertical?n*142:160
      const [map,g]=canvas(W,H)
      g.textAlign='center'
      g.textBaseline='middle'
      g.fillStyle=color
      g.font=font.replace(' ',' 145px ')
      for(let i=0;i<n;i++)g.fillText(vertical?word[i]:word,W/2,H*(i+.525)/n,W*.96)
      labels.set(key,luminous({map,transparent:true,depthWrite:false}))
    }
    const sign=panel(root,labels.get(key),w,h,x,y,z)
    sign.applyMatrix4(basis)
    sign.renderOrder=2
  }
  function room(h,bottom,z=-4.55){
    const cuts=[0,313,659,956,1254]
    const m=luminous({map:art.venue,color:0xfff6eb})
    const v1=1-(cuts[id-1]-4)/1254,v2=1-(cuts[id-2]+4)/1254
    quad(root,m,[-8,bottom,z],[8,bottom,z],[8,h,z],[-8,h,z],[.003,v1,.997,v2])
    block(0x291d18,0,h/2,z-.2,15.82,h,.3)
    block(0x37291e,0,bottom*.5,z+.01,16,bottom,.035)
    // Stop the floor and ceiling short of the angled door on Fillmore.
    const cut=id===4?2:0
    for(const [c,y,thickness] of [[0x996a46,-.45,1.02],[0x48342b,h+.02,.15]]){
      block(c,-cut/2,y,-4.51,15.98-cut,thickness,8.98,stone)
      if(cut){
        block(c,7,y,-5.51,2,thickness,6.98,stone)
        section(7,-1,pi/4,()=>block(c,0,y,-.879,2.815,thickness,1.69,stone))
      }
    }
    for(const s of sides){
      const open=id===4&&s>0||id===3&&s<0
      if(open){
        // The side windows should see a second wall of the room and
        // hanging lights as the car rounds onto Hayes or Greenwich.
        section(s*7.45,-6.59,s*pi/2,()=>{
          block(0x39291e,0,h/2,-.98,4.81,h,1.82)
          quad(root,m,[s*7.409,bottom,-6.59+2.375*s],[s*7.409,bottom,-6.59-2.375*s],
            [s*7.409,h,-6.59-2.375*s],[s*7.409,h,-6.59+2.375*s],[.449,v1,.814,v2])
          pendant(-.85,2.14,.206,h)
          pendant(.85,2.14,.206,h)
        })
        continue
      }
      block(0x39291e,7.93*s,h/2,-4.5,.12,h,9)
      for(let i=0;i<3;i++){
        const shelf=1+i*.485
        block(brass,7.79*s,shelf,-2.3,.3,.035,4,metal)
        for(let j=0;j<18;j++){
          const bottle=[0x72845e,0x833d1e,0x3c5251,0x967c41][(i*3+j)%4]
          const z=-.62-j*.192, tall=.197+Math.sin(j*3.44+i)*.05
          block(bottle,7.714*s,shelf+tall/2,z,.112,tall,.1)
          block(bottle,7.714*s,shelf+tall+.048,z,.045,.115,.046)
          block(cream,7.714*s,shelf+tall*.438,z,.115,.071,.103)
        }
      }
    }
  }
  function pendant(x,y,z,top){
    rod(iron,x,(top+y)/2,z,.013,top-y)
    rod(brass,x,y+.16,z,.072,.1)
    ball(0xffda95,x,y,z,.155,.14)
    rod(brass,x,y-.146,z,.04,.025)
  }
  function table(x,z,outside=false){
    if(outside)return sidewalk(x,z,()=>furniture(0,0,true),2.46)
    furniture(x,z,false)
  }
  function furniture(x,z,outside){
    const finish=outside?iron:oak
    rod(finish,x,.44,z,.055,.76)
    rod(finish,x,.08,z,.28,.065)
    rod(outside?cream:0xd7955e,x,.828,z,.414,.062,enamel)
    rod(cream,x,.87,z,.12,.014)
    rod(brass,x,.924,z+.18,.042,.13)
    ball(0xffda8e,x,.99,z+.18,.023,.041)
    for(const s of sides){
      const u=x+s*.627
      rod(finish,u,.505,z,.196,.056,enamel)
      for(const k of sides){
        for(const l of sides)block(finish,u+k*.132,.27,z+l*.125,.026,.49,.026)
        rod(finish,u+s*.166,.72,z+k*.14,.018,.46)
      }
      for(let i=0;i<3;i++)block(outside?0xb6884f:oak,u+s*.168,.77+i*.068,z,.039,.053,.32)
    }
  }
  function plant(x,z,r=.32){
    sidewalk(x,z,()=>{
      rod(0x424036,0,.27,0,r,.7,stone)
      rod(0x8b7357,0,.634,0,r+.025,.062,stone)
      rod(0x31251a,0,.67,0,r-.026,.016,enamel)
      for(let i=0;i<13;i++){
        const a=i*2.4
        part(cards,leaves,i%2?0x83a16d:0x66824b,Math.cos(a)*r*.56,1.07+.17*Math.sin(2*a),Math.sin(a)*r*.56,r*2.55,1.3,1,.41*Math.sin(a),a,.65*Math.cos(i))
      }
    })
  }
  function entry(x,z,w,c){
    border(c,x,1.39,z,w,2.78,.112,.18)
    for(const s of sides){
      const u=x+s*w*.237
      border(c,u,1.35,z+.035,w*.467,2.54,.067,.13)
      block(c,u,.275,z,w*.46,.41,.11)
      block(0xaab9c1,u,1.485,z,w*.43,2.13,.022,glass)
      rod(brass,x+s*.119,1.13,z+.17,.024,.525)
      for(const k of sides)block(brass,x+s*.119,1.13+k*.2,z+.122,.027,.033,.12,metal)
    }
    block(0x978d82,x,.052,z+.26,w,.13,.8,stone)
  }
  function panes(x,y,z,w,h,n,c){
    border(c,x,y,z,w,h,.1,.17)
    for(let i=1;i<n;i++)block(c,x+w*(i/n-.5),y,z,.06,h-.2,.112)
    block(0x95adc2,x,y,z-.029,w-.1,h-.1,.018,glass)
  }
  function caseMenu(x,y,z){
    block(iron,x,y,z,.7,.91,.086)
    block(cream,x,y,z+.045,.59,.8,.015,glow)
    for(let i=0;i<15;i++)block(iron,x,y+.315-i*.044,z+.056,i%5===0?.18:.37+.04*Math.sin(i),i%5===0?.016:.006,.003)
    border(brass,x,y,z+.023,.718,.935,.031,.083,metal)
  }
  function masonry(tile=false){
    const [map,g]=canvas(1024,1024)
    g.fillStyle=tile?'#918f87':'#c6b6a5'
    g.fillRect(0,0,1024,1024)
    const rows=tile?16:24
    for(let j=0;j<rows;j++)for(let i=-1;i<8;i++){
      const value=tile?94+Math.cos(j*17+i)*3:56+10*Math.cos(j*17+i*42)
      g.fillStyle='hsl(19,'+(tile?8:32)+'%,'+value+'%)'
      const u=i*128+(j%2)*64,v=j*1024/rows
      g.fillRect(u+1,v+1,125,1024/rows-3)
      g.fillStyle='rgba(255,248,227,.26)'
      g.fillRect(u+2,v+1,123,2)
      g.fillStyle='rgba(0,0,0,.15)'
      g.fillRect(u+1,v+1024/rows-4,125,2)
    }
    map.wrapS=map.wrapT=T.RepeatWrapping
    return standard({map,roughness:tile?.28:.85})
  }
  function veneer(mat,tint,x,y,z,w,h,d,period=2.35){
    const geo=new T.BoxGeometry(w,h,d)
    const uv=geo.attributes.uv
    for(let i=0;i<uv.count;i++){
      const face=Math.floor(i/4)
      uv.setXY(i,uv.getX(i)*(face<2?d:w)/period,uv.getY(i)*(face===2||face===3?d:h)/period)
    }
    part(geo,mat,tint,x,y,z,1,1,1)
  }
  function cornice(y,c){
    block(c,0,y,-.036,16,.3,.46,plaster)
    block(c,0,y+.17,.056,16,.076,.65,plaster)
    block(c,0,y-.184,.01,16,.094,.28,plaster)
  }
  // Painted casements are recessed behind the stiles. Alternate the
  // photographed glass/curtain samples so successive windows differ.
  function casement(x,y,z,w,h,n,c,variant,night=false){
    const map=night?art.venue:art.marina
    const m=night?warmWindows:dayWindows
    const a=[.134,.391,.636,.87][variant%4]
    const b=[.285,.501,.742][variant%3]
    const sample=night?[.15+.12*(variant%6),.049,.23+.12*(variant%6),.22]:[a,b,a+.047,b+.111]
    if(map){
      const q=quad(root,m,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],sample)
      q.applyMatrix4(basis)
    }
    panes(x,y,z+.093,w,h,n,c)
    for(let j=1;j<4;j++)block(c,x,y+h*(j/4-.5),z+.096,w-.14,.041,.07)
    block(c,x,y-h/2,z+.12,w+.18,.113,.32,stone)
  }
  const dayWindows=standard({map:art.marina,color:0xaaaeb1})
  const warmWindows=luminous({map:art.venue,color:0xe3ba8f})

  function cinema(){
    const tile=masonry(true),brick=masonry(),wine=0x542927,slate=0x232126
    room(4.05,.75)

    // Mission Street. Short steel-sash windows with a keystone over each
    // opening and a band of inset stucco panels above the brick courses.
    block(0xaf7052,0,6.61,-4.65,16,5.22,8.7,plaster)
    veneer(brick,0xffd3b4,0,5.73,-.15,16,3.46,.3,2.184)
    block(0xbfae96,0,8.34,-.12,16,1.8,.34,stone)
    cornice(9.18,0xe6dac9)
    block(slate,0,4.006,.05,16,.19,.22,metal)
    for(let i=-1;i<=1;i++){
      const x=i*5.32
      casement(x,5.728,.024,3.86,2.63,3,wine,i+3)
      for(let j=-4;j<=4;j++)if(j%3)block(wine,x+j*.421,5.73,.119,.024,2.55,.055)
      for(let j=-2;j<=2;j++)block(wine,x,5.73+j*.437,.13,3.73,.023,.035)
      block(0x756f66,x,7.244,.045,.25,.334,.094,stone)
      border(0xcebea7,x,8.275,.065,4.17,1.315,.09,.18,stone)
    }
    for(const s of sides){
      const x=5.03*s
      veneer(tile,0xffffff,1.845*s,1.77,-1.16,.41,4.19,2.44,1.59)
      veneer(tile,0xffffff,7.8*s,1.77,-.485,.4,4.19,1.13,1.59)
      veneer(tile,slate,1.838*s,.193,-1.16,.46,.69,2.47,1.59)
      panes(x,1.892,0,5.95,2.93,5,oak)
      block(oak,x,2.72,.018,5.94,.088,.16)
      block(0x6e5c50,x,.069,-.03,6,.95,.25,stone)
      block(0x6f695f,x,3.62,-.03,6,.59,.26,metal)
      table(x,-1.24)
      pendant(x,2.41,-1.44,4.04)
      block(iron,s*2.68,4.532,.121,.179,.285,.273)
      ball(0xffdfb2,s*2.68,4.66,.205,.066)
    }
    // Laszlo's awning and railing on one side, a plant-lined window on the other.
    block(0x8a2426,5.026,3.65,.509,5.94,.075,1.03,enamel,.287)
    block(0x8a2426,5.026,3.34,.984,5.94,.359,.061)
    block(cream,5.026,3.524,1.012,5.94,.025,.026)
    letters('FOOD     COCKTAILS',5.028,3.333,1.021,4.36,.341,'#f2cb87','normal Arial')
    for(let i=0;i<=24;i++)rod(iron,2.339+i*.225,.533,.56,.016,1.08)
    for(const y of [.198,1.043])block(iron,5.043,y,.56,5.447,.042,.042)
    for(let j=0;j<5;j++)for(let k=0;k<2;k++)
      part(cards,leaves,0x64884c,-7.41+j*1.124,1.17+k*1.371,-.09,2.2,2.34,1)

    // Deep white-tiled passage. Each side has a lit film poster above
    // black tile. Both steel leaves carry two columns of five portholes.
    veneer(tile,0xffffff,0,1.69,-2.49,3.31,4.11,.21,1.59)
    block(0x574d43,0,.08,-1.143,3.265,.074,2.28,stone)
    for(const s of sides){
      section(1.593*s,-1.128,-s*pi/2,()=>{
        border(steel,0,1.565,0,1.43,1.926,.065,.093,metal)
        const [poster,g]=canvas(300,420)
        const gradient=g.createLinearGradient(0,45,240,420)
        const colors=s<0?['#034952','#78ddd0','#ffe899','#22489b']:['#422630','#cd7460','#ffd290','#684779']
        colors.forEach((v,i)=>gradient.addColorStop(i/3,v))
        g.fillStyle=gradient
        g.fillRect(0,0,300,420)
        g.fillStyle='#fff5be'
        g.beginPath()
        g.arc(176,202,56,0,pi*2)
        g.fill()
        g.fillStyle='#1e253b'
        for(let i=0;i<10;i++)g.fillRect(31*i,266+48*Math.cos(3*i),35,218)
        g.fillRect(0,0,300,54)
        g.fillStyle='#fff'
        g.font='30px Arial'
        g.fillText('foreigncinema',14,36)
        part(cards,luminous({map:poster}),0xffffff,0,1.565,.008,1.339,1.832,1)
      })
      const x=s*.63
      block(0xbabdbe,x,1.54,-2.31,1.247,3.054,.14,metal)
      border(steel,x,1.54,-2.23,1.247,3.054,.028,.041,metal)
      rod(iron,s*.091,1.521,-2.145,.025,1.323)
      for(const u of [.372,.906])for(let j=0;j<5;j++){
        const y=.54+.509*j
        part(rings,metal,0x807361,u*s,y,-2.214,.177,.069,.177,pi/2)
        part(rings,enamel,0x242225,u*s,y,-2.169,.149,.029,.149,pi/2)
        block(0x665341,u*s,y+.018,-2.151,.239,.034,.011)
      }
    }
    border(iron,0,1.568,-2.31,2.601,3.141)
    letters('2534',0,3.295,-2.367,.574,.231,'#302622')

    // Brushed steel channel letters on the face of the marquee. Daytime
    // shows the pale metal rather than the blue neon used after dark.
    block(0xb7b5ac,0,3.784,-.181,4.326,.495,4.369,metal)
    block(0xd2d2cb,0,4.061,-.137,4.44,.106,4.57,metal)
    for(let i=-1;i<=1;i++)for(const z of [-1.622,-.117,1.388]){
      rod(iron,i*1.064,3.524,z,.123,.043)
      rod(0xffe9be,i*1.064,3.495,z,.09,.025,glow)
    }
    letters('FOREIGN CINEMA',.023,3.755,2.022,4.031,.525,'#2d2b2b')
    letters('FOREIGN CINEMA',0,3.788,2.059,4.031,.525,'#f7f3ea')
  }

  function nopa(){
    const sand=0xf0d5ae,umber=0x352a28,trim=0xd4b994
    room(6.7,.48)
    // The corner is a single tall room under a red barrel-tile roof. Three
    // matching transoms face Divisadero. The entrance occupies the last bay.
    function relief(x,y){
      border(trim,x,y,.058,1.154,.936,.08,.196,plaster)
      for(const s of sides){
        for(const k of sides)ball(trim,x+s*.398,y+k*.28,.139,.078,.11,stone)
      }
      block(cream,x,y,.104,.526,.526,.134,plaster,0,0,pi/4)
      block(trim,x,y,.165,.305,.305,.087,plaster,0,0,pi/4)
    }
    function bay(x,doors=false){
      const w=2.924
      if(doors){
        panes(x,4.149,0,w,1.494,1,umber)
        entry(x+.354,-.145,1.985,umber)
        panes(x-.995,1.4,-.112,.812,2.802,1,umber)
        for(const y of [.493,.954,1.432,1.96,2.42])block(umber,x-.995,y,-.022,.823,.055,.086)
        for(const y of [1.186,1.702])block(cream,x-.995,y,-.061,.54,.34,.021,glow)
        block(0xffda9c,x-.995,2.191,-.051,.735,.387,.062,glow)
        letters('NOPA',x-.995,2.186,-.01,.592,.316,'#372a1c','normal Arial')
        block(0x543d36,x,3.092,-.015,w,.617,.322,metal)
        border(0x977561,x,3.092,.162,w,.624,.04,.106,metal)
        block(umber,x,3.446,.102,w+.21,.126,.489,metal)
        letters('560  DIVISADERO',x,3.103,.159,2.186,.247,'#fff2db','normal Arial')
        for(const s of sides){
          block(umber,x+s*1.448,1.673,.046,.096,3.346,.311,metal)
          block(umber,x+s*1.979,2.94,.26,.426,.572,.298)
          block(0xffdb9e,x+s*1.979,2.94,.413,.305,.429,.033,glow)
        }
      }else{
        panes(x,2.967,0,w,3.929,1,umber)
        block(sand,x,.302,-.134,w,1.535,.377,plaster)
        block(trim,x,1.052,.038,w+.16,.122,.421,stone)
        block(0x836f5a,x,4.633,.038,w-.164,.383,.037)
      }
      panes(x,5.406,0,w,1.12,1,umber)
      for(const s of sides)block(umber,x+s*.748,5.406,.02,.076,1.026,.126)
      block(sand,x,6.221,-.096,w,.576,.329,plaster)
    }
    function wall(count){
      for(let i=0;i<count;i++)bay((i-(count-1)/2)*4.51,count===3&&i===2)
      for(let i=0;i<=count;i++){
        const edge=!i||i===count
        const x=(i-count/2)*4.51+(edge?(i?.219:-.219):0)
        block(sand,x,2.953,-.147,edge?2.025:1.586,7.022,.524,plaster)
        relief(x,edge?6.944:5.951)
        rod(iron,x,4.875,.339,.095,.161)
        block(iron,x,4.923,.215,.062,.054,.244)
        rod(0xffe3ad,x,4.789,.339,.075,.018,glow)
      }
      const width=count===3?16:11.49
      block(sand,0,6.891,-.196,width,1.021,.498,plaster)
      for(const y of [6.456,7.39])block(trim,0,y,.074,width,.13,.31,plaster)
      block(umber,0,7.532,.056,width,.151,.513)
    }
    wall(3)
    section(-8,-5.745,-pi/2,()=>wall(2))
    block(sand,-2.89,3.569,-10.23,10.21,7.84,2.46,plaster)
    block(sand,5.17,3.569,-10.23,5.625,7.84,2.46,plaster)
    // Leave clear sightlines through all three bays to the room behind.
    for(let i=-3;i<=3;i++){
      pendant(i*2,2.78,-1.94,6.655)
      if(i<2)table(i*2,-1.56)
    }
    // The tiled roofs meet along a diagonal above the corner. Shorten
    // courses on each side of the hip so neither overhangs the other.
    block(0x6e3728,0,7.507,-5.552,16.34,.112,11.805)
    block(0x803926,.927,8.141,-6.61,14.46,1.232,9.69)
    function tileCourses(count,first,dir){
      const rise=1.264,run=2.1
      for(let i=0;i<count;i++){
        const d=.21*(i+.5),n=Math.min(1,d/run)
        part(poles,enamel,[0x9b4a33,0xc57250,0xa55c3e,0x8e3f2c][i%4],
          first+d*dir,7.568+rise*n/2,.4-run*n/2,.12,Math.hypot(run,rise)*n,.12,pi/2+Math.atan(rise/run))
      }
    }
    tileCourses(79,-8.4,1)
    section(-8,-5.745,-pi/2,()=>tileCourses(58,6.145,-1))

    // Slim painted letterforms and two small bars on the left pier.
    const [paint,g]=canvas(224,992)
    g.strokeStyle='#2c302a'
    g.lineWidth=15
    g.lineCap='round'
    g.lineJoin='round'
    g.stroke(new Path2D('M 57 191 L 57 24 L 168 191 L 168 24 M 58 680 L 58 514 C 222 511 192 618 58 635 M 57 953 L 57 840 C 57 766 167 766 167 840 L 167 953 M 57 854 L 167 854'))
    g.beginPath()
    g.ellipse(112,355,62,84,0,0,pi*2)
    g.stroke()
    g.lineWidth=8
    for(const y of [461,477]){
      g.beginPath()
      g.moveTo(72,y)
      g.lineTo(152,y)
      g.stroke()
    }
    part(cards,luminous({map:paint,transparent:true,depthWrite:false}),0xffffff,-6.976,2.884,.132,.866,3.471,1)
  }
  function balboa(){
    const porcelain=0xf9f8f2,teal=0x413b33
    room(3.817,.12)
    // The saloon is a single story. Only the adjacent parcels rise above it.
    block(porcelain,0,3.694,-4.5,16,1.24,9,plaster)
    function seal(x){
      part(rings,metal,iron,x,3.94,.245,.474,.071,.474,pi/2)
      part(rings,glow,0xad2f37,x,3.94,.293,.457,.053,.457,pi/2)
      letters('DRINK',x,4.14,.328,.357,.103,'#fff2df')
      letters('Cola',x,3.923,.328,.843,.371,'#fff8ec','italic Georgia')
    }
    // Both faces repeat the same two lines on a pale, weathered light box.
    // Recess the corner door under its square canopy and keep the bulbs
    // tight to the projecting cornice, above the band of painted wood.
    const [map,paint]=canvas(1024,128)
    paint.fillStyle='#cee6e7'
    paint.fillRect(0,0,1024,128)
    for(let i=0;i<250;i++){
      paint.fillStyle='rgba(54,45,33,'+(.023+.019*Math.cos(i*5))+')'
      paint.fillRect((i*317)%1024,0,1+i%3,81+43*Math.cos(i))
    }
    const panelFace=luminous({map})
    function fascia(w,center){
      block(iron,0,3.94,.012,w,1.039,.386,metal)
      block(0xffffff,0,3.94,.196,w-.032,1.01,.062,panelFace)
      block(0x90958a,0,3.93,.23,w,.009,.008,metal)
      block(porcelain,0,3.078,.018,w,.545,.314,plaster)
      block(porcelain,0,2.829,.032,w,.077,.391,plaster)
      for(const y of [3.235,3.396])block(0x5d5145,0,y,.182,w,.066,.337,metal)
      const n=Math.round(w/.313)
      for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5)
        ball(0xffdd9b,x,3.341,.365,.045,.058)
        for(const s of sides)block(0xaaa28b,x+s*.076,3.153,.194,.066,.131,.143)
      }
      const span=Math.min(5.89,w*.619)
      letters('BALBOA CAFE',center,4.154,.243,span,.572,'#242c34')
      letters('OFF SALE LIQUORS',center,3.691,.243,span*.917,.381,'#242c34')
      for(const s of sides){
        seal(s*(w/2-.988))
        block(0x696960,center+s*span*.553,3.94,.254,.046,.406,.041,metal)
      }
    }
    function face(w,n){
      const span=w/n
      for(let i=0;i<n;i++){
        const x=(i+.5)*span-w/2
        panes(x,1.699,-.072,span,2.347,2,teal)
        block(teal,x,2.415,-.03,span,.072,.14)
        block(porcelain,x,-.081,-.027,span,1.36,.28,plaster)
        border(0xb9bcb6,x,.308,.122,span-.269,.4,.032,.043)
        block(teal,x,.593,.005,span,.092,.432)
        pendant(x,2.224,-1.184,3.742)
        if(i%2===0){
          table(x,.966,true)
          if(n>2)table(x,-1.19)
        }
      }
      for(let i=0;i<=n;i++){
        const x=i*span-w/2
        block(porcelain,x,1.24,.037,.212,3.29,.382,plaster)
        for(const y of [.43,2.65])block(porcelain,x,y,.054,.293,.224,.476,plaster)
      }
    }
    function hedge(x){
      sidewalk(x,.578,()=>{
        block(0x575745,0,.33,0,1.65,.6,.61,stone)
        block(0x727061,0,.631,0,1.695,.059,.654)
        for(let n=-6;n<=6;n++){
          part(cards,leaves,n%2?0x83a16d:0x60904b,n*.111,.843,0,.732,.625,1,.143,n*.68,.33*Math.sin(n))
        }
      },2.15)
    }
    fascia(16.38,-3.164)
    section(8,-4.5,pi/2,()=>fascia(9.38,0))
    // Two faces on the little projecting sign above the corner post.
    // From either sidewalk it reads in profile against the longer marquee.
    section(8.112,.143,-pi/4,()=>{
      block(iron,1.036,4.105,0,2.22,.78,.178,metal)
      for(const s of sides)section(1.036,0,s>0?0:pi,()=>{
        block(0xece7d7,0,4.105,.091,2.166,.726,.038)
        letters('BALBOA CAFE',0,4.251,.115,1.931,.303,'#393329')
        letters('OFF SALE LIQUORS',0,3.943,.115,1.703,.193,'#393329')
      })
    })
    section(-1,0,0,()=>{
      face(14,5)
      hedge(-2.8)
      hedge(2.8)
    })
    section(8,-5.79,pi/2,()=>face(6.42,3))
    block(porcelain,7,2.981,-1.353,2,.308,2.712,plaster)
    block(porcelain,6,1.387,-.361,.258,2.95,.8,plaster)
    block(porcelain,7.89,1.295,-.107,.268,3.201,.268,plaster)
    for(const y of [.121,1.342,2.713])block(porcelain,7.89,y,-.107,.328,.088,.328)
    letters('3199',7.89,1.979,.04,.166,.783,'#524337','normal Georgia',true)
    block(0x998d7e,7,-.231,-1.293,2.04,.625,2.6,stone)
    block(0x665c56,7,-.334,.148,2.04,.505,.297,stone)
    block(0x665c56,8.153,-.334,-1.293,.296,.505,2.605,stone)
    section(6.97,-1.65,pi/4,()=>{
      entry(0,0,2.388,oak)
      block(teal,0,2.58,.156,2.452,.468,.064)
      letters('Balboa Cafe',0,2.585,.194,2.032,.343,'#e7c385','italic Georgia')
    })
    block(oak,6.54,.566,-.335,.957,.96,.612)
    block(0x523428,6.54,1.049,-.335,1.013,.059,.647)
    for(let i=1;i<6;i++)block(0x64412d,6.54,.094+i*.154,-.026,.955,.013,.012)
    pendant(7.178,2.619,-.659,2.827)
    caseMenu(5.986,1.64,.238)
    for(let i=-3;i<=2;i++)pendant(i*2.037,2.179,-3.15,3.75)
  }
  function waverly(){
    room(4.155,.803)
    // The Waverly door sits at the left end of a long painted brick wall.
    // The neighboring storefront fills the rest of the 16 m game parcel.
    const soot=0x231f24,ash=0x8f9497,brick=masonry()
    const signFace=0x20222b,gilt='#ffcf75',script='bold "Snell Roundhand", "Brush Script MT", Georgia'
    block(ash,2.28,(height+4.09)/2,-4.58,11.44,height-4.09,8.844,plaster)
    veneer(brick,0xb3d9ef,2.28,(height+4.09)/2,-.09,11.44,height-4.09,.18,1.83)
    block(ash,2.28,height-.879,.053,11.44,1.695,.113,plaster)
    for(const [x,w,h] of [[-2.22,2.44,0],[2.28,6.56,.261],[6.78,2.44,0]]){
      block(ash,x,height-.053+h*.5,.036,w,.117+h,.316,plaster)
      block(0x453f3e,x,height+.057+h,.017,w,.104,.331)
    }
    veneer(brick,0xdbb6a6,-5.72,(height+4.02)/2,-4.5,4.56,height-4.02,9)
    for(let i=0;i<2;i++)for(const x of [-6.917,-4.865]){
      casement(x,6.13+i*3.944,.031,1.66,2.875,2,soot,i+(x<-6?3:1))
    }
    block(soot,-5.72,3.427,-.011,4.56,1.312,.354)
    letters('Hair Salon',-5.72,3.467,.174,3.048,.553,'#f5e6d5','normal Georgia')
    letters('30   WAVERLY PLACE',-5.72,3.006,.174,2.405,.189,'#e8daba')
    panes(-5.72,1.451,-.003,4.56,2.815,3,soot)
    block(0x70625a,-5.72,1.417,-.114,4.54,2.826,.042)
    for(let i=0;i<26;i++)block(0xaca29b,-5.72,.059+.104*i,-.073,4.529,.032,.046)
    block(0x4d4546,-5.72,.056,-.017,4.56,.97,.231)

    // Glossy black masonry below a narrow gilded wave frieze.
    for(const [x,w] of [[-3.327,.226],[2.176,5.943],[7.752,.496]]){
      veneer(brick,0x566579,x,1.843,-.191,w,4.49,.632,1.753)
    }
    entry(-2,-.472,2.43,soot)
    for(const x of [-3.214,-.786])block(soot,x,1.336,-.147,.121,2.723,.652)
    block(soot,-2,3.374,-.157,2.637,1.391,.613)
    block(soot,-2,.028,-1.537,2.45,.075,2.118)
    for(let i=0;i<4;i++)pendant(-2,2.242,-.942-.793*i,4.155)
    panes(6.324,1.861,.018,2.36,2.462,2,soot)
    block(soot,6.324,.149,.018,2.361,1.101,.214)
    block(soot,6.324,3.527,-.025,2.363,1.12,.302)
    block(0xf8bd59,6.324,2.65,.024,2.103,.445,.043,glow)
    block(soot,6.324,2.367,.079,2.288,.076,.136)
    letters('宴會',6.324,2.649,.054,1.074,.241,'#6c2716','bold serif')
    table(6.225,-1.155)
    pendant(6.338,2.193,-1.275,4.155)
    block(iron,2.28,3.858,.204,11.443,.379,.328,metal)
    const [pattern,g]=canvas(1200,50)
    g.strokeStyle='#d59e58'
    g.lineWidth=4
    for(let j=0;j<24;j++)for(const r of [6,14,22]){
      g.beginPath()
      g.arc(j*50+25,44,r,pi,2*pi)
      g.stroke()
    }
    const frieze=panel(root,luminous({map:pattern,transparent:true,depthWrite:false}),11.432,.409,2.28,3.859,.374)
    frieze.renderOrder=1

    // Recessed arched sash and three blind arches on the gray upper story.
    const [facade,ctx]=canvas(512,1024)
    ctx.beginPath()
    ctx.arc(256,256,245,pi,2*pi)
    ctx.lineTo(501,1023)
    ctx.lineTo(11,1023)
    ctx.closePath()
    ctx.clip()
    ctx.fillStyle='#211e22'
    ctx.fillRect(0,0,512,1024)
    const glassShade=ctx.createLinearGradient(0,0,0,1024)
    glassShade.addColorStop(0,'#363841')
    glassShade.addColorStop(.29,'#5e605c')
    glassShade.addColorStop(.82,'#b4946f')
    glassShade.addColorStop(1,'#604535')
    ctx.fillStyle=glassShade
    ctx.fillRect(46,35,420,904)
    ctx.fillStyle='#29242b'
    ctx.fillRect(0,373,512,43)
    ctx.fillRect(0,758,512,22)
    const view=luminous({map:facade,transparent:true})
    for(let i=0;i<7;i++){
      const x=-2.545+i*1.608,blind=[2,4,5].includes(i)
      if(!blind)panel(root,view,1.31,3.546,x,6.159,.029)
      for(let j=-9;j<=9;j++){
        const a=pi*j/19
        block(blind?0x787574:ash,x+.634*Math.sin(a),7.104+.798*Math.cos(a),.045,.128,.093,.129,plaster,0,0,-a)
      }
      for(const s of sides)block(blind?0x777677:ash,x+s*.633,5.67,.045,.078,2.917,.136,plaster)
    }
    block(ash,2.28,9.186,.047,11.44,.212,.212,plaster)
    block(iron,2.28,4.138,.564,11.5,.127,1.313,metal)
    for(const y of [4.35,4.954,5.169])block(iron,2.28,y,1.205,11.49,.052,.052,metal)
    for(let i=-31;i<=31;i++)block(iron,2.28+i*.182,4.671,1.205,.023,1.018,.023,metal)
    for(let i=-4;i<=4;i++)block(iron,2.28+i*1.338,3.863,.727,.064,.072,1.098,metal,-.44)

    // The gold script faces the street. The address faces approaching cars.
    const canopy=-1.257
    block(soot,canopy,3.193,.97,4.224,.074,2.278,enamel,.156)
    block(signFace,canopy,2.816,2.074,4.285,.471,.105)
    letters('Mister Jiu’s',canopy,2.839,2.136,3.887,.533,gilt,script)
    letters('28',.172,1.749,.144,1.801,1.192,'#fff2d4')
    for(const s of sides){
      section(canopy+s*2.085,1.069,s*pi/2,()=>{
        block(signFace,0,2.939,.014,2.023,.742,.084)
        letters('28',-.652,2.826,.067,.597,.463,'#fff7ef')
        letters('Waverly',.292,2.828,.067,1.381,.398,gilt,script)
      })
      block(iron,.172+s*.287,2.443,.362,.182,.135,.455,metal)
      ball(0xffe6b7,.172+s*.287,2.379,.516,.079,.039)
    }
    const [wash,brush]=canvas(96,96)
    const fade=brush.createRadialGradient(48,48,0,48,48,48)
    fade.addColorStop(0,'rgba(255,185,80,.67)')
    fade.addColorStop(.46,'rgba(230,141,45,.23)')
    fade.addColorStop(1,'rgba(216,129,34,0)')
    brush.fillStyle=fade
    brush.fillRect(0,0,96,96)
    const haze=luminous({map:wash,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
    part(cards,haze,0xffc681,.172,2.018,.136,2.765,2.649,1)
    part(cards,haze,0xffce87,-1.619,.033,1.003,4.719,3.977,1,-pi/2)

    // Individually tilted letters on the stacked black sign cans.
    const x=-2.935,z=1.741
    for(const y of [3.467,6.433])block(iron,x,y,.846,.085,.105,1.717,metal)
    block(iron,x,5.164,z,.22,3.491,.656,metal)
    for(const [i,char] of [...'MISTERJIUS'].entries()){
      const y=6.697-i*.337-(i>5?.105:0)
      block(0x796c5d,x,y,z,.291,.334,.731,metal)
      block(signFace,x,y,z,.302,.307,.698)
      for(const s of sides)section(x+s*.154,z,s*pi/2,()=>{
        section(0,.008,0,()=>{
          basis.multiply(new T.Matrix4().makeRotationZ([.31,0,.215,.03,0,-.221,.158,-.274,0,.057][i]))
          letters(char,0,0,0,.684,.343,'#fff7e6')
          if(i===8)letters('’',.149,.058,.007,.21,.197)
        },y)
      })
    }
  }

  const rings=new T.CylinderGeometry(1,1,1,36)
  if(id===2)cinema()
  if(id===3)nopa()
  if(id===4)balboa()
  if(id===5)waverly()
  for(const [mat,shapes] of batches)for(const [shape,list] of shapes){
    const mesh=new T.InstancedMesh(shape,mat,list.length)
    for(const [i,[matrix,color]] of list.entries()){
      mesh.setMatrixAt(i,matrix)
      mesh.setColorAt(i,new T.Color(color))
    }
    mesh.castShadow=mesh.receiveShadow=!mat.transparent&&!mat.isMeshBasicMaterial
    mesh.computeBoundingSphere()
    root.add(mesh)
  }
  return root
}

// The south edge of Washington Square along Union. An independent set of
// painted surfaces for glass, cloth and the newly exposed siding at Powell.
import * as T from 'three'
import {canvas} from './shapes.js'
import {sash,bay} from './taylor.js'
import {planter} from './scenery-garden.js'
import {fireEscape,cornice} from './masonry.js'

const pair=[-1,1],cream=0xf6e5c8,black=0x292724,green=0x184637
const red=0xb62621,walnut=0x79523e,sand=0xd8b693,brick=0xa15e4a

export function unionPaint(){
  const [map,g]=canvas(1024,1024)
  function type(text,x,y,w,font,color){
    g.font=font;g.fillStyle=color;g.fillText(text,x,y,w)
  }
  function stripe(x,y,w,h,c){
    g.fillStyle=c;g.fillRect(x,y,w,h)
  }
  g.textAlign='center'
  stripe(0,0,1024,254,'#f7eed6')
  type('Giovanni',513,153,601,'italic bold 162px Georgia','#145244')
  type('ITALIAN  SPECIALTIES',520,215,546,'italic bold 52px Arial','#ac2423')
  for(const i of pair){
    const x=513+i*405
    for(const [r,c] of [[89,'#ad8a52'],[82,'#fff6d5'],[73,'#1b5f4a']]){
      g.beginPath();g.arc(x,129,r,0,Math.PI*2);g.fillStyle=c;g.fill()
    }
    stripe(x-70,100,140,56,'#ad2820')
    type(i<0?'PANZEROTTI':'RAVIOLI',x,139,126,'bold 30px Arial','#ffedca')
  }
  type('Mario’s',255,367,386,'italic bold 112px Georgia','#f9c57b')
  type('BOHEMIAN',256,456,455,'900 88px Arial','#ffefd9')
  type('CIGAR STORE',256,522,451,'bold 68px Arial','#ffefd9')
  type('Cafe',256,626,338,'italic bold 122px Georgia','#ffefd9')
  type('CAFFÈ    ESPRESSO    CAPPUCCINO',256,701,457,'bold 43px Arial','#eaddc7')
  stripe(512,264,512,239,'#194439')
  type('BOHEMIAN',768,367,443,'bold 64px Georgia','#fff1cf')
  type('CIGAR STORE',768,426,400,'52px Georgia','#fff1cf')
  type('PANINI',601,587,152,'bold 43px Georgia','#37231a')
  type('CANNOLI',836,587,196,'bold 40px Georgia','#fff7d8')
  type('CAPPUCCINO',764,620,319,'bold 19px Georgia','#f9efc9')
  stripe(517,631,504,97,'#2b3440')
  stripe(544,646,407,66,'#982d22')
  type('SOFT SERVE',741,698,355,'italic 900 57px Arial','#ffeedc')
  for(let j=0;j<21;j++)for(const y of [650,707])stripe(558+19*j,y,5,3,'#ffdb9f')
  for(let i=0;i<4;i++){
    g.beginPath()
    g.arc(955+i*2,696-i*12,22-i*2,0,2*Math.PI)
    g.fillStyle='#fff0c9';g.fill()
  }
  // Sun-bleached paint and the unpainted courses left under the old ad.
  stripe(0,735,1024,289,'#a04e2f')
  stripe(0,742,1024,18,'#36392c')
  stripe(0,989,1024,18,'#3c4333')
  type('EAT',260,841,388,'900 116px Georgia','#fcf3db')
  type('CARNATION',258,899,441,'bold 54px Georgia','#f7e8cf')
  type('MUSH',253,984,439,'bold 104px Georgia','#f7ecd3')
  type('KIN',844,889,119,'bold 61px Georgia','#c7b499')
  type('AT ALL',850,971,239,'bold 52px Georgia','#d6c6ad')
  stripe(615,873,8,112,'#355441')
  for(let j=0;j<22;j++){
    g.beginPath();g.arc(619+36*Math.sin(j*3.34),854+29*Math.cos(j*2.46),20,0,Math.PI*2)
    g.fillStyle=j%2?'#ab8768':'#bc9a79';g.fill()
  }
  let seed=579
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<27000;i++){
    const x=rand()*1024
    g.globalAlpha=rand()*(.36+.51*Math.exp(-(((x-470)/220)**2)))
    stripe(x,735+rand()*289,rand()*14,rand()*6,i%4?'#b6a791':'#42332c')
  }
  g.globalAlpha=1
  for(let j=744;j<1024;j+=18){
    stripe(0,j,1024,2,'#55493d')
    stripe(0,j+2,1024,1,'#ddc5a9')
  }
  return new T.MeshStandardMaterial({map,vertexColors:true,roughness:.87,alphaTest:.52})
}

function paint(p,x,y,z,w,h,l,t,r,b){
  p.panel('unionPaint',0xffffff,x,y,z,w,h,[l/1024,1-b/1024,r/1024,1-t/1024])
}

function specialty({p,w,grade},shop){
  const gray=0x555354,height=8.78
  p.box(gray,w-.028,height-3.55,10,0,(height+3.55)/2,-5)
  for(const s of pair){
    bay(p,1.702*s,2.965,4.182,8.72,1,gray,0xe0dcd1,null,false,true)
    p.box(gray,.41,5.19,1.19,2.106*s,1.159,-.658)
    const a=1.877*s
    shop(p,a,1.877,.046,3.194,red,'market')
    for(const dy of [1.037,2.687])p.box(cream,1.82,.045,.063,a,dy,.14)
    p.box(gray,2.054,1.475,.214,a,.188,.071)
    p.box(gray,.29,4.81,1.058,s*.963,1.457,-.426)
    p.rod(black,[s*.697,.972,.53],[s*.697,1.249,-.41],.019)
    p.rod(black,[s*.697,.133,.53],[s*.697,.972,.53],.02)
    p.box(gray,.611,4.73,.631,s*3.086,1.468,-.323)
  }
  shop(p.local(0,0,-.74),0,1.64,.433,3.21,red,'market',true)
  for(let i=0;i<3;i++)p.box(0x9d958c,1.698,.222,1.483-i*.336,0,.053+.139*i,.04-.168*i)
  for(const s of pair)p.box(red,.096,2.238,.23,s*.634,1.585,-.518)
  for(let j=0;j<6;j++)p.box(0x948d82,.029,2.969,.059,2.904+j*.083,1.48,.029)
  p.box(gray,w,.915,.576,0,3.532,-.27)
  p.box(0xaa8d58,4.63,1.167,.19,0,3.627,.216)
  paint(p,0,3.625,.319,4.539,1.083,7,7,1016,247)
  for(const i of [-1,0,1]){
    const c=[green,cream,red][i+1]
    p.box(c,1.819,.066,.823,i*1.822,3.032,.403,.147)
    p.box(c,1.819,.247,.081,i*1.822,2.862,.809)
  }
  paint(p,0,2.863,.859,.739,.196,523,529,677,602)
  paint(p,1.824,2.863,.859,.837,.192,732,528,946,603)
  paint(p,-1.824,2.863,.859,1.169,.144,594,601,934,625)
  // Sidewalk sandwich board and folding bistro seats.
  const q=p.local(1.302,grade(1.302),1.103)
  for(const s of pair)q.box(black,.68,1.05,.068,0,.499,s*.165,s*-.31)
  for(let j=0;j<5;j++)q.box(cream,.43,.014,.012,0,.79-j*.101,.112+j*.032)
  const table=p.local(-1.974,grade(-1.974),1.3)
  table.rod(black,[0,0,0],[0,.733,0],.045)
  table.rod(0x9cd1c6,[0,.713,0],[0,.757,0],.351)
  for(const s of pair){
    const seat=table.local(s*.56,0,0,-s*Math.PI/2)
    for(const x of [-.17,.17])for(const i of pair)seat.rod(green,[x,0,.216*i],[x,i===1?.915:.47,-.216*i],.018)
    for(const y of [.69,.824])seat.box(0x91c8be,.441,.077,.04,0,y,-.19)
    seat.box(0x91c8be,.442,.049,.428,0,.464,0)
  }
}

// A rounded rust-coloured turret faces Columbus. The diagonal storefront
// below it follows the clipped lot line all the way to the rear wall.
function bohemian({p,w,grade},shop){
  const high=11.06,low=3.538,depth=12.29,r=w/2
  const yaw=2*Math.PI/3,run=depth/Math.sin(yaw)
  const side=p.local(r,0,0,yaw).local(run/2,0,0)
  const back=r+run*Math.cos(yaw)
  side.face('ground',0xafa394,[-run/2,-.025,3.388],[run,-.025,3.388],[run,-.025,-1.5],[-run/2,-.025,-1.5],[0,0,6,2])
  side.box(0xb3b0a6,run*1.5,.209,.162,run*.25,-.135,3.399)
  // A short return along the closed arm hides the party wall behind
  // Mario's. The shop bays sit back from the narrow point of the block.
  const next=side.local(run*.5+6.4,0,0)
  next.box(0xb57c63,12.77,7.57,10.11,0,7.363,-5.119)
  next.box(0x584132,12.77,5.322,8.802,0,.929,-5.762)
  cornice(next,12.785,11.13,cream,walnut,true)
  for(const s of pair){
    bay(next,3.21*s,4.77,3.645,10.71,2,0xc5916c,cream,null,false,true)
    shop(next,3.22*s,6.104,.01,3.61,green,'dining')
    next.box(green,6.22,.124,1.199,3.21*s,3.003,.545,.295)
  }
  p.box(sand,r+back,high-low,.067,(back-r)/2,(high+low)/2,-depth)
  const roof=[[-r,high,0],[r,high,0],[back,high,-depth],[-r,high,-depth]]
  for(const y of [high,low])p.face('stone',sand,...roof.map(([x,,z])=>[x,y,z]))
  p.box(sand,r+back,high-low,depth-.088,(back-r)/2,(low+high)/2,-depth/2)
  p.box(sand,w,.286,.462,0,high-.14,-.094)
  for(const [f,width] of [[p,w],[side,run]]){
    f.box(sand,width,high-low,.088,0,(high+low)/2,-.051)
    f.box(walnut,width,.205,.217,0,high-.05,.043)
    for(const x of [-width*.4,.21]){
      for(const y of [5.592,9.081])sash(f,x,y,1.179,1.97,cream,false,false,true)
    }
    for(let j=0;j<5;j++){
      const x=width*((j+.5)/5-.5),span=width/5
      const door=j===(f===p?1:3)
      if(f===p&&j===4||f===side&&j===0)continue
      shop(f,x,span-.082,0,low,sand,door?'lobby':j%2?'bar':'dining',door)
      if(!door){
        f.box(red,span-.116,.619,.096,x,.297,.131)
        f.box(black,span-.317,.359,.06,x,.342,.192)
        f.box(red,span-.225,.091,.052,x,1.008,.141)
      }
      f.box(cream,.199,3.736,.301,x-span/2,1.663,.029)
      f.box(cream,.347,.133,.388,x-span/2,3.391,.033)
      if(f===side&&j===1)paint(f,x,1.958,.175,span-.439,1.749,3,266,509,726)
    }
  }
  // Shallow returns near the pointed corner leave the lettering visible
  // through both windows, without two intersecting deep interiors.
  for(const [f,x] of [[p,w*.4],[side,-run*.4]]){
    const t=f.local(x,0,0)
    t.box(red,2.818,.848,.257,0,.227,-.032)
    t.box(black,2.504,.361,.057,0,.349,.115)
    for(const s of pair)t.box(cream,.167,low,.277,s*1.339,low/2,.028)
    t.panel('light',0x664536,0,2.033,-.223,2.454,2.914,undefined,.191)
    t.panel('glass',0x93a4a7,0,2.027,.03,2.55,2.899)
    t.box(red,2.581,.097,.096,0,.917,.065)
    t.box(sand,2.581,.097,.096,0,2.919,.065)
    paint(t,0,1.939,.096,2.036,1.802,3,266,509,726)
  }
  // The second bay projects above the cafe's Union Street windows.
  const bx=-2.675
  bay(p,bx,3.37,low,high,2,brick,cream,null,false,true)
  p.box(black,3.434,.165,.874,bx,low,.402)
  const q=p.local(r-1.151,0,-.704)
  for(let i=-2;i<=5;i++){
    const a=i*Math.PI/9,face=q.local(2.01*Math.sin(a),0,2.01*Math.cos(a),a)
    face.box(brick,.741,high-low,.238,0,(high+low)/2,-.114)
    for(const y of [low,high-.121])face.box(black,.771,.184,.35,0,y,.003)
    if(i%2===0){
      for(const y of [5.531,9.058])sash(face,0,y,.759,2.148,cream,false,false,true)
      face.box(black,.742,.673,.085,0,7.257,.089)
      for(const s of pair)face.box(sand,.226,.226,.051,s*.178,7.257,.166,0,.785)
    }
  }
  for(const y of [low,high])q.rod(brick,[0,y-.053,0],[0,y+.056,0],2.041)
  const canopy=side.local(-run*.28,0,.053)
  canopy.box(green,6.01,.15,1.453,0,3.104,.662,.246)
  canopy.box(green,6.01,.586,.157,0,2.751,1.337)
  paint(canopy,0,2.751,1.426,1.667,.551,519,270,1018,496)
  for(let j=-4;j<=4;j++)canopy.globe(0xffdb9e,j*.662,2.413,1.374,.048,.063,.048)
  for(const x of [-4.11,1.023,4.202])planter(p,grade,x,.73,566)
  // Metal support structure for the billboard above the asymmetric bays.
  const board=p.local(.41,high,0,.083)
  for(const x of [-4.23,-.26,4.146]){
    board.box(black,.097,3.218,.103,x,1.539,.053)
    board.rod(black,[x,2.387,0],[x,0,-2.535],.049)
  }
  board.box(0x453734,10.306,2.618,.146,0,1.818,.131)
  board.box(0x734637,10.073,2.427,.077,0,1.822,.219)
  for(const s of pair)board.box(cream,9.754,.057,.044,0,1.81+s*1.076,.299)
  paint(board,0,1.81,.321,9.744,2.083,522,633,1018,726)
  for(const x of [-3.283,0,3.283]){
    board.box(black,.093,.141,.412,x,3.16,.301)
    board.box(0x887e71,.467,.12,.377,x,3.242,.48,.216)
  }
}

// The ground floor continues west behind the terrace. The upper floors
// share the two window levels, dark belt course and flat parapet at Joe's.
function westWing({p,w,grade},height,shop){
  const stone=0xd1be9c,trim=0x4a3830,wall=0x5b574b
  p.box(stone,w-.023,height-3.49,13.59,0,(height+3.49)/2,-6.788)
  p.box(wall,w-.017,5.42,12.17,0,.772,-7.49)
  p.box(trim,w,.54,.158,0,height-.67,.022)
  p.box(trim,w,.116,.221,0,height-.06,.044)
  for(const s of pair){
    const x=s*w*.359
    bay(p,x,4.742,4.036,height,2,stone,trim,null,false,true)
    p.box(trim,2.556,.54,.155,x,height-.67,.785)
    for(const y of [5.98,9.4])sash(p,2.565*s,y,1.207,2.028,trim,false,false,true)
  }
  for(const y of [5.98,9.4])for(const s of pair)sash(p,.807*s,y,1.106,2.017,trim,false,false,true)
  fireEscape(p,0,4.804,2,3.42,4.562,0x514a40)
  p.box(wall,w,.682,.345,0,3.708,.107)
  p.box(trim,w,.11,.343,0,3.97,.164)
  for(let i=-2;i<=2;i++){
    const span=w/5,x=span*i
    shop(p,x,span-.373,grade(x),3.61,black,i===2?'lobby':'dining',i===0||i===2)
    p.box(wall,.391,4.216,.426,x-span/2,1.443,.087)
    p.box(wall,.577,.331,.515,x-span/2,3.181,.073)
    if(i!==2){
      p.box(0xc59d53,span-.188,.078,1.445,x,3.013,.709,.358)
      p.box(0xe7cb8c,span-.196,.228,.103,x,2.671,1.367)
      for(const s of pair)p.rod(black,[x+s*1.429,2.516,0],[x+s*1.429,2.816,1.328],.028)
    }
    if(i<2)planter(p,grade,x-span/2,.692,619+i)
  }
  const screen=p.local(0,0,1.967)
  screen.box(0x312d28,14.47,.093,1.468,0,2.42,0,.046)
  for(let i=-3;i<=3;i++){
    const x=i*2.027
    screen.box(black,2.02,1.003,.127,x,.395,.677)
    screen.box(green,2.014,.204,.24,x,.955,.672)
    screen.box(black,.074,2.537,.087,x-1.015,1.145,.679)
    screen.panel('glass',0xc8c6bc,x,1.677,.674,1.944,1.454)
    screen.rod(black,[x,.029,0],[x,.836,0],.045)
    screen.box(cream,.833,.064,.679,x,.85,0)
    screen.globe(0xffd476,x,2.21,.12,.123,.089,.124)
    for(let j=0;j<7;j++){
      const t=x-.758+j*.239
      screen.foliage(j%2?0x94ab70:0x718650,t,1.093,.773,.411,.416,j*.37,.15,j*.8)
      if(!(j%3))screen.globe(0xf19b78,t,1.113,.817,.067,.047,.056)
    }
  }
  screen.box(black,.082,2.486,.098,7.099,1.167,.68)
}

// The 2025 street panoramas still showed the Verdi building. The exposed
// wall, grade and open space are based on the June 2026 demolition photos.
function powellLot(world,road){
  const u=road.blocks[8],powell=road.blocks[13],y=u.y(27)+.154
  const q=world.local(u.x,y,u.z)
  const wall=q.local(29.364,0,25.41,-2.15),w=17.633,h=10.173
  wall.box(0xd2c3a9,w,h+3,7.415,0,(h-3)/2,-3.765)
  wall.panel('stone',0xe6dcc9,0,h/2-.5,0,w,h+1,[0,0,7,4],.506)
  for(let j=0;j<37;j++)wall.box(0x9f9480,w,.021,.029,0,j*.157,.017)
  paint(wall,-.958,7.989,.047,15.61,4.22,4,742,1020,1014)
  wall.box(0x4e4c43,w+.107,.185,.284,0,h,.029)
  const face=wall.local(-w/2,0,-3.69,-Math.PI/2)
  face.box(sand,7.41,10.36,.125,0,4.858,-.077)
  for(const s of pair){
    for(const level of [4.915,8.285])sash(face,s*1.76,level,1.125,2.09,cream,false,false,true)
    face.box(green,3.198,3.44,.21,s*1.767,1.302,.034)
    face.panel('glass',0x6c8f7d,s*1.767,1.698,.149,2.946,2.34)
  }
  cornice(face,7.5,10.144,cream,sand)
  // Crushed concrete inside the works. The two street-facing edges
  // follow their respective sidewalk heights.
  const union=x=>u.y(x)+.141-y,side=z=>powell.y(z)+.134-y
  q.face('ground',0xa89582,[11.11,side(27),27],[11.11,side(9.8),9.8],[47.16,union(47),9.8],[34,0,35],[0,0,9,7])
  let rng=659
  const rand=()=>{rng=rng*16807%2147483647;return rng/2147483647}
  for(let j=0;j<64;j++){
    const z=14+rand()*11
    q.box([0x928577,0xada292,0x9f785f][j%3],.4+rand()*1.259,.18+rand()*.558,.6+rand()*.934,13.53+rand()*(23-z*.5),side(z)*.654+.113,z,rand()*.91,rand()*.32)
  }
  function fence(f,length,grade){
    const n=Math.ceil(length/3.3),width=length/n,tone=0x96938c
    for(let j=0;j<n;j++){
      const a=width*j,l=grade(a),r=grade(a+width)
      const panel=f.local(a,l,0)
      panel.rod(tone,[0,-.14,0],[0,2.26,0],.047)
      for(const t of [.047,2.115])panel.rod(tone,[0,t,0],[width,t+r-l,0],.027)
      panel.face('stone',0x4c534c,[0,0,-.055],[width,r-l,-.055],[width,1.47+r-l,-.055],[0,1.47,-.055],undefined,.618)
      for(let k=0;k<10;k++){
        const x=width*k/10
        for(const s of pair)panel.rod(tone,[x,1.43,-.01],[x+.313*s,2.115,.002],.008)
      }
      if(j===1||j===n-2){
        panel.box(cream,.616,.866,.06,1.162,1.423,.031)
        panel.box(red,.528,.069,.035,1.162,1.748,.069)
        for(let k=0;k<8;k++)panel.box(black,.418-.086*(k%3),.021,.041,1.15,1.623-k*.065,.064)
      }
    }
  }
  fence(q.local(46.42,0,9.81,Math.PI),35.31,x=>union(46.42-x))
  fence(q.local(11.11,0,9.8,-Math.PI/2),17.32,z=>side(z+9.8))
  fence(q.local(46.42,0,9.81,-.68),15.55,()=>0)
}

export function unionApproach(world,road,frontage,shop){
  const u=road.blocks[8]
  const lot=(a,b)=>frontage(world,u,1,a,b)
  powellLot(world,road)
  bohemian(lot(80,94.14),shop)
  specialty(lot(94.14,101.03),shop)
  const end=road.destination.door.x-u.x-17.144
  const wing=frontage(world,u,1,101.03,end,u.y(u.length)+.16)
  // Match the street plane at the existing rounded entrance.
  wing.p=wing.p.local(0,0,.67)
  westWing(wing,road.destination.height,shop)
}

// Powell stops at the street fair. This entire western return was open
// sky when viewed from Union. Its two sidewalks descend independently.
export function powellCorner(world,road,shop){
  const union=road.blocks[7],east=road.blocks[8],base=east.y(0)+.157
  const q=world.local(east.x,base,0)
  const slope=z=>(road.blocks[17].y(0)-east.y(0))*Math.max(0,(-z-7.42)/91.48)
  const creamWall=0xf0ce89,top=9.585,trim=0xfff4d6,dado=0x445363,claret=0x962523
  const w=147-(10+12*127/15)-9.803,depth=20.926
  const p=q.local(-9.78-w/2,0,-11.08),f=q.local(-9.78,0,-11.08-depth/2,Math.PI/2)
  p.box(creamWall,w,top-4.704,depth,0,(top+4.704)/2,-depth/2)
  p.box(dado,w,7.54,depth-.44,0,.962,-depth/2-.212)
  for(const [side,length] of [[p,w],[f,depth]]){
    cornice(side,length,top,trim,0xcd9952,true)
    side.box(trim,length,.227,.283,0,4.71,.088)
    for(let j=0;j<3;j++){
      const x=(j-1)*length*.308
      bay(side,x,3.848,4.839,9.01,1,creamWall,trim,null,false,true)
    }
  }
  // Small high windows on the uphill return, individual sill heights.
  const grade=x=>union.y(147-9.78-w/2+x)+.154-base
  p.box(dado,w,6.52,.213,0,1.389,-.087)
  for(let j=0;j<4;j++){
    const x=w*(j/5-.361)
    sash(p,x,grade(x)+2.455,2.153,.942,trim,false,false,true)
    p.box(dado,2.645,.128,.751,x,grade(x)+3.066,.347,.145)
  }
  p.box(claret,1.719,4.21,.139,w/2-1.861,1.327,.069)
  for(const s of pair)p.box(walnut,.688,2.623,.147,w/2-1.861+s*.366,1.548,.105)
  // The Powell entrance sits behind the red fascia, between tall
  // cream casings. The ivory transoms carry black gooseneck lamps.
  const level=x=>slope(-11.08-depth/2-x)
  const front=f.local(.057,0,.369)
  front.box(claret,depth-.086,1.25,.46,0,4.006,-.211)
  for(let i=0;i<7;i++){
    const span=depth/7,x=span*(i-3)
    const floor=level(x)
    const door=i===2||i===6
    front.box(trim,.225,6.718,.33,x-span/2,1.269,.049)
    if(door){
      front.box(walnut,span-.187,4.612,.065,x,1.041,-.107)
      for(const s of pair){
        front.box(0x402727,1.132,2.59,.139,x+.616*s,floor+1.433,-.055)
        front.panel('light',0xc78339,x+.617*s,floor+1.951,.034,.97,.999,undefined,.339)
        front.rod(0xd2ae63,[x+.187*s,floor+1,.084],[x+.187*s,floor+1.386,.084],.023)
      }
    }else{
      front.box(0x716654,span-.177,3.666,.133,x,1.598,-.159)
      front.panel('light',0xc9a856,x,1.677,-.071,span-.255,2.45,undefined,.31)
      for(let j=0;j<10;j++)front.box(0x948042,.072,2.05,.048,x+(j-4.5)*.255,1.514,-.055)
      front.panel('glass',0xd1c9b2,x,1.805,.024,span-.192,2.766)
      front.box(claret,span-.198,3.1,.265,x,-1.02,-.049)
      for(const y of [-.053,.558,2.731,3.342])front.box(trim,span,.121,.196,x,y,.072)
    }
    front.rod(black,[x,4.486,.065],[x,4.791,.672],.029)
    front.rod(black,[x,4.667,.672],[x,4.854,.672],.134,true)
    front.globe(0xffdb8e,x,4.603,.678,.093,.057,.089)
  }
  front.box(trim,.23,7.044,.303,depth/2-.119,1.135,.063)
  // Close the back of the street below the vendor tents. Facades north
  // of the corner are background infill behind the closed diagonal.
  for(let i=0;i<10;i++){
    const a=-9.69-i*8.761,b=a-8.761
    q.face('ground',0xa29c91,[-39,slope(a)-.054,a],[1.22,slope(a)-.054,a],[1.22,slope(b)-.054,b],[-39,slope(b)-.054,b],[0,0,10,3])
  }
  for(const [z,len,h,tint] of [[-32.03,11,9.776,0xf8e4cf],[-43.07,13.68,12.51,0xc6bd9f],[-56.8,13.15,11.02,0xb69879],[-70,19.96,13.97,0xd4c4ac]]){
    const mid=z-len/2,lot=q.local(-10.105,slope(mid),mid,Math.PI/2)
    lot.box(tint,len,h+2,18,0,h/2-1,-9.077)
    cornice(lot,len,h,tint,walnut)
    for(const s of pair){
      bay(lot,s*len*.279,len*.327,3.751,h-.41,h>11.5?3:2,tint,trim,null,false,true)
      shop(lot,len*s*.245,len*.478,0,3.364,black,'closed')
    }
  }
}

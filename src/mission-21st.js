// East side of Mission, starting at 21st. The lot edges come from the
// 02-000-E footprint row. Street details follow the October 2023 survey.
import {canvas} from './shapes.js'
import {contact} from './scenery-garden.js'

const pair=[-1,1], iron=0x252528, bronze=0x39302b, limestone=0x969185
const trim=0xbdb5a4, granite=0xb8b9b5, ink=0x171b30, white=0xe2e3df

// All of the lettering and pasted paper share a single sheet. The lot
// fence and exposed party walls have different layers of paint and paper.
export function missionPrints(){
  const [map,g]=canvas(1024,1024)
  let seed=2525
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const rect=(bg,x,y,w,h)=>{g.fillStyle=bg;g.fillRect(x,y,w,h)}
  g.textAlign='center'
  const type=(font,fg,str,x,y,w)=>{
    g.fillStyle=fg;g.font=font;g.fillText(str,x,y,w)
  }
  const colors=['#edc368','#b44231','#1d7776','#2d243e','#cee0d1','#161723','#e6788d']
  rect('#a08972',0,0,1024,512)
  for(let i=0;i<100;i++){
    const x=random()*1130-120,y=random()*320-65
    rect(colors[i%7],x,y,48+random()*85,100+random()*118)
  }
  // Small runs of concert bills, frayed along the lower edge.
  for(let i=0;i<8;i++){
    g.save()
    g.translate(71+120*i,133+random()*65)
    g.rotate((random()-.5)*.16)
    const fg=colors[i<3?0:4],bg=colors[i<3?3:i<5?1:2]
    rect(bg,-58,-114,116,215)
    type('900 30px Georgia',fg,i<3?'CUMBIA':i<5?'BOLERO':'NOCHE',0,-77,106)
    type('bold 14px Arial',fg,'E N   V I V O',0,-55,97)
    for(let k=0;k<15;k++){
      g.fillStyle=fg;g.beginPath();g.ellipse(0,-29,4,17,0,0,Math.PI*2);g.fill()
      g.rotate(Math.PI*2/15)
    }
    type('900 22px Arial',fg,'MISIÓN',0,72,94)
    for(let j=0;j<18;j++)rect('#cebfa6',random()*111-58,89+random()*10,8,22)
    g.restore()
  }
  // Painted outlines on the adjoining walls. Crop a portion of these
  // into the fence to carry the paint over the torn playbills.
  for(let i=0;i<2;i++){
    g.save()
    g.beginPath();g.rect(i?0:452,i?321:0,1024,i?191:318);g.clip()
    if(i)rect('#9d8875',0,321,1024,191)
    g.translate(i?0:464,i?405:192)
    for(let j=0;j<3;j++){
      g.beginPath()
      for(let k=0;k<6;k++){
        const a=j*350+k*56,b=random()*50
        g.moveTo(a,64-b)
        g.lineTo(a+27,-57+b);g.lineTo(a+68,-69+b)
        g.bezierCurveTo(a+9,6,a+129,-39,a+30,57)
        g.lineTo(a,64-b)
      }
      g.lineJoin='round'
      for(const [fg,w] of [['#d4c5b6',28],['#221f29',21],[colors[(i+j*2+2)%7],12]]){
        g.strokeStyle=fg;g.lineWidth=w;g.stroke()
      }
    }
    g.restore()
  }
  for(let i=0;i<4100;i++)rect(random()<.5?'#1515264a':'#fffae953',random()*1024,random()*508,random()*8,random()*4)
  rect('#bc7363',0,512,512,256)
  for(let i=0;i<2;i++)for(let j=0;j<41;j++){
    rect('#5a2320',j*12+11,523+i*218,6,11)
    if(j<17)rect('#5a2320',11+i*478,536+j*12,11,6)
  }
  type('bold 85px Georgia','#4c2024','QosQo',256,621,392)
  type('italic bold 46px Georgia','#4c2024','MAKY',314,675,261)
  type('bold 25px Arial','#572930','PERUVIAN   HANDCRAFTS',256,724,431)
  rect('#f2f5f5',512,512,512,256)
  g.strokeStyle='#879ba2';g.lineWidth=4
  g.stroke(new Path2D('M768 555 C732 540 732 566 749 600 Q755 609 760 585 Q768 566 776 585 Q782 611 787 600 C805 566 804 540 768 555'))
  type('38px Arial','#243b50','THE SMILE CENTER',768,664,477)
  type('23px Arial','#516977','D E N T A L   G R O U P',768,704,404)
  rect('#13172a',0,768,1024,256)
  ;[...'2501'].forEach((n,i)=>type('bold 53px Georgia','#fff1d6',n,561,826+i*58,61))
  type('bold 68px Georgia','#fceddc','COME',826,886,256)
  type('bold 68px Georgia','#fceddc','INSIDE',826,958,256)
  // Painted reflections of the opposite roofline, street wires and palm.
  // These are a small, repeated background behind real glass and frames.
  g.save()
  g.beginPath();g.rect(256,768,256,256);g.clip();g.translate(256,768)
  const sky=g.createLinearGradient(0,0,0,256)
  sky.addColorStop(0,'#8495a1');sky.addColorStop(.5,'#68797d');sky.addColorStop(1,'#262d30')
  rect(sky,0,0,256,256)
  for(let i=-1;i<=4;i++){
    const x=58*i+7,y=[99,113,138,102,113,136][i+1]
    rect('#454a4d',x,y,59,165);rect('#343c40',x-2,y,63,5)
    for(let a=0;a<3;a++)for(let b=0;b<3;b++)
      rect((a+b+i)%3?'#30373a':'#555450',x+a*16+6,y+b*29+11,11,19)
  }
  rect('#333734',106,52,6,198)
  for(let k=0;k<31;k++){
    g.save();g.translate(109,59);g.rotate(k*2.4)
    g.fillStyle=k%2?'#303538':'#364340';g.beginPath()
    g.ellipse(18,0,21,2+random()*4,0,0,2*Math.PI);g.fill();g.restore()
  }
  for(let i=0;i<2;i++){
    g.strokeStyle='#252d30';g.lineWidth=.88;g.beginPath()
    g.moveTo(0,84+12*i);g.lineTo(256,51+12*i);g.stroke()
  }
  for(let i=0;i<8;i++)rect(i%3?'#29313249':'#a6a89a0a',32*i,0,27,256)
  for(let i=0;i<90;i++)rect('#171b2136',random()*256,random()*256,random()*14,1)
  g.restore()
  rect('#13172a',0,768,256,256)
  type('bold 26px Arial','#e0ded2','V A N G U A R D',128,899,237)
  type('14px Arial','#e0ded2','P R O P E R T I E S',128,925,224)
  return map
}

function reflection(p,x,y,z,w,h,variant){
  const u=.254+.045*(variant%4)
  p.panel('missionPrints',0xd0d2ce,x,y,z,w,h,[u,.003,u+.108,.245],.513)
}
function print(p,uv,x,y,z,w,h){
  p.panel('missionPrints',0xffffff,x,y,z,w,h,uv)
}

// The five high windows on 21st turn the corner to flank the entrance.
// Model both sides of each curved reveal so it reads from the crosswalk.
function fan(p,r,y,z){
  const circle=(k,d,b)=>[d*Math.cos(k*Math.PI/22),y+d*Math.sin(k*Math.PI/22),b]
  for(let i=0;i<22;i++){
    const a=circle(i,r,z),b=circle(i+1,r,z)
    p.face('stucco',0x394044,[0,y,z],a,b,[0,y,z])
    p.face('stucco',limestone,a,b,circle(i+1,r,.08),circle(i,r,.08))
    p.face('stucco',trim,circle(i,r,.08),circle(i,r+.29,.08),circle(i+1,r+.29,.08),circle(i+1,r,.08))
    for(const [d,c,front] of [[r-.03,bronze,z+.035],[r+.29,trim,.098]])
      p.rod(c,circle(i,d,front),circle(i+1,d,front),.044)
    // Fill the spandrels behind the moulding.
    const u=circle(i,r,-.013),v=circle(i+1,r,-.013)
    p.face('stucco',limestone,u,v,[v[0],y+r+.47,v[2]],[u[0],y+r+.47,u[2]])
  }
  p.face('stucco',trim,[-.126,y+r-.07,.16],[.126,y+r-.07,.16],[.217,y+r+.444,.16],[-.217,y+r+.444,.16])
  for(const s of pair){
    p.box(trim,.44,.143,.235,s*(r+.173),y,.034)
    p.box(bronze,.082,r*.87,.083,s*r*.5,y+r*.434,z+.043)
  }
}

function banner(p,x){
  for(const y of [3.52,6.79])p.rod(iron,[x,y,-.051],[x,y,1.18],.032)
  p.box(ink,.045,3.223,1.013,x,5.151,.581)
  for(const s of pair){
    const q=p.local(x,3.74,.581,s*Math.PI/2)
    print(q,[.006,.071,.244,.156],0,0,.028,.979,.383)
  }
}

function bankFace(p,w,h,entry){
  const step=entry?w*.368:w/5, rise=h-2.27
  for(const [y,t,d,c] of [[rise-.2,.13,.36,trim],[rise,.23,.51,limestone],
    [rise+.34,.51,.28,limestone],[rise+.63,.109,.59,trim],[rise+.858,.16,.79,trim],
    [h-.655,1.12,.13,limestone],[h-.073,.153,.401,trim]]){
    p.box(c,w,t,d,0,y,-.034)
    if(entry)p.box(c,w*.519,t,d+1.28,0,y,.49)
  }
  const teeth=Math.floor(w/.2)
  for(let j=0;j<teeth;j++){
    const x=(j+.5-teeth/2)*w/teeth
    p.box(trim,.105,.126,.159,x,rise+.714,entry&&Math.abs(x)<w*.26?1.318:.227)
  }
  for(const y of [rise-.32,rise+.211,rise+.811,h-.21]){
    const d=y>h-.4?.092:.254
    p.box(0x776e62,w,.039,d+.061,0,y,d/2)
    if(entry)p.box(0x756c63,w*.516,.041,d+.058,0,y,1.121+d/2)
  }
  for(const s of pair)for(const fraction of [.487,.268,.198]){
    p.box(limestone,.171,1.067,.167,s*w*fraction,h-.651,entry&&fraction<.25?1.11:.064)
  }
  const bays=entry?[-1,1]:[-2,-1,0,1,2]
  for(const j of bays){
    const x=step*j,r=entry?1.138:1.21,head=entry?6.59:5.24
    const a=p.local(x,0,0)
    if(!entry)fan(a,r,head,-.421)
    const sill=1.482
    reflection(a,0,(head+sill)/2,-.403,2*r,head-sill,j+3)
    a.box(0x23303a,2*r,head-sill,.081,0,(head+sill)/2,-.478)
    a.panel('light',0x47515a,0,(head+sill)/2,-.422,2*r,head-sill,undefined,.21)
    a.panel('glass',0x9dbacb,0,(head+sill)/2,-.274,2*r,head-sill)
    for(const z of [sill,head-.95,head])a.box(bronze,2*r,.125,.154,0,z,-.352)
    for(const s of pair){
      a.box(limestone,.23,head-sill,.556,s*(r+.111),(head+sill)/2,-.251)
      a.box(bronze,.082,head-sill,.147,s*(r-.047),(head+sill)/2,-.371)
    }
    a.box(trim,2*r+.25,.14,.79,0,sill-.069,-.171)
    a.box(limestone,2*r+.13,1.074,.72,0,.864,-.355)
    for(const s of pair)a.box(0x777064,.056,head-sill,.088,s*(r+.036),(head+sill)/2,.056)
    a.box(0x777064,2*r+.207,.064,.127,0,sill-.17,.042)
    if(entry){
      a.box(iron,1.048,.388,.054,0,.357,.065)
      for(let k=-5;k<=5;k++)a.box(granite,.023,.382,.072,k*.09,.357,.102)
      a.box(limestone,2*r+.29,rise-head,.77,0,(head+rise)/2,-.366)
      a.box(trim,2*r+.19,.061,.121,0,head+.112,.026)
    }
  }
  for(const s of pair){
    const margin=w/2-step*(entry?1:2)-(entry?1.138:1.21)
    p.box(limestone,margin,h+1,.97,s*(w-margin)/2,(h-1)/2,-.489)
    p.box(granite,entry?w/2-1.568:w/2,1.685,.943,s*(entry?w/4+.784:w/4),-.11,-.423)
    p.box(trim,entry?w/2-1.568:w/2,.12,1.015,s*(entry?w/4+.784:w/4),.693,-.423)
    banner(p,s*w*(entry?.458:.299))
  }
  if(!entry){
    for(let k=-1.5;k<=1.5;k++){
      p.box(limestone,step-2.42,rise,.862,k*step,rise/2,-.434)
      p.box(trim,.29,rise-.726,.245,k*step,(rise+.726)/2,.013)
    }
    p.box(limestone,w,rise-6.92,.86,0,(rise+6.92)/2,-.44)
    return
  }
  // Twin pairs of columns in front of the arched vestibule.
  const radius=1.57
  fan(p,radius,5.23,-.667)
  p.box(limestone,w*.55,rise-7.25,.894,0,(rise+7.25)/2,-.457)
  for(const s of pair){
    const gap=step-1.138-radius
    p.box(limestone,gap,rise,.916,s*(radius+gap*.5),rise/2,-.465)
    p.box(limestone,.38,5.23,.798,s*(radius+.19),2.615,-.311)
    for(const x of [2.63,4.11]){
      const q=p.local(s*x,0,.552)
      q.box(granite,1.335,1.511,1.373,0,.055,0)
      for(const [y,t,r] of [[.839,.131,.641],[.963,.122,.569],[rise-.724,.069,.512],
        [rise-.61,.151,.563],[rise-.477,.099,.634]]){
        q.rod(trim,[0,y-t/2,0],[0,y+t/2,0],r)
      }
      q.rod(limestone,[0,.948,0],[0,rise-.504,0],.489)
      q.box(trim,1.281,.141,1.299,0,rise-.354,0)
    }
    p.box(bronze,.097,4.568,.18,s*1.48,2.937,-.63)
    p.box(bronze,.093,4.52,.142,s*.804,2.936,-.68)
    p.rod(trim,[s*.095,1.421,-.467],[s*.095,2.23,-.467],.034)
    p.rod(iron,[s*1.206,1.08,1.124],[s*1.206,1.537,-.136],.023)
    for(const [y,z] of [[.156,1.124],[.613,-.136]])p.rod(iron,[s*1.206,y,z],[s*1.206,y+.924,z],.024)
    wallLight(p,s*3.36,3.985)
    const rail=s*3.363
    p.box(0x6a665e,2.963,.066,.198,rail,.647,1.201)
    p.box(0x797267,2.932,.035,.123,rail,rise-.218,1.191)
  }
  print(p,[.51,.007,.585,.24],-1.753,2.721,.1,.227,.854)
  reflection(p,0,2.935,-.814,2.964,4.544,1)
  p.box(0x273239,3.13,5.354,.09,0,2.646,-.938)
  p.panel('glass',0xa5bed2,0,2.936,-.522,3.11,4.54)
  for(const y of [.647,3.12,4.844,5.203])p.box(bronze,3.115,.116,.213,0,y,-.648)
  p.box(bronze,.073,2.548,.139,0,1.882,-.618)
  for(let i=0;i<4;i++)p.box(granite,3.094,1+i*.159,2.309-i*.341,0,-.341+i*.0795,.277-i*.17)
}

function wallLight(p,x,y){
  p.box(iron,.081,.187,.172,x,y,.042)
  p.rod(iron,[x,y-.23,.131],[x,y+.23,.131],.095)
  p.globe(0xffda95,x,y-.231,.131,.067,.041,.067)
}

function vanguard(p,w,h){
  const depth=23.48
  p.box(limestone,w-1,h+1,depth-1,.5,(h-1)/2,-(depth+1)/2)
  bankFace(p,w,h,true)
  bankFace(p.local(-w/2,0,-depth/2,-Math.PI/2),depth,h,false)
}

function casement(p,x,y,w,tone,shade){
  const h=1.944,cream=0xe5e2d7
  p.box(iron,w+.089,h+.085,.081,x,y,.051)
  reflection(p,x,y,.109,w,h,Math.abs(Math.floor(x)))
  p.panel('light',0x4e5a63,x,y,.098,w,h,undefined,.36)
  if(shade)p.box(shade,w*.468,h*.693,.022,x+(x>0?1:-1)*w*.25,y-.216,.118)
  p.panel('glass',0x95bbcc,x,y,.151,w,h)
  for(const s of pair){
    p.box(tone,.079,h+.137,.162,x+s*w*.5,y,.107)
    p.box(tone,w+.115,.093,.167,x,y+s*h*.5,.11)
  }
  p.box(cream,.054,h-.447,.071,x,y-.213,.149)
  p.box(cream,w,.069,.096,x,y+.476,.153)
  p.box(tone,w+.238,.08,.251,x,y-.993,.128)
}

function shopDoor(p,w,tone){
  p.box(0x1a2021,w,2.95,.147,0,1.445,-.728)
  reflection(p,0,1.241,-.61,w,2.185,2)
  p.panel('glass',0x9daabd,0,1.239,-.068,w,2.22)
  for(const j of [-1,0,1])p.box(tone,.081,2.444,.149,j*(w-.094)/2,1.23,-.117)
  for(const y of [1.024,2.347])p.box(tone,w,.098,.15,0,y,-.117)
  p.box(tone,w,.14,.161,0,.097,-.117)
  p.rod(0xb8afa1,[-.136,.821,-.021],[-.136,1.354,-.021],.021)
}

function qosqo(p,w){
  // Dark recessed passage with rows of woven goods on its side walls.
  p.box(0x392725,w,3,.141,0,1.494,-1.911)
  p.box(0x7e412b,w-.23,.46,.433,0,.197,-1.639)
  const thread=[0xa23a27,0x384a55,0xca7c3a,0xc32959,0x274e55,0xd8a661,0x954132]
  for(const s of pair){
    const rack=p.local(s*(w*.5-.153),0,-.96,-s*Math.PI/2)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.39
      rack.box(thread[j+1+s],.341,1.336,.21,x,1.47,.118)
      for(let k=0;k<6;k++)rack.box(thread[(k+j+2)%7],.347,.07,.025,x,.925+.138*k,.231)
    }
    for(const y of [.759,2.207])rack.box(0x794938,1.73,.083,.392,0,y,.087)
    for(let k=0;k<5;k++)rack.globe(thread[k+1],(k-2)*.33,2.32,.149,.145,.124,.13)
  }
  p.box(0x743226,w+.322,1.23,.905,0,3.036,.397)
  print(p,[.005,.257,.495,.492],0,3.036,.858,w+.297,1.195)
  for(const s of pair){
    const q=p.local(s*(w/2+.166),3.036,.397,s*Math.PI/2)
    print(q,[.005,.257,.495,.492],0,0,.006,.881,1.193)
  }
  const sign=p.local(-w*.467,0,1.036,.287)
  for(const s of pair)sign.box(0x864830,.64,1.01,.063,0,.496,.138*s,-s*.294)
  const a=sign.local(0,0,.304)
  a.face('missionPrints',0xffffff,[-.28,.125,-.007],[.28,.125,-.007],[.28,.881,-.236],[-.28,.881,-.236],[.65,.004,.99,.244])
}

function merchants(p,w,h,d,grade){
  const blue=0x677b90,lintel=0x485c72,step=w/3
  p.box(blue,w,h+1,d-2.03,0,(h-1)/2,-d/2-1.015)
  p.box(blue,w,h-3.427,2.074,0,(h+3.427)/2,-1.037)
  p.panel('stucco',blue,0,(h+3.427)/2,.007,w,h-3.427,[0,0,w/4,1],.85)
  p.box(lintel,w,.181,.345,0,h-.245,.062)
  p.box(blue,w,.104,.455,0,h-.108,.094)
  p.box(lintel,w-.45,.034,.089,0,h-.523,.038)
  p.box(lintel,w-.45,.028,.085,0,h-.645,.038)
  for(let j=0;j<4;j++){
    const x=step*(j-1.5)
    const edge=j===0||j===3
    const pier=edge?x-Math.sign(x)*.142:x
    p.box(blue,edge?.284:.561,4.418,2.103,pier,1.218,-1.047)
    p.box(lintel,.292,.21,.083,pier,h-.573,.047)
    if(j===3)continue
    casement(p,x+step*.5,h-2.331,1.777,lintel,[0xc4c0b3,0,0xe3e1cf][j])
    const q=p.local(x+step*.5,grade(x+step*.5),0)
    const span=step-.541
    q.box(0x847f79,span,.783,2.118,0,-.316,-.93)
    if(j===1){
      qosqo(q,span)
    }else{
      shopDoor(q,span,j?iron:0xb8b8ae)
      q.box(iron,span,1.181,.675,0,2.917,-.372)
      for(const s of pair)q.box(iron,.093,2.564,.154,s*(span/2-.047),1.231,.05)
      if(!j){
        q.box(white,2.052,1.119,.172,0,3.034,.08)
        print(q,[.505,.257,.995,.493],0,3.034,.176,2.047,1.111)
      }else{
        for(let i=-6;i<=6;i++)q.box(0x454948,.025,1.068,.041,i*.167,2.938,-.013)
      }
    }
  }
}

// 2519–21 was shuttered in the survey. A tall pedestrian opening sits
// to the left of the shop's perforated roller grille.
function shutter(p,w,h,d){
  const plaster=0xb1b9ba,shale=0x7e8d94
  p.box(plaster,w,h+1,d-.67,0,(h-1)/2,-(d+.67)/2)
  p.box(plaster,w,h-3.531,.754,0,(h+3.531)/2,-.377)
  p.panel('stucco',plaster,0,(h+3.531)/2,.009,w,h-3.531,[0,0,w/3,1.6],.88)
  p.box(plaster,w,.115,.269,0,h-.054,.05)
  p.box(shale,w,.034,.115,0,h-.679,.036)
  for(let j=0;j<4;j++)casement(p,w*(j-1.5)/4,h-2.989,1.531,white,[0xd4d7c8,0xaab8b1,0x889c97,0][j])
  for(const [x,width] of [[-w/2+.182,.364],[-2.14,1.464],[w/2-.196,.392]])
    p.box(0x848788,width,4.531,.815,x,1.266,-.386)
  const door=p.local(-3.562,0,0)
  door.box(iron,1.58,4.51,.31,0,1.256,-.518)
  for(let k=-5;k<=5;k++)door.box(0x424748,.038,3.743,.061,k*.125,1.696,-.109)
  for(const y of [.151,.517,2.475,3.383])door.box(0x414445,1.481,.055,.086,0,y,-.107)
  const window=p.local(1.405,0,0),span=w-3.588
  window.box(0x293035,span,3.294,.14,0,1.791,-.494)
  window.panel('glass',0xa9c6cd,0,2.006,-.217,span,2.02)
  window.box(shale,span,1.952,.498,0,.141,-.218)
  for(let k=0;k<29;k++){
    window.box(k<10?0x627986:0x464e4d,span,.037,.057,0,.062+k*.104,.024)
  }
  for(let i=-2;i<=2;i++)window.box(iron,.036,1.953,.065,i*1.082,2.02,.009)
  window.rod(shale,[-span/2,3.266,.158],[span/2,3.266,.158],.246)
  for(let j=-2;j<=2;j++){
    const x=j*1.203
    window.rod(iron,[x-.045,3.266,.158],[x+.045,3.266,.158],.259)
    window.rod(iron,[x,3.876,0],[x,3.893,.517],.019)
    window.box(iron,.225,.061,.214,x,3.866,.508,.258)
  }
  p.box(shale,.656,1.328,.153,-2.128,1.632,.071)
  for(const dx of [0,.078]){
    const points=[[-4.441+dx,h, .082],[-4.441+dx,4.061+dx,.082],[-2.438+dx,4.061+dx,.082],[-2.128+dx,3.774,.082],[-2.128+dx,2.268,.082]]
    for(let j=1;j<points.length;j++)p.rod(0x72787b,points[j-1],points[j],.017)
  }
}

function vacant(p,w,grade){
  // 2525–29 has address points but no building footprint. The two
  // exposed party walls run into the block behind a low pasted fence.
  for(const s of pair){
    const wall=p.local(s*(w/2-.038),0,-6.36,-s*Math.PI/2)
    wall.box(s>0?0xbda78b:0x706965,12,.1+7.72,.073,0,3.451,0)
    for(let j=0;j<19;j++)wall.box(s>0?0xab9177:0x85756c,12,.042,.052,0,2.851+j*.228,.049)
    print(wall,[.004,.505,.999,.68],0,3.71,.082,11.78,1.784)
    if(s<0)print(wall,[.991,.511,.049,.666],0,5.476,.083,11.78,1.666)
  }
  p.box(0x635e4d,w,3.941,.326,0,1.489,-9.688)
  for(let j=0;j<7;j++){
    const x=(j-3)*1.03
    for(let i=0;i<6;i++)p.foliage(0x81956a,x,3.181+.62*Math.cos(i*j),-8+i*.346,1.89,2.627,i,.09,i*.678)
  }
  const left=-w/2,right=w/2,low=grade(left),high=grade(right)
  p.face('missionPrints',0xffffff,[left,low+.03,0],[right,high+.03,0],[right,high+2.593,0],[left,low+2.593,0],[.003,.691,.997,.997],.78)
  for(let j=0;j<=8;j++){
    const x=w*(j/8-.5)
    p.box(0x50473f,.047,2.862,.154,x,grade(x)+1.194,-.063)
  }
  for(const y of [.079,2.59])p.box(0x5f5147,w,.102,.147,0,y,-.009,0,Math.atan2(high-low,w))
}

export function twentyFirst(lot,ctx,label){
  const {id,block,side,a,b,center,width,depth,grade,height,driveway}=ctx
  if(id!==2||driveway!=null)return false
  // 2500 wraps down 21st. These three spans are built in the Mission
  // chunk so the blue belt course is level all the way around the corner.
  if(block.index===73&&block.name==='21st'&&side===1&&a>=55.48)return true
  if(block.index!==0||block.name!=='Mission')return false
  if(side===1&&b<=27.34){
    if(b<=18.26&&!ctx.corner?.grade)return false
    const p=lot.local(0,grade(0),ctx.setback??0)
    if(b<=18.26)formerBank(p,width,height,ctx)
    else optician(p,width,height,depth,label)
    contact(p,x=>grade(x)-grade(0),0,.227,width,1.446)
    return true
  }
  if(side!==-1||b==null||b>56.21)return false
  // The lot planner splits the old bank in half. Build one continuous
  // portico from the first span without moving the rest of the street.
  if(b===29.12&&a>10)return true
  const bank=b<=29.12
  const w=bank?29.12-a-.026:width
  const shift=bank?(29.12+a)/2-center:0
  const base=grade(shift)
  const p=lot.local(shift,base,(ctx.setback??0)-.047),slope=x=>grade(x+shift)-base
  if(bank)vanguard(p,w,height)
  else if(b<=37.84)merchants(p,w,height,depth,slope)
  else if(b<=47.1)shutter(p,w,height,depth)
  else vacant(p,w,slope)
  contact(p,slope,0,.253,w,1.27)
  return true
}

// 2500 Mission, after the branch closed. In the July 2026 Mission Local
// photograph the blue fascia remained but the letters had been removed.
function arcade(p,w,h,n,grade,side){
  const plaster=0xbabcc0, blue=0x14538a
  const pitch=w/n,r=pitch*.414,y=h-3.55
  p.box(plaster,w,h+1,.248,0,(h-1)*.5,-.623)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*pitch
    // Short blind end at the back of the building on 21st.
    if(side&&j>=6){
      p.box(plaster,pitch,h+.978,.586,x,(h-.978)/2,-.293)
      p.box(0x69676a,.032,h,.041,x+pitch/2-.029,h/2,.018)
      if(j===8){
        const door=p.local(x,grade(x),.014)
        door.box(0x565753,1.322,2.593,.159,0,1.198,0)
        door.box(0x8d8e8a,1.172,2.464,.111,0,1.184,.056)
        door.box(iron,.194,.047,.09,.392,1.056,.138)
        for(let k=0;k<9;k++)door.box(0x464442,.777,.023,.034,0,.221+.046*k,.128)
        wallLight(door,-.793,2.271)
      }
      if(j===9)for(let i=0;i<2;i++){
        p.box(0x777c7b,.338,.66,.151,x+.411*i,1.709,.061)
        p.rod(0x777470,[x+.411*i,.177,.083],[x+.411*i,h-.147,.083],.027)
      }
    }else{
      const point=(k,z)=>[x+r*Math.cos(Math.PI*k/18),y+r*Math.sin(Math.PI*k/18),z]
      for(let k=0;k<18;k++){
        const a=point(k,.008),b=point(k+1,.008)
        p.face('stucco',plaster,a,b,[b[0],y+r+.28,b[2]],[a[0],y+r+.28,a[2]])
        p.face('stucco',0x9a9997,a,b,point(k+1,-.37),point(k,-.37))
        const right=point(k,-.369),left=point(k+1,-.369)
        const u=pt=>.254+.045*(j%4)+.054*((pt[0]-x)/r+1)
        p.face('missionPrints',0x939999,[left[0],y,-.369],[right[0],y,-.369],right,left,
          [u(left),.063,u(right),.233],.491)
      }
      p.box(iron,r*2,3.645,.145,x,y-1.803,-.432)
      p.box(0x4e4c46,r*2,.43,.317,x,y-.071,-.168)
      for(let k=-7;k<=7;k++)p.box(0x655f58,.043,.428,.038,x+k*r/8,y-.071,-.012)
      for(const s of pair){
        p.box(plaster,pitch/2-r,h+1,.493,x+s*(pitch*.25+r/2),(h-1)/2,-.244)
        if(s===1)p.box(iron,.044,y+r+.178,.051,x+pitch*.5-.017,(y+r+.178)/2,.028)
      }
    }
  }
  p.box(plaster,w,h-y-r-.153,.503,0,(h+y+r+.153)*.5,-.241)
  p.panel('stucco',plaster,0,h-.824,.019,w,1.572,[0,0,w/2,1],.866)
  p.box(blue,w+.327,.339,.448,0,h-1.77,.082)
  p.box(0x1c324d,w+.327,.066,.452,0,h-1.956,.084)
  p.box(0xd3d6d1,w+.125,.074,.201,0,h,.016)
  const span=side?pitch*6:w,count=Math.ceil(span/1.124)
  for(let j=0;j<count;j++){
    const x=(j+.5)*span/count-w*.5
    const y=grade(x)
    p.box(j%3?0x555456:0x5c595b,span/count-.009,3.27,.116,x,1.216+y,.104)
    p.box(0x444347,.016,2.816,.041,x-span/count/2,1.422+y,.158)
    p.panel('stucco',j%3?0x625d60:0x615e5d,x,1.409+y,.167,span/count-.012,2.794,[0,0,1,2],.641)
    p.box(0x6d6b6a,span/count,.056,.152,x,y+2.843,.109)
  }
  if(!side){
    p.box(blue,2.757,.5,.391,-1.726,3.062,.098)
    p.box(0xe5d6aa,.388,.557,.028,.479,2.381,.177)
    for(let i=0;i<8;i++)p.box(0x545457,i?.296:.19,.016,.011,.479,2.561-.041*i,.196)
  }
}

function formerBank(p,w,h,ctx){
  // The cross street measures 98 m. Its last 32.76 m of frontage run
  // from the 55.48 m parcel line to Mission's west building line.
  const d=32.76
  p.box(0xb2b2b3,w-.72,h+1,d-.72,-.36,(h-1)/2,-d/2-.36)
  arcade(p,w,h,3,x=>ctx.grade(x)-ctx.grade(0),false)
  p.box(0x555456,.208,3.081,.209,w/2+.071,1.224,.071)
  p.box(0x14538a,.269,.34,.268,w/2+.171,h-1.77,.172)
  const side=p.local(w/2,0,-d/2,Math.PI/2)
  const grade=x=>ctx.corner.grade(x+(d-ctx.depth)/2)-ctx.grade(0)
  arcade(side,d,h,11,grade,true)
  contact(side,grade,0,.172,d,1.229)
}

function optician(p,w,h,d,label){
  const fawn=0xad9988,slate=0x4d5351,canopy=0x646467
  p.box(fawn,w,h+1,d-1.524,0,(h-1)/2,-d/2-.762)
  p.box(fawn,w,h-2.781,1.601,0,(h+2.781)/2,-.804)
  p.panel('stucco',fawn,0,(h+2.781)/2,.009,w,h-2.781,[0,0,w/3,1.3],.855)
  p.box(fawn,w,.09,.236,0,h,.035)
  p.box(0x554338,w,3.065,.122,0,1.373,-1.433)
  p.box(0x69635c,w,.707,1.687,0,-.281,-.746)
  p.box(0x887870,.041,h-.426,.061,.052,h/2+.181,.029)
  shopDoor(p.local(1.129,0,-.382),1.279,slate)
  for(const s of pair){
    const x=s>0?3.118:-2.029,span=s>0?2.646:5.029
    const q=p.local(x,0,0)
    q.box(0x394b4b,span,1.013,.553,0,.033,-.226)
    q.box(0x9c988d,span,.069,.64,0,.562,-.206)
    for(const j of pair)q.box(slate,.112,2.461,.611,j*(span/2-.067),1.49,-.259)
    q.box(slate,.046,2.277,.077,0,1.621,.021)
    q.panel('glass',0xacbec7,0,1.65,.027,span-.14,2.079)
    const count=s>0?3:6
    for(let i=0;i<count;i++){
      const col=.736*(i-(count-1)*.5)
      const tint=[0x394b4b,0xa3653f,0x905142,0x586b74][(i+1+s)%4]
      if(i%3===0)reflection(q,col,1.621,-1.194,.707,1.936,i)
      q.box(tint,.708,1.997,.079,col,1.656,-1.244)
      for(let k=0;k<3;k++){
        const y=.787+k*.273
        q.box(0xc4b495,.701,.041,.279,col,y,-.482)
        for(const side of pair)q.rod(0x262127,[col+side*.093,y+.107,-.533],[col+side*.093,y+.107,-.38],.076)
        q.box(0x443d35,.093,.023,.042,col,y+.112,-.391)
      }
      q.globe(0xffe1ae,col,2.482,-.674,.057,.038,.057)
    }
  }
  p.box(canopy,w,.087,1.341,0,2.969,.602,.314)
  p.box(canopy,w,.344,.087,0,2.602,1.213)
  for(const s of pair){
    label(p,s<0?'optometry':'since',s*w*.25,2.602,1.265,w*.473,.316)
    const q=p.local(0,3.672,.761,s*Math.PI/2)
    if(s===1)q.box(canopy,1.512,.516,.14,0,0,0)
    label(q,'optometry',0,0,.079,1.496,.389)
  }
}

export function arcanaFront(p,w,h,label){
  const pine=0x244a3d,wood=0xae8154,face=0x234f42
  // A screen of vertical wood slats spans the left third of the green
  // facade. The plants sit behind the folding gates, inside the shop.
  p.box(face,w-.014,h-2.748,.817,0,(h+2.748)/2,-.29)
  p.panel('stucco',face,0,(h+2.748)/2,.13,w,h-2.748,[0,0,2,1],.778)
  p.box(0x132d24,w,.148,.369,0,2.762,.11)
  p.box(pine,w,.081,.292,0,h,.063)
  for(let i=0;i<18;i++)p.box(i%3?wood:0x98764e,.084,h-2.98,.185,-w*.487+i*.159,(h+2.928)/2,.222)
  label(p,'arcana',w*.191,5.397,.153,2.114,.371)
  p.box(0x1e2520,w,3.539,.18,0,1.115,-1.586)
  p.box(0x5f4f43,w,.741,1.649,0,-.321,-.793)
  for(let j=0;j<=6;j++){
    const x=w*(j/6-.5)
    p.box(pine,.104,2.849,1.587,j===0?x+.052:j===6?x-.052:x,1.392,-.753)
    if(j===6)break
    const q=p.local(x+w/12,0,0)
    if(j===3)shopDoor(q,w/6,pine)
    else{
      q.panel('glass',0x91b3bb,0,1.46,-.027,w/6-.107,2.698)
      for(let i=0;i<2;i++){
        const y=.462+i*.82
        q.box(wood,w/6-.108,.057,.455,0,y,-.729)
        q.box(i?0xb1805f:0x856145,.294,.234,.279,i*.32-.16,y+.147,-.71)
        for(let k=0;k<6;k++)q.foliage(0x6a9365,i*.32-.16,y+.446,-.719,.511,.663,k*.928,.398,k*1.428)
      }
    }
    for(const s of pair){
      for(let k=0;k<2;k++)q.rod(0x817c6e,[s*w/12,.077+k*1.31,.112],[-s*w/12,1.387+k*1.31,.112],.014)
    }
  }
}

// The two shop lots share one upper elevation on the survey. The
// projecting ochre stack is at the north end and the occupied top
// floor and oversailing wood eave are at the south end.
export function missionLofts(p,w,h,d,north,label){
  const cement=0x949688,ochre=0xd29c5d,pale=0xc4ae7b,steel=0x696f70
  const roof=north?h-2.205:h
  p.box(cement,w,roof+1,d-2.187,0,(roof-1)/2,-d/2-1.0935)
  p.box(cement,w,roof-3.544,2.333,0,(roof+3.544)/2,-1.163)
  p.box(0x56585a,w,1.011,2.29,0,-.494,-1.145)
  p.box(0x634f46,w,3.526,.146,0,1.72,-2.162)
  for(const s of pair)p.box(cement,.364,3.738,2.302,s*(w/2-.182),1.767,-1.145)
  // Tile surround, dark roller housing and a concrete vestibule.
  const width=north?6.753:1.625,offset=north?-.514:-2.382
  for(let j=0;j<26;j++){
    const x=(j-12.5)*w/26
    const c=[0x9d9687,0xafa18e,0x968d82,0xaba397][j%4]
    p.box(c,w/26-.006,.372,.171,x,3.671,.071)
    if(Math.abs(x-offset)<width/2||(!north&&x>-.96))continue
    p.box(c,w/26-.005,3.713,.21,x,1.632,.043)
    for(let k=0;k<9;k++)p.box(0x776e67,w/26-.009,.009,.051,x,.344*k,.132)
  }
  const q=p.local(offset,0,0)
  for(const s of pair)q.box(0x51484a,.104,3.318,2.286,s*width/2,1.644,-1.11)
  q.box(iron,width+.095,.174,.265,0,3.16,-.083)
  if(north){
    shopDoor(q.local(1.821,0,-1.256),1.679,iron)
    q.box(0xc09164,1.452,.265,.129,1.821,.98,-1.218)
    q.box(0x26252b,3.421,2.281,.132,-1.099,1.639,-1.864)
    for(let j=0;j<9;j++)for(let i=0;i<7;i++){
      q.box((i+j)%2?0x827968:0x49464a,.244,.276,.088,-2.48+j*.348,.819+i*.304,-1.722)
    }
    label(q,'lolinda',0,3.499,.186,2.482,.408)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*1.349
      q.box(0x5c5a56,1.224,.028,1.269,x,.038,-1.064)
      q.box(0x3b3c3c,.271,.027,.271,x,.059,-1.064)
    }
    q.box(iron,2.568,.48,.19,0,3.496,.079)
    p.panel('light',0xffdaa1,3.474,3.225,.174,.251,.304)
  }else{
    shopDoor(q.local(0,0,-.774),1.498,white)
    label(q,'purple',0,2.939,.184,1.633,.344)
    p.box(iron,w*.567,3.276,.569,1.534,1.624,-.266)
    for(let j=0;j<28;j++)p.box(0x41403f,w*.562,.023,.069,1.534,.156+j*.112,.019)
    for(const s of pair){
      q.box(white,.096,2.884,.793,.787*s,1.43,-.365)
      q.box(white,.481,.632,.219,1.239*s,1.868,.074)
      for(let k=0;k<5;k++)q.box(0x9c6d9f,.045,.373,.052,1.239*s,1.874,.203,0,Math.PI*k/5)
    }
    for(let i=0;i<10;i++)q.box(white,.038,.437,.098,(i-4.5)*.154,2.563,-.159)
  }

  // Horizontal metal shades and a continuous steel catwalk.
  const span=w*(north?.897:.48),mid=north?-w*.051:w*.261
  p.box(steel,span,2.472,.244,mid,5.194,.093)
  p.panel('light',0xa4b1b5,mid,5.228,.229,span-.033,2.374,undefined,.692)
  for(let i=0;i<19;i++)p.box(0x848e90,span,.014,.038,mid,4.145+i*.124,.243)
  for(let i=0;i<=3;i++)p.box(steel,.054,2.426,.078,mid+span*(i/3-.5),5.192,.25)
  p.box(0xc2c4b9,span,.143,.474,mid,6.471,.08)
  p.box(steel,span+.033,.132,1.057,mid,3.973,.537)
  for(let i=0;i<=5;i++)p.box(iron,.033,1.123,.038,mid+span*(i/5-.5),4.534,1.041)
  for(let i=0;i<=7;i++)p.box(iron,span,i===7?.039:.014,.034,mid,4.117+i*.14,1.041)
  if(!north)casement(p,-2.019,5.157,3.853,cement,0xa8b7b4)
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const x=w*(i-.5)/2,y=8.294+3.389*j
    const stack=north&&i===1
    const bay=p.local(x,y,stack?.498:.073)
    const tone=(i===0)===north?pale:cement
    bay.box(tone,w*.5-.013,3.381,.522,0,0,-.248)
    bay.panel('stucco',tone,0,0,.021,w*.5-.014,3.381,[0,0,1,1],.955)
    bay.box(ochre,1.948,1.345,.102,0,1.005,.016)
    bay.box(j?ochre:cement,1.948,.567,.099,0,-1.399,.016)
    bay.box(iron,1.949,1.448,.084,0,-.389,.061)
    bay.panel('light',0x7a8586,0,-.389,.106,1.889,1.391,undefined,.479)
    reflection(bay,0,-.389,.119,1.877,1.388,i+j)
    bay.panel('glass',0xaac7d0,0,-.389,.129,1.887,1.399)
    if(i+j!==1||north){
      const drop=(i+j)%2?.853:.396
      bay.box(0xb8b8af,1.821,drop,.016,0,.309-drop/2,.131)
      for(let k=0;k<7;k++)bay.box(0x9b9b90,1.828,.015,.016,0,.285-drop*k/7,.146)
    }
    bay.box(steel,.049,1.416,.071,0,-.389,.145)
    bay.box(steel,1.97,.046,.094,0,-1.109,.118)
  }
  if(north){
    p.box(cement,w*.467,1.022,.563,w*.25,13.772,.272)
    for(let i=0;i<30;i++)p.box(steel,.039,6.218,.087,w/2-.009,10.211,-.231-i*.324)
    for(let i=0;i<7;i++)p.box(steel,.046,1.613,.063,-w*.479+i*w*.157,roof+.784,-.197,-.258)
    for(const y of [roof+.577,roof+1.51])p.box(steel,w,.034,.042,0,y,-.197-(y-roof)*.262)
  }else{
    for(const x of [-1.66,1.66])casement(p,x,14.703,2.248,steel,0)
    p.box(0xaa7143,w+.127,.14,1.774,0,h+.047,.786)
    for(let i=0;i<6;i++)p.box(0x845538,.115,.182,1.363,(i-2.5)*1.43,h-.092,.663)
  }
}

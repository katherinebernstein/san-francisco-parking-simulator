// Opposite the east lawn. The property line climbs four metres before
// reaching the open lots. Keep each cornice level on its own grade.
import {bay,sash} from './taylor.js'
import {arch,cornice,garage,railing} from './masonry.js'
import {contact} from './scenery-garden.js'

const pi=Math.PI,both=[-1,1],ivory=0xefeadd,iron=0x262626,slate=0x504e50
function clap(p,w,top,c,low=-1.7){
  p.panel('clapboard',c,0,(top+low)/2,.015,w,top-low,[0,0,1,(top-low)/2.7],.85)
}
function wall(p,w,h,c,tone=ivory){
  clap(p,w,h,c)
  for(const s of both)p.box(tone,.149,h+1.34,.139,s*(w/2-.077),h/2-.67,.048)
  cornice(p,w,h,tone,tone,true)
}
function windows(p,x,y,n,w,h,trim){
  for(let i=0;i<n;i++)sash(p,x+(i-(n-1)/2)*(w+.179),y,w,h,trim,false,false,true)
}
function gable(p,x,w,y,rise,d,c,tone,attic=true){
  const q=p.local(x,y,0),half=w/2
  q.face('stone',c,[-half,0,0],[half,0,0],[0,rise,0],[0,rise,0])
  for(const s of both){
    const length=Math.hypot(half,rise),slope=-s*Math.atan2(rise,half)
    q.box(slate,length+.165,.123,d+.18,s*half/2,rise/2,-d/2,0,slope)
    q.box(tone,length+.221,.203,.289,s*half/2,rise/2-.02,.139,0,slope)
    q.box(tone,length-.139,.076,.184,s*half/2,rise/2-.257,.085,0,slope)
    q.box(tone,.172,.39,.419,s*(half-.227),-.108,.199)
  }
  q.box(tone,w+.235,.106,.393,0,.036,.155)
  if(attic)windows(q,0,rise*.334,rise>2.6?2:1,.562,rise*.392,tone)
  else for(let i=0;i<4;i++)q.box(iron,w*(.244-.026*i),.064,.093,0,rise*(.194+i*.067),.093)
  q.rod(tone,[0,rise-.098,.127],[0,rise+.578,.127],.051,true)
}
function landing(p,x,h,level,w,run,tone,wood){
  const foot=level(x)-.058,n=Math.max(1,Math.ceil((h-foot)/.19)),step=run/n,back=.91
  p.box(tone,w+.29,h+1,back,x,(h-1)/2,back/2)
  p.box(ivory,w+.211,.115,back+.09,x,h-.042,back/2)
  p.box(tone,w+.075,2.93,.168,x,h+1.374,.079)
  p.box(iron,w-.146,2.719,.191,x,h+1.328,.118)
  p.box(wood,w-.262,2.369,.123,x,h+1.189,.197)
  p.box(tone,w+.62,.151,1.345,x,h+2.86,.495)
  const rail=(s,y,z)=>{
    const dx=x+s*(w/2+.028)
    p.box(tone,.184,y+1.49,.18,dx,(y+.213)/2,z)
    p.box(ivory,.236,.108,.23,dx,y+.889,z)
  }
  for(let i=0;i<n;i++){
    const y=h-(h-foot)*i/n,z=back+step*(i+.5)
    p.box(0x8e8277,w,y+1.081,step+.01,x,(y-1.081)/2,z)
    p.box(0xd9caba,w+.05,.052,step+.025,x,y,z)
  }
  for(const s of both){
    const t=x+s*(w/2+.028)
    p.box(0x443d38,(w-.53)/2,1.298,.089,x+s*(w-.422)/4,h+1.44,.235)
    p.panel('glass',0xbbc0ce,x+s*(w-.422)/4,h+1.44,.295,(w-.53)/2,1.298)
    p.box(wood,(w-.526)/2,.488,.107,x+s*(w-.422)/4,h+.423,.263)
    p.rod(tone,[t,h+.69,.86],[t,h+2.865,.86],.095)
    for(const y of [h+.69,h+2.67])p.box(tone,.268,.177,.26,t,y,.86)
    rail(s,h,back)
    rail(s,foot,back+run)
    for(const dy of [.219,.891])p.rod(tone,[t,h+dy,back],[t,foot+dy,back+run],.054)
    for(let j=0;j<n;j++){
      const a=(j+.5)/n
      p.rod(tone,[t,h+.12-a*(h-foot),back+run*a],[t,h+.883-a*(h-foot),back+run*a],.03,true)
    }
  }
  p.globe(0xbe9251,x+.417,h+1,.371,.057,.066,.058)
}

// A half-round stack with a walk-around drum. The pale green tower
// and its taller, dusky rose neighbor turn toward the same opening.
function tower(p,x,low,high,c,trim,cap,round){
  const radius=1.424,h=high-low,facet=2*radius*Math.tan(pi/12)
  const q=p.local(x,0,.085)
  for(let i=-3;i<=3;i++){
    const face=q.local(0,0,0,i*pi/6).local(0,0,radius)
    face.box(c,facet,h,.176,0,low+h/2,-.067)
    for(let j=0;j<2;j++){
      const y=low+h*(j+.5)/2
      if(Math.abs(i)<3){
        sash(face,0,y,.584,2.067,trim,false,false,true)
        if(round)arch(face,0,y+1.01,.083,.301,.32,.066,trim,0x363231)
      }
      face.box(trim,.076,h/2,.076,facet/2,y,.082)
    }
  }
  for(const a of [low,low+h*.5,high]){
    q.rod(c,[0,a-.277,0],[0,a+.066,0],1.588)
    q.rod(trim,[0,a-.112,0],[0,a+.041,0],1.68)
    q.rod(trim,[0,a-.294,0],[0,a-.203,0],1.639)
  }
  q.rod(c,[0,high,0],[0,high+.649,0],1.508)
  q.rod(trim,[0,high+.617,0],[0,high+.741,0],1.747)
  for(let i=0;i<16;i++){
    const a=q.local(0,high,0,i*pi/8)
    a.box(trim,.19,.25,.382,0,.514,1.483)
    if(!round)a.box(iron,.431,.32,.104,0,.302,1.466)
    const b=pi/8
    a.face('stone',cap,[0,.739,1.774],[1.774*Math.sin(b),.739,1.774*Math.cos(b)],[0,2.939,0],[0,2.939,0])
    a.rod(0x614938,[0,.739,1.774],[0,2.939,0],.021)
  }
  q.rod(iron,[0,high+2.761,0],[0,high+3.707,0],.033)
  q.globe(0xd4aa6d,0,high+2.963,0,.099,.151,.099)
  if(round){
    q.box(iron,.864,.048,.047,0,high+3.52,0)
    q.box(iron,.194,.214,.04,.334,high+3.52,0,0,pi/4)
  }
}

function foundation(p,w,h,wall,depth){
  p.box(wall,w,h+2.5,depth,0,(h-2.5)/2,-depth/2)
  p.box(slate,w+.203,.154,depth+.248,0,h-.042,-depth/2)
}
function bush(p,x,y,z,w){
  for(let j=0;j<16;j++){
    const a=j*2.407,d=w*(.27+.139*Math.cos(j*1.74))
    p.foliage([0x6e824a,0x466033,0x84905c][j%3],x+Math.cos(a)*d,y+Math.sin(a)*.269,z+Math.sin(a)*.29,w*.629,1.001,a,.315,a)
  }
}

function flowerBed(p,x,base,z,w){
  p.box(0x928579,w,.551,.618,x,base+.162,z)
  p.box(0x62513b,w-.127,.06,.466,x,base+.457,z)
  for(let i=0;i<18;i++){
    const dx=x+w*((i+.5)/18-.5),dy=base+.803+.194*Math.sin(i*4.34)
    p.foliage(0x809b52,dx,base+.642,z,.627,.772,i*.657,.42*Math.sin(i),i*.61)
    p.globe([0xffb839,0xf4e7cb,0xc94755][i%3],dx,dy,z+.11,.061,.053,.068)
  }
}

// Cut one flight into the elevated front yard. The level strip at
// the head of the stairs lets the path turn toward the door.
function yard(p,w,run,h,grade,c,tone){
  const sw=1.38,x=(w-sw)/2,y=grade(x)-.064
  const length=run-.514,n=Math.ceil((h-y)/.182)
  p.box(c,w-sw,h+1.056,run,-sw/2,(h-1.056)/2,run/2)
  p.box(tone,w-sw,.133,run+.09,-sw/2,h-.06,run/2)
  p.box(c,sw,h+1.081,.524,x,(h-1.081)/2,.255)
  for(let i=0;i<n;i++){
    const z=run-length*(i+.5)/n,t=y+(i+1)*(h-y)/n
    p.box(0x867e79,sw,t-y+.946,length/n+.003,x,(t+y-.946)/2,z)
    p.box(0xdbcec2,sw,.047,length/n+.031,x,t,z)
  }
  for(const s of both){
    const a=x+s*(sw/2-.052)
    p.rod(tone,[a,h+.789,.514],[a,y+.789,run],.049)
    for(let i=0;i<=7;i++){
      const t=i/7,k=y+(h-y)*t,z=run-t*length
      p.box(tone,.046,.883,.049,a,k+.378,z)
    }
    p.box(tone,.156,1.114,.169,a,y+.393,run)
  }
  railing(p,w-sw-.071,-sw/2,h,run+.012,tone)
}
function squareBay(p,x,w,low,h,c,tone){
  const face=p.local(x,0,.813)
  face.box(c,w,h-low,.837,0,(low+h)/2,-.4185)
  for(const y of [low,(low+h)/2,h]){
    face.box(tone,w+.219,.148,1.176,0,y,-.304)
    face.box(tone,w+.108,.098,1.105,0,y-.201,-.336)
  }
  for(let i=0;i<2;i++){
    const y=low+(h-low)*(i+.487)/2
    windows(face,0,y,3,w/3-.261,2.278,tone)
    for(const s of both){
      const end=face.local(s*w/2,0,-.41,s*pi/2)
      sash(end,0,y,.524,2.254,tone,false,false,true)
      face.box(tone,.14,(h-low)/2,.147,s*(w/2-.068),y,.051)
    }
  }
}

// The doorway and bays are back from the sidewalk. Garage aprons
// carry the steeper grade out to the surveyed cuts below the terraces.
function steinerHouses(p,block){
  const cuts=block.sides.find(k=>k.side===-1).zones.filter(k=>k.kind==='driveway')
  for(const [i,[a,b,h,c,trim]] of [
    [9.76,16.98,11.59,0x898e81,0xe5dbce],
    [16.98,24.29,13.32,0xa7b59a,0xe1dec0],
    [25.44,33.74,11.39,0x97aa88,0xf6ebd4],
    [34.47,41.8,11.84,0xa87d75,0xecd2ae],
    [41.8,49.3,10.264,0x9f9f86,0xe7d9b8]
  ].entries()){
    const x=(a+b)/2,w=b-a-.056,base=block.y(x)+.154
    const set=[2.493,1.893,4.4,3.639,3.189][i]
    const q=p.local(x,base,-set),grade=t=>block.y(x+t)+.154-base
    const low=[3.77,3.868,4.34,4.072,3.823][i]
    const depth=i===0?9.49-set:14.15
    foundation(q,w,h,c,depth)
    wall(q,w,h,c,trim)
    contact(q,grade,0,set-.821,w,3.73)
    for(const y of [low,(low+h)/2]){
      q.box(trim,w,.174,.201,0,y,.097)
      q.box(i===1?0x36403b:trim,w,.08,.179,0,y-.19,.069)
    }
    if(i>0&&i<4){
      const cut=cuts[i-1],gx=(cut.x0+cut.x1)/2-x,front=q.local(0,0,set-.047)
      const y=Math.max(grade(gx+1.66)+2.72,2.846)
      yard(q,w,set-.06,y,grade,i===3?0x503032:c,i===3?iron:trim)
      garage(front,gx,Math.min(cut.x1-cut.x0,3.433),grade,i===3?0x532e24:0xd4d6c9)
      landing(q,i===3?1.531:-2.12,low,()=>y,1.314,i===1?.651:1.421,trim,0x582d1e)
      bush(front,-.62,y+.37,-.536,1.714)
    }
    if(i===0){
      squareBay(q,-1.598,3.48,low,h-.585,c,trim)
      windows(q,1.811,9.114,1,1.125,2.362,trim)
      windows(q,-1.598,1.528,2,.761,1.447,trim)
      landing(q,1.798,3.22,grade,1.661,3.034,trim,0x532222)
      flowerBed(q,-1.512,grade(-1.51),2.173,3.835)
      const side=q.local(-w/2,0,-depth/2,-pi/2)
      wall(side,depth,h,c,trim)
      for(const dx of [-2.319,.238,2.311])for(const y of [1.327,5.455,9.291])windows(side,dx,y,1,1.126,2.133,trim)
    }else if(i===1){
      bay(q,1.235,4.185,low,h-.663,3,c,trim,null,false,true)
      for(let j=0;j<3;j++){
        const y=low+(h-.663-low)*(j+.471)/3
        if(j)windows(q,-2.129,y,1,1.201,2.066,trim)
        q.box(0x45453b,4.161,.219,.927,1.235,y+1.361,.319)
      }
      railing(q,2.284,-2.169,h-3.669,.657,trim)
    }else if(i===2||i===3){
      const dir=i===2?1:-1,bx=dir*(w/2-1.482)
      gable(q,-dir*1.097,w-2.012,h,1.723,5.074,c,trim,false)
      tower(q,bx,low,h+(i===3?1.519:.096),c,trim,i===2?0xb36a4e:0x8a6757,i===2)
      if(i===2){
        const porch=q.local(-2.471,0,1.867)
        porch.box(c,2.934,1.776,1.884,0,low+.188,-.92)
        for(const s of both){
          const dx=s*1.319
          porch.rod(trim,[dx,low-.021,.04],[dx,low+1.945,.04],.08)
          porch.box(trim,1.126,.389,.126,s*.654,low-.397,.051)
          porch.box(c,.233,.224,.076,s*.654,low-.397,.132,0,pi/4)
        }
        windows(porch,0,low+.673,2,1.092,1.459,trim)
        for(const s of both)arch(porch,s*.636,low+1.389,.09,.544,.41,.087,trim,0x3b4540)
        porch.box(trim,3.145,.16,2.162,0,low+1.899,-.949)
        railing(porch,2.674,0,low+1.998,.01,trim)
        q.globe(trim,.257,h-1.881,.119,.441,.588,.133)
        q.globe(iron,.257,h-1.881,.153,.264,.463,.145)
        windows(q,-2.452,h-1.91,1,1.127,1.579,trim)
        arch(q,-2.452,h-1.099,.077,.559,.417,.098,trim,0x454637)
      }else{
        windows(q,1.531,h-2.387,1,1.273,2.199,trim)
        arch(q,1.531,h-1.243,.101,.635,.351,.102,trim,0x332f31)
        gable(q.local(0,0,1.116),1.531,2.141,low+2.928,.646,.902,c,trim,false)
      }
    }else{
      bay(q,1.417,3.913,low,h-.519,2,c,trim,null,false,true)
      gable(q,0,w+.031,h,2.434,depth,c,trim)
      windows(q,-2.145,h-1.916,1,1.291,2.012,trim)
      railing(q,2.353,-2.171,h-3.237,.972,trim)
      landing(q,-2.095,3.333,grade,1.613,3.114,trim,0x313c34)
      bush(q,1.252,.974,1.93,3.818)
      const side=q.local(w/2,0,-depth/2,pi/2)
      clap(side,depth,h,c)
      for(const dx of [-4.13,.84,5.176])for(const y of [5.681,8.921])windows(side,dx,y,1,.918,1.658,trim)
    }
  }
}

// Open views across the cut in the hill. The fence carries original
// graphic panels, with gaps to see the sloping soil behind the mesh.
function vacant(p,block){
  const left=49.3,right=76.82
  const colors=[0xefbd49,0x49a5ab,0xbc5659,0x263e50,0xd59982,0x8fa373,0xc66a7d,0xeae2cb,0x5987a1]
  for(let j=0;j<10;j++){
    const x=left+(right-left)*j/10,q=x+(right-left)/10
    const h=block.y(x)+.154,y=block.y(q)+.154
    p.face('stone',0x917251,[x,h-.22,.034],[q,y-.22,.034],[q,y-3.74,-27],[x,h-3.74,-27],[0,0,1,7])
    p.rod(iron,[x,h-.218,.16],[x,h+2.351,.16],.048)
    p.rod(0x96908b,[x,h+2.262,.16],[q,y+2.262,.16],.037)
    const center=(x+q)/2,poster=p.local(center,h+1.291,.203)
    p.box(0x777268,q-x,1.595,.067,center,h-.519,.072)
    for(let i=0;i<15;i++){
      const a=x+(q-x)*i/15,u=h+(y-h)*i/15
      p.rod(0x868481,[a,u+.052,.162],[a,u+2.244,.162],.012)
    }
    if(j!==1&&j!==7){
      const color=colors[j%9],accent=colors[(j+4)%9]
      poster.box(color,2.218,1.882,.05,0,0,0)
      poster.globe(accent,.518*Math.cos(j),.33,.036,.548,.548,.032)
      for(let m=0;m<3;m++){
        const v=-.925+m*.194,z=.089+m*.016
        poster.face('stone',colors[(j+m+6)%9],[-1.1,v,z],[1.1,v+.278,z],[1.1,v+.44,z],[-1.1,v+.508,z])
      }
      if(j%3===0){
        // Two vermilion towers crossing the painted water.
        const red=0xb03823
        for(const s of both)poster.box(red,.084,1.001,.033,.581*s,.062,.156)
        poster.box(red,2.136,.071,.028,0,-.119,.154)
        for(let n=0;n<8;n++){
          const u=Math.PI*(n/8-.5),v=u+pi/8
          const point=t=>[t*.669,.111+.453*Math.sin(t*1.802)**2,.166]
          poster.rod(red,point(u),point(v),.024)
        }
      }else if(j%3===2){
        for(let n=0;n<7;n++){
          const height=.911+.378*Math.cos(n*1.711)
          poster.box(0x2d3948,.149,height,.024,n*.203-.707,-.528+height/2,.147)
        }
      }
    }
    for(let i=0;i<5;i++){
      const d=1+((j*71+i*17)%199)/9
      p.foliage(0xaf945e,center+Math.sin(i*4.1),h+.281-.133*d,-d,1.98,1.667,i,.256,.073)
    }
  }
  // Close the leap in grade between the fence and the back of the block.
  const h=block.y(62)-2
  p.box(0x967965,right-left,7.6,.426,63,h-4.146,-27.17)
  const back=p.local(67,h-1,-28.13)
  foundation(back,13.56,8.24,0xbbb09c,3.14)
  for(let i=0;i<4;i++)for(const y of [.76,3.352,6.253])windows(back,-5.5+3.71*i,y,2,1.047,1.54,ivory)
}

// The corner house presents a single narrow bay on Steiner. Its
// entrance and the pair of pointed gables are around the bend on Grove.
function groveCorner(p,block,grove){
  const x=83.4,level=block.y(x)+.154,w=13.16,depth=16.15,c=0xbec0c5
  const q=p.local(x,level,0),g=q.local(w/2,0,-depth/2,pi/2)
  const side=q.local(-w/2,0,-depth/2,-pi/2)
  const lo=2.934,middle=6.44,h=9.951
  foundation(q,w,h,c,depth)
  for(const [face,span] of [[q,w],[g,depth],[side,depth]]){
    wall(face,span,h,c)
    for(const y of [lo,middle])face.box(ivory,span,.216,.239,0,y,.07)
    for(const s of both)face.box(ivory,.237,1.057,.416,s*(span/2-.252),h-.741,.146)
  }
  bay(q,-3.788,3.972,lo,h-.39,2,c,ivory,null,false,true)
  for(const y of [4.67,8.046]){
    windows(q,-.284,y,1,1.012,2.033,ivory)
    for(const dx of [-6.619,-3.421,-.241,3.669,6.482])windows(side,dx,y,1,.841,1.736,ivory)
  }
  gable(q,.229,9.364,h,3.193,depth,c,ivory)
  gable(q.local(0,0,.94),-3.791,4.347,h-.22,1.886,3.69,c,ivory,false)
  const grade=t=>grove.y(11.08+depth/2+t)+.154-level
  for(const [dx,width] of [[-5.158,4.774],[2.587,3.864]]){
    bay(g,dx,width-.389,lo,h-.39,2,c,ivory,null,false,true)
    gable(g.local(0,0,.924),dx,width,h-.084,2.112,6.542,c,ivory)
  }
  windows(g,-1.345,7.943,1,1.13,1.96,ivory)
  for(const y of [4.657,8.013])windows(g,6.271,y,2,.863,1.95,ivory)
  landing(g,-1.345,3.269,grade,1.861,3.23,ivory,0x592728)
  // The garden stands above a descending sidewalk. The retaining
  // walls step down on the far side of the gate rather than floating.
  for(const [left,right] of [[-8.075,-2.492],[-.194,3.432],[3.432,8.075]]){
    const dx=(left+right)/2,span=right-left,top=grade(dx)+1.215
    g.box(0x89949e,span,top+2.65,3.981,dx,(top-2.65)/2,1.974)
    g.box(0xbfc4c5,span+.03,.144,4.12,dx,top,1.968)
    railing(g,span,dx,top+.036,3.78)
    const count=Math.ceil(span/1.17)
    for(let i=0;i<count;i++)bush(g,left+span*(i+.5)/count,top+.535,3.227,1.891)
  }
  for(const dx of [-5.6,-2.242,3.341,5.7])bush(q,dx,block.y(x+dx)+.726-level,.448,1.632)
  // Bright, hand-painted bands on the plinth. Use new geometric art
  // to convey the color of the mural without reproducing the portrait.
  const colors=[0xebaf34,0x6d2843,0x1e8291,0xe9d1ac,0xc55269,0x36628a,0xb65045]
  for(let i=0;i<22;i++){
    const a=w*(i/22-.5),b=a+w/22
    const top=v=>[v,lo-.149,.073],foot=v=>[v,block.y(x+v)-level,.073]
    const low=[a*.354-.913,.737+a*.074,.073],high=[b*.354-.913,.737+b*.074,.073]
    q.face('stone',colors[i%7],low,high,top(b),top(a))
    q.face('stone',colors[(i+3)%7],foot(a),foot(b),high,low)
  }
  for(let j=0;j<4;j++){
    const dx=1.861*j-3.559
    q.globe(colors[j+1],dx,1.563+.311*Math.sin(j),.103,.911,.905,.026)
    q.globe(colors[j+3],dx,1.563+.311*Math.sin(j),.131,.541,.535,.028)
  }
  for(let i=0;i<9;i++){
    const a=w/2+i*.439,b=a+.439
    const low=v=>[v,block.y(x+v)-level,.068],top=v=>[v,grade(-5.28)+1.128,.068]
    q.face('stone',colors[(i+2)%7],low(a),low(b),top(b),top(a))
  }
  contact(q,t=>block.y(x+t)+.154-level,0,.26,w,1.176)
}

export function steinerNorth(p,block,road){
  steinerHouses(p,block)
  vacant(p,block)
  groveCorner(p,block,road.blocks[53])
}

// The five homes between the Wells court and 655 Steiner face north,
// so x runs west. Only two driveways meet this stretch.
export function hayesEast(p,block){
  const cuts=block.sides.find(k=>k.side===1).zones.filter(k=>k.kind==='driveway')
  for(const [i,[a,b,high,body,tone,set]] of [
    [74.87,82.23,10.546,0x9ccee1,0xe9dec3,3.653],
    [83.51,91.64,9.96,0x989878,0xe4dac2,.039],
    [91.64,98.56,11.25,0x75655c,ivory,3.15],
    [100,107.53,11.56,0x803336,0xdfc7a0,3.11],
    [107.88,114.1,12.52,0x384755,0x8a9aa2,2.543]
  ].entries()){
    const mid=(a+b)/2,base=block.y(mid)+.154,w=b-a-.037
    const q=p.local(-mid,base,-set),grade=t=>block.y(mid-t)+.154-base
    const front=q.local(0,0,set),rise=i===0?3.273:3.411
    foundation(q,w,high,body,12.61)
    wall(q,w,high,body,tone)
    contact(q,grade,0,set+.126,w,2.084)
    for(const y of [rise,(rise+high)/2])q.box(tone,w,.102,.15,0,y,.084)
    if(i===1||i===3){
      const cut=cuts[i===1?0:1],at=mid-(cut.x0+cut.x1)/2
      if(i===3)yard(q,w,set-.1,3.158,grade,body,tone)
      else q.box(0x4b4b45,w,4.451,.176,0,.996,.093)
      garage(front.local(0,0,.095),at,i===1?3.653:2.673,grade,i===1?0x706856:0x602631)
    }
    if(i===1){
      bay(q,0,3.421,rise,high-.65,2,body,tone,null,false,true)
      for(const s of both){
        const dx=2.805*s
        for(const y of [4.876,7.941])windows(q,dx,y,1,1.026,1.946,tone)
        q.box(0x60482e,1.215,.294,.442,dx,3.909,.251)
        bush(q,dx,4.141,.523,1.017)
        q.box(tone,1.37,.133,.669,dx,7.024,.233)
        railing(q,1.331,dx,7.078,.522,iron)
      }
      q.box(body,3.526,1.664,3.924,0,high+.771,-1.602)
      windows(q.local(0,0,.368),0,high+.686,2,1.292,1.151,tone)
      landing(q.local(0,0,.141),-3.072,.22,grade,1.263,.378,tone,0x3a2821)
      continue
    }
    const bx=i>=3?1.35:-1.311,entry=bx>0?-1.921:1.898
    if(i===2)tower(q,bx,rise,high,body,tone,0x574640,false)
    else bay(q,bx,3.38,rise,high-.588,2,body,tone,null,false,true)
    windows(q,entry,high-2.262,1,1.094,2.044,tone)
    const y=i===3?3.159:rise-.334
    if(i===0){
      const side=q.local(-w/2,0,-5.68,-pi/2)
      clap(side,11.35,high,body)
      for(const t of [-3.13,1.186,4.027])for(const v of [4.827,8.014])windows(side,t,v,1,.921,1.47,tone)
      front.box(0x8d8072,4.191,3.984,set+.087,-1.569,.908,-set/2)
      railing(front,4.069,-1.569,2.897,.09)
      flowerBed(front,-1.632,2.889,-.526,3.821)
      arch(q,entry,y+2.417,.183,.755,.448,.123,tone,0x604a39)
    }
    if(i===3){
      landing(q,entry,3.589,()=>y,1.471,1.036,tone,0x462828)
      bush(front,.627,y+.269,-.401,2.047)
      for(const dx of [-.996,2.209])front.box(tone,.127,3.882,.072,dx,1.176,-.024)
      front.box(tone,3.245,.105,.056,.603,1.121,-.026)
      gable(q.local(0,0,.816),1.201,4.063,high-.308,1.553,6.129,body,tone)
    }else{
      landing(q,entry,y,grade,1.512,3.116,tone,i===0?0x573830:0x35211d)
      if(i===2){
        q.box(0xb5a9a6,3.472,y+1.052,set,-1.281,(y-1.15)/2,set/2)
        railing(front,3.414,-1.281,y-.069,.091,ivory)
        front.box(0x694136,3.14,1.041,.453,-1.326,-.105,.215)
        for(const z of [-2.36,-1.364,-.372])bush(front,z,.753,.32,1.417)
        arch(q,entry,y+2.349,.14,.718,.426,.085,tone,0x271c15)
      }else if(i===4){
        windows(q,bx,1.44,2,.789,1.328,tone)
        gable(q,0,w-.266,high,1.937,8.037,body,tone)
      }
    }
    q.box(tone,w,.148,.725,0,high-.055,.296)
  }
}

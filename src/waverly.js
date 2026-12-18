// Three T junctions in Chinatown. Distances along Sacramento increase
// downhill (east). Facade-local +z faces out, +x is right from the curb.
import {contact,planter,tree} from './scenery-garden.js'
import {sash} from './taylor.js'

const iron=0x27262b,crema=0xf0e2c9,oxblood=0x8b3126,teal=0x206350
const pair=[-1,1]

export function sacramentoPlan(plan,index,side,start,end){
  // Four roof profiles on Stockton between Clay and Sacramento.
  if(index===25&&side===-1){
    const edges=[start,31.33,51.865,72.32,end]
    return edges.slice(1).map((b,i)=>({a:edges[i],b}))
  }
  if(index===0&&side===1&&plan?.at(-2)?.a===69.27){
    plan.splice(-2,2,{a:69.27,b:end})
  }
  if(index===30&&side===1&&plan?.at(-2)?.a===69)plan.splice(-2,2,{a:69,b:end})
  if(index===31&&side===1&&plan?.[1]?.b===26.1)plan.splice(0,2,{a:start,b:26.1})
  if(index!==59)return plan
  // Leave Pagoda Place and the play yard open down to the brick corner.
  // The south building's three upper floors share a single level roof.
  const breaks=side===-1?[34.74]:[22.37,33.77,40.23,51.77]
  return [...breaks,end].map((b,i)=>({a:i?breaks[i-1]:start,b}))
}

function rail(p,x,y,z,w,h,tone=iron){
  for(const dy of [0,h])p.box(tone,w,.055,.058,x,y+dy,z)
  const n=Math.ceil(w/.207)
  for(let i=0;i<=n;i++)p.box(tone,.029,h,.032,x+w*(i/n-.5),y+h/2,z)
}

function escape(p,x,first,rise,n,w,tone){
  for(let i=0;i<n;i++){
    const y=first+i*rise
    p.box(tone,w,.095,1.17,x,y,.705)
    rail(p,x,y,1.27,w,.93,tone)
    for(const s of pair){
      p.box(tone,.055,.065,1.08,x+s*w/2,y+.93,.73)
      p.rod(tone,[x+s*w*.41,y-.87,.16],[x+s*w*.41,y,1.17],.036)
    }
    const a=x+(i%2?-.5:.5)*(w-1.25)
    for(const s of pair)p.box(tone,.044,rise,.045,a+.31*s,y+rise*.5,.89)
    for(let j=1;j<12;j++)p.box(tone,.61,.033,.044,a,y+j*rise/12,.89)
  }
}

function band(p,w,y,h,d,tone){
  p.box(tone,w,h,d,0,y,d*.39)
}

function lintel(p,w,y,h,tone){
  band(p,w,y,.15,.31,tone)
  band(p,w,y+.265,.089,.46,tone)
  const n=Math.floor(w/.6)
  for(let i=0;i<n;i++)p.box(tone,.21,h,.35,w*((i+.5)/n-.5),y-h*.47,.163)
}

// The arched transoms are solid masonry with fanlights and radial trim.
function arch(p,x,base,spring,r,trim,frame,light){
  const h=spring-base
  p.panel('room',light,x,base+h/2,.125,2*r,h,[.847,.069,.959,.226],.67)
  p.panel('glass',0x9eaaaf,x,base+h/2,.137,2*r,h)
  const edge=(i,radius,z)=>[x-Math.cos(i*Math.PI/14)*radius,spring+Math.sin(i*Math.PI/14)*radius,z]
  for(let i=0;i<14;i++){
    const a=edge(i,r,.126),b=edge(i+1,r,.126)
    p.face('light',light,[a[0],spring-.005,.126],[b[0],spring-.005,.126],b,a,undefined,.2)
    p.face('stone',trim,edge(i,r,.219),edge(i+1,r,.219),edge(i+1,r+.164,.219),edge(i,r+.164,.219))
    if(i===6||i===8)p.rod(frame,[x,spring,.17],edge(i,r,.17),.026)
  }
  for(const s of pair){
    p.box(trim,.17,h+.04,.18,x+s*(r+.082),base+h/2,.14)
    p.box(frame,.07,h,.085,x+s*(r-.037),base+h/2,.155)
    p.box(trim,.275,.13,.24,x+s*(r+.079),spring,.148)
  }
  p.box(frame,2*r,.071,.076,x,spring,.178)
  p.box(frame,2*r,.043,.078,x,base+h*.61,.179)
  p.box(frame,.074,h,.086,x,base+h/2,.178)
  p.box(trim,r*2+.47,.12,.32,x,base-.054,.144)
}

function rows(p,w,n,y,rise,floors,tone,seed=0){
  const width=Math.min(1.39,w/n*.53)
  for(let j=0;j<floors;j++)for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    sash(p,x,y+j*rise,width,rise*.54,tone,(i*7+j*3+seed)%11<4,j===floors-1)
  }
}

// The two returns are very different. At the west end the stone piers
// continue down the hill. Across the alley the tile base drops in steps.
function stoneCorner(p,w,short){
  const warm=0xe1be98
  p.panel('chinatownBond',0xb48268,0,6.42,.008,w,15.72,[0,0,w/2.45,6.44],.72)
  for(const y of [6.47,10.31,13.81])band(p,w,y,.18,.29,warm)
  lintel(p,w,14,.245,0x9d6a50)
  const n=short?4:7
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    for(let j=0;j<2;j++){
      sash(p,x,8.37+3.6*j,1.16,2.03,warm,(i+3*j)%5===2,true)
      p.box(warm,1.64,.16,.26,x,9.56+3.6*j,.133)
    }
  }
  for(const s of pair){
    const x=s*(w*.5-.48)
    p.box(0xa47661,.84,15.98,.25,x,6.259,.042)
    for(let j=0;j<48;j++)p.box(j%2?0xb2836c:0x88533f,.91,.167,.27,x+(j%2?-.039:.039),j*.289+.18,.099)
    p.box(warm,1.09,.13,.51,x,14.21,.158)
  }
  if(short){
    arch(p,0,2.12,4.27,1.55,warm,iron,0x9d7560)
    for(const s of pair){
      arch(p,s*2.84,2.16,4.19,.674,warm,iron,0x534c48)
      p.box(iron,.044,2.16,.062,s*.8,3.2,.169)
    }
    p.box(iron,3.08,.045,.063,0,3.21,.188)
    escape(p,0,6.6,3.67,2,3.95,0x989595)
  }else{
    for(let j=-2;j<=2;j++)arch(p,j*3.05,.54,3.76,1.09,warm,iron,j%2?0x484451:0xc88859)
    for(let j=-2;j<=2;j++)for(let k=-4;k<=4;k++)
      p.box(iron,.024,3.17,.039,j*3.05+k*.218,2.15,.206)
    band(p,w,5.43,.185,.38,warm)
  }
}

function redCorner(p,w,short){
  const red=0xc45539
  p.panel('chinatownBond',0xe8765a,0,8.96,.01,w,9.22,[0,0,w/1.94,4.75])
  p.panel('stone',0x3b383a,0,1.33,.02,w,6.19,[0,0,w/3,2])
  const panels=short?4:5
  for(let i=0;i<panels;i++){
    const x=w*((i+.5)/panels-.5),h=short?.87-i*.27:.89
    p.panel('chinatownBond',red,x,h-1.32,.043,w/panels,2.64,[0,0,w/panels/1.65,1.61])
    if(!short){
      if(!i){
        p.box(iron,1.36,3.21,.11,x,1.55,.048)
        p.panel('light',0xc69764,x,2.79,.126,1.17,.34)
      }else{
        p.panel('glass',0x947f64,x,2.43,.068,w/panels-.18,2.74)
        for(const s of pair)p.box(iron,.09,2.83,.084,x+s*(w/panels-.1)*.5,2.42,.099)
      }
    }
  }
  band(p,w,4.44,.19,.26,0x783426)
  rows(p,w,panels,6.64,3.84,2,iron,3)
  lintel(p,w,13.26,.135,red)
  if(short)escape(p,0,5.13,3.84,2,4.29,0xa63321)
}

function junctionCorner(lot,{width:w,depth,grade,corner,side}){
  const base=grade(0),p=lot.local(0,base,0),west=side===1
  const high=west?14.28:13.56
  p.box(west?0x986654:0xad4835,w,high+2.42,depth,0,(high-2.42)/2,-depth/2)
  const q=p.local(corner.side*w/2,0,-depth/2,corner.side*Math.PI/2)
  const detail=west?stoneCorner:redCorner
  detail(p,w,false)
  detail(q,depth,true)
  if(west){
    // Windowed wall overlooking the lower garden entrance.
    const wall=p.local(0,0,-depth,Math.PI)
    wall.panel('chinatownBond',0xa36d59,0,6.25,.016,w,15.98,[0,0,w/2.28,7.2])
    rows(wall,w,6,8.46,3.56,2,0xa37c63,5)
    band(wall,w,14.13,.184,.21,0xb88872)
    wall.panel('stone',0xe1dace,0,4.09,.033,w-.26,5.046,[0,0,w/3,1.6])
  }
  contact(p,x=>grade(x)-base,0,.08,w,1.4)
  contact(q,x=>corner.grade(x)-base,0,.09,depth,1.39)
}

function storefront(p,x,w,bottom,top,frame,seed){
  const g=p.local(x,bottom,.082)
  const h=top-bottom
  const count=Math.max(3,Math.round(w/1.45))
  // Reuse just the shelves and trim of our painted interior atlas behind
  // the raised window displays. Each shop has a different field of view.
  const inside=[[.148,.087,.867,.214],[.066,.585,.904,.732],[.017,.33,.414,.441],[.207,.331,.866,.469]]
  g.panel('room',seed%2?0xe7d5c3:0xbcad99,0,h*.5,.051,w-.09,h,inside[Math.abs(seed)%4],.48)
  for(let i=0;i<count;i++){
    const cx=w*((i+.5)/count-.5)
    if(i!==1){
      g.box(0x765745,w/count-.05,.75,.162,cx,.387,.149)
      g.box(0x9c805b,w/count-.01,.056,.271,cx,.776,.208)
      for(let k=-1;k<2;k++){
        const height=.26+.24*Math.sin(seed*4+i*3+k)
        g.box([teal,0xde945e,iron][k+1],.173,height,.113,cx+k*.278,.81+height/2,.214)
      }
      if(i%2===0){
        g.rod(iron,[cx,h,.241],[cx,h-.53,.241],.014)
        g.globe(0xffce85,cx,h-.58,.241,.083,.122,.083)
      }
    }
    g.panel('glass',0x849ba8,cx,h/2,.376,w/count-.04,h-.15)
  }
  for(let i=0;i<=count;i++)g.box(frame,.106,h,.46,w*(i/count-.5),h/2,.21)
  for(const y of [.093,h-.52,h])g.box(frame,w,.098,.43,0,y,.219)
  g.box(frame,.042,.45,.057,w*(1.88/count-.5),1.18,.472)
}

function canopy(p,x,y,w,tone){
  p.box(tone,w,.103,1.26,x,y+.219,.72,.392)
  p.box(tone,w,.326,.087,x,y-.15,1.306)
  for(const s of pair)p.rod(iron,[x+s*(w*.48),y-.28,.24],[x+s*(w*.48),y,1.26],.024)
}

// Across the restaurant's first turn, the apartments above the two
// shopfronts share a cornice but the doors step up toward the YMCA.
function tattoo(p,grade,label){
  const wall=0xe4ba82,w=18.354
  p.box(wall,w,16.21,10,0,5.69,-5)
  p.panel('stone',wall,0,8.71,.01,w,10.09,[0,0,6,3.5],.74)
  rows(p,w,7,5.41,3.16,3,0xb58f63,6)
  lintel(p,w,13.42,.31,0xe8cb9d)
  band(p,w,3.94,.38,.24,0xe5ceb3)
  for(const s of pair)escape(p,s*5.09,4.33,3.16,3,3.86,iron)
  // Shop lettering faces north. Two Cranes is downhill from the tea bar.
  for(const [x,width,key,tone] of [[-2.85,10.91,'cranes',0x201e23],[4.84,4.47,'teaBar',0xb92856]]){
    const base=grade(x)
    p.box(tone,width,6.07,.13,x,.686,.026)
    storefront(p,x,width-.52,base,2.66,tone,key==='cranes'?6:1)
    p.box(tone,width,1.08,.64,x,3.159,.263)
    if(key==='teaBar'){
      canopy(p,x,2.83,width,tone)
      label(p,key,x,3.36,.599,width-.08,.65)
      planter(p,grade,x-1.71,.73,2)
    }else{
      label(p,key,x,3.14,.603,width-.11,.986)
      for(let j=0;j<6;j++){
        const u=x+(j-2.5)*1.75
        p.rod(iron,[u,3.793,.12],[u,3.815,.974],.033)
        p.box(iron,.235,.124,.236,u,3.782,.973)
        p.panel('light',0xffdfaa,u,3.715,1.098,.146,.041)
      }
    }
  }
  storefront(p,8.06,1.91,grade(8.06),3.68,iron,0)
}

function annex(p,w,grade){
  const brick=0x934d38
  p.box(brick,w,14.49,10.88,0,6.15,-5.44)
  p.panel('chinatownBond',0xb66d54,0,6.1,.01,w,14.5,[0,0,w/2.12,6.75])
  const col=w/8
  for(let i=0;i<8;i++){
    const x=-w/2+(i+.5)*col,y=i<3?.49:3.45,h=12.55-y
    const levels=i<3?4:3,step=h/levels
    for(let j=0;j<levels;j++){
      const lit=j===levels-2&&i<3||i>5&&j===0
      p.panel('light',lit?0xba9462:0x405465,x,y+step*(j+.5),.048,col-.02,step,undefined,.327)
      if(lit){
        // Deep window reveals, pillars and a continuous ceiling light.
        p.box(0x9d9283,.155,step,.12,x-.53,y+step*(j+.5),.073)
        p.box(0x464644,col-.02,.23,.11,x,y+step*(j+.193),.094)
      }
      p.box(0x596568,col-.016,.232,.224,x,y+j*step,.149)
      p.box(0x6f7576,col-.016,.065,.114,x,y+(j+.69)*step,.18)
      if(lit)p.panel('light',0xfbdfb2,x,y+(j+.826)*step,.091,col-.546,.071)
    }
    p.panel('glass',0x7ca2ba,x,y+h/2,.199,col-.12,h)
    if(i<3)p.box(0x777572,.062,h,.191,x-col*.5,y+h/2,.176)
    else p.box(brick,.404,h+.438,.334,x-col*.5,y+h/2,.145)
  }
  contact(p,grade,0,.15,w,1.14)
}

function association(p,w,grade,label){
  // Raised galleries at the upper end and a recessed entry below them.
  const tone=0xece6d4,base=0x625a51,half=w/2
  p.box(tone,w,16.61,12.5,0,4.12,-6.25)
  p.panel('stone',tone,0,6.78,.01,w,11.3,[0,0,w/3.6,3.21],.83)
  band(p,w,-1.04,5.92,.18,base)
  for(let i=0;i<5;i++)band(p,w,1.86-i*.58,.055,.224,0x433c36)
  rows(p,w,8,7.47,3.09,2,0x77594a,7)
  for(let i=-2;i<=2;i++)arch(p,i*3.88,2.02,4.15,.898,crema,0x683e2a,i%2===0?0xeea66f:0x51484b)
  for(const [x,y,d] of [[2.15,2,1.33],[1.41,6.17,1.13]]){
    const width=13.44
    p.box(y===2?base:tone,width,.19,d,x,y,.22+d/2)
    rail(p,x,y+.08,.15+d,width,1.02)
    for(const s of pair)rail(p.local(x+s*(width/2-.03),y+.08,.21+d/2,s*Math.PI/2),0,0,0,d,1)
    for(let i=-2;i<=2;i++){
      const u=x+i*2.99
      if(y===2){
        p.box(base,.285,4.43,.31,u,-.234,1.357)
        for(let j=1;j<10&&i<2;j++)p.box(iron,.037,3.94,.05,u+j*.299,-.06,1.31)
      }else p.rod(oxblood,[u,y-.72,.21],[u,y,1.26],.094)
    }
  }
  lintel(p,w,12.14,.37,oxblood)
  band(p,w,12.58,.136,.772,0x9d3925)
  const x=-half+1.83,foot=grade(x)
  const door=p.local(x,foot,.186)
  door.box(iron,3.29,3.77,.11,0,1.76,.018)
  sash(door,0,1.39,1.89,2.65,crema,true,true)
  for(const s of pair){
    door.box(tone,.62,4.12,.77,1.346*s,1.837,.376)
    door.box(base,.637,1,.78,1.346*s,.196,.386)
    door.box(oxblood,.71,.128,.85,1.346*s,3.65,.444)
  }
  door.box(tone,3.64,.38,1.19,0,4.04,.49)
  door.box(oxblood,3.84,.21,1.39,0,4.33,.54)
  door.box(iron,.157,1.54,1.84,1.4,5.59,1.12)
  for(const s of pair)label(door.local(1.4,5.59,1.12,s*Math.PI/2),'ymca',0,0,.093,1.81,1.51)
  contact(p,grade,0,.32,w,1.6)
}

// Slatted dragon tunnel and a fanned phoenix climbing frame. Built from
// rails so the openings stay visible through the street fence at night.
function playFigures(p){
  const gold=0xf8b527,scarlet=0xf03a19,green=0x4e9071
  for(let i=0;i<21;i++){
    const x=i*.32-3.2,dy=.3*Math.sin(i*.33),z=.56*Math.sin(i*.324)
    const q=p.local(x,dy,z)
    for(let k=0;k<7;k++){
      const a=Math.PI*(k-3)/7
      q.box(i%3?scarlet:gold,.264,.145,.414,0,1.03+.91*Math.cos(a),-.91*Math.sin(a),a)
    }
    if(i%4===0)for(const s of pair)q.box(green,.143,1.6,.129,0,.44,s*.86)
  }
  const head=p.local(3.75,0,-.22,-.27)
  for(const s of pair){
    head.box(scarlet,1.56,.49,.28,.09,1.97,s*.84,0,-.27)
    head.box(gold,1.72,.22,.28,.18,1.75,s*.91,0,-.27)
    head.box(scarlet,1.53,.23,.19,.14,.36,s*.9,0,.28)
    head.rod(gold,[-.5,2,s*.91],[-1,3.16,s*1.02],.115,true)
    head.rod(crema,[-.16,2,s*.967],[-.16,2,s*1.038],.179)
    head.rod(iron,[-.136,2.021,s*1.04],[-.136,2.021,s*1.073],.094)
  }
  const bird=p.local(-6.21,0,-1.34,.51)
  for(const s of pair)for(let i=0;i<9;i++){
    const a=i*.135+.187
    bird.box([gold,scarlet,green][i%3],.24,2.8-i*.06,.28,s*1.37*Math.sin(a),2.18+.84*Math.cos(a),-.06*i,0,-a*s)
  }
  bird.rod(scarlet,[0,.04,0],[0,3.24,.54],.282,true)
  bird.box(gold,.69,.24,.34,.168,3.24,.54,0,-.3)
}

function yard(p,w,grade,label){
  const west=-w/2,east=w/2,metal=0x989d9b,slab=0xd2cbc0
  // The Sacramento walk descends over six meters. Split the fence into
  // sloping bays, with a pair of large openings at the city curb cuts.
  const cuts=[west,west+4.73,east-4.71,east-1.82,east]
  for(let i=0;i<4;i++){
    const a=cuts[i],b=cuts[i+1],gate=i%2===0
    const steps=gate?2:Math.ceil((b-a)/2.48)
    for(let k=0;k<steps;k++){
      const l=a+(b-a)*k/steps,r=a+(b-a)*(k+1)/steps
      const y=grade(l),h=grade(r),top=gate?3.36:2.92
      const bottom=gate?.046:.441
      const at=(dy,z)=>[[l,y+dy,z],[r,h+dy,z]]
      const slope=Math.atan2(h-y,r-l)
      p.face('chinatownFence',metal,...at(bottom,.02),...at(top,.02).reverse(),[0,0,(r-l)*1.29,3.47])
      p.rod(metal,...at(top,.026),.048)
      p.rod(metal,...at(bottom,.026),.042)
      p.box(metal,.099,top+.14,.097,l,y+top/2,.052)
      if(!gate){
        p.box(slab,Math.hypot(r-l,h-y),.68,.395,(l+r)/2,(y+h)/2+.093,-.092,0,slope)
        p.box(0x999d9e,Math.hypot(r-l,h-y),.091,.46,(l+r)/2,(y+h)/2+.445,-.072,0,slope)
      }
      // The public forecourt slopes back from both gates to the yard.
      p.face('ground',0xb7c7b3,[l,y+.031,.096],[r,h+.031,.096],[r,-.71,-6.07],[l,-.71,-6.07],[l/3,0,r/3,2])
    }
    if(gate){
      for(const x of [a+.132,b-.132]){
        p.box(slab,.27,4.28,.43,x,grade(x)+1.92,.068)
        p.panel('light',0xffdd9a,x,grade(x)+3.69,.294,.129,.271)
      }
      const g=p.local((a+b)/2,grade((a+b)/2),.061)
      g.box(iron,b-a,.397,.39,0,3.397,0)
      if(i===2)label(g,'playground',0,3.388,.213,b-a-.23,.368)
    }
  }
  const deck=p.local(0,-.733,-10.67)
  deck.box(0x5b945f,w,.44,10.1,0,-.222,-.286)
  deck.box(0x468a98,15.44,.085,7.86,2.4,.008,.38)
  playFigures(deck.local(3.27,.052,1.31,.16))
  // Ball court, above the clubhouse level on Waverly.
  // Leave space at the east edge for the Waverly clubhouse and its roof.
  const court=deck.local(-1.92,5.47,-13.67),span=w-3.84
  court.box(slab,span,6.16,15.42,0,-3.14,0)
  court.box(0x49776e,span,.112,15.38,0,-.057,0)
  for(const x of [-10,2,11]){
    court.panel('light',0xefbd85,x,-2.41,7.748,6.94,2.42,undefined,.43)
    for(let i=-3;i<=3;i++)court.box(iron,.092,2.43,.19,x+i,-2.41,7.816)
  }
  court.box(slab,span,.296,1.47,0,-.166,8.26)
  for(let i=0;i<10;i++){
    const x=span*((i+.5)/10-.5)
    court.panel('chinatownFence',metal,x,1.82,7.49,span/10,3.64,[0,0,span/10,3.64])
    court.box(iron,.089,3.69,.081,x-span/20,1.83,7.49)
  }
  court.box(iron,span,.075,.083,0,3.65,7.49)
  for(const s of pair){
    const hoop=court.local(s*(span/2-3.11),0,0,-s*Math.PI/2)
    hoop.box(iron,.12,3.29,.12,0,1.62,-.75)
    hoop.box(crema,1.77,1.04,.065,0,3.39,0)
    hoop.box(iron,.16,.1,.86,0,3.09,-.398)
    hoop.box(oxblood,.58,.061,.57,0,2.99,.286)
  }
  let seed=1441
  const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  for(const x of [west+6.56,west+10.81,east-5.7]){
    const y=grade(x)*.72-.201
    tree(p.local(x,y,-1.71),4.74,random,false,'d',9)
  }
  // Pagoda Place backs onto the terrace on the uphill side.
  for(let i=0;i<15;i++)deck.box(0xb1afb0,3.08,.282,.359,west+2.38,3.22-i*.246,7.46-i*.338)
}

export function sacramentoStreet(lot,ctx,label){
  const {block,side,a,b,corner,width:w}=ctx
  if(ctx.id!==5)return false
  if(block.index===0&&block.name==='Waverly'&&corner&&b>87&&a>=69.27){
    junctionCorner(lot,ctx)
    return true
  }
  if(block.index!==59||block.name!=='Sacramento')return false
  const base=ctx.grade(0),grade=x=>ctx.grade(x)-base,p=lot.local(0,base,0)
  if(side===1&&a===51.77)association(p,w,grade,label)
  else if(side===-1&&a===34.74)yard(p,w,grade,label)
  else if(side===-1&&b===34.74){
    p.box(0x9f6751,w,22,13,0,7.9,-6.5)
    p.panel('chinatownBond',0xbc7058,0,8.37,.015,w,21.02,[0,0,w/1.97,10])
    rows(p,w,6,5.46,3.46,4,0x5a3830,9)
    storefront(p,0,w-.41,-1.18,3.33,iron,4)
    lintel(p,w,18.57,.27,0x843e2e)
    const end=p.local(w/2,0,-6.5,Math.PI/2)
    end.panel('chinatownBond',0xb66145,0,8.37,.012,13,21.02,[0,0,6,10])
    rows(end,13,4,5.46,3.46,4,0x5a3830,2)
  }else return false
  return true
}

function balconies(p,w,floors){
  const roof=3.9+floors*3.33
  p.box(0xe5d8b9,w,roof+1.5,9.1,0,roof/2-.75,-4.55)
  storefront(p,0,w-.24,-.19,3.34,teal,1)
  for(let j=0;j<floors;j++){
    const y=3.46+j*3.33
    p.box(teal,w-.119,.23,1.35,0,y,.61)
    rail(p,0,y+.11,1.226,w-.23,.91,j%2?oxblood:0x456454)
    for(let k=-1;k<=1;k++)sash(p,k*w*.281,y+1.61,w*.212,2.26,teal,(k+j)%3===1,true)
    for(const s of pair)p.box(oxblood,.152,3.27,.144,s*(w/2-.23),y+1.72,1.1)
  }
  // Swept eaves and carved brackets on the association balconies.
  for(let j=-7;j<=7;j++){
    const x=j*w/15,y=roof+.81*(j/7)**4
    p.box(0x246c5b,w/15+.011,.145,2.96,x,y,.07,.38)
    p.box(0xcd8426,w/15+.009,.106,.245,x,y-.566,1.45)
    if(j%2===0)p.box(0x9e3521,.227,.38,.959,x,y-.85,.766)
  }
  p.rod(iron,[w*.17,roof,0],[w*.17,roof+2.48,0],.039)
  p.box(0xad3026,1.41,.85,.036,w*.17+.71,roof+1.94,0)
}

export function alleyEnd(p,lane,road,label){
  const {block,dir}=lane
  if(block.name==='Waverly'&&dir===1){
    const west=road.blocks[59],east=road.blocks[60]
    const grade=x=>(x<.66?east.y(.66-x):west.y(west.length+.66-x))-block.y(block.length)
    const brickEnd=west.length-77.78+.66
    const center=.66-(1.88+20.26)/2
    tattoo(p.local(center,0,0),x=>grade(x+center),label)
    const u=(brickEnd+.66-1.88)/2
    annex(p.local(u,0,0),brickEnd-.66+1.88-.026,x=>grade(x+u))
  }else if(block.name==='Waverly'){
    balconies(p.local(-5.55,0,0),9.7,4)
    balconies(p.local(4.86,0,0),11.05,3)
  }else{
    // Looking south from Spofford toward Clay. Numbers rise uphill.
    const peach=0xc98a61
    p.box(peach,20.81,17.72,10,0,6.98,-5)
    for(let i=0;i<51;i++)band(p,20.8,4.01+i*.231,.042,.122,0x8e5d42)
    rows(p,20.77,8,5.84,3.67,3,0x564035,5)
    lintel(p,20.81,15.46,.29,crema)
    escape(p,1.77,4.38,3.67,3,3.58,iron)
    for(const [x,w,color] of [[-6.95,6.85,iron],[.04,6.99,0xb95024],[6.97,6.75,iron]]){
      storefront(p,x,w,-.096,2.98,iron,Math.round(x))
      p.box(color,w,1,.34,x,3.42,.186)
    }
    label(p,'forever',-6.95,3.43,.381,6.84,.935)
    canopy(p,6.97,3.64,6.86,iron)
    label(p,'clay',6.97,3.42,1.369,1.03,.298)
  }
}

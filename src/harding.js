import {streetLabel} from './scenery-finishes.js'
import {contact} from './scenery-garden.js'

// Harding Theater, 608–624 Divisadero. DataSF 201006.0003669.
// The three screens stand clear of a recessed backing. The cutout repeats
// a drawn rosette in local meters, including the top of each pointed arch.
export function harding(street,w,level){
  const y=level(0), p=street.local(0,y,0), grade=x=>level(x)-y
  const plaster=0xc4bfb4, cap=0xeee7db, dark=0x242121, steel=0x4a4642
  const wing=0xaaa69e, edge=w/2, inset=3.34
  const both=[-1,1]
  const wall=(x,z,width,bottom,top)=>{
    p.panel('stone',0xfffdf6,x,(bottom+top)/2,z,width,top-bottom,[0,0,width/4,(top-bottom)/4],.94)
  }
  // A lower volume behind the two shops and a stepped, raised theater front.
  p.box(wing,w,12.65,13,0,4.48,-8.5)
  p.box(plaster,w,6.76,2,0,7.45,-1)
  p.box(cap,w+.04,.105,.29,0,10.83,.04)
  wall(0,.012,w,4.08,10.77)
  p.box(plaster,9.31,1.33,.94,0,11.47,-.316)
  wall(0,.149,9.31,10.77,12.11)
  for(const s of both)p.box(cap,1.32,.105,.4,s*4.035,12.14,.049)
  p.box(plaster,2.34,1.09,.9,0,12.69,-.305)
  p.box(cap,2.42,.12,.46,0,13.18,.074)
  for(const s of both){
    const x=s*(edge+4.65)/2
    p.box(plaster,.61,10.93,.64,s*(edge-.314),5.45,-.14)
    p.box(cap,.68,.1,.68,s*(edge-.314),10.94,-.14)
    p.box(plaster,1.32,8.12,.66,4*s,8.042,-.19)
    wall(4*s,.145,1.32,4,12.08)
    p.face('stone',plaster,[s*1.15,12.04,.16],[s*3.38,12.04,.16],[s*3.38,12.22,.16],[s*1.15,13.15,.16])
    p.rod(cap,[s*1.18,13.18,.175],[s*3.39,12.25,.175],.067)
    p.box(0x978f83,2.05,4.3,.044,x,5.92,.011)
    for(let i=-1;i<=1;i++) {
      const dx=x+i*.747
      p.box(dark,.619,.751,.18,dx,3.96,.18)
      for(let r=-1;r<=1;r++) for(const j of both)
        p.panel('glass',0xbfd5df,dx+j*.136,3.96+.216*r,.276,.231,.18)
      p.box(steel,.703,.082,.36,dx,3.556,.182)
    }
  }
  p.box(steel,6.68,5.682,.21,0,6.921,.093)
  for(const s of both){
    p.face('stone',steel,[0,9.66,.2],[s*inset,9.66,.2],[s*inset,9.79,.2],[0,10.86,.2])
    p.rod(dark,[0,10.86,.279],[s*inset,9.79,.279],.067)
    p.rod(cap,[0,10.97,.279],[s*inset,9.90,.279],.048)
    p.rod(dark,[s*inset,9.81,.23],[s*inset,4.06,.23],.067)
  }
  const lancet=(x,width,peak)=>{
    const h=peak-.51,count=x?4:6,rows=Math.round((h-4.19)/.334)
    p.panel('harding',0xfbf8ef,x,(4.19+h)/2,.267,width,h-4.19,[0,0,count,rows],.83)
    for(const s of both){
      const a=x+s*width*.5
      for(let i=0;i<5;i++){
        const l=i/5,r=(i+1)/5
        const point=t=>[x+s*width*.5*t,peak-.51*Math.pow(t,1.6),.267]
        p.face('harding',0xfbf8ef,[point(l)[0],h,.267],[point(r)[0],h,.267],point(r),point(l),
          [l*count/2,0,r*count/2,1.5])
      }
      p.box(0x75695c,.122,h-4.18,.22,a,(4.18+h)/2,.249)
      p.box(cap,.044,h-4.18,.055,a,(4.18+h)/2,.366)
      p.box(steel,.22,.126,.24,a,h-.04,.29)
      for(let i=0;i<5;i++){
        const tip=t=>[x+s*width*.5*t,peak-.51*Math.pow(t,1.6),.324]
        p.rod(cap,tip(i/5),tip((i+1)/5),.063)
      }
    }
  }
  lancet(0,2.21,10.125)
  lancet(-1.86,1.47,9.63)
  lancet(1.86,1.47,9.63)
  // Set the entrance well behind the marquee and articulate the side bays.
  for(const s of both){
    p.box(steel,.19,4.54,2.09,s*3.32,1.8,-.91)
    p.box(wing,.22,4.55,1.98,s*(edge-.11),1.8,-.986)
  }
  for(const s of [-1,0,1]){
    const x=s*(edge+3.33)/2,width=s?edge-3.34:6.46,z=s?-.04:-1.52
    const trim=s===1?cap:s===-1?steel:dark, floor=grade(x)+.062
    p.box(trim,width,1.12,.24,x,floor-.54,z-.12)
    p.box(trim,width,1.726,.36,x,3.27,z-.18)
    if(!s)p.box(dark,width,.15,1.78,x,3.08,-.664)
    const count=s?5:8
    p.panel('room',s?0x9a9389:0x463637,x,1.34,-1.98,width,2.61,[.1,.563,.8,.676])
    p.face('ground',0x77645a,[x-width/2,grade(x-width/2)+.042,.24],[x+width/2,grade(x+width/2)+.042,.24],
      [x+width/2,floor,z-.16],[x-width/2,floor,z-.16])
    for(let i=0;i<count;i++){
      const dx=x+width*((i+.5)/count-.5)
      p.box(trim,.096,2.76,.176,dx-width/count*.5,1.26,z)
      p.panel('glass',0xb5c5ce,dx,1.21,z,width/count-.084,2.51)
      p.box(trim,width/count,.063,.159,dx,2.067,z)
      if(!s || (i===1||i===2))p.box(0x98734a,.032,.44,.089,dx+.22,1.21,z+.063)
      else p.box(trim,width/count,.57,.25,dx,.168,z-.09)
    }
    if(s)p.panel('divisadero',0xffffff,x,2.78,z+.01,4.64,.53,streetLabel(s<0?624:608))
  }
  p.box(dark,7.94,.3,2.07,0,3.69,.914)
  for(const h of [3.55,3.71,3.85])p.box(steel,8.03,.048,2.18,0,h,.93)
  for(const s of both) p.rod(steel,[s*3.28,5.94,.24],[s*3.85,3.86,1.90],.025)
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.46
    p.globe(0xffefd4,x,3.19,1.712,.491,.491,.084)
    p.globe(0xffda91,x,3.517,1.28,.098,.056,.098)
  }
  p.panel('divisadero',0xffffff,0,3.18,1.81,3.47,.321,streetLabel(616))
  contact(p,grade,0,.1,w,1.6)
}

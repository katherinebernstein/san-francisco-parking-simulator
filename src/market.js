import {canvas} from './shapes.js'
import {contact} from './scenery-garden.js'

// 550 Divisadero. The angled enamel sign is lettered here at high resolution.
// Only measurements, shapes and colors carry across from the survey.
export function marketLettering(){
  const [map,g]=canvas(1536,264)
  g.fillStyle='#f3e1af';g.fillRect(0,0,1536,264)
  g.textAlign='center';g.font='italic 900 266px Arial'
  g.fillStyle='#883532';g.fillText('B I · R I T E',765,236,1402)
  g.fillStyle='#216497';g.fillText('B I · R I T E',776,225,1402)
  return map
}

export function market(street,w,level){
  const base=Math.max(level(-w/2),level(w/2))
  const p=street.local(0,base,0)
  const cream=0xe6d3a5,iron=0x282528,red=0x982e2c,slate=0x42424a,brass=0xb6a067
  const grade=x=>level(x)-base
  p.box(cream,w,9,8.6,0,1.8,-6.41)
  p.box(cream,w,2.11,2.45,0,5.206,-1.137)
  p.box(slate,w,.28,2.56,0,6.37,-1.127)
  p.box(iron,w,.115,2.651,0,6.519,-1.089)
  p.box(iron,w,1.266,2.26,0,3.937,-1.12)
  p.box(0x8b7959,w,1.78,3.5,0,-.85,-.71)
  p.panel('room',0xbfaf96,0,1.71,-1.638,w-.22,3.19,[.012,.532,.42,.663])
  p.box(0x756553,w-.18,.084,2.62,0,.042,-.91)
  for(const s of [-1,1]){
    p.box(iron,.076,3.26,.11,s*.81,1.66,-.62)
    p.box(brass,.043,.592,.071,s*.119,1.16,-.464)
    p.panel('glass',0xa7c4d2,s*.403,1.631,-.602,.76,3.04)
    for(let j=0;j<3;j++){
      const y=1.106+j*.492
      p.box(0x8b5b33,w*.252,.097,.47,s*w*.33,y,-.774)
      for(let i=0;i<11;i++){
        const h=.19+.059*((i+j)%4)
        const x=s*w*(.221+.021*i)
        p.box([0x9f4826,0xdd9e51,0xdfcdab,0x486555][(i+j*3)%4],.183,h,.187,x,y+.05+h/2,-.623)
        p.box(cream,.11,.059,.012,x,y+.053+h*.62,-.527)
      }
    }
  }
  const sign=w*.578
  p.box(red,sign*.913,1.256,.25,0,5.299,.227)
  p.box(iron,sign*1.01,.867,.35,0,5.299,.388)
  p.panel('marketName',0xffffff,0,5.299,.569,sign,.848)
  for(const side of [-1,1]){
    for(const x of [w/2-.211,w*.182]){
      p.box(iron,.415,6.8,2.289,side*x,.982,-1.007)
      for(let j=0;j<21;j++)p.box(slate,.382,.199,.039,x*side,.116+.213*j,.152)
    }
    const mid=side*w*.338
    p.box(cream,w*.281,2.115,.385,mid,-.011,.018)
    p.box(brass,w*.286,.067,.483,mid,1.072,.051)
    p.panel('glass',0x91a8b4,mid,2.079,-.01,w*.279,1.957)
    for(let i=-1;i<=1;i++){
      const x=mid+i*w*.081
      p.box(iron,.045,2.24,.079,x,2.184,.026)
      p.rod(iron,[x,4.575,.12],[x,3.465,1.062],.019)
      p.globe(0xffe7a5,x,3.088,.411,.117,.14,.117)
    }
    p.box(cream,w*.291,.077,1.244,mid,3.561,.598,.357)
    p.box(iron,w*.295,.118,.064,mid,3.346,1.18)
    p.box(iron,.062,3.138,.133,side*1.158,1.602,-.47)
    // Two tiers of wood bins. Keep the entrance and the curb clear.
    for(let k=0;k<2;k++){
      const x=side*(w*.177+.284),z=.94-k*.386,y=.468+k*.507
      p.box(0x3b3025,1.28,y+.134,.501,x,y/2-.059,z)
      p.box(0xbf8b4c,1.317,.115,.536,x,y,z,.18)
      for(let a=0;a<7;a++)for(let b=0;b<3;b++){
        const color=[0xe99730,0xb53822,0x779045,0xd6b647][(k+(side>0?2:0))]
        p.globe(color,x+(a-3)*.17,y+.125+.033*b+.019*Math.sin(a),z+.154-b*.151,.178,.166,.179)
      }
      p.box(0x282322,.311,.145,.014,x,y-.045,z+.287)
      for(let a=0;a<3;a++)p.box(cream,.037,.049,.007,x+(a-1)*.062,y-.043,z+.298)
    }
  }
  contact(p,grade,0,.278,w,1.345)
}

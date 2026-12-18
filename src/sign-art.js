import {canvas} from './shapes.js'

export function movingPlate(post){
  const [t,g]=canvas(540,822)
  g.fillStyle=post.gary?'#fff8de':'#fffcf6';g.fillRect(0,0,540,822)
  g.fillStyle='#ae201a';g.fillRect(16,15,508,224)
  g.textAlign='center'
  const line=(str,sz,yy,color='#1b1a1d')=>{g.font='bold '+sz+'px Arial';g.fillStyle=color;g.fillText(str,270,yy,487)}
  line('TOW-AWAY',82,108,'white');line('NO PARKING',78,202,'white');line('TEMPORARY',48,307)
  line(post.dates,69,426);line(post.hours,69,522)
  line('MOVING   •   '+post.number,40,628);line(post.name,42,689)
  line('←  '+post.feet/2+' FT     |     '+post.feet/2+' FT  →',50,790,'#ae201a')
  return t
}

export function metalPlate({lines,color,layout}){
  const [texture,g]=canvas(560,724)
  const paper='#fffef7',ink={red:'#b00d24',green:'#00634f'}[color]||'#181b19'
  g.fillStyle=color==='yellow'?'#ffcc24':paper;g.fillRect(0,0,560,724)
  g.strokeStyle=ink;g.lineWidth=12
  g.beginPath();g.roundRect(15,15,530,694,28);g.stroke()
  g.textAlign='center'
  const line=(i,y,size,fill=ink,w=460)=>{
    g.fillStyle=fill;g.font='bold '+size+'px "Arial Narrow",Arial,sans-serif'
    g.fillText(lines[i],280,y,w)
  }
  // Fit the cap height and width independently for the narrow lettering
  // on the enameled plates, even on machines without a condensed typeface.
  function type(text,x,y,w,h,fill=ink){
    g.save()
    g.font='bold 120px Arial,sans-serif';g.fillStyle=fill
    g.translate(x,y);g.scale(w/g.measureText(text).width,h/g.measureText('H').actualBoundingBoxAscent)
    g.fillText(text,0,0)
    g.restore()
  }
  function times(text,y,h){
    const [from,am,to,until,pm]=text.split(' ')
    type(from,92,y,91,h)
    type(am,180,y,69,.55*h)
    type(to,275,y,59,.45*h)
    type(until,377,y,110,h)
    type(pm,478,y,70,.55*h)
  }
  if(layout==='tow'){
    g.fillStyle=ink;g.beginPath();g.roundRect(13,12,534,143,[30,30,0,0]);g.fill()
    type(lines[0],280,128,475,89,paper)
    type(lines[1],280,281,486,99)
    times(lines[2],425,111)
    type(lines[3],280,509,463,60)
    g.fillStyle=ink;g.fillRect(16,538,528,5)
    type(lines[4],280,602,425,38)
  }else if(layout==='sweeping'){
    const [no,parking]=lines[0].split(' ')
    g.fillStyle=ink;g.fillRect(16,19,147,182)
    type(no,90,176,124,128,paper);type(parking,345,176,337,109)
    times(lines[1],350,118)
    type(lines[2],280,501,444,106)
    type(lines[3],280,660,481,71)
  }else if(color==='green'){
    const [count,unit]=lines[0].split(' ')
    const [area,letter,permits]=lines[5].split(' ')
    g.fillStyle=ink;g.fillRect(16,16,173,197)
    type(count,104,191,121,147,paper)
    type(unit,362,110,222,74);type(lines[1],362,201,292,70)
    times(lines[2],351,107)
    type(lines[3],280,452,464,75)
    g.fillStyle=ink;g.fillRect(18,484,524,6)
    type(lines[4],280,551,448,39)
    type(area,114,655,122,39);type(permits,429,655,149,39)
    g.fillStyle='#edae10';g.beginPath();g.arc(265,636,59,0,Math.PI*2);g.fill()
    type(letter,265,673,72,78,paper)
  }else if(color==='red'){
    g.fillStyle=ink;g.fillRect(35,45,490,135)
    line(0,150,104,paper);line(1,278,87);line(2,373,86)
    line(3,484,109);line(4,587,89)
  }else{
    line(0,146,138);line(1,246,94);line(2,339,94)
    g.fillStyle=ink;g.fillRect(42,362,476,7)
    line(3,449,78);line(4,527,72);line(5,605,72)
  }
  if(layout!=='sweeping'&&color!=='green'){
    g.fillStyle=ink
    g.fill(new Path2D('M100 656 L165 622 V646 H395 V622 L460 656 L395 688 V665 H165 V688 Z'))
  }
  for(const [x,y] of [[280,24],[280,700]]){
    const bolt=g.createRadialGradient(x-3,y-3,1,x,y,10)
    bolt.addColorStop(0,'white');bolt.addColorStop(.66,'#86857e');bolt.addColorStop(1,'#383632')
    g.fillStyle=bolt;g.beginPath();g.arc(x,y,9,0,Math.PI*2);g.fill()
  }
  return texture
}

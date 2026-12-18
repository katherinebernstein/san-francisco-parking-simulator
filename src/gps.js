// Local street axes are east (+x) and south (+z). The car's heading is
// measured clockwise from east, like the unrotated navigation arrow.
const width=540,height=337
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))

export const walkLabel=meters=>(Math.round(meters/.3048/5)*5).toLocaleString('en-US')+' ft walk'

export function mapView(pos,heading,door,headingUp,follow=false){
  const rotation=headingUp?-Math.PI/2-heading:0
  const c=Math.cos(rotation),s=Math.sin(rotation)
  const east=door.x-pos.x,south=door.z-pos.z
  const dx=east*c-south*s,dy=east*s+south*c
  // North up shows the district. In heading up, follow the car and keep
  // the restaurant on screen even after turning away or circling uphill.
  const scale=headingUp||follow?Math.min(1.65,448/Math.abs(dx),218/Math.abs(dy)):.77
  const x=headingUp||follow?clamp(270,46-Math.min(0,dx*scale),494-Math.max(0,dx*scale)):276+(pos.x-294)*scale
  const y=headingUp||follow?clamp(204,68-Math.min(0,dy*scale),286-Math.max(0,dy*scale)):169+pos.z*scale
  function project(point){
    const u=(point.x-pos.x)*scale,v=(point.z-pos.z)*scale
    return {x:x+u*c-v*s,y:y+u*s+v*c}
  }
  // Keep the tip at the entrance. Point the head outwards so that the
  // car stays visible even when the destination is just below it.
  const pin=project(door),angle=Math.atan2(pin.y-y,pin.x-x)
  const length=Math.max(25,53-Math.hypot(pin.x-x,pin.y-y))
  const marker={x:pin.x+length*Math.cos(angle),y:pin.y+length*Math.sin(angle),angle,length}
  return {x,y,rotation,arrow:headingUp?-Math.PI/2:heading,project,pin,marker}
}

// The same rectangle is painted on the display and hit-tested in its UVs.
const compass={x:557,y:231,w:246,h:82}
export function onCompass(uv){
  const x=uv.x*820,y=(1-uv.y)*418
  return x>=compass.x&&x<=compass.x+compass.w&&y>=compass.y&&y<=compass.y+compass.h
}

function drawCompass(c,rotation,headingUp){
  const {x,y,w,h}=compass
  c.save()
  c.fillStyle='#283f4b';c.strokeStyle='#567381';c.lineWidth=2
  c.beginPath();c.roundRect(x,y,w,h,41);c.fill();c.stroke()
  c.textAlign='center';c.font='600 27px -apple-system, Arial, sans-serif';c.fillStyle='#f2f8fc'
  c.fillText(headingUp?'Heading up':'North up',x+151,y+51,155)
  c.translate(x+43,y+h/2)
  c.fillStyle='#14232d';c.beginPath();c.arc(0,0,32,0,2*Math.PI);c.fill()
  c.rotate(rotation)
  for(const color of ['#ff714f','#d7e6ec']){
    c.fillStyle=color;c.beginPath();c.moveTo(0,-27);c.lineTo(11,0);c.lineTo(-11,0);c.fill()
    c.rotate(Math.PI)
  }
  c.restore()
}

function streetNames(c,streets,view){
  const occupied=[[view.x,view.y,26,26],[view.marker.x,view.marker.y,18,18],[view.pin.x,view.pin.y,9,9]]
  c.font='600 22px -apple-system, Arial, sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#e7eff1';c.strokeStyle='#142129';c.lineWidth=6;c.lineJoin='round'
  const shown=new Set()
  // Place each street name once, along a visible stretch and right side up.
  for(const {block,from,to} of streets){
    if(shown.has(block.name))continue
    const name=block.vertical?block.name:block.label
    const half=c.measureText(name).width/2
    let angle=Math.atan2(to.y-from.y,to.x-from.x)
    if(angle>Math.PI/2-.001)angle-=Math.PI
    if(angle< -Math.PI/2-.001)angle+=Math.PI
    const u=Math.cos(angle),v=Math.sin(angle)
    const w=Math.abs(half*u)+Math.abs(12*v),h=Math.abs(half*v)+Math.abs(12*u)
    // Use the space beside an intersection if the visible block is short.
    for(const [t,offset] of [[.5,-21],[.5,21],[.75,-21],[.75,21],[.25,-21],[.25,21],[.5,-29],[.5,29]]){
      const x=from.x+(to.x-from.x)*t-offset*v,y=from.y+(to.y-from.y)*t+offset*u
      if(x<w+4||x>width-w-4||y<h+4||y>height-h-4)continue
      if(occupied.some(([a,b,r,t])=>Math.abs(x-a)<w+r+5&&Math.abs(y-b)<h+t+5))continue
      c.save();c.translate(x,y);c.rotate(angle);c.strokeText(name,0,0);c.fillText(name,0,0);c.restore()
      occupied.push([x,y,w,h]);shown.add(block.name);break
    }
  }
}

export function drawMap(c,road,pos,heading,headingUp,current){
  const view=mapView(pos,heading,road.destination.door,headingUp,!!road.chapter)
  c.save()
  c.beginPath();c.rect(0,0,width,height);c.clip()
  c.lineCap='round'
  c.fillStyle='#375d4f'
  for(const {x0,x1,z0,z1,name} of road.chapter?.parks??[{name:'Washington Square'}]){
    c.beginPath()
    const boundary=name==='Washington Square'?[[296,-102],[438,-102],[438,-4],[353,-4]]:[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]
    for(const [x,z] of boundary){
      const q=view.project({x,z});c.lineTo(q.x,q.y)
    }
    c.fill()
  }
  const streets=road.blocks.map(block=>{
    const {from,to}=block.lanes[0]
    return {block,from:view.project(from),to:view.project(to)}
  })
  for(const {block,from,to} of streets){
    c.strokeStyle=block===current?'#73bcb5':'#71808a';c.lineWidth=block===current?9:Math.max(2,Math.min(10,Math.hypot(from.x-to.x,from.y-to.y)*8/block.length))
    c.beginPath();c.moveTo(from.x,from.y);c.lineTo(to.x,to.y);c.stroke()
  }
  streetNames(c,streets,view)
  const {x,y,angle,length}=view.marker
  c.save();c.translate(x,y);c.rotate(angle+Math.PI/2)
  c.fillStyle='#ff8458';c.strokeStyle='#152029';c.lineWidth=3
  c.beginPath();c.moveTo(0,length);c.arc(0,0,16,Math.PI*.86,Math.PI*.14);c.closePath();c.stroke();c.fill()
  c.fillStyle='#152029';c.beginPath();c.arc(0,0,6,0,2*Math.PI);c.fill()
  c.restore()
  c.save();c.translate(view.x,view.y);c.rotate(view.arrow)
  c.fillStyle='#55b8fb';c.strokeStyle='#cbf2ff';c.lineWidth=4
  c.beginPath();c.moveTo(23,0);c.lineTo(-20,17);c.lineTo(-13,0);c.lineTo(-20,-17);c.closePath();c.fill();c.stroke();c.restore()
  c.restore()
  drawCompass(c,view.rotation,headingUp)
}

import {center,clamp,curbZ,isRed,parkedLength,parkedWidth,halfLength,halfWidth} from './drive.js'
import {baySign} from './signs.js'

// A car-relative parking monitor. Front is always up. Show physical markings
// and driveways, leaving signs and the final parking decision to the driver.
export function curbView(canvas,street,readSign){
  const g=canvas.getContext('2d')
  const scale=40, W=canvas.width,H=canvas.height
  let previous=''
  const markers=[]
  function rect(x,y,w,h,fill,r=0){
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()
  }
  function car(length,width,ours){
    rect(-width,-length,2*width,2*length,ours?'#ecede5':'#81909b',.27)
    rect(-width+.09,-length+.8,2*width-.18,2*length-1.4,'#23303a',.26)
    rect(-width+.2,-length+1.39,2*width-.4,2*length-2.42,ours?'#d4dad6':'#6b7b88',.17)
    for(const x of [-width+.12,width-.52]){
      rect(x,length-.12,.4,.09,'#fc7968',.03)
      rect(x,-length+.05,.4,.11,'#fff9d5',.03)
    }
  }
  function markings(block,x){
    const {sides,walks,lanes}=block
    const left=curbZ(-1),width=curbZ(1)-left
    for(const {dir,continues,endCurb} of lanes){
      if(continues)continue
      const at=endCurb?.edge??((dir>0?block.length:0)+dir*10.5)
      if(Math.abs(at-x)>9)continue
      if(endCurb)rect(at,left,dir*.15,width,'#a6afb3')
      else for(let i=0;i<22;i++)rect(at,left+i*width/22,dir*.21,width/22,i%2?'#f9eddd':'#ef8d49')
    }
    for(const k of walks){
      if(k.x1<x-9||k.x0>x+9)continue
      for(let i=-6.95;i<5.9;i+=1.5)rect(k.x0,i,k.x1-k.x0,.69,'#54616b')
    }
    for(const {side,z:edge,zones} of sides)for(const {kind,x0,x1} of zones){
      if(x1<x-8||x0>x+8)continue
      const cut=kind==='driveway'||kind==='ramp'
      const paint={loading:'#ffe052',accessible:'#5ba0ff',passenger:'#ffffff',special:'#fa574c'}
      const color=paint[kind]||(isRed(kind)?'#fa574c':cut?'#f3bc64':'#a6afb3')
      if(cut)rect(x0,edge,x1-x0,side*8,'#674e34')
      rect(x0,edge,x1-x0,side*.15,color)
      if(kind==='evening')for(const end of [x0,x1]){
        rect(end-.045,edge-side*.08,.09,-side*.7,'#dddcd2')
        rect(end-.045,edge-side*1.92,.09,-side*.43,'#dddcd2')
      }
      if(cut){
        for(const a of [x0,x1])rect(a-.022,edge,.044,side*5,color)
        g.save();g.translate((x0+x1)/2,edge+side*.56);if(side<0)g.rotate(Math.PI)
        g.fillStyle='#ffe1a3';g.font='bold .49px Arial';g.textAlign='center';g.textBaseline='middle'
        g.fillText(kind==='ramp'?'RAMP':'DRIVEWAY',0,0,x1-x0-.09)
        g.restore()
      }
    }
  }
  return function draw(player){
    const frame=street.frame(player)
    const {block,local:p,gaps:near}=frame
    const {sides}=block
    const {x,z}=center(p)
    const id=[block.index,x,z,p.a,player.time].join()
    if(id===previous)return
    previous=id
    const c=Math.cos(p.a),s=Math.sin(p.a)
    g.setTransform(1,0,0,1,0,0)
    g.fillStyle='#192129';g.fillRect(0,0,W,H)
    // Leave room for the driveway even when the driver is still in the lane.
    // Recenter smoothly at junctions and when crossing the middle of
    // the road, so changing which curb is closest never jerks the car.
    const stretch=clamp(Math.min(x-block.lo,block.hi-x)/6,0,1)
    const sideWeight=clamp(Math.abs(z-(sides[0].z+sides[1].z)/2)/1.8,0,1)
    const shift=clamp(Math.abs(near.curb-z)-2.65,0,1.72)*near.side*c*stretch*sideWeight
    g.translate(W/2-shift*scale,H/2);g.scale(scale,scale)
    g.save()
    g.transform(-s,-c,c,-s,0,0)
    g.translate(-x,-z)
    // Use the collision map for sidewalks, including the far side of a T.
    // Keep the same markings in view as the reference curb changes.
    const pos=center(player)
    for(const [cx,cz,hx,hz] of street.plots){
      if(Math.abs(cx-pos.x)>hx+9||Math.abs(cz-pos.z)>hz+9)continue
      const q=block.local({x:cx,z:cz}),w=block.vertical?hz:hx,d=block.vertical?hx:hz
      rect(q.x-w,q.z-d,2*w,2*d,'#39434a')
    }
    for(const b of street.blocks){
      if(b===block)continue
      const q=b.local(pos)
      if(Math.abs(q.z)>17||q.x< -20||q.x>b.length+20)continue
      const offset=block.local(b)
      g.save();g.translate(offset.x,offset.z);g.rotate(b.angle-block.angle)
      markings(b,q.x)
      g.restore()
    }
    markings(block,x)
    // Buttons use the same world-to-screen transform as the painted curb.
    const posted=baySign(frame)
    const m=g.getTransform()
    let count=0
    for(const k of block.signs){
      const px=(m.a*k.at+m.c*k.offset+m.e)/W,py=(m.b*k.at+m.d*k.offset+m.f)/H
      // Keep the governing notice tappable even if the pole is offscreen.
      if(k!==posted&&(px<0||px>1||py<0||py>1))continue
      if(!markers[count]){
        const button=document.createElement('button')
        button.className='mapSign'
        button.onclick=()=>readSign(button.sign)
        canvas.parentElement.append(button)
        markers.push(button)
      }
      const marker=markers[count++]
      marker.style.left='clamp(13px, '+px*100+'%, 100% - 13px)'
      marker.style.top='clamp(13px, '+py*100+'%, 100% - 13px)'
      if(marker.sign!==k){
        marker.sign=k
        marker.dataset.kind=k.stack?'stack':k.kind
        marker.title=k.stack?'Read all '+(k.boards.length===4?'four':'three')+' signs':'Read parking sign'
        marker.setAttribute('aria-label',marker.title)
      }
      marker.hidden=false
    }
    for(let i=count;i<markers.length;i++)markers[i].hidden=true
    for(const actor of street.cars){
      if(Math.abs(actor.x-player.x)>13||Math.abs(actor.z-player.z)>13)continue
      const q=block.pose(actor)
      if(Math.abs(q.x-x)>9)continue
      g.save();g.translate(q.x,q.z);g.rotate(q.a+Math.PI/2)
      car(parkedLength,parkedWidth,false);g.restore()
    }
    g.restore()
    g.lineWidth=.045;g.strokeStyle='#f4f6edcb';g.setLineDash([.16,.11])
    for(const y of [-halfLength,halfLength]){
      g.beginPath();g.moveTo(-6,y);g.lineTo(6,y);g.stroke()
    }
    g.setLineDash([]);car(halfLength,halfWidth,true)
    g.beginPath();g.moveTo(0,-.49);g.lineTo(.3,.15);g.lineTo(0,.02);g.lineTo(-.3,.15)
    g.fillStyle='#266358';g.fill()
  }
}

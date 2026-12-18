import {Vector3} from 'three'
import {bounds,center,curbHit} from './drive.js'

// A sign just passed can govern either bumper. Prefer that restriction
// over a green sign in the next space, even while backing up.
export function baySign({block,local,gaps}){
  const b=bounds(local)
  let best,score=Infinity
  for(const sign of block.signs){
    if(sign.side!==gaps.side||!curbHit(local,b,gaps,sign.start,sign.end))continue
    const d=Math.hypot(sign.at-b.x,sign.offset-b.z)
    const rank=d+(sign.kind==='permit'?30:0)
    if(d<=30&&rank<score){best=sign;score=rank}
  }
  return best
}

export function nearbySign(road,p){
  const bay=baySign(road.frame(p))
  if(bay)return bay
  const pos=center(p),c=Math.cos(p.a),s=Math.sin(p.a)
  let next,distance=12
  for(const post of road.signs){
    const dx=post.x-pos.x,dz=post.z-pos.z,d=Math.hypot(dx,dz)
    if(d<=distance&&dx*c+dz*s>=-.6*Math.abs(dx*s-dz*c)){
      next=post;distance=d
    }
  }
  return next
}

// The camera can turn independently of the car. Project the four corners
// of each nearby sign with the same camera that drew the windshield.
export function pickSign(signs,camera,x,y,pixels){
  const eye=new Vector3().setFromMatrixPosition(camera.matrixWorld)
  const point=new Vector3()
  let best,score=Infinity
  for(const sign of signs){
    const dx=eye.x-sign.x,dz=eye.z-sign.z
    if(dx*dx+dz*dz>28*28)continue
    const s=Math.sin(sign.yaw),c=Math.cos(sign.yaw)
    if(dx*s+dz*c<=0)continue
    point.set(sign.x,sign.height,sign.z).project(camera)
    if(point.z< -1||point.z>1)continue
    const screenX=point.x,screenY=point.y
    let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity
    for(const side of [-.5,.5])for(const end of [-.5,.5]){
      point.set(sign.x+side*sign.width*c,sign.height+end*sign.size,sign.z-side*sign.width*s).project(camera)
      left=Math.min(left,point.x);right=Math.max(right,point.x)
      bottom=Math.min(bottom,point.y);top=Math.max(top,point.y)
    }
    if(right< -1||left>1||top< -1||bottom>1)continue
    // Small distant notices still get a fingertip-sized target. A direct
    // hit takes precedence over the padding of an adjacent sign.
    const outside=Math.max(0,(left-x)*camera.aspect,(x-right)*camera.aspect,bottom-y,y-top)
    if(outside*pixels/2>14)continue
    const rank=outside*100+Math.hypot((screenX-x)*camera.aspect,screenY-y)
    if(rank<score){best=sign;score=rank}
  }
  return best
}

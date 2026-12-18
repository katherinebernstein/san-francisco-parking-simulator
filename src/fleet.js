import * as T from 'three'
import {parkedCar} from './cars.js'
import {moultonCars} from './moulton.js'

// Keep the car meshes across restarts. Only moving cars and cars coming
// into view need updates. The built-in contact pads move with them.
export function fleet(scene,road){
  const pool=new Map()
  const stop=new T.MeshBasicMaterial({color:0xff2216,side:T.DoubleSide})
  const flash=new T.MeshBasicMaterial({color:0xffb12b,side:T.DoubleSide})
  function populate(cars){
    for(const entry of pool.values()){entry.mesh.visible=false;entry.owner=null}
    // The private lot is behind the sidewalk. Reuse the pool and visibility
    // range without adding geometry to the curb sensors or traffic logic.
    const lot=moultonCars(road,cars[0]?.seed??0)
    const visibleCars=lot.length?cars.concat(lot):cars
    return function update(p){
      // The city can contain thousands of parked vehicles. Acquire an
      // instance only for a visible car, keeping the same paint on reentry.
      for(const car of visibleCars){
        const near=(car.x-p.x)**2+(car.z-p.z)**2<105**2
        if(!near){
          if(car.model){car.model.mesh.visible=false;car.model.owner=null;car.model=null}
          continue
        }
        if(!car.model){
          let copy=0,id=car.seed+':0'
          while(pool.get(id)?.owner)id=car.seed+':'+(++copy)
          if(!pool.has(id)){
            const lights={stop,flash}
            const mesh=parkedCar(car.seed,{lights})
            mesh.traverse(o=>o.castShadow=false)
            scene.add(mesh)
            pool.set(id,{mesh,lights})
          }
          car.model=pool.get(id)
          car.model.owner=car
        }
        const {mesh,lights}=car.model
        if(mesh.visible&&car.parked&&mesh.userData.settled)continue
        mesh.visible=true;mesh.userData.settled=car.parked
        const g=road.ground(car.x,car.z)
        mesh.position.set(car.x,g.y+.013+(car.lift??0),car.z)
        mesh.rotation.set(-Math.atan(g.dz),-Math.PI/2-car.a,Math.atan(g.dx),'ZXY')
        lights.brake.visible=!!car.braking
        const blink=p.time%.78<.39
        lights.left.visible=blink&&car.signal===-1
        lights.right.visible=blink&&car.signal===1
      }
    }
  }
  return populate
}

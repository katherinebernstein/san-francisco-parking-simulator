import * as T from 'three'
const v=(...args)=>new T.Vector3(...args)
export const std=(color,props={})=>new T.MeshStandardMaterial({color,...props})
export function mesh(g,m,parent,x=0,y=0,z=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o
}
export function box(p,m,w,h,d,...loc){return mesh(new T.BoxGeometry(w,h,d),m,p,...loc)}
export function pole(p,m,a,b,r=.03,top=r,n=8){
  const p1=v(...a),p2=v(...b),vec=p2.clone().sub(p1)
  const o=mesh(new T.CylinderGeometry(top,r,vec.length(),n),m,p,...p1.lerp(p2,.5).toArray())
  o.quaternion.setFromUnitVectors(v(0,1,0),vec.normalize());return o
}
export function canvas(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  return [t,c.getContext('2d')]
}
export function panel(p,m,w,h,...loc){return mesh(new T.PlaneGeometry(w,h),m,p,...loc)}
export function quad(p,m,a,b,c,d,uv=[0,0,1,1]){
  const [l,y,r,t]=uv,g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3))
  g.setAttribute('uv',new T.Float32BufferAttribute([l,y,r,y,r,t,l,t],2))
  g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();return mesh(g,m,p)
}

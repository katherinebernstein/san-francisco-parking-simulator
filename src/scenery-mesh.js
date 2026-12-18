import * as T from 'three'

// Static streets use one draw per finish on a block face. Trim, branches,
// and fixtures are instances. Cut stone, glass and photographs use indexed
// faces with individual UVs and vertex tint. No temporary scene graph.
const colors = new Map()
function color(c) {
  if (!colors.has(c)) colors.set(c, new T.Color(c))
  return colors.get(c)
}

const unit = {
  trim: new T.BoxGeometry(),
  branch: new T.CylinderGeometry(.61, 1, 1, 7, 1, true),
  post: new T.CylinderGeometry(1, 1, 1, 9),
  globe: new T.SphereGeometry(1, 9, 6)
}
// Light filters through the shades more strongly around the equator.
const sphere = unit.globe.attributes.position
const shade = new T.BufferAttribute(new Float32Array(sphere.count*3),3)
for (let i=0;i<sphere.count;i++) {
  const t=sphere.getY(i)**2
  shade.setXYZ(i,1-.53*t,1-.76*t,1-.87*t)
}
unit.globe.setAttribute('color',shade)

const up = new T.Vector3(0, 1, 0)
const dir = new T.Vector3(), rotation = new T.Quaternion(), tilt = new T.Euler()
const pos = new T.Vector3(), scale = new T.Vector3(), matrix = new T.Matrix4()
const identity = new T.Quaternion()
const full = [0, 0, 1, 1]

class Faces {
  constructor() {
    this.xyz = []
    this.rgb = []
    this.uv = []
    this.index = []
  }

  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.index)
    g.computeVertexNormals()
    return g
  }
}

class Frame {
  constructor(batch, x, y, z, angle) {
    this.batch = batch
    this.x = x
    this.y = y
    this.z = z
    this.angle = angle
    this.c = Math.cos(angle)
    this.s = Math.sin(angle)
    this.turn = new T.Quaternion().setFromAxisAngle(up, angle)
  }

  local(x, y, z, angle = 0) {
    return new Frame(this.batch, this.x + this.c*x + this.s*z, this.y + y, this.z - this.s*x + this.c*z, this.angle + angle)
  }

  instance(type, c, w, h, d, x, y, z, q = identity) {
    const items = this.batch.instances[type] ||= {matrices: [], colors: []}
    pos.set(this.x + this.c*x + this.s*z, this.y + y, this.z - this.s*x + this.c*z)
    matrix.compose(pos, rotation.multiplyQuaternions(this.turn, q), scale.set(w, h, d))
    matrix.toArray(items.matrices, items.matrices.length)
    color(c).toArray(items.colors, items.colors.length)
  }

  box(c, w, h, d, x, y, z, pitch = 0, roll = 0) {
    this.instance('trim', c, w, h, d, x, y, z,
      pitch || roll ? rotation.setFromEuler(tilt.set(pitch, 0, roll)) : identity)
  }

  rod(c, a, b, radius, tapered = false) {
    dir.set(b[0]-a[0], b[1]-a[1], b[2]-a[2])
    this.instance(tapered ? 'branch' : 'post', c, radius, dir.length(), radius,
      (a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2, rotation.setFromUnitVectors(up, dir.normalize()))
  }

  globe(c, x, y, z, w, h, d) {
    this.instance('globe', c, w, h, d, x, y, z)
  }

  face(m, c, a, b, e, f, [u0, v0, u1, v1] = full, lower = 1) {
    const p = this.batch.faces[m] ||= new Faces()
    const first = p.xyz.length/3, {r, g, b: blue} = color(c)
    for (const [x,y,z] of [a,b,e,f]) p.xyz.push(this.x+this.c*x+this.s*z, this.y+y, this.z-this.s*x+this.c*z)
    p.rgb.push(r*lower,g*lower,blue*lower, r*lower,g*lower,blue*lower, r,g,blue, r,g,blue)
    p.uv.push(u0,v0, u1,v0, u1,v1, u0,v1)
    p.index.push(first,first+1,first+2,first+2,first+3,first)
  }

  panel(m, c, x, y, z, w, h, uv, lower) {
    this.face(m, c, [x-w/2,y-h/2,z], [x+w/2,y-h/2,z], [x+w/2,y+h/2,z], [x-w/2,y+h/2,z], uv, lower)
  }

  foliage(c, x, y, z, w, h, a, t, r) {
    // Leaves are pitched and rolled independently about branch tips.
    rotation.setFromEuler(tilt.set(t, a, r, 'YXZ'))
    const point = (dx,dy) => {
      pos.set(dx,dy,0).applyQuaternion(rotation)
      return [x+pos.x, y+pos.y, z+pos.z]
    }
    this.face('leaf', c, point(-w/2,-h/2), point(w/2,-h/2), point(w/2,h/2), point(-w/2,h/2), full, .59)
  }
}

export function sceneryBatch(parent, materials) {
  const instances = {}, faces = {}
  function mount(o, key) {
    o.name = 'Streetscape ' + key
    o.castShadow = !o.material.transparent && !o.material.isMeshBasicMaterial
    o.receiveShadow = !o.material.isMeshBasicMaterial
    parent.add(o)
  }
  return {
    world: new Frame({instances,faces}, 0,0,0,0),
    finish() {
      for (const [key,items] of Object.entries(instances)) {
        const n = items.colors.length/3
        const mesh = new T.InstancedMesh(unit[key], materials[key], n)
        mesh.instanceMatrix.array.set(items.matrices)
        mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(items.colors),3)
        mesh.computeBoundingSphere()
        mount(mesh,key)
      }
      for (const [key,face] of Object.entries(faces)) {
        mount(new T.Mesh(face.geometry(), materials[key]), key)
      }
    }
  }
}

// Parked vehicles. Metres, Y up, nose −Z. Paneling, trim and glazing are
// batched independently so every car of a given shape shares its buffers.
import * as THREE from 'three';
import {halfLength, parkedLength, halfWidth, rearOffset, wheelbase} from './drive.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin, cos, sqrt, min, max, abs } = Math;
const TAU = PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const sat = x => min(1, max(0, x));
const ramp = (a, b, x) => sat((x - a) / (b - a));
const smooth = t => t * t * (3 - 2 * t);
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
const ordered = a => [...new Set(a.map(x => Math.round(x * 1e6) / 1e6))].sort((x, y) => x - y);
const tones = new Map();
function color(hex) {
  if (!tones.has(hex)) tones.set(hex, new THREE.Color(hex));
  return tones.get(hex);
}

// Smooth interpolation without overshoot across irregularly spaced profiles.
function curve(knots) {
  const slope = knots.slice(1).map(([x, y], i) => (y - knots[i][1]) / (x - knots[i][0]));
  const tangent = knots.map((_, i) => {
    const a = slope[i - 1] ?? slope[0], b = slope[i] ?? slope.at(-1);
    return a * b > 0 ? 2 * a * b / (a + b) : 0;
  });
  return x => {
    let i = 0;
    while (i < knots.length - 2 && x > knots[i + 1][0]) ++i;
    const [x0, y0] = knots[i], [x1, y1] = knots[i + 1];
    const t = ramp(x0, x1, x);
    return mix(y0, y1, smooth(t)) + (x1 - x0) * t * (1 - t) * mix(tangent[i], -tangent[i + 1], t);
  };
}

// G/B of one shared lookup texture encode roughness and metalness for trim.
const surfaceProperties = [
  [.81, 0], [.47, .05], [.28, .78], [.16, .38], [.48, .48], [.22, .08]
];
const [rubber, plastic, alloy, lens, steel, enamel] = [0, 1, 2, 3, 4, 5];
const props = new THREE.DataTexture(new Uint8Array(surfaceProperties.flatMap(
  ([r, m]) => [255, r * 255, m * 255, 255])), surfaceProperties.length, 1);
props.needsUpdate = true;

class Batch {
  xyz = []; rgb = []; uv = []; indices = [];
  surface(columns, rows, point, hex = 0xffffff, mat = plastic) {
    const from = this.xyz.length / 3, width = columns.length;
    const c = color(hex);
    for (let j = 0; j < rows.length; ++j) {
      for (let i = 0; i < width; ++i) {
        const [x, y, z, light = 1] = point(columns[i], rows[j]);
        this.xyz.push(x, y, z);
        this.rgb.push(c.r * light, c.g * light, c.b * light);
        this.uv.push((mat + .5) / surfaceProperties.length, .5);
        if (!i || !j) continue;
        const k = from + j * width + i;
        this.indices.push(k - width - 1, k - width, k, k - width - 1, k, k - 1);
      }
    }
  }
  quad(a, b, c, d, hex, mat) {
    this.surface([0, 1], [0, 1], (u, v) => (v ? u ? c : d : u ? b : a), hex, mat);
  }
  // Ellipsoid patch for small molded parts.
  oval([x, y, z], [w, h, l], hex, mat, n = 10, m = 5) {
    this.surface(span(0, TAU, n), span(-PI / 2, PI / 2, m), (a, b) =>
      [x + w * cos(a) * cos(b), y + h * sin(b), z + l * sin(a) * cos(b)], hex, mat);
  }
  bake() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.rgb, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}

const black = 0x131619, gasket = 0x24282b, bright = 0xc7cbcf, lampRed = 0xbb0d13;
// The player uses the estate mesh but has a shorter parking footprint.
// Place the axles and the outer tire edges in their simulated positions.
const playerScale = .971 * halfLength / parkedLength;
const bumper = 2.213, track = halfWidth / .98 - .109;
const wheelZ = [(rearOffset-wheelbase)/playerScale, rearOffset/playerScale];
const width = curve([
  [-bumper, .675], [-2.165, .772], [-2.02, .862], [-1.73, .895],
  [-1.36, .912], [-.85, .9], [0, .896], [.86, .907],
  [1.38, .918], [1.92, .9], [2.113, .865], [2.18, .802], [bumper, .725]
]);
const flare = curve([
  [0, .865], [.06, .94], [.12, .964], [.34, .97], [.59, .994],
  [.745, 1], [.81, .997], [.84, .993], [.91, .989], [.974, .973], [1, .946]
]);
const configs = [
  // A pillar base, front/rear roof edge, rear glass base, tyre radius, clearance, shoulder lift.
  { name:'sedan', a:-.96, b:-.245, c:.785, d:1.667, r:.319, bottom:.136, lift:0 },
  { name:'crossover', a:-1.027, b:-.378, c:1.568, d:2.065, r:.35, bottom:.183, lift:.11 },
  { name:'estate', a:-.993, b:-.33, c:1.63, d:2.089, r:.328, bottom:.15, lift:.035 },
];
function makeShape(type, near, steerable=false) {
  const sedan = type === 0, suv = type === 1;
  const { a, b, c, d, r, bottom, lift } = configs[type];
  const arch = r + .046, post = suv ? .182 : .218, mid = sedan ? .385 : .533;
  const paint = new Batch(), trim = new Batch(), glass = new Batch(), plates = new Batch();
  const lamps = near&&!steerable ? {brake:new Batch(),left:new Batch(),right:new Batch()} : null;
  const belt = curve([
    [-bumper, .705 + lift], [-2.1, .747 + lift], [-1.765, .79 + lift],
    [-1.31, .84 + lift], [a, .859 + lift], [0, .876 + lift],
    [.916, .917 + lift], [1.54, .958 + lift], [1.92, .967 + lift],
    [2.12, .959 + lift], [bumper, .91 + lift]
  ]);
  const bottomY = z => bottom + .043 * smooth(ramp(1.66, bumper, abs(z)));
  const shellWidth = (z, y) => width(z) * flare(ramp(bottomY(z), belt(z), y));
  const shoulder = z => width(z) * .946;
  const roofHigh = suv ? 1.623 : sedan ? 1.393 : 1.47;
  const profile = curve([
    [a, belt(a)], [mix(a, b, .65), mix(belt(a), roofHigh, .724)], [b, roofHigh - .041],
    [b + .24, roofHigh - .009], [mid, roofHigh], [c, roofHigh - (sedan ? .016 : .038)],
    [mix(c, d, .27), mix(roofHigh, belt(d), sedan ? .193 : .264)], [d, belt(d)]
  ]);
  const rise = z => z > a && z < d ? max(0, profile(z) - belt(z)) : 0;
  const bend = curve([[-bumper,-.059],[a,-.157],[b,-.081],[mid,0],[c,.061],[d,.104],[bumper,.059]]);
  const cabinX = (z, y) => shoulder(z) - y * (sedan ? .265 : .207);
  const upper = (z, u) => {
    const h = rise(z), k = 1 - u * u;
    const crown = .052 * k + .012 * sin(PI * abs(u)) * k;
    return [u * cabinX(z, h), belt(z) + h + crown, z + bend(z) * k];
  };
  const side = (sign, z, y, push = 0) => [sign * (shellWidth(z, y) + push), y, z];
  const lip = z => max(bottomY(z), ...wheelZ.map(f => {
    const q = abs(z - f);
    return q <= arch ? r + sqrt(max(0, arch * arch - q * q)) : mix(r, bottomY(z), ramp(arch, arch + .026, q));
  }));
  const ends = [-bumper, -2.165, -2.105, -2.02, -1.84, 1.81, 1.99, 2.113, 2.18, bumper];
  const axles = wheelZ.flatMap(f => [
    f - arch - .026, ...span(0, PI, near ? 22 : 10).map(t => f - arch * cos(t)), f + arch + .026
  ]);
  const longitudinal = ordered([...ends, ...axles, ...span(-.93, .89, near ? 9 : 4)]);
  const vertical = near ? [0,.061,.104,.153,.26,.435,.633,.747,.814,.85,.927,.976,1] : [0,.123,.49,.77,.924,1];
  const angle = (sign, z, t, dx = 0) => {
    const h = rise(z), y = t * h;
    return [sign * (cabinX(z, y) + dx), belt(z) + y, z];
  };

  // A continuous high shoulder and a lower sill cut around the wheel wells.
  for (const sign of [-1, 1]) {
    paint.surface(longitudinal, vertical, (z, t) => {
      const y = mix(lip(z), belt(z), t);
      return [...side(sign, z, y), .55 + .45 * ramp(bottom + .025, bottom + .26, y)];
    });
    for (const f of wheelZ) {
      const path = longitudinal.filter(z => abs(z - f) < arch + .0262).map(z => [z, lip(z)]);
      trim.surface(path, [0,1], ([z,y], q) => [sign * mix(.586, shellWidth(z,y), q), y, z], black, rubber);
      const well = path.map(([z,y]) => [sign * .586, y, z]);
      for (let j = 1; j < well.length; ++j) trim.quad(well[j-1],well[j],[sign*.586,bottom,f],[sign*.586,bottom,f],black,rubber);
      const rim = suv ? .041 : .021;
      (suv ? trim : paint).surface(path, near ? [0,.25,.77,1] : [0,1], ([z, y], t) => {
        const theta = Math.atan2(max(0,y - r), z - f);
        return side(sign, z + cos(theta) * rim * t, y + sin(theta) * rim * t, .002 + .008 * sin(PI * t));
      }, suv ? 0x2b2c2d : 0xffffff);
      if(!steerable||f!==wheelZ[0])wheel(trim, sign, f, r, type, near);
    }
    const strip = (xs, fy, h, hex, mat = plastic, push = .003) =>
      trim.surface(xs,[0,1], (z,t) => side(sign,z,fy(z)+h*t,push),hex,mat);
    const rocker = span(wheelZ[0] + arch + .06, wheelZ[1] - arch - .06, near ? 8 : 3);
    strip(rocker,()=>bottom+.004,suv?.085:.042,gasket);
    if (near) {
      strip(rocker,()=>bottom+.085,.011,suv ? bright : 0x717477,steel,.009);
      // Doors, shut lines, pull handles, wheel-facing fender cuts.
      for (const [zt, zb] of [[a+.033,-.941],[post+.009,.119],[sedan ? 1.068 : 1.114,.886]]) {
        trim.surface([-.0038,.0038],span(0,1,16),(du,v)=>{
          const z = mix(zb,zt,smooth(v)) + du - .026 * sin(v * PI);
          const y = mix(bottom + .084, belt(z), v);
          return side(sign,z,max(y,lip(z)+.006),.0045);
        },0x292b2c,rubber);
      }
      strip(rocker,()=>bottom+.084,.006,0x3a3939,rubber,.007);
      for (const z of [post-.164,.908]) {
        const y = belt(z)-.109, x = shellWidth(z,y);
        trim.oval([sign*(x-.003),y,z],[.012,.032,.101],0x434548,rubber);
        (sedan?trim:paint).oval([sign*(x+.012),y+.007,z],[.022,.017,.096],sedan?bright:0xffffff,alloy);
      }
      if (sign === 1) {
        const zc=1.639, yc=belt(zc)-.122;
        trim.surface(span(0,TAU,22),[.068,.073],(q,r0)=>side(sign,zc+cos(q)*r0,yc+sin(q)*r0,.005),0x303337);
      }
    }

    // Glass sits inside a body-colour roof rail and separate rubber seals.
    const lower = z => .024 + (sedan?.054:.086)*smooth(ramp(.805,d,z));
    const cap = z => rise(z) - .052 - (sedan?.024:.087)*smooth(ramp(c,d,z));
    let s0=a, s1=d;
    while(cap(s0)<lower(s0)+.01) s0+=.005;
    while(cap(s1)<lower(s1)+.01) s1-=.005;
    const jambs = sedan ? [post] : [post,1.10];
    const divs=ordered([s0,s1,...jambs.flatMap(v=>[v-.048,v+.048])]);
    for (const [start, end] of [[a,s0],[s1,d]]) {
      paint.surface(span(start,end,4),[0,1],(z,t)=>angle(sign,z,t));
    }
    const wall = (z,y,off = 0) => [sign*(cabinX(z,y)+off),belt(z)+y,z];
    for (let i=1; i<divs.length; ++i) {
      const start=divs[i-1],end=divs[i], pane=i%2===1;
      const zs=span(start,end,max(2,Math.ceil((end-start)/(near?.09:.185))));
      paint.surface(zs,[0,1],(z,q)=>wall(z,mix(0,lower(z),q)));
      paint.surface(zs,[0,1],(z,q)=>wall(z,mix(cap(z),rise(z),q)));
      (pane?glass:trim).surface(zs,[0,1],(z,q)=>wall(z,mix(lower(z),cap(z),q)),pane?0xffffff:black);
      trim.surface(zs,[0,.014],(z,v)=>wall(z,lower(z)-v,.003),sedan||suv?bright:black,alloy);
      if (near) {
        trim.surface(zs,[-.007,.01],(z,v)=>wall(z,cap(z)+v,.003),black);
        trim.surface(zs,[0,.009],(z,v)=>wall(z,lower(z)+v,.002),black);
      }
    }
    // Mirror case, support and rear-facing polished insert.
    const mz=a+.214, my=belt(mz)+.123;
    if(near){
      trim.oval([sign*.864,my-.035,mz],[.123,.043,.075],black,plastic);
      trim.oval([sign*.963,my-.014,mz],[.115,.061,.097],gasket);
      paint.oval([sign*.969,my+.019,mz-.006],[.109,.057,.088]);
      trim.oval([sign*.964,my+.005,mz+.063],[.103,.062,.035],black);
      trim.oval([sign*.964,my+.006,mz+.088],[.09,.05,.015],0x8e9ca4,alloy);
    } else trim.oval([sign*.942,my,mz],[.135,.066,.092],gasket,plastic,6,3);
  }
  // Bonnet, swept windscreen, roof and boot, sharing the same crown profile.
  const U = span(-1,1,near ? 16 : 8);
  const bonnet=ordered([...ends.filter(v=>v<0), ...span(-1.83,a,near?9:4)]);
  const boot=ordered([d,...span(d,bumper,near?6:3),...ends.filter(v=>v>d)]);
  for (const path of [bonnet,span(b,c,near?13:6),boot]) paint.surface(path,U,upper);
  for (const [start, end] of [[a,b],[c,d]]) {
    const path=span(start,end,near?9:4);
    glass.surface(path,span(-.926,.926,near?16:8),upper);
    for (const sign of [-1,1]) {
      paint.surface(path,[sign*.938,sign*.986,sign],upper);
      trim.surface(path,[sign*.924,sign*.94],upper,black);
    }
    for (const z of [start,end]) {
      trim.surface([z,z+(z===start?.023:-.023)],U,(u,v)=> {
        const q=upper(u,v); q[1]+=.004;
        return q;
      },black);
    }
  }
  if (near) {
    for(const sign of [-1,1]){
      for (const path of [bonnet,boot]){
        trim.surface(path,[.744,.751],(z,u)=>{
          const q=upper(z,u*sign); q[1]+=.002;
          return q;
        },0x242728);
      }
      // Wiper blades settle at the bottom of the windshield.
      trim.surface(span(-.42,.42,9),[0,.009],(u,v)=>{
        const q=upper(a+.044+.025*u+v,u+sign*.44); q[1]+=.006;
        return q;
      },black);
      if (!sedan) {
        trim.surface(span(b+.139,c-.079,13),[0,1,2,3,4],(z,v)=>{
          const u=[.767,.767,.836,.836,.767][v], q=upper(z,sign*u);
          q[1]+=[.014,.055,.055,.014,.014][v]*sat(min(z-b-.14,c-.08-z)*7);
          return q;
        },type===1?0x969a9b:gasket,steel);
      }
    }
    paint.oval([0,roofHigh+.048,c-.209],[.031,.045,.089]);
    const highBrake=sedan?d-.083:c+.072;
    trim.surface(span(-.208,.208,6),[0,.033],(u,v)=>{
      const q=upper(highBrake+v,u); q[1]+=.006;
      return q;
    },0x8f0e14,lens);
    if(!sedan) {
      const path=span(-.985,.985,16);
      paint.surface(path,[0,1],(u,v)=>{
        const q=upper(c-.037,u);
        q[2]+=(.18-.06*u*u)*v;
        return q;
      });
      trim.surface(path,[0,1],(u,v)=>{
        const q=upper(c-.037,u);
        q[2]+=.18-.06*u*u; q[1]-=.025*v;
        return q;
      },gasket);
      // Rear washer and wiper, viewed through the car behind's windshield.
      trim.surface(span(-.42,.32,8),[0,.014],(u,v)=>{
        const q=upper(d-.049+.043*u+v,u);
        q[2]+=.016;
        return q;
      },black);
      trim.oval(upper(d-.035,.102),[.027,.024,.029],gasket);
      if(!suv)for(const sx of [-1,1]){
        // Vertical lens on the estate's tail pillars.
        trim.surface(span(c+.12,d-.008,12),[.919,.94,.983],(z,u)=>{
          const q=upper(z,sx*u); q[2]+=.012; q[1]+=.007;
          return q;
        },0x9a161b,lens);
      }
    }
  }
  trim.quad([-.712,bottom,-1.94],[.712,bottom,-1.94],[.712,bottom,1.94],[-.712,bottom,1.94],black,rubber);
  if(near)cabin(trim,roofHigh,lift,sedan);
  for (const sign of [-1,1]) {
    // Curved bumper surfaces. Layered lamp strips continue around the corners.
    const z=sign*bumper, back=sign===1, floor=bottomY(z), peak=belt(z);
    const sculpture = curve([[0,-.048],[.187,-.006],[.406,.007],[.535,.004],[.602,-.011],[.771,-.018],[.924,-.01],[1,0]]);
    const end=(u,y,off=0)=>{
      const k=1-u*u, v=ramp(floor,peak+.052*k,y);
      return [u*shellWidth(z,y-.052*k*v),y,z+sign*((.059+sculpture(v))*k+off)];
    };
    const panel=(u,t)=>[...end(u,mix(floor,peak+.052*(1-u*u),t)),.47+.53*sat(t*2.1)];
    paint.surface(U,vertical,panel);
    function band(left,right,base,h,hex,mat=plastic,offset=.008,segments=8) {
      trim.surface(span(left,right,segments),[0,.5,1],(u,v)=>{
        const y=typeof base==='function'?base(u,v):base+v*h;
        return end(u,y,offset);
      },hex,mat);
    }
    band(-1,1,floor,(suv?.125:.071),gasket,rubber,.019,16);
    if(!back) {
      // The crossover has an upright radiator. The saloon has a thin bright
      // upper intake. A broad painted bumper runs across the estate.
      const topHalf=suv?.617:sedan?.574:.514;
      const grillTop=u=>peak-(suv?.071:sedan?.089:.049)-.095*u*u;
      const grillBase=u=>peak-(suv?.328:sedan?.193:.247)-.016*u*u;
      const intakeWidth=sedan?.784:suv?.636:.539;
      const intake=(u,v)=>mix(floor+.053+.079*u*u,floor+(sedan?.204:suv?.186:.174)-.038*u*u,v);
      band(-topHalf,topHalf,(u,v)=>mix(grillBase(u),grillTop(u),v),0,black,rubber,.013,12);
      band(-intakeWidth,intakeWidth,intake,0,black,rubber,.024,14);
      const n=near?(sedan?3:suv?5:7):2;
      for(let j=0;j<n;j++){
        const t=(j+.3)/n;
        band(-topHalf,topHalf,(u,v)=>mix(grillBase(u),grillTop(u),t)+.011*v,0,
          suv&&j%2===0?0x9e9e9d:0x373838,steel,.019);
      }
      if (near) {
        for(let j=0;j<3;++j)band(-intakeWidth,intakeWidth,(u,v)=>intake(u,(j+.25)/3)+v*.007,0,
          0x353738,steel,.028,10);
        band(-topHalf-.017,topHalf+.017,(u,v)=>(suv?grillBase(u):grillTop(u))+.018*v,0,
          sedan||suv?bright:0x989b9e,alloy,.023);
        // Abstract unbranded badge.
        const midMark=mix(grillBase(0),grillTop(0),.54);
        trim.oval(end(0,midMark,.028),[.055,.039,.011],bright,alloy);
        trim.oval(end(0,midMark,.033),[.048,.029,.01],0x282b2e,enamel);
        band(-.049,.049,midMark-.003,.008,bright,alloy,.046,2);
      }
    } else {
      const latch=peak-(sedan?.31:suv?.399:.436);
      const left=sedan?.8:.753, right=sedan?.748:.776;
      const opening = (u,v)=>mix(latch+.089*u*u,peak+.023,v);
      band(-left,left,(u,v)=>opening(u,0)+.006*v,0,0x25282b,plastic,.009,14);
      for (const side of [-1,1]) {
        trim.surface([0,.008],span(0,1,12),(x,f)=>{
          const u=side*(mix(left,right,f)+x-.031*sin(PI*f));
          return end(u,min(peak+.011,opening(u,f)),.013);
        },0x292c31);
      }
      const recess = peak-(sedan?.2:suv?.259:.298);
      const surround=(u,v)=>mix(recess-.081+.044*u*u,recess+.084-.018*u*u,v);
      band(-.298,.298,surround,0,0x363b3c,plastic,.009);
      band(-.318,.318,(u,v)=>surround(u,1)+.019*v,0,sedan?bright:0x636868,alloy,.019);
      if (!sedan)band(-.416,.416,latch-.029,.025,suv?0x25282d:bright,steel,.016);
      if (suv)band(-.634,.634,floor+.017,.085,0x76797a,steel,.028,12);
      if (near) {
        const badge=peak-.046;
        trim.oval(end(0,badge,.013),[.045,.027,.012],bright,alloy);
        trim.oval(end(0,badge,.016),[.037,.019,.012],0x43484b,enamel);
        for(let j=0;j<5;j++) {
          const u=.433+.032*j;
          band(u,u+.022,recess-.024,.019,bright,alloy,.012,1);
        }
        for(let j=0;j<4;j++)trim.oval(end(mix(-.872,.872,j/3),floor+.192,.003),[.012,.012,.007],gasket);
      }
      if(near)for(const sx of [-1,1]) {
        trim.oval([sx*.518,floor+.049,z+.051],[.072,.04,.023],bright,alloy);
        trim.oval([sx*.518,floor+.049,z+.063],[.064,.032,.015],black);
      }
    }
    for (const sx of [-1,1]) {
      const minU=back?(suv?.44:sedan?.397:.629):suv?.61:.54;
      const ht=back?(suv?.172:sedan?.113:.166):suv?.146:.096, pos=peak-(back?.184:.172);
      const strip=(u,v)=>pos+ht*v+((abs(u)-minU)/(1-minU))*(back?.037:.046);
      const layer=(f0,f1,t0,t1,hex,offset,material=lens)=>{
        band(sx*mix(minU,1,f0),sx*mix(minU,1,f1),(u,v)=>strip(u,mix(t0,t1,v)),0,hex,material,offset,5);
      };
      layer(0,1,0,1,back?0x631117:0x30383c,.017);
      layer(.055,1,.085,.899,back?lampRed:0x8e9aa0,.021);
      layer(.064,.6,.179,.392,back?0xdbdad5:0x42484c,.024);
      layer(.073,1,.746,.89,back?0xfa4233:0xf1f3ea,.025);
      if (near && back) {
        layer(.785,.917,.159,.879,suv?0xf34a2b:0xd22e2b,.026);
        layer(.09,.856,.434,.49,0xff5a3e,.026);
        if(!sedan)layer(.073,.127,.173,.844,0xee3928,.027);
      }
      if (!back && near) {
        for (const f of [.23,.604]){
          const u=sx*mix(minU,1,f), [x,y,zc]=end(u,strip(u,.475),.025);
          trim.oval([x,y,zc],[.045,.032,.017],0xe5e7df,alloy);
          trim.oval([x,y,zc-.012],[.031,.025,.011],0x525e69,lens);
        }
        band((sedan?.804:.715)*sx,.948*sx,floor+.084,.127,black,plastic,.022,3);
        band((sedan?.821:.748)*sx,.917*sx,floor+.157,.028,0xd2d7d4,alloy,.026,3);
      }
      if(back)band(sx*.707,sx*.954,floor+.12,.034,0x8d0b1b,lens,.015,3);
      const wrap=back?.386:.327;
      const wrapLayer=(f0,f1,hex,dx,batch=trim)=>{
        batch.surface(span(0,1,near?13:6),[f0,mix(f0,f1,.5),f1],(t,v)=>{
          const q=z-sign*wrap*t, y=strip(1,v)+(.108*t)-ht*t*(v-.45)*.805;
          const pt=side(sx,q,y,.009+dx);
          pt[2]+=sign*.024*(1-smooth(sat(t*7)));
          return pt;
        },hex,lens);
      };
      wrapLayer(0,1,back?0x95101a:0x8d989d,.002);
      wrapLayer(.75,.93,back?0xe93728:0xf4e2bf,.006);
      if(near)wrapLayer(.12,.27,back?0x651016:0xe38933,.006);
      // Follow the lens on each body style, including its side repeater.
      if(lamps){
        const signal=sx<0?lamps.left:lamps.right;
        const lit=(batch,lo,hi,v0,v1)=>batch.surface(span(sx*mix(minU,1,lo),sx*mix(minU,1,hi),6),
          [v0,v1],(u,v)=>end(u,strip(u,v),.034));
        if(back)lit(lamps.brake,.05,.97,.45,.91);
        lit(signal,.1,.95,.07,.42);
        wrapLayer(.12,.42,0xffffff,.012,signal);
      }
    }
    // Keep state plates readable at parking distance, even along the curved bumper.
    const cy=back?peak-(sedan?.2:suv?.259:.298):floor+.239, zp=sign*(bumper+.089);
    const platePoint=(x,y,offset)=>[x,cy+y,zp+sign*offset];
    trim.quad(platePoint(-.166,-.086,-.002),platePoint(.166,-.086,-.002),
      platePoint(.166,.086,-.002),platePoint(-.166,.086,-.002),black);
    if(!near)trim.quad(platePoint(-.15,-.075,0),platePoint(.15,-.075,0),
      platePoint(.15,.075,0),platePoint(-.15,.075,0),0xc7c5be);
    plates.surface([0,1],[0,1],(u,v)=>platePoint(sign*(u-.5)*.303,(v-.5)*.151,0));
  }
  const plate = plates.bake();
  plate.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1],2));
  if(lamps)for(const key in lamps)lamps[key]=lamps[key].bake();
  return { paint:paint.bake(),trim:trim.bake(),glass:glass.bake(),plate,lamps };
}

function wheel(g, sign, z, r, type, near) {
  const a = span(0,TAU,near?28:14), hub = type===1?.224:.215;
  const point=(depth,radius,t)=>[sign*(track+depth), r+radius*cos(t), z+radius*sin(t)];
  const revolve=(path,hex,mat)=>g.surface(a,path,(t,[depth,radius,k=1])=>[...point(depth,radius,t),k],hex,mat);
  const tyre=near?[
    [-.103,0],[-.108,r-.047],[-.095,r-.01],[-.078,r],[-.03,r],[-.027,r-.005],[-.023,r],
    [.024,r],[.027,r-.005],[.03,r],[.079,r],[.094,r-.011],[.105,r-.032],
    [.109,r-.047],[.107,hub+.029],[.105,hub+.014],[.103,hub]
  ]:[[-.103,0],[-.103,r-.03],[-.072,r],[.072,r],[.106,r-.029],[.105,hub]];
  // Rounded shoulders with raised sidewall detail.
  revolve(tyre,0x242424,rubber);
  if(!near){
    revolve([[.104,hub],[.106,.053],[.108,0]],0x898d91,steel);
    return;
  }
  revolve([[.107,hub+.021],[.109,hub+.023],[.107,hub+.025]],0x323231,rubber);
  revolve([[.104,hub+.001],[.108,hub-.008],[.102,hub-.015],[.078,hub-.018,.45]],0xc1c4c4,alloy);
  revolve([[.077,hub-.017],[.072,0]],0x292c30,steel);
  revolve([[.073,.16],[.073,.055]],0x565956,steel);
  g.oval([sign*(track+.074),r+.04,z+.137],[.009,.067,.029],0x4f4f50,steel,7,4);
  const numPairs = [5,6,8][type], width = [1.1,1,.58][type];
  for (let j=0;j<numPairs;j++) {
    const mid=TAU*j/numPairs;
    const spokes=type!==2?[-1,1]:[0];
    for (const q of spokes){
      const v=[[-1.05,.084],[-.92,.105],[.12,.112],[1,.101],[1.1,.084]];
      const coords=[.041,.073,.149,hub-.012];
      g.surface(coords,v,(rad,[u,depth])=>{
        const theta=mid+q*mix(.092,.222,ramp(.043,.197,rad));
        const span=(rad<.071?.009:.012)*width*(q===0?1.95:1);
        const x=depth-.012*smooth(ramp(.128,.211,rad));
        return point(x,rad,theta+span*u/rad);
      },type===1?0xb8bcbd:0xc9c9c5,alloy);
    }
  }
  revolve([[.109,0],[.105,.049],[.097,.056]],0x9fa4a7,alloy);
  revolve([[.113,0],[.11,.025]],0x45484a,alloy);
  for(let j=0;j<5;j++){
    const p=point(.108,.037,j*TAU/5);
    g.oval(p,[.005,.007,.007],0x373a3b,alloy,5,2);
  }
}

function cabin(g, roof, lift, sedan) {
  // Enclosed, dark cabin, seat backs and controls visible through tinted glass.
  const y=.843+lift, x=.827;
  g.quad([-x,y,-.99],[x,y,-.99],[x,y,1.24],[-x,y,1.24],0x16191a,rubber);
  function seat(x,z,h) {
    g.oval([x,y+.077,z],[.239,.199,.08],0x292b2e,rubber,10,4);
    g.oval([x,y+h,z+.018],[.129,.114,.064],0x2e3132,rubber,9,4);
  }
  for (const side of [-1,1]) {
    seat(side*.41,.289,.321);
    seat(side*.44,1.059,.258);
  }
  g.quad([-.819,y,1.02],[.819,y,1.02],[.785,y+.116,sedan?1.665:2.09],[-.785,y+.116,sedan?1.665:2.09],0x202123,rubber);
  g.oval([0,y-.014,-.843],[.83,.124,.265],0x2c2b2a,rubber,13,4);
  g.oval([-.393,y+.044,-.737],[.221,.094,.162],0x292727,rubber);
  g.oval([0,roof-.095,-.219],[.124,.045,.031],0x1e2021,rubber);
  g.oval([0,roof-.027,-.261],[.017,.084,.02],0x141617,plastic,6,3);
  g.surface(span(0,TAU,17),span(0,TAU,5),(q,t)=>{
    const r=.162+cos(t)*.018;
    return [-.405+cos(q)*r,y+.075+sin(q)*r,-.523-.075*sin(q)+.018*sin(t)];
  },0x242527,rubber);
  g.oval([-.405,y+.084,-.514],[.14,.069,.056],0x25292b,rubber);
}

const clearPaint=new THREE.MeshPhysicalMaterial({
  vertexColors:true,side:THREE.DoubleSide,metalness:.37,roughness:.325,
  clearcoat:.82,clearcoatRoughness:.147,envMapIntensity:1.05
});
const detailMaterial=new THREE.MeshStandardMaterial({
  vertexColors:true,side:THREE.DoubleSide,roughness:1,metalness:1,
  metalnessMap:props,roughnessMap:props
});
const glassMaterial=new THREE.MeshStandardMaterial({
  color:0x445967,roughness:.118,metalness:.49,envMapIntensity:1.3,
  side:THREE.DoubleSide,opacity:.74,transparent:true,depthWrite:false
});
const noPlate=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,color:0xf5f2e7});
const numberPlates=new Map();
const pad= new THREE.PlaneGeometry(2.736,5.26).rotateX(-PI/2);
const shapes = new Map(), paints = new Map();
const paintColors=[
  0x868884,0xe9e8e3,0x29353d,0x385e83,0xbfc1bf,0x993633,0x29292b,0xe4e6e4,
  0x59645a,0xa19a8a,0x192b48,0xdee2e6,0x535657,0x2e5758,0x393c41,0xd1cfca,
  0x8a969f,0x333336,0xe5dfd3,0x72383b,0x555e67,0xaeb1b6,0x34516b,0xd4d5d3
];

// Keep contact darkening independent of the direction of sunlight. A tight
// spot under every tyre keeps wheels grounded even when shadow maps are off.
function shadowMaterial() {
  const w=80, h=144, bytes=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=abs((i/(w-1)-.5)*2.736), z=(.5-j/(h-1))*5.26;
    const falloff = 1-smooth(ramp(.51,1.29,x));
    const length = 1-smooth(ramp(1.42,2.57,abs(z)));
    const d2=((x-track)/.185)**2 + ((abs(z)-1.346)/.255)**2;
    const a=.635*falloff*length+.692*Math.exp(-d2*1.33);
    bytes.set([255,255,255,Math.round(255*min(.984,a))],(i+j*w)*4);
  }
  const map=new THREE.DataTexture(bytes,w,h);
  map.minFilter=map.magFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  return new THREE.MeshBasicMaterial({map,color:0x0e0e14,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
}
const underbody=shadowMaterial();

export function plateNumber(seed) {
  const v=seed%97;
  const letter=n=>String.fromCharCode(65+(n%26));
  return (1+v%9)+letter(v*17+8)+letter(v*13+v*v+1)+letter(7*v+3)+(107+(167*v)%881);
}

function plate(seed) {
  if (typeof document==='undefined') return noPlate;
  const v=seed%97;
  if(numberPlates.has(v))return numberPlates.get(v);
  const canvas=document.createElement('canvas');
  canvas.width=256; canvas.height=128;
  const ctx=canvas.getContext('2d');
  if (!ctx) return noPlate;
  ctx.fillStyle='#e8e7dc';ctx.fillRect(0,0,256,128);
  ctx.strokeStyle='#9c9c95';ctx.lineWidth=3;ctx.strokeRect(4,4,248,120);
  ctx.textAlign='center';
  ctx.fillStyle='#a82d22';ctx.font='italic bold 30px Georgia, serif';
  ctx.fillText('California',128,33);
  const number=plateNumber(seed);
  ctx.fillStyle='#193053';ctx.font='bold 76px Arial, sans-serif';
  ctx.fillText(number,128,105,223);
  ctx.fillStyle=['#e0a344','#39815b','#a24c45'][v%3];ctx.fillRect(216,10,29,16);
  ctx.fillStyle='#474743';
  for(const x of [49,207])for(const y of [13,115]) {
    ctx.beginPath();ctx.arc(x,y,3,0,TAU);ctx.fill();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  const mat=new THREE.MeshStandardMaterial({map,side:THREE.DoubleSide,roughness:.45,metalness:.13});
  numberPlates.set(v,mat);
  return mat;
}

// Distant windows read as sky reflections. Draw the entire exterior in a
// single call and vary only the colour attribute across paint jobs.
function distant(geo, paintHex) {
  if(!geo.combined){
    const tint=color(0x334653);
    const {glass,paint,trim}=geo;
    for(const item of [glass,paint]) {
      const {uv,color:rgb}=item.attributes;
      for(let i=0;i<uv.count;i++){
        uv.setX(i,(lens+.5)/surfaceProperties.length);
        if(item===glass)rgb.setXYZ(i,tint.r,tint.g,tint.b);
      }
    }
    geo.combined=mergeGeometries([paint,glass,trim]);
    geo.finishes=new Map();
  }
  if(!geo.finishes.has(paintHex)){
    const geometry=new THREE.BufferGeometry();
    const c=color(paintHex), attrs=geo.combined.attributes, rgb=attrs.color.clone();
    for(let i=0;i<geo.paint.attributes.color.count;i++){
      rgb.setXYZ(i,c.r*rgb.getX(i),c.g*rgb.getY(i),c.b*rgb.getZ(i));
    }
    geometry.setIndex(geo.combined.index);
    for(const attr of ['position','normal','uv'])geometry.setAttribute(attr,attrs[attr]);
    geometry.setAttribute('color',rgb);
    geo.finishes.set(paintHex,geometry);
  }
  const shell=new THREE.Mesh(geo.finishes.get(paintHex),detailMaterial);
  shell.name='Distant exterior';
  shell.castShadow=shell.receiveShadow=true;
  return shell;
}

function model(type,paintHex,seed,near,frontWheels) {
  const key=2*type+Number(near)+(frontWheels?10:0);
  if(!shapes.has(key))shapes.set(key,makeShape(type,near,!!frontWheels));
  const geo=shapes.get(key);
  if(!near)return distant(geo,paintHex);
  if(!paints.has(paintHex)){
    const paint=clearPaint.clone();
    paint.color.set(paintHex);
    if (paint.color.r>.66) paint.metalness=.21;
    paints.set(paintHex,paint);
  }
  const group=new THREE.Group();
  const add=(name,geom,mat,casts=true)=>{
    const mesh=new THREE.Mesh(geom,mat);
    mesh.name=name;
    mesh.castShadow=casts;
    mesh.receiveShadow=true;
    group.add(mesh);
    return mesh;
  };
  add('Paintwork',geo.paint,paints.get(paintHex));
  add('Trim and wheels',geo.trim,detailMaterial);
  if(frontWheels)for(const sign of [-1,1]){
    const tire=new Batch(),z=wheelZ[0];
    wheel(tire,sign,z,configs[type].r,type,true);
    const g=tire.bake().translate(-sign*track,0,-z);
    const mesh=add('Steering wheel well',g,detailMaterial);
    mesh.position.set(sign*track,0,z);
    frontWheels.push(mesh);
  }
  add('Glass',geo.glass,glassMaterial,false);
  add('Plates',geo.plate,plate(seed),false);
  return group;
}

/** Parked vehicle with two automatic detail levels. Options override stable seed choices.
 * type 0 sedan, 1 compact crossover, 2 estate. color is a THREE.Color-compatible value.
 * Geometry and materials are shared; set instance transforms on the returned group.
 */
export function parkedCar(seed=0, {type,color:paintHex,frontWheels,lights}={}) {
  const n=Math.abs(Math.floor(seed));
  type ??= [1,0,2,1,0,1,0,2,0,1,2][n%11];
  paintHex ??= paintColors[n%paintColors.length];
  const group=new THREE.Group();
  group.name='Parked '+configs[type].name;
  const shade=new THREE.Mesh(pad,underbody);
  shade.name='Tyre contact';shade.position.y=.014;
  shade.renderOrder=-1;
  const lod=new THREE.LOD();
  lod.addLevel(model(type,paintHex,n,true,frontWheels),0);
  lod.addLevel(model(type,paintHex,n,false),23,.09);
  // Align parked geometry with drive.js's 2.235 m × .90 m half-extents.
  lod.scale.set(.98,1,frontWheels ? playerScale : .971);
  group.add(lod,shade);
  if(lights){
    for(const [key,geo] of Object.entries(shapes.get(2*type+1).lamps)){
      const lamp=new THREE.Mesh(geo,key==='brake'?lights.stop:lights.flash);
      lamp.visible=false;
      lamp.scale.copy(lod.scale);
      group.add(lamp);
      lights[key]=lamp;
    }
  }
  return group;
}

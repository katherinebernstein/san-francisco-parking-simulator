// Shared architectural elements. +Z faces out of each facade.
const pi=Math.PI,ends=[-1,1],iron=0x282325,ivory=0xf2e8ce

export function cornice(p,w,h,color,accent,dentils=false){
  p.box(accent,w,.098,.25,0,h-.46,.119)
  p.box(color,w,.17,.39,0,h-.13,.179)
  p.box(accent,w,.086,.56,0,h-.024,.223)
  if(dentils){
    const count=Math.ceil(w/.445)
    for(let j=0;j<count;j++)p.box(color,.155,.239,.289,w*((j+.5)/count-.5),h-.298,.141)
  }
}

// A masonry ring, fanlight and splayed reveals. Radius and rise are
// independent for the shallow shop arches and the tall lodge windows.
export function arch(p,x,y,z,r,rise,thick,trim,inside,point=0){
  const at=(a,d,out)=>[x+Math.cos(a)*(r+d),y+(rise+d)*((1-point)*Math.sin(a)+point*(1-Math.abs(Math.cos(a)))),z+out]
  for(let i=0;i<16;i++){
    const a=pi*i/16,b=pi*(i+1)/16
    p.face('stone',trim,at(a,0,.14),at(a,thick,.14),at(b,thick,.14),at(b,0,.14))
    p.face('stone',trim,at(a,0,0),at(a,0,.14),at(b,0,.14),at(b,0,0),undefined,.48)
    p.face('light',inside,[x,y,z],at(a,0,0),at(b,0,0),[x,y,z])
    if(i%4===0&&i)p.rod(trim,[x,y,z+.018],at(a,0,.018),.019)
  }
}

export function railing(p,w,x,y,z,color=iron){
  const n=Math.ceil(w/.19)
  for(const t of [.09,.82,.94])p.box(color,w,.04,.056,x,y+t,z)
  for(let j=0;j<=n;j++)p.box(color,.028,.94,.03,x+w*(j/n-.5),y+.47,z)
}

export function fireEscape(p,x,first,floors,rise,w,color=iron){
  for(let i=0;i<floors;i++){
    const y=first+i*rise
    p.box(color,w,.091,.953,x,y,.456)
    railing(p,w,x,y,.911,color)
    if(i===floors-1)break
    for(const s of ends)p.rod(color,[x+1.02,y,.483+s*.245],[x-.717,y+rise,.483+s*.245],.031)
    for(let j=1;j<12;j++)p.box(color,.102,.048,.521,x+1.02-1.737*j/12,y+rise*j/12,.483)
  }
}

export function garage(p,x,w,grade,paint,apron=1.55){
  const a=x-w/2,b=x+w/2,y=Math.max(grade(a),grade(b))
  p.box(0x43382c,w+.189,2.549,.14,x,y+1.208,.092)
  p.box(paint,w,2.303,.124,x,y+1.168,.148)
  p.face('ground',0xb6ada2,[a,grade(a)+.034,apron],[b,grade(b)+.034,apron],[b,y+.07,.202],[a,y+.07,.202])
  // A level door on a sloping street leaves a wedge beneath the low
  // edge of the apron. Close it all the way down to the pavement.
  for(const t of [a,b]){
    const h=grade(t)
    p.face('ground',0xa69887,[t,h-.12,.202],[t,h-.12,apron],[t,h+.034,apron],[t,y+.07,.202])
  }
  const n=Math.ceil(w/.827)
  for(let i=0;i<n;i++){
    const a=x+w*((i+.5)/n-.5)
    p.box(0x424143,w/n-.106,.358,.035,a,y+1.978,.228)
    for(const h of [.382,.931,1.484])p.box(paint,w/n-.087,.41,.055,a,y+h,.228)
  }
  for(const s of ends)p.box(ivory,.111,3.27,.217,x+s*(w/2+.071),y+.96,.158)
  p.box(ivory,w+.28,.125,.247,x,y+2.431,.147)
}

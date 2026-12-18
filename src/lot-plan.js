// Derived from the city's building footprints and median heights by
// tools/frontage_profiles.py. Coordinates run east or south in game meters.
import profiles from './building-profiles.json' with {type:'json'}

export function footprintRow(chapter,index,side){
  return profiles[[chapter,index,side].join('/')] || []
}

export function roofHeight(row,a,b){
  let height, best=.38*(b-a)
  for(const [left,right,h] of row){
    const overlap=Math.min(right,b)-Math.max(left,a)
    if(overlap>best){height=h;best=overlap}
  }
  return height
}

// Snap shared edges together. Never subdivide the restaurant's reserved
// space, and avoid skinny end pieces that can't fit an entry and a garage.
export function lotPlan(row,start,end){
  if(!row.length || end-start<4.76)return null
  const min=5.45,cuts=[start]
  const edges=row.flatMap(([a,b])=>[a,b]).filter(x=>x>=start+min&&x<=end-min).sort((a,b)=>a-b)
  for(let i=0;i<edges.length;i++){
    let edge=edges[i]
    if(edges[i+1]-edge<.78)edge=(edges[++i]+edge)*.5
    if(edge-cuts.at(-1)>=min)cuts.push(edge)
  }
  cuts.push(end)
  const plan=[]
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],span=cuts[i]-a
    const count=span>14?Math.max(2,Math.round(span/9.8)):1
    for(let n=1;n<=count;n++){
      const b=n===count?cuts[i]:a+span*n/count
      plan.push({a:plan.at(-1)?.b??start,b})
    }
  }
  return plan
}

// High-rise silhouettes use simplified repeated upper floors. The ground
// floor stays level even where the sidewalk falls away under the building.
export function storyPlan(height,h,defaultFloors,defaultRise){
  if(!Number.isFinite(height))return {floors:defaultFloors,rise:defaultRise,parapet:0}
  const upper=height-h
  if(upper<1.96)return {floors:0,rise:0,parapet:Math.max(.34,upper)}
  const floors=Math.min(10,Math.max(1,Math.round(upper/3.18)))
  return {floors,rise:Math.max(2.57,Math.min(4.12,upper/floors)),parapet:0}
}

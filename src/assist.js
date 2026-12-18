// Low-speed, one-pedal driving. A brief press gives the same small nudge
// uphill and downhill. Brake, a view change out of the car or a shift cancels it.
export function resetPedals(p){
  p.gasTime=0
  p.nudge=0
}
export function assistPedals(p,input,dt){
  if(input.brake||p.gear!==1)p.cruise=0
  if(input.brake)resetPedals(p)
  if(p.cruise&&!input.gas){
    resetPedals(p)
    input.assisted=true
    input.cruise=Math.min(p.cruise*.44704,input.limit??Infinity)
    input.gas=Number(input.cruise>0)
    input.brake=1-input.gas
    input.stop=false
    return
  }
  if(input.gas&&!input.brake){
    if(!p.gasTime && Math.abs(p.v)<.02)p.nudge=.22
    p.gasTime=(p.gasTime||0)+dt
  }else p.gasTime=0
  input.assisted=true
  input.gas=input.brake?0:input.gas||Number(p.nudge>0)
  p.nudge=Math.max(0,(p.nudge||0)-dt)
  input.stop=!!input.brake
  input.brake=input.gas?0:1
}
export function assistedSpeed(p,input,dt){
  // Preserve inching from rest. Sustained throttle (or reapplying it
  // while moving) uses the road speed, even with small steering corrections.
  const lock=Math.max(0,(Math.abs(p.steer)-.08)/(.625-.08))
  const creeping=Math.abs(p.v)<=1.15 && p.gasTime<1.05
  const speed=input.cruise!=null?Math.min(input.cruise,input.corner?4.1:8.94):
    creeping?1.15:input.corner?4.1:p.gear<0?2.4-1.25*lock:input.centering?8.94:8.94/(1+5*lock)
  // Parking hands steering to the driver. A held pedal still has the
  // same range in Drive, even before the car lines up with a lane again.
  const target=input.gas?p.gear*input.gas*speed:0
  // Ease into acceleration after a parking nudge. The pedal gains power
  // continuously instead of jumping from a crawl to full acceleration.
  const acceleration=p.parking&&p.gear===1&&p.v>=1.15?Math.min(2.4,.55*p.v):2.4
  const rate=input.stop?7.5:Math.abs(p.v)>Math.abs(target)?4.7:acceleration
  return p.v+Math.sign(target-p.v)*Math.min(Math.abs(target-p.v),rate*dt)
}

import {spawn,setSignal} from './drive.js'
import {assistPedals} from './assist.js'

// Southbound on Stockton between Filbert and Union. Reserve one ordinary
// space in the row and show the green sign on that same side of the street.
export function parkingReplay(road){
  const block=road.blocks.find(b=>b.name==='Stockton'&&b.z<0)
  const lane=block.lanes[0]
  const space=62.5
  const sign=block.signs.find(s=>s.kind==='permit'&&s.side===lane.dir&&s.at>space&&s.at<space+5)
  const player={...spawn(),...lane.point(43.4),a:lane.a}

  // Durations are 60 Hz physics steps. The car uses the same pedals, steering,
  // grade, collisions and parking inspection as a normal assisted drive.
  const steps=[
    {ticks:210,cruise:10},
    {ticks:150,cruise:10,signal:1},
    {ticks:60,brake:1},
    {ticks:40,reverse:true,steer:1},
    {ticks:202,gas:1,steer:1},
    {ticks:18},
    {ticks:75,steer:-1},
    {ticks:202,gas:1,steer:-1},
    {ticks:18},
    {ticks:70,steer:1}, // Turn the wheels toward the downhill curb.
    {ticks:114,read:true},
    {ticks:30}
  ]
  let stage=0,tick=0
  return {
    player,
    reserve:slot=>slot.lane===lane&&Math.abs(slot.s-space)<1,
    get sign(){return steps[stage]?.read?sign:null},
    controls(dt){
      const action=steps[stage]
      if(!action)return null
      if(!tick&&action.signal)setSignal(player,action.signal)
      if(action.reverse)player.gear=-1
      player.cruise=action.cruise||0
      const input={steer:action.steer||0,gas:action.gas||0,brake:action.brake||0}
      assistPedals(player,input,dt)
      if(++tick===action.ticks){stage++;tick=0}
      return input
    }
  }
}

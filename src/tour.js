import {chapters} from './destination.js'

const key='sf-parking.explored.v1'
const ids=chapters.map(chapter=>chapter.id)

// An attempt counts at the report, never at spawn. Failures and retries
// can add a neighborhood only once. A demo never produces a visit.
export function createTour({storage,random=Math.random,first}={}){
  const explored=new Set()
  let previous
  function refresh(){
    try{
      const saved=JSON.parse(storage?.getItem(key)??'[]')
      if(Array.isArray(saved))for(const id of saved)if(ids.includes(id))explored.add(id)
    }catch{/* Keep the in-memory tour when browser storage is unavailable. */}
  }
  refresh()
  function record(id){
    if(!ids.includes(id)||explored.has(id))return false
    refresh()
    if(explored.has(id))return false
    explored.add(id)
    try{storage?.setItem(key,JSON.stringify([...explored]))}catch{/* Session only. */}
    return explored.size===ids.length
  }
  function pick(after){
    if(explored.size===ids.length)return null
    const remaining=ids.filter(id=>!explored.has(id))
    if(after!=null){
      // Continue in numbered order, wrapping to an earlier unplayed stop.
      previous=remaining.find(id=>id>after)??remaining[0]
    }else if(previous==null&&remaining.includes(first)){
      previous=first
    }else{
      // A title-screen drive is a surprise. Give someone who backed out
      // another scene when possible, without counting it as completed.
      const choices=remaining.length>1?remaining.filter(id=>id!==previous):remaining
      previous=choices[Math.floor(random()*choices.length)]
    }
    return previous
  }
  return {record,pick,refresh,get count(){return explored.size},get complete(){return explored.size===ids.length}}
}

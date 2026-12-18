// Only offer exits that connect to another playable street.
export function navigation(guide,signal){
  const bar=document.querySelector('#turns')
  const banner=bar.querySelector('small'),options=bar.querySelector('div')
  let shown=null,last=''
  function paint(p,assisted,enabled){
    const lane=guide.lane
    bar.hidden=!enabled||!lane||p.gear!==1
    if(bar.hidden)return
    if(lane!==shown){
      shown=lane;last='';options.replaceChildren()
      for(const {turn,lane:next} of lane.options){
        const button=document.createElement('button')
        const street=next.block.name
        const direction=next.block.vertical?(next.dir>0?'south':'north'):(next.dir>0?'east':'west')
        const key=turn<0?'Q':turn>0?'E':'C'
        button.textContent=(turn<0?'↰ ':turn>0?'↱ ':'↑ ')+street+' '+direction
        const k=document.createElement('kbd')
        k.textContent=key;button.append(k)
        button.onclick=()=>{if(guide.select(turn))signal(turn)}
        options.append(button)
      }
    }
    const stopped=Math.abs(p.v)<.02
    const id=[guide.choice.turn,guide.locked,assisted,stopped,p.cruise].join()
    if(id===last)return
    last=id
    const single=lane.options.length===1
    if(!assisted)banner.textContent=single?'Only route · Steer manually':'Open routes · Steer manually'
    else if(p.cruise)banner.textContent=guide.locked||single?'Cruising · Brake to stop':'Choose a route · Cruise set to '+p.cruise+' mph'
    else if(guide.locked)banner.textContent=stopped?'Hold Gas or W to continue':'Release Gas or W to stop'
    else banner.textContent=single?'Hold Gas or W to follow':'Choose a route · Gas or cruise to follow'
    lane.options.forEach((opt,i)=>{
      const button=options.children[i]
      button.hidden=guide.locked&&opt!==guide.choice
      button.disabled=guide.locked||!assisted
      button.setAttribute('aria-pressed',assisted&&opt===guide.choice)
      button.querySelector('kbd').hidden=!assisted||guide.locked
    })
  }
  return paint
}

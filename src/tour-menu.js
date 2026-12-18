import {asset} from './asset.js'
import {chapters} from './destination.js'
import {clock} from './schedule.js'
import './tour.css'

export function tourMenu(tour,drive){
  const $=selector=>document.querySelector(selector)
  const dialog=$('#neighborhoods'),routes=$('#routes')
  const total=chapters.length
  const stops=chapters.map(()=>$('#tourStops').appendChild(document.createElement('i')))
  const eyebrow=$('#start .eyebrow'),intro=eyebrow.textContent
  const label=$('#play').firstChild
  let completionTimer
  function title(){
    clearTimeout(completionTimer)
    tour.refresh()
    label.nodeValue=tour.complete?'Pick a neighborhood ':'Drive '
    eyebrow.textContent=tour.count?(tour.count+' of '+total+' neighborhoods explored').toUpperCase():intro
  }
  function result(id,success,demo){
    const finishedTour=!demo&&tour.record(id)
    title()
    $('#tourStatus').hidden=demo
    $('#tourCount').textContent=tour.complete?'You’ve explored all '+total+' neighborhoods!':
      tour.count+' of '+total+' neighborhoods explored'
    stops.forEach((stop,i)=>stop.classList.toggle('explored',i<tour.count))
    $('#nextChapter').textContent=tour.complete?'Pick a neighborhood →':demo?'Drive →':'Next chapter →'
    $('#retry').hidden=!demo&&(success||finishedTour)
    $('#retry').textContent=demo?'Watch again':'Retry'
    $('#return').hidden=finishedTour
    // Give the fifth report a reading beat, then show the postcards even
    // on a loss. The player can open them immediately or revisit the paper.
    if(finishedTour)completionTimer=setTimeout(open,5000)
  }

  function card(chapter){
    const {id,neighborhood,name,offset}=chapter
    const button=document.createElement('button')
    button.className='postcard'
    button.dataset.chapter=id
    const [area,neighbor]=neighborhood.split(' / ')
    button.innerHTML=`
      <img alt="" width="650" height="352" />
      <span class="postcardBody">
        <span class="postcardChapter">${String(id).padStart(2,'0')} / ${chapter.chapter}</span>
        <strong>${area}<br><em>&amp; ${neighbor}</em></strong>
        <span class="reservation"><b>${name}</b><span>${clock(offset)}</span></span>
      </span>
      <span class="postcardArrow" aria-hidden="true">→</span>`
    button.querySelector('img').src=asset('/art/postcard-'+id+'.jpg')
    button.onclick=async()=>{
      if(dialog.getAttribute('aria-busy')==='true')return
      dialog.setAttribute('aria-busy','true')
      button.classList.add('chosen')
      $('#tourLoading').hidden=false
      $('#closeTour').hidden=true
      try{await drive(id)}
      finally{
        dialog.close()
        dialog.removeAttribute('aria-busy')
        button.classList.remove('chosen')
        $('#tourLoading').hidden=true
        $('#closeTour').hidden=false
      }
    }
    return button
  }
  function open(){
    if(!tour.complete||dialog.open)return
    clearTimeout(completionTimer)
    const fromReport=!$('#finish').hidden
    $('#closeTour').textContent=fromReport?'← Back to parking report':
      $('#pickNeighborhood').hidden?'← Back':'← Resume'
    if(!routes.childElementCount)routes.append(...chapters.map(card))
    dialog.showModal()
    dialog.scrollTop=0
    if(fromReport)$('#return').hidden=false
  }
  $('#closeTour').onclick=()=>dialog.close()
  dialog.oncancel=e=>{if(dialog.getAttribute('aria-busy')==='true')e.preventDefault()}
  title()
  return {title,result,open,get visible(){return dialog.open}}
}

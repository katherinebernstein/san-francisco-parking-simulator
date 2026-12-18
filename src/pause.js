import {asset} from './asset.js'

const find=selector=>document.querySelector('#help '+selector)
const card=find('.card'),post=find('#neighborPost')
const react=find('#react'),comments=find('#comments'),thread=find('.discussion')
const muni=new URLSearchParams(location.search).get('pause')==='muni'
let waitingSince,postedAt,nextUpdate,needsPhoto

// A fictional feed, local to the current pause. No accounts or network calls.
function showReplies(open){
  comments.setAttribute('aria-expanded',open)
  find('#moreReplies').hidden=!open
  find('.threadLabel').hidden=!open
  find('.evidence').hidden=open
  thread.scrollTop=0
}
function showGuide(guide){
  card.classList.toggle('showGuide',guide)
  find('#pauseSwitch').textContent=guide?'Post':'Controls'
  card.scrollTop=0
}
find('#pauseSwitch').onclick=()=>showGuide(!card.classList.contains('showGuide'))
comments.onclick=()=>showReplies(comments.getAttribute('aria-expanded')!=='true')
react.onclick=()=>{
  react.setAttribute('aria-pressed',react.getAttribute('aria-pressed')!=='true')
  nextUpdate=0
}

export function openPause(mode,street,area){
  find('#postArea').textContent=area
  const now=performance.now()
  const neighborhood=mode!=='title'&&!muni
  post.hidden=!neighborhood
  find('.shelter').hidden=neighborhood
  card.classList.toggle('neighborhood',neighborhood)
  needsPhoto=neighborhood
  if(neighborhood){
    postedAt=now
    const avatar=find('#neighborAvatar')
    if(!avatar.src)avatar.src=asset('/art/telegraph.png')
    find('#streetPhoto').setAttribute('aria-label','A neighbor’s photo of your car on '+street+' Street')
    find('#postText').textContent=mode==='walk'
      ?'The driver just got out and is inspecting the curb. Should I be concerned?'
      :mode==='knock'
        ?'Someone just walked up to this car on '+street+' and knocked on the window. Does anyone know what’s going on?'
        :'It’s been sitting outside my house on '+street+' with someone inside. Should I be concerned?'
    react.setAttribute('aria-pressed','false')
    showReplies(false)
  }else waitingSince??=now
  nextUpdate=0
  updatePause(now)
  showGuide(false)
}

// Use wall time for reactions and the Muni joke. Dinner stays on game time.
export function updatePause(now){
  if(now<nextUpdate)return
  if(post.hidden){
    const minutes=Math.floor((now-waitingSince)/60000)
    find('#riderMinutes').textContent=12+minutes
    nextUpdate=waitingSince+(minutes+1)*60000
  }else{
    const seconds=Math.floor((now-postedAt)/1000)
    const minutes=Math.floor(seconds/60)
    find('#postAge').textContent=minutes?minutes+' min ago':'Just now'
    const replies=Math.floor(seconds/5)
    find('#commentCount').textContent=38+replies
    find('#typingCount').textContent=[6,4,7,9,11,8,5][replies%7]
    find('#likes').textContent=14+Math.floor(seconds/15)+Number(react.getAttribute('aria-pressed')==='true')
    nextUpdate=postedAt+(Math.floor(seconds/5)+1)*5000
  }
}

// Capture once, between positioning the wagon and drawing the main camera.
export function capturePause(renderer,driver){
  if(!needsPhoto)return
  needsPhoto=false
  driver.snapshot(renderer,find('#streetPhoto'))
}

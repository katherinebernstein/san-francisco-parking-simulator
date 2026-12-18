import plate from './plate.svg?raw'
import hill from './hill.svg?raw'
import './title.css'

const art={plate,hill}
const screen=document.getElementById('start')
const preview=new URLSearchParams(location.search).get('title')
if(preview!=='classic'){
  const selected=Object.hasOwn(art,preview)?preview:'hill'
  const title=screen.querySelector('h1')
  title.setAttribute('aria-label',document.title)
  title.innerHTML=art[selected]
  screen.dataset.art=selected
}
// Reveal only after applying the artwork so the serif preview never flashes on load.
screen.hidden=false

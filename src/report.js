import {destination} from './destination.js'
import {dinner,center} from './drive.js'
import {plateNumber} from './cars.js'
import {dashboardTime,wallTime} from './schedule.js'

// Only game-generated text goes on the paper. Every plate, time, reason
// and subtotal comes from the same run that produced the exterior shot.
const bridge=`<svg viewBox="0 0 125 39" width="102" height="32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4">
  <path d="M1 30H124M2 24Q23 22 33 6Q63 45 92 6Q102 22 123 24M30 36V2H36V36M89 36V2H95V36" />
  <path stroke-width="1.5" d="M9 23V30M16 21V30M23 17V30M43 17V30M50 22V30M57 25V30M64 25V30M71 24V30M78 20V30M84 15V30M102 17V30M109 21V30M116 23V30"/>
</svg>`
const line=(key,value)=>`<div class="item"><span>${key}</span><i></i><b>${value}</b></div>`
const stub=n=>`<div class="stub"><span class="bars" aria-hidden="true"></span><b>${n}</b></div>`
const heading=(v,subtitle)=>`<header><h2 id="result">${v.title}</h2><span>${subtitle}</span></header>`
export function parkingPaper(v,p,target=destination){
  const meal=dinner(v,p.time,target),plate=plateNumber(92)
  const when=dashboardTime(wallTime(p))
  const seconds=Math.floor(p.time+1e-7)
  const seq=String(Math.round(Math.abs(v.blockPosition??center(p).x)*10)).padStart(4,'0')+'-'+String(seconds%1000).padStart(3,'0')
  const after=`<div id="dinner"><strong id="mealTime">${meal.time}</strong><p id="meal">${meal.text}</p></div>`
  const info=`<div class="meta"><span>${v.street||"Union St"} · San Francisco</span><span>CA ${plate}</span></div>
    <div class="meta"><span>${when}</span><span>Wagon · Green</span></div>`
  const reasons=`<ol id="detail">${v.lines.map(reason=>'<li>'+reason+'</li>').join('')}</ol>`
  if(v.success){
    const pts=v.points
    return {kind:'receipt',html:`
      <div class="checks"></div>
      <div class="ristorante">${target.name}</div>
      <div class="kicker">${target.address} &nbsp; ✶ &nbsp; San Francisco</div>
      ${heading(v,'Check #'+seq)}
      <div id="detail">
        ${line(v.walk.toFixed(1)+' min walk',pts.walk)}
        ${line(v.inches+' in from the curb',pts.placement)}
        ${line('Time to park · '+(seconds>=60?Math.floor(seconds/60)+'m ':'')+seconds%60+'s',pts.time)}
        ${line(p.honks+' honks · '+p.bumps+' bumps',pts.composure)}
      </div>
      <div class="total">${line('Total',v.score+' / 1,000')}</div>
      ${after}
      ${v.gary?'<div id="bonus"><b>Nice try '+v.permitName+'.</b> “Moving” since August.</div>':''}
      <div class="thanks">${target.id>1?'Thank you!':'Grazie mille!'}</div>`}
  }
  if(v.crash)return {kind:'incident',html:`
    <div class="clip"></div><div class="kicker">Driver’s copy &nbsp; / &nbsp; Incident report</div>
    ${heading(v,'Case '+seq)}
    ${info}<div class="rule">Collision summary</div>
    ${reasons}${after}
    <div class="copy">Roadside assistance<br>San Francisco Parking Simulator</div>`}
  if(v.title==='Towed.')return {kind:'impound',html:`
    <div class="tagHead"><i></i><span>Vehicle impound<br>San Francisco</span><b>№ ${seq}</b></div>
    ${heading(v,'Owner’s copy')}
    ${info}<div class="rule">Reason for removal</div>
    ${reasons}${after}
    <div class="tear"><b>Claim check</b><span>№ ${seq}</span></div>`}
  return {kind:'citation',html:`
    <div class="agency">${bridge}<div>San Francisco<small>Municipal Transportation Agency</small></div></div>
    <div class="rule">Notice of parking violation</div>
    ${heading(v,'No. SF-'+seq)}
    ${info}
    <div class="rule subrule">Violation${v.lines.length===1?'':'s'} observed</div>
    ${reasons}${after}
    ${stub('SF-'+seq)}
    <div class="copy">San Francisco Parking Simulator<br>Game copy · No payment due</div>`}
}

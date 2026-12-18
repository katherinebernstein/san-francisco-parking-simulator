// A shareable, offline comparison sheet made from the game's actual reports.
import {readFileSync, writeFileSync} from 'node:fs'
import {parkingPaper} from '../src/report.js'
import {inspect,crashReport,spawn} from '../src/drive.js'
const data=JSON.parse(readFileSync('public/data/union.json'))
function example(x,z,angle,steer,time,crash=false){
  const p={...spawn(x-1.26*Math.cos(angle)),z:z-1.26*Math.sin(angle),a:angle,steer,time}
  const result=crash?crashReport():inspect(p,data)
  const {kind,html}=parkingPaper(result,p)
  return '<article data-kind="'+kind+'"><div class="paper">'+html.replaceAll('id="','class="')+'</div></article>'
}
const cards=[
  example(32,-5.9,Math.PI,-.5,132),
  example(25.14,5.05,0,.5,68),
  example(64.89,5.05,0,.5,17),
  example(11.6,3.9,.8,.3,2,true)
]
const css=readFileSync('src/report.css','utf8').replace(/#(paper|detail|dinner|mealTime|meal|bonus)\b/g,'.$1')
writeFileSync('release/Parking reports.html',`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>San Francisco Parking Simulator · Parking reports</title>
<style>
*{box-sizing:border-box}
body{margin:0;color:#f4efe2;background:radial-gradient(ellipse at 60% 5%,#3f5053,#172127 92%);min-height:100vh;font:15px Arial,sans-serif;padding:40px clamp(14px,4vw,80px)}
main{max-width:1640px;margin:auto}
nav{border-bottom:1px solid #ffffff45;padding-bottom:20px;display:flex;align-items:baseline;gap:25px;flex-wrap:wrap}
h1{font:italic clamp(32px,5vw,52px)/1 Georgia;letter-spacing:-.065em;margin:0}
nav span{font:600 12px/1.5 Arial;letter-spacing:.18em;text-transform:uppercase;color:#e1d8c1}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));align-items:start;gap:48px 28px;margin:45px auto}
article{position:relative;width:min(100%,382px);margin:auto;align-self:center}
article[data-kind=citation]::before{content:'';position:absolute;inset:10px -3px 6px 8px;transform:rotate(3deg);background:#e3c590}
${css}
</style>
<main><nav><h1>San Francisco Parking Simulator</h1><span>Union Street &nbsp; / &nbsp; Four ways to end the night</span></nav>
<section>${cards.join('')}</section></main></html>`)

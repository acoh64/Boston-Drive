// A self-contained, looping layout proof. This file is never bundled in play.js.
// Its only purpose is to allow a look at the real art independent of connection speed.
import {writeFileSync, readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {progressCar} from '../arrival.js'
const source=file=>readFileSync(new URL('../'+file,import.meta.url))
const art=String(source('dist/index.html')).split('<main id="stage">')[1].split('<script id="loadingSupport">')[0]
const data=(name,mime)=>'data:'+mime+';base64,'+source('dist/'+name).toString('base64')
const css=String(source('dist/drive.css')).split('dialog{background:')[0]
 .replace(/url\(([^)]+\.woff2)\)/g,(_,name)=>'url('+data(name,'font/woff2')+')')
const stages=Array.from(String(source('game.js')).matchAll(/await stage\((\d+),'([^']+)'\)/g),m=>[+m[1],m[2]])
function loop(){
 const $=s=>document.getElementById(s)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const fresh=$('arrivalTrack').cloneNode(true),readout=document.querySelector('.arrival-readout')
 let travel=progressCar($)
 function show(n,label){
  travel(n)
  if($('status').textContent!==label)$('status').textContent=label
 }
 $('bootInfo').textContent=''
 let start=null,frame
 function play(t){
  if(start===null||t-start>=12400){
   // Reset only the demonstration meter, between fades. Reversing a
   // completed transition would make the Highlander back up on each lap.
   $('arrivalTrack').replaceWith(fresh.cloneNode(true))
   $('arrivalAmount').textContent='5%'
   travel=progressCar($)
   start=t
  }
  if(reduced.matches){
   readout.style.opacity='1'
   show(68,'Building the skyline…')
   return
  }
  const time=t-start
  readout.style.opacity=Math.min(1,time/230,(12400-time)/230)
  if(time<4400)show(5+38*time/4400,'Loading Boston, Cambridge and Somerville…')
  else if(time<11400)show(...stages[Math.floor((time-4400)*stages.length/7000)])
  else show(100,'Boston Drive')
  frame=requestAnimationFrame(play)
 }
 frame=requestAnimationFrame(play)
 reduced.addEventListener('change',()=>{cancelAnimationFrame(frame);start=null;frame=requestAnimationFrame(play)})
}
const path=resolve(process.argv[2])
if(!path.endsWith('.html')||stages.length<10)throw Error('Pass a new preview HTML path or check the loading stages')
writeFileSync(path,`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Boston Drive · Loading screen preview</title><style>${css}</style></head><body><main id="stage">${art.replace('src="boston-drive.svg"','src="'+data('boston-drive.svg','image/svg+xml')+'"')}</main><script>const stages=${JSON.stringify(stages)};${progressCar.toString()};(${loop.toString()})();</script></body></html>`,{flag:'wx'})
console.log('Packaged',stages.length,'setup stages and the Boston artwork into',path)

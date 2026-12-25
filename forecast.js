import {demand} from './traffic/rush.js'
import {seasons,skies,timeLabel,daylight} from './atmosphere.js'

export function forecast(weather,fx,show,toast,desktop=false){
 const $=id=>document.getElementById(id)
 const q=new URLSearchParams(location.search)
 weather.set({condition:q.get('weather'),cycle:q.get('clock')==='run',
  hour:q.has('time')&&q.get('time')!==''?Number(q.get('time')):q.get('night')==='1'?23:14.75,
  season:seasons.findIndex(s=>s.toLowerCase()===q.get('season'))})
 const page=$('forecast'),options=[]
 const sun=s=>daylight[s.condition==='snow'?3:s.season]
 // Leave a few minutes of direct light for the drive. Keep a chosen
 // low-sun preset aligned when switching dates or changing to snow.
 const dawn=s=>sun(s).sunrise+.3,evening=s=>sun(s).sunset-.3
 const hours=[['Dawn',dawn],['Day',14.75],['Sunset',evening],['Night',23]]
 if(desktop){hours.splice(2,0,['Rush',17.25]);$('period').classList.add('commute')}
 const cloud='M6 17a4 4 0 1 1 0-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 .5 9H6Z'
 const icons={
  clear:'M12 1v3m0 16v3M1 12h3m16 0h3M4.3 4.3l2.2 2.2m11 11 2.2 2.2m0-15.4-2.2 2.2m-11 11-2.2 2.2M12 7a5 5 0 1 0 .01 0Z',
  clouds:cloud,rain:cloud+'M8 20l-1 2m6-2-1 2m6-2-1 2',
  storm:'M7 16a4.3 4.3 0 0 1-.9-8.5A5.6 5.6 0 0 1 17 7a4.5 4.5 0 0 1 1.6 8.8M14 10l-4 6h4l-4 6',
  fog:'M2 7h20M5 11h15M1 15h17M8 19h14',
  snow:'M12 1v22M3 7l18 10M3 17 21 7M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4.5-.5L6 5M18 19l-1.5-4.5 4.5-.5M3 14l4.5.5L6 19M18 5l-1.5 4.5 4.5.5'
 }
 function button(row,field,value,label,art=''){
  const b=document.createElement('button')
  if(art)b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+art+'"/></svg>'
  b.append(label)
  const get=typeof value==='function'?value:()=>value
  b.onclick=()=>{
   const old=weather.config,change={[field]:get(old)}
   if(field!=='hour')for(const low of [dawn,evening]){
    if(Math.abs(old.hour-low(old))<.001)change.hour=low({...old,...change})
   }
   weather.set(change);sync()
  }
  options.push({b,field,get});$(row).append(b)
 }
 for(const [label,hour] of hours)button('period','hour',hour,label)
 for(const [s,[label]] of Object.entries(skies))button('conditions','condition',s,label,icons[s])
 seasons.forEach((s,i)=>button('seasons','season',i,s))
 function sync(){
  const conf=weather.config,{sunrise,sunset}=sun(conf)
  for(const {b,field,get} of options){
   const value=get(conf)
   b.setAttribute('aria-pressed',String(field==='hour'?Math.abs(conf.hour-value)<.001:conf[field]===value))
   if(field==='hour')b.title=timeLabel(value)
  }
  $('sunrise').textContent=timeLabel(sunrise)
  $('sunset').textContent=timeLabel(sunset)
  const range=$('timeScrub')
  range.style.setProperty('--dawn',(sunrise/24*100).toFixed(2)+'%')
  range.style.setProperty('--dusk',(sunset/24*100).toFixed(2)+'%')
  range.setAttribute('aria-valuetext',timeLabel(conf.hour))
  $('timeLabel').textContent=timeLabel(conf.hour)
  $('timeScrub').value=Math.round(conf.hour*60)
  $('cycle').checked=conf.cycle
  $('forecastHint').textContent=conf.condition==='snow'?'Snow covers the streets. Allow more stopping distance.':
    ['rain','storm'].includes(conf.condition)?'Wipers run automatically. Watch for skids on wet streets.':
    conf.condition==='fog'?'Take it slowly along the water. Visibility is limited.':
    desktop&&demand(conf.hour)>.657?(conf.hour<12?'Morning rush. Expect queues into town.':'Evening rush. Watch for blocked intersections.'):
    conf.cycle?'A full Boston day takes seven and a half minutes.':'Set the clock here, or switch day and night with N.'
 }
 $('cycle').onchange=e=>{weather.set({cycle:e.target.checked});sync()}
 $('timeScrub').oninput=e=>{weather.set({hour:+e.target.value/60});sync()}
 $('qualityBox').hidden=!fx.supported;$('cinema').checked=fx.active
 $('cinema').onchange=e=>{fx.active=e.target.checked}
 $('driveWeather').onclick=()=>show()
 $('defaultWeather').onclick=()=>{weather.set({hour:14.75,condition:'clear',cycle:false,season:2});sync()}
 function open(){
  if(weather.locked){toast('Weather set by this challenge');return}
  if(page.open){show();return}
  sync();show('forecast')
 }
 $('pauseWeather').onclick=$('skyPicker').onclick=open
 return open
}

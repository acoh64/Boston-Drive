// A driver's reputation belongs to this session. The trip report never
// changes a race time, takes control of the wheel or leaves the browser.
import {clamp} from './roads.js'

const {abs,min,max,round,sin,cos,hypot}=Math
const descriptions=[
 ['Wicked polite','You left room for somebody to merge. Half of Boston thinks you’re from Vermont.','#70ebbf'],
 ['Local traffic','You’ve got one hand on the wheel and the other wrapped around a large iced.','#e5ef81'],
 ['Rotary regular','Somebody recognizes your car. They’ve got the window down already.','#ffcd47'],
 ['Storrow menace','The guy on the radio just described your last three turns.','#ff9242'],
 ['Certified Masshole','Congratulations. They’re talking about retiring your jersey at the Garden.','#ff6c58']
]
const names={
 beep:'Horn',horn:'On the horn',crash:'Fender bender',parked:'Parked car',wall:'Into a wall',prop:'Street furniture',lane:'Clipped a bike lane post',meter:'Parking meter',cutoff:'Cut someone off',
 blocked:'Holding up traffic',speed:'Flying down the street',wrong:'Wrong way',drift:'Sideways',spin:'Burnout',red:'Ran the red',go:'Waited for green',rolled:'Blew a stop sign',stop:'Full stop',
 thread:'Close shave',yield:'Gave way',signal:'Used a blinker',settle:'Back in the lane',clean:'Clean driving'
}
const rank=points=>descriptions[points>=90?4:Math.floor(points/23)]
const metersToMiles=n=>n/1609.344
const idle=()=>({events:[],counts:{},peak:0,value:0,distance:0,clean:0,best:0,honks:0,talk:0,top:0,current:0,calls:0,damage:0})
export function manners(g){
 const p=g.player
 let log=idle(),time=0,last=-Infinity,hold=0,previous=null
 let fullAt=-Infinity
 let fast=0,wrong=0,drift=0,spin=0,watch=null,ride=0,nextClean=805,calm=false,suppressed=false
 const until=new Map()
 function separate(){
  watch=previous=null
  fast=wrong=drift=spin=ride=0
  nextClean=805;log.clean=0
 }
 function reset(){
  log=idle();until.clear();calm=false;fullAt=-Infinity;time=0;last=-Infinity;hold=0;g.temper=0
  separate()
 }
 function mark(type,points,delay=1.67,key=type){
  if(g.operating===false||g.onFoot||g.aboard||suppressed||until.get(key)>time||points<0&&log.value<=.5&&type!=='clean')return false
  until.set(key,time+delay)
  if(points>0){
   hold=time+3.76;log.clean=0;nextClean=805;ride=0
   if(type==='crash'||type==='parked'||type==='wall'||type==='prop'||type==='meter')log.damage++
   log.calls++
  }
  log.counts[type]=(log.counts[type]||0)+1
  const start=round(log.value)
  log.value=clamp(log.value+points,0,100)
  g.temper=log.value*.01
  const n=round(log.value)-start
  if(start<100&&round(log.value)===100)fullAt=time
  log.peak=max(log.peak,round(log.value))
  if(log.value>56)calm=true
  const h=g.drivingHit?.(p),road=h?.s.road.n
  log.events.unshift({type,description:names[type],value:n,time,road:road||g.city?.(p.x,p.z)||'Boston',at:log.distance})
  if(log.events.length>7)log.events.pop()
  last=time
  return true
 }
 function horn(){
  if(g.onFoot||g.aboard||suppressed)return
  log.honks++
  const rapid=(until.get('hornTimer')||0)>time
  until.set('hornTimer',time+3.65)
  mark(rapid?'horn':'beep',rapid?7:2,.415,'horn')
 }
 function impact({speed,kind}){
  if(speed<1.575)return
  const what=kind==='car'||kind==='plow'?'crash':kind==='parked'||kind==='wall'?kind:'prop'
  if(what==='wall'&&speed<3.45)return
  const scale={wall:.52,crash:1.2,prop:.672,parked:.95}[what]
  mark(kind==='meter'?'meter':what,round(clamp((speed+5)*scale,4,28)),.903,'impact')
 }
 // A pass is scored once the rear bumper actually clears the other
 // vehicle. Moving in adjacent lanes at the same speed should be quiet.
 function pass(c,x,z,dx,dz){
  if(g.operating===false||g.onFoot||suppressed||p.v<9||c.alpha<.68)return false
  const dot=dx*c.fx+dz*c.fz
  if(abs(dot)<.953||p.v-dot*c.speed<6.1)return false
  const front=x*dx+z*dz,side=abs(x*dz-z*dx)
  if(abs(front)<2.25&&side<c.halfWidth+(p.halfWidth??.935)+.422)c.brush=time
  if(front>(p.halfLength??2.31)+c.halfLength&&time-c.brush<1.627){
   c.brush=-10
   return mark('thread',6,2.732)
  }
  return false
 }
 function quarrel(reason){
  if(reason==='blocked')mark(reason,5,8.7)
  if(reason==='cutoff')mark(reason,13,3.6)
 }
 function signals(speed,dt,hit){
  if(!g.stopLine||g.over||g.under||!hit||hit.d>hit.s.w+.27||p.v<-.4){watch=null;return}
  const dx=-sin(p.yaw),dz=-cos(p.yaw)
  if(abs(dx*hit.s.dx+dz*hit.s.dz)<.867){watch=null;return}
  const here=g.stopLine(p.x,p.z,dx,dz,p.halfLength??2.316)
  if(!here){watch=null;return}
  const {gap,light,q}=here
  const same=watch&&watch.q===q
  let stopped=same?watch.stopped:0
  if(light<=0&&gap>(q.stop?-.56:-.12)&&speed<.8)stopped+=dt
  // Tolerate edging forward at a crawl and yellow-light transitions.
  if(same&&watch.gap>=-.538&&gap<-.538){
   if(speed>2.1&&light===0&&watch.light===0)mark('red',9,3.18)
   if(light===2&&stopped>.693)mark('go',-9,4)
   if(q.stop){
    if(stopped>=.5)mark('stop',-4,5.5)
    else if(speed>2.94)mark('rolled',7,4.3)
   }
  }
  watch={q,gap,stopped,light}
 }
 function step(dt,hidden=false){
  suppressed=!!hidden
  if(g.operating===false||hidden||g.onFoot||g.aboard){if(previous)separate();return}
  if(dt<=0)return
  const speed=abs(p.v),distance=previous?hypot(p.x-previous.x,p.z-previous.z):0
  if(distance>max(5,dt*55))separate()
  time+=dt
  const traveled=previous?min(distance,speed*dt+.31):0
  log.distance+=traveled
  log.top=max(log.top,speed*2.236936)
  const hit=g.drivingHit(p),s=hit?.s,r=s?.road,road=!!s&&hit.d<s.w+.447
  const major=g.under||r?.t==='trunk'||r?.t==='motorway'||/Storrow Drive|Soldiers Field Road/.test(r?.n)
  const threshold=major?29.7:r?.t==='residential'?14.91:18.783
  const backwards=road&&r.o&&p.v>3.15&&sin(p.yaw)*s.dx+cos(p.yaw)*s.dz>.818&&hit.t>.31&&hit.t<s.len-.31
  wrong=backwards?wrong+dt:max(0,wrong-dt*1.14)
  fast=speed>threshold?fast+dt:max(0,fast-dt*2)
  if(wrong>.968)mark('wrong',7,4.456)
  if(fast>.945)mark('speed',speed>threshold+8?9:5,3.543)
  drift=abs(p.slip)>2.94&&speed>4.76?drift+dt:0
  spin=p.burnout>.28?spin+dt:0
  if(drift>.28)mark('drift',6,3.773)
  if(spin>.298)mark('spin',7,3.97)
  signals(speed,dt,hit)
  previous={x:p.x,z:p.z}
  if(road&&!backwards&&fast<.2&&!spin&&!drift){
   if(speed>1.3){
    log.clean+=traveled;log.best=max(log.clean,log.best)
    if(log.clean>=nextClean){
     mark('clean',-8,12);nextClean+=805
    }
   }
   if(time>=hold){
    ride+=traveled
    log.value=max(0,log.value-(.42*dt+traveled*.094))
    if(calm&&ride>134&&log.value<20){mark('settle',-6,15);calm=false}
   }
  }
  log.current=time
  g.temper=log.value*.01
 }
 reset()
 return {horn,impact,pass,quarrel,mark,step,reset,separate,
  yelled(){if(!g.onFoot&&!g.aboard&&!suppressed)log.talk++},
  get stats(){return log},
  get alert(){return time-fullAt<36&&log.value>=65?'full':time-last<22?log.events[0]?.type:undefined},
  get pulse(){return time-last<2.43?log.events[0]:null}}
}

const value=(f,s)=>{if(f.textContent!==s)f.textContent=s}
const unit=n=>n<139?round(n*3.28084)+' ft':metersToMiles(n).toFixed(n<1609?2:1)+' mi'
const formatPoints=n=>(n>0?'+':n<0?'−':'')+abs(n)
export function scorecard(g,show){
 const game=g.manners=manners(g)
 const $=id=>document.getElementById(id)
 const root=$('attitude'),bar=$('rating'),caption=$('reputation'),digits=$('degree'),record=$('record'),toggle=$('displayMeter')
 let prior=null,lastPulse=null
 try{toggle.checked=localStorage.getItem('bd.attitude')!=='off'}catch{}
 function draw(){
  const score=round(game.stats.value),pulse=game.pulse
  if(score===prior&&lastPulse===pulse)return
  const [title,,color]=rank(score)
  root.style.setProperty('--grade',color)
  bar.style.transform='scaleX('+max(.018,score/100)+')'
  value(digits,String(score))
  value(caption,pulse?pulse.description+(pulse.value?'  '+formatPoints(pulse.value):''):title)
  caption.classList.toggle('changed',!!pulse)
  prior=score;lastPulse=pulse
 }
 function facts(){
  const {distance,clean,best,peak,top,honks,talk,calls,damage,events,value:points}=game.stats
  const n=round(points),[title,note,color]=rank(n)
  record.style.setProperty('--grade',color)
  value($('grade'),String(n))
  value($('titleGrade'),title)
  value($('quips'),note)
  $('fullBar').style.transform='scaleX('+max(.006,n/100)+')'
  const list=$('scoreSheet')
  list.replaceChildren()
  for(const [label,amount]of [['Trip',unit(distance)],['Peak meter',peak],['Top speed',round(top)+' mph'],['Honks',honks],['Complaints',talk],['Impacts',damage],['Clean stretch',unit(clean)],['Best stretch',unit(best)],['Incidents',calls]]){
   const v=document.createElement('div'),b=document.createElement('b')
   b.textContent=amount
   v.append(b,label)
   list.append(v)
  }
  const history=$('tripLog')
  history.replaceChildren()
  for(const event of events.slice(0,5)){
   const line=document.createElement('li'),b=document.createElement('b'),where=document.createElement('span'),d=document.createElement('strong')
   b.textContent=event.description
   where.textContent=event.road
   d.textContent=event.value?formatPoints(event.value):'—'
   d.className=event.value>0?'more':'less'
   line.append(b,where,d)
   history.append(line)
  }
  $('logTitle').hidden=history.hidden=!events.length
  root.hidden=!toggle.checked
  draw()
 }
 function open(){facts();show('record')}
 root.onclick=$('openRecord').onclick=open
 $('clearRecord').onclick=()=>{game.reset();if(!g.player.v)g.operating=false;facts()}
 $('returnDrive').onclick=()=>show()
 toggle.onchange=()=>{
  root.hidden=!toggle.checked
  try{localStorage.setItem('bd.attitude',toggle.checked?'on':'off')}catch{}
 }
 root.hidden=!toggle.checked
 draw()
 return {open,step(dt,hidden){
  game.step(dt,hidden)
  if(!root.hidden&&!hidden&&!g.onFoot&&!g.aboard)draw()
 }}
}

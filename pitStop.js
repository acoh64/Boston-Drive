const {hypot,round,abs,min,ceil,max}=Math
const $=k=>document.getElementById(k)
const money=n=>'$'+n.toFixed(2)
export const tank=19.1
// A voluntary stop. The Highlander can never run dry. Speed eases
// down near the dollar, like squeezing a nozzle more gently.
export function sale(gauge,price){
 const total=(1-gauge.remaining)*tank*price,room=total>=2
 const goal=room?Math.min(10,Math.floor(total*.84)):10
 let amount=0,elapsed=0,flow=false,result=null,initial=gauge.remaining
 function pump(){
  if(result)return
  if(!flow){flow=true;return}
  const off=Math.round((amount-goal)*100)
  result={off,amount,points:max(0,100-abs(off)*4)}
  flow=false
 }
 function step(dt){
  if(!flow)return
  const count=ceil(dt*120)
  for(let i=0;i<count;i++){
   const speed=min(2.47,.208+1.99*abs(goal-amount))
   amount=min(room?total:goal+1.5,amount+dt*speed/count)
   if(room)gauge.remaining=min(1,initial+amount/(price*tank))
   if(amount>=goal+1.5||room&&amount>=total-.0001){pump();break}
  }
  elapsed+=dt
 }
 return {step,pump,room,goal,get amount(){return amount},get elapsed(){return elapsed},get result(){return result},get running(){return flow}}
}
export function fuelStops(g,driver,nav,warp,reset,normal,toast){
 if(!g.forecourts)return
 const player=g.player,network=g.forecourts
 let active=null,meter=null,last='',best
 try{best=JSON.parse(localStorage.getItem('bd.pumps'))}catch{}
 const box=$('pumpStop')
 function land(id){
  const s=network.stations.find(v=>v.id===id)
  if(!s)return false
  const h=g.nearest(s.x,s.z,e=>!e.tube&&!e.bridge&&e.road.n,true)
  if(!h)return false
  nav.guide(null)
  warp(h)
  Object.assign(player,{x:s.x,z:s.z,yaw:s.yaw,v:0,slip:0})
  reset(h)
  return true
 }
 function closest(){
  if(!normal())return
  const {x,z,yaw}=player
  const head=g.under?g.underground(x,z,g.under):g.nearest(x,z,null,true)
  for(const s of network.stations.map(p=>({...p,gap:hypot(p.x-x,p.z-z)})).sort((a,b)=>a.gap-b.gap)){
   const goal=g.nearest(s.x,s.z,e=>!e.tube&&!e.bridge&&e.road.n,true)
   if(goal&&g.route(head,goal,yaw).length>1){
    nav.guide({...goal,name:s.brand+' · '+s.address})
    toast('Fuel stop   ·   Park by a pump and press Enter')
    return
   }
  }
 }
 function action(){
  if(!active||!normal()||abs(player.v)>.34)return false
  if(meter.result)meter=sale(driver.trip,active.price)
  meter.pump()
  paint()
  return true
 }
 function paint(){
  const r=meter.result,amount=money(meter.amount)
  const key=amount+'/'+!!r+'/'+meter.running
  if(last===key)return
  last=key
  $('pumpName').textContent=active.brand+'   ·   '+money(active.price)+'/gal'
  $('pumpValue').textContent=amount
  $('pumpVolume').textContent=(meter.amount/active.price).toFixed(3)+' gal'
  $('pumpGoal').textContent=(meter.room?'Hit ':'Practice   ·   Hit ')+money(meter.goal)
  $('pumpControl').lastChild.textContent=r?'Try again':meter.running?'Stop pump':'Start pump'
  box.classList.toggle('flow',meter.running)
  let info=meter.running?'Watch the cents':meter.room?'Stop on the dollar':'Tank full   ·   Practice only'
  if(r){
   const n=abs(r.off)
   if(!Number.isFinite(best)||n<best){best=n;try{localStorage.setItem('bd.pumps',JSON.stringify(best))}catch{}}
   info=(!n?'Bullseye!':n+'¢ '+(r.off<0?'short':'over'))+'   ·   Best '+best+'¢ off'
  }
  $('pumpResult').textContent=info
 }
 $('pumpControl').onclick=e=>{action();e.currentTarget.blur()}
 function step(dt){
  const p=player,station=normal()&&abs(p.v)<.34&&network.near(p.x,p.z,3.12)||null
  if(station!==active){
   active=station;meter=active?sale(driver.trip,active.price):null
   box.hidden=!active;last=''
  }
  if(!active)return
  meter.step(dt);paint()
 }
 return {land,closest,action,step,get current(){return active}}
}

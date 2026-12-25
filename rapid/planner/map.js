import {northJoin} from '../../transit/central.js'
import {add} from './widgets.js'

// Project the paths that the vehicles actually traverse. The hints in
// the background are the rest of the playable network. A shared stop
// gets one dot, even when the two platforms are on different streets.
const W=430,H=268,ns='http://www.w3.org/2000/svg'
const clamp=(n,l,r)=>Math.min(r,Math.max(l,n))
const colors={red:'#ff6b73',green:'#54d8a0',blue:'#69b6ff',orange:'#ffad57'}
const crops=new WeakMap()
function survey(net,rail){
 if(crops.has(net))return crops.get(net)
 const pins=new Map(),segments=[]
 function route(path,rows){
  for(const [i,{id,d}]of rows.entries()){
   const p=path.sample(d)
   if(!pins.has(id))pins.set(id,{x:0,z:0,n:0})
   const pin=pins.get(id)
   pin.x+=p.x;pin.z+=p.z;pin.n++
   if(!i)continue
   const a=rows[i-1],n=Math.ceil((d-a.d)/34)
   const points=Array.from({length:n+1},(_,j)=>path.sample(a.d+(d-a.d)*j/n))
   segments.push({from:a.id,to:id,line:path.metro?path.line:path.key,points})
  }
 }
 for(const {path}of net.all)route(path,path.stops)
 for(const path of rail?.paths||[]){
  const rows=[]
  for(const r of [path.extension,path,path.south]){
   if(!r)continue
   for(const v of r.service.visits)if(v.dir===(r.north?-1:1)){
    rows.push({id:v.id,d:r.north?northJoin-v.d:r===path?v.d:path.length+v.d})
   }
  }
  route(path,rows.sort((a,b)=>a.d-b.d))
 }
 for(const p of pins.values()){p.x/=p.n;p.z/=p.n}
 for(const {from,to,points}of segments){
  const a=pins.get(from),b=pins.get(to)
  const {x:left,z:top}=points[0],{x:right,z:bottom}=points.at(-1)
  for(const [i,p]of points.entries()){
   const t=i/(points.length-1),first=(1-t)**3,last=t**3
   points[i]={x:p.x+(a.x-left)*first+(b.x-right)*last,z:p.z+(a.z-top)*first+(b.z-bottom)*last}
  }
 }
 const data={pins,segments}
 crops.set(net,data)
 return data
}

export function project(trip,net,rail){
 const {pins,segments}=survey(net,rail)
 const active=[]
 for(const leg of trip.legs){
  const selected=new Set(leg.stops.map(s=>s.id))
  const pieces=segments.filter(s=>s.line===(leg.branch||leg.key)&&selected.has(s.from)&&selected.has(s.to))
  active.push({leg,pieces})
 }
 const points=active.flatMap(a=>a.pieces.flatMap(s=>s.points))
 const xs=points.map(p=>p.x),zs=points.map(p=>p.z)
 const l=Math.min(...xs),r=Math.max(...xs),top=Math.min(...zs),b=Math.max(...zs)
 const scale=Math.min((W-108)/Math.max(500,r-l),(H-82)/Math.max(500,b-top))
 const plot=p=>[W/2+(p.x-(l+r)*.5)*scale,H/2+(p.z-(top+b)*.5)*scale]
 return {pins,segments,active,scale,plot}
}

function svg(el,tag,attrs,text){
 const p=document.createElementNS(ns,tag)
 for(const [key,value]of Object.entries(attrs))p.setAttribute(key,value)
 if(text!=null)p.textContent=text
 el.append(p)
 return p
}

// Score label placements in map space. Keep the name off its pin,
// nearby transfer labels, and paths as they wind through downtown.
function names(root,labels,terrain){
 const boxes=[[W-42,0,W,42],[0,H-34,98,H]]
 for(const {name,x,y,ink}of labels){
  const w=Math.max(47,17+name.length*7.31)
  let cost=Infinity,best
  for(const v of [0,-23,23,-43,43,-63,63])for(const u of [1,-1,0]){
   if(!u&&!v)continue
   const left=clamp(x+(u===1?12:u===-1?-12-w:-w/2),3,W-w-3),top=clamp(y+v-10,3,H-24)
   const right=left+w,bottom=top+20
   let score=Math.abs(v)*.37
   for(const [l,t,r,b]of boxes)if(l<right&&r>left&&t<bottom&&b>top)score+=998
   for(const p of labels)if(p.x>left-8&&p.x<right+8&&p.y>top-8&&p.y<bottom+8)score+=400
   for(const [X,Y]of terrain)if(X>=left&&X<=right&&Y>=top&&Y<=bottom)score+=2
   score+=Math.abs(x-(left+right)/2)*.03
   if(score<cost){cost=score;best=[left,top,right,bottom]}
  }
  boxes.push(best)
  const [l,t,r,b]=best
  if(Math.abs(y-t-10)>26)svg(root,'line',{x1:x,y1:y,x2:clamp(x,l+6,r-6),y2:t+10,stroke:ink})
  svg(root,'rect',{x:l,y:t,width:w,height:20,rx:5,fill:'#0b1c2c',opacity:.956})
  svg(root,'text',{x:(l+r)/2,y:(t+b)/2+4.3,fill:ink,'font-size':13.6,'text-anchor':'middle'},name)
 }
}
export function routeDiagram(parent,trip,net,rail){
 const {pins,segments,active,scale,plot}=project(trip,net,rail)
 const wrapper=add(parent,'div','tpDiagram')
 const picture=svg(wrapper,'svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':
  'Route from '+trip.from.name+' to '+trip.to.name+'. '+trip.legs.map(l=>l.name+' toward '+l.headsign+' to '+l.to.name).join('. ')})
 const stroke=(parts,color,width)=>{
  const d=parts.map(({points})=>'M'+points.map(p=>plot(p).map(q=>q.toFixed(1)).join(',')).join('L')).join('')
  svg(picture,'path',{d,stroke:color,fill:'none','stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'})
 }
 stroke(segments,'#355063',2.4)
 const terrain=[]
 for(const {pieces}of active)stroke(pieces,'#091523',8.5)
 for(const {pieces,leg}of active){
  stroke(pieces,colors[leg.key],5.7)
  for(const p of pieces)for(const point of p.points)terrain.push(plot(point))
 }
 const circle=({id},r,fill,width=1.8)=>{
  const [cx,cy]=plot(pins.get(id))
  svg(picture,'circle',{cx,cy,r,fill,stroke:'#071722','stroke-width':width})
 }
 for(const {leg}of active)for(const stop of leg.stops.slice(1,-1))circle(stop,3.2,'#faffff')
 const stops=[trip.from,trip.to,...trip.legs.slice(1).map(l=>l.from)]
 const labels=stops.map(({name,id},i)=>{
  const [x,y]=plot(pins.get(id))
  return {name,id,x,y,ink:i?'#f4fafc':'#ffd559'}
 })
 names(picture,labels,terrain)
 // The entire Blue leg from Bowdoin to Government Center spans
 // fewer than ten pixels when the trip extends to Medford/Tufts.
 // Size nearby transfer dots so the connecting line stays visible.
 for(const p of labels){
  const gap=Math.min(...labels.filter(q=>q!==p).map(q=>Math.hypot(q.x-p.x,q.y-p.y)))
  const r=Math.min(7.2,gap*.325)
  circle(p,r,p.ink,r*.25);circle(p,r*.31,'#10273a',r*.25)
 }
 const unit=10**Math.floor(Math.log10(81/scale))
 const distance=[5,2,1].find(n=>n*unit*scale<=81.001)*unit
 svg(picture,'path',{d:'M409 12l5 11-5-3-5 3zM12 244v4h'+(distance*scale).toFixed(1)+'v-4',fill:'none',stroke:'#a2b8c8','stroke-width':1.35})
 svg(picture,'text',{x:409,y:35,'text-anchor':'middle',fill:'#c5d6e1','font-size':10},'N')
 svg(picture,'text',{x:12,y:261,fill:'#c5d6e1','font-size':10},
  distance>=1000?distance/1000+' km':distance+' m')
 const key=add(wrapper,'div','tpLegend')
 for(const [i,l]of trip.legs.entries()){
  if(i)add(key,'span','','→')
  const badge=add(key,'b','',l.name)
  badge.dataset.line=l.key
  badge.title='Toward '+l.headsign
 }
}

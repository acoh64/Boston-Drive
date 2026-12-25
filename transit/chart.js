import {combinedChart} from '../rapid/chart.js'
import {gateAt} from './doors.js'
import {northJoin} from './central.js'
import {railParking} from './tour.js'

const {ceil,hypot,abs,PI}=Math
const green='#63f0ac',ink='#082433',white='#ecfff7'
const fold=name=>name.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
 .replace(/^st /,'saint ').replace(/ st$/,' street').replace(/ sq$/,' square').replace(/ ave$/,' avenue')
 .replace(/^bu( |$)/,'boston university$1')
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const letters=['B','C','D','E']
const $=id=>document.getElementById(id)

function strip(r,start,end){
 const dots=[],steps=ceil((end-start)/20)
 for(let i=0;i<=steps;i++){
  const {x,z}=r.sample(start+(end-start)*i/steps)
  dots.push({x,z})
 }
 return {dots,metro:r.metro,line:r.line}
}

// All three uses (map, mini-map and boarding on foot) share the same
// platforms. Never focus a train or change the service clock to get a pin.
// Keep the street used for driving directions separate from the rail stop.
export function stationsFor(g){
 const {rail}=g
 const stops=[],landings=[]
 for(const {id,name,lines,route} of rail.locations.values()){
  const visits=route.service.visits.filter(a=>a.id===id)
  const d=(visits[0].d+visits[1].d)*.5
  const {x,z}=route.sample(d)
  const dir=route.north&&id===route.stops.at(-1)[0]?-1:1
  const street=railParking(g,{rail:{route,id,d,dir}})
  const badges=lines.map(p=>p.line).sort()
  const s={id,name,x,z,dir,metro:!!route.metro,street,badges,term:fold(name)}
  stops.push(s)
  if(!s.metro)for(const v of visits){
   const {x,z}=route.sample(v.d,route.offset(v.d,v.dir))
   landings.push({x,z,s,dir:v.dir})
  }
 }
 const byId=new Map(stops.map(p=>[p.id,p]))
 const paths=rail.routes.map(r=>strip(r,r.north?northJoin:0,r.north?r.terminal:r.length))
 for(const p of rail.paths)paths.push(strip(p,p.extension?0:1041,p.length))
 function list(line){
  if(!line)return stops.slice().sort((a,b)=>a.name.localeCompare(b.name))
  const p=rail.paths.find(p=>p.line===line)
  const rows=r=>r.service.visits.filter(a=>a.dir===1).map(a=>stops.find(b=>b.id===a.id))
  return [...(p.extension?rows(p.extension).reverse():[]),...rows(p),...rows(p.south)]
 }
 function nearest(point,limit=Infinity,options=stops){
  let pick
  for(const s of options){
   const d=distance(s,point)
   if(d<limit){limit=d;pick=s}
  }
  return pick
 }
 function entrance(point){
  if(!point||point.deck||g.under||g.aboard)return
  const gate=gateAt(point)
  if(gate){
   const s=byId.get(gate.id)
   if(!gate.dir)return s
   const north=s.id==='pktrm'?'Government Ctr & north':'Park St & north'
   const west=s.id==='symcl'?'Heath Street':s.id==='coecl'?'Kenmore & west':'Copley & west'
   return {...s,dir:gate.dir,platform:gate.dir<0?north:west}
  }
  const p=nearest(point,32,landings)
  if(p)return p.s.dir===p.dir?p.s:{...p.s,dir:p.dir}
  const s=nearest(point,88)
  if(s&&!s.metro&&(distance(point,s)<32||distance(point,s.street)<24))return s
 }
 function search(query){
  const raw=fold(query).replace(/^(?:green line |mbta |t stop )/,'')
  const q=({mfa:'museum of fine arts',neu:'northeastern university',glx:'medford tufts'})[raw]||
   (raw==='north station'?raw:raw.replace(/ (?:station|t stop|green line)$/,''))
  return q.length<2?[]:stops.filter(s=>s.term.includes(q)).sort((a,b)=>a.term.indexOf(q)-b.term.indexOf(q))
 }
 return {stops,paths,list,nearest,entrance,search}
}

function disc(ctx,x,z,r,color){
 ctx.beginPath();ctx.arc(x,z,r,0,2*PI);ctx.fillStyle=color;ctx.fill()
}

function trace(ctx,paths,scale,branch){
 ctx.lineJoin='round'
 ctx.lineCap='round'
 for(const metro of [true,false]){
  for(const edge of [true,false]){
   ctx.lineWidth=(edge?7:3.52)/scale
   ctx.setLineDash(metro&&!edge?[4/scale,5/scale]:[])
   for(const path of paths){
    if(!!path.metro!==metro||branch&&path.line!==branch)continue
    ctx.strokeStyle=edge?ink:path.color||(metro?'#a6ffd2':green)
    const {dots}=path
    ctx.beginPath()
    ctx.moveTo(dots[0].x,dots[0].z)
    for(let j=1;j<dots.length;j++)ctx.lineTo(dots[j].x,dots[j].z)
    ctx.stroke()
   }
  }
 }
 ctx.setLineDash([])
}

function draw(ctx,paths,stops,line,scale,active,cx,cz,w,h,zoom,observer,net){
 const width=w*scale,height=h*scale,occupied=[]
 ctx.save()
 ctx.translate(cx-w/2,cz-h/2)
 ctx.scale(1/scale,1/scale)
 ctx.fillStyle='#00152557'
 ctx.fillRect(0,0,width,height)
 ctx.restore()
 ctx.save()
 trace(ctx,paths,scale,line)
 ctx.translate(cx-w/2,cz-h/2);ctx.scale(1/scale,1/scale)
 const X=s=>(s.x-cx+w/2)*scale,Z=s=>(s.z-cz+h/2)*scale
 const room=(l,t,r,b,required=false)=>{
  if(!required&&(l<4||r>width-4||t<4||b>height-4||
    occupied.some(a=>l<a.r&&a.l<r&&t<a.b&&a.t<b)))return false
  occupied.push({l,r,t,b});return true
 }
 room(0,0,146,57,true)
 room(width-62,height-143,width,height,true)
 room(0,height-42,118,height,true)
 room(X(observer)-15,Z(observer)-15,X(observer)+15,Z(observer)+15,true)
 const pins=stops.filter(s=>abs(s.x-cx)<=w/2&&abs(s.z-cz)<=h/2)
 for(const s of pins){
  const a=X(s),b=Z(s),r=s===active?9:zoom<1.65?4:5.3
  room(a-r-1,b-r-1,a+r+1,b+r+1,true)
  disc(ctx,a,b,r+2,ink)
  disc(ctx,a,b,r,s===active?'#ffcf49':white)
  const color=net.color?.(line||s.key)
  if(s.metro||s===active||color)disc(ctx,a,b,r*.57,s===active?ink:color||'#078959')
  if(s!==active&&!line&&net.badges?.(s).length>1){
   ctx.beginPath();ctx.arc(a,b,r*.65,0,PI);ctx.fillStyle=net.color(s.badges.at(-1));ctx.fill()
  }
 }
 // Place labels in clear space around the markers, starting with the
 // selected stop and the termini, then filling gaps as the player zooms.
 const rank=s=>s===active?0:s===stops[0]||s===stops.at(-1)||s.dir<0?1:s.badges.length===1?3:2
 pins.sort((a,b)=>rank(a)-rank(b))
 ctx.textBaseline='middle'
 ctx.lineJoin='round'
 for(const s of pins){
  const selected=s===active,sz=selected?15:zoom<1.65?12:14
  ctx.font='700 '+sz+'px Barlow,sans-serif'
  const name=s.name.replace('Boston University ','BU ').replace('Science Park/West End','Science Park')
  const len=ctx.measureText(name).width,x=X(s),z=Z(s)
  const d=selected?24:10
  for(const [u,v] of [[d,0],[-d-len,0],[-len/2,-d-8],[-len/2,d+8],[d,-16],[-d-len,16]]){
   const a=x+u,b=z+v
   if(!room(a-4,b-9,a+len+4,b+9))continue
   ctx.lineWidth=4;ctx.strokeStyle=ink;ctx.strokeText(name,a,b)
   ctx.fillStyle=selected?'#ffdb73':white;ctx.fillText(name,a,b);break
  }
 }
 ctx.restore()
}

function mini(ctx,scale,x,z,stops,net){
 let any=false
 for(const s of stops){
  if(abs(s.x-x)>206||abs(s.z-z)>206||hypot(s.x-x,s.z-z)*scale>192)continue
  if(!any){ctx.save();any=true}
  const r=18/scale
  ctx.save()
  const t=ctx.getTransform()
  ctx.translate(s.x,s.z);ctx.rotate(-Math.atan2(t.b,t.a))
  const dx=s.x-x,dz=s.z-z,d=hypot(dx,dz)
  if(d*scale<54){
   // Keep the roundel just clear of the car, on the correct bearing.
   const shift=58/scale-d
   if(!d)ctx.translate(0,-shift)
   else ctx.translate((t.a*dx+t.c*dz)*shift/(scale*d),(t.b*dx+t.d*dz)*shift/(scale*d))
  }
  disc(ctx,0,0,r+3/scale,ink);disc(ctx,0,0,r,net.color?.(s.key)||'#5df0a9')
  if(net.badges?.(s).length>1){ctx.beginPath();ctx.arc(0,0,r,0,PI);ctx.fillStyle=net.color(s.badges.at(-1));ctx.fill()}
  ctx.fillStyle=ink;ctx.fillRect(-r*.59,-r*.575,r*1.18,r*.32);ctx.fillRect(-r*.167,-r*.5,r*.334,r*1.126)
  ctx.restore()
 }
 if(any)ctx.restore()
}


// Map controls are opt-in. Leaving transit mode restores the street
// selection, and the regular route planner still owns all driving paths.
export function chart(g,select,locate,focus,visit,initial){
 if(!g.rail)return
 const green=stationsFor(g)
 const net=g.rapid?combinedChart(g,green):green
 if(g.rapid)g.rapid.chart=net
 const mode=g.rapid?'The T':'Green Line'
 let shown=false,current,line='',items=[],original=initial
 const menu=$('railStops'),filter=$('mapBranches'),toggle=$('mapTrains')
 const defaultSearch=$('streetSearch').placeholder
 const fit=branch=>focus(net.paths.filter(p=>!branch||p.line===branch).flatMap(p=>p.dots))
 const service=(pin,branch)=>net.variant?.(pin,branch)||pin
 const name=(pin,branch)=>service(pin,branch).network?.path.name||'Green Line'
 const choice=(pin,branch='')=>({...service(pin,branch).street,name:pin.name+' · '+name(pin,branch),pin,branch})
 function choose(s,zoom=false){
  if(!s)return
  if(zoom)focus(s)
  select(choice(s,line))
 }
 function buttons(branch){
  line=branch;items=net.list(branch)
  for(const b of filter.children)b.setAttribute('aria-pressed',b.dataset.branch===branch)
  menu.replaceChildren()
  for(const s of items){
   const b=document.createElement('button')
   b.type='button';b.dataset.station=s.id
   const label=document.createElement('span')
   label.textContent=s.name;b.append(label)
   for(const mark of s.badges){
    const badge=document.createElement('b')
    badge.textContent=net.label?.(mark)?.split(' ')[0]||mark
    const label=net.label?.(mark)
    if(label){badge.className='metroBadge';badge.title=label;badge.style.background=net.color(mark)}
    b.append(badge)
   }
   b.onclick=()=>choose(s,true)
   menu.append(b)
  }
 }
 $('mapMode').textContent=mode
 for(const key of ['',...(net.keys||[]),...letters]){
  const b=document.createElement('button')
  b.textContent=net.label?.(key)?.split(' ')[0]||key||'All';b.dataset.branch=key
  const label=net.label?.(key)
  b.title=key?'Show '+(label||'Green Line '+key+' branch'):'All lines'
  b.setAttribute('aria-label',b.title)
  if(label)b.style.setProperty('--route',net.color(key))
  b.onclick=()=>{
   buttons(key)
   const keep=items.includes(current)?current:net.nearest(locate(),Infinity,items)
   fit(key)
   choose(keep)
  }
  filter.append(b)
 }
 function sync(spot){
  const s=spot.pin
  if(!s)original=spot
  if(shown!==!!s){
   shown=!!s
   $('city').classList.toggle('trainMap',shown)
   toggle.setAttribute('aria-pressed',shown)
   $('mapMode').textContent=shown?'Street map':mode
   $('streetSearch').placeholder=shown?'Find a station, shop or street':defaultSearch
   $('mapKey').hidden=!shown
   $('mapPlatform').hidden=!shown
   $('streetView').hidden=shown
  }
  current=s
  if(!s)return
  if(!items.length||line!==spot.branch)buttons(spot.branch)
  for(const b of menu.children){
   const hit=b.dataset.station===s.id
   b.setAttribute('aria-pressed',hit)
   if(!hit)continue
   const y=b.offsetTop
   if(y<menu.scrollTop||y+b.offsetHeight>menu.scrollTop+menu.clientHeight)
    menu.scrollTop=y-menu.clientHeight*.43
  }
  const color=net.color?.(line||s.key)
  $('mapPlatform').textContent='Visit '+name(s,line)+(line&&!color?' '+line:'')+' platform'
  $('mapPlatform').style.setProperty('--route',color||'#91e5be')
 }
 toggle.hidden=false
 toggle.onclick=()=>{
  const p=shown?original:choice(net.nearest(locate()))
  if(!p)return
  if(p.pin)fit('');else focus(null)
  select(p)
 }
 $('mapPlatform').onclick=()=>{
  if(!current)return
  const pin=service(current,line)
  if(pin.network)pin.network.visit(pin.id,pin.dir,'platform')
  else visit(pin.id,pin.dir,false,line||undefined)
 }
 g.rail.entrance=net.entrance
 g.rail.enter=(s,last)=>last?.gate===s.id?visit(s.id,s.platform?s.dir:last.dir,false,last.line):visit(s.id,s.dir)
 return {
  sync,fit,get active(){return shown},
  find:(x,z,r)=>{const p=net.nearest({x,z},r,items);return p&&choice(p,line)},
  suggest:q=>net.suggest?net.suggest(q,shown?line:'').slice(0,shown?12:3).map(({pin,area,line})=>({name:pin.name,area,get:()=>choice(pin,line)})):
   net.search(q).slice(0,shown?12:3).map(s=>({name:s.name,area:'Green Line · '+s.badges.join(' '),get:()=>choice(s,shown&&s.badges.includes(line)?line:'')})),
  mini:(ctx,k,x,z)=>mini(ctx,k,x,z,net.stops,net),
  view:()=>{
   const v=locate()?.rapid
   if(v&&net.byId)return choice(net.byId.get(v.stop.id),v.path.letter||'R')
   const w=g.rail.watch
   if(w)return choice(net.stops.find(s=>s.id===(w.lastStop||w.id)),w.route.line)
  },
  draw:(ctx,scale,cx,cz,w,h,zoom)=>draw(ctx,net.paths,items,line,scale,current,cx,cz,w,h,zoom,locate(),net)
 }
}

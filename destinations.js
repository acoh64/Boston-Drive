import {findBlock} from './blocks.js'

const suffix={st:'street',ave:'avenue',rd:'road',blvd:'boulevard',dr:'drive',sq:'square',ln:'lane',
 ct:'court',cir:'circle',pl:'place',hwy:'highway',ter:'terrace',pkwy:'parkway',mt:'mount'}
const direction={e:'east',w:'west',n:'north',s:'south'}
const normalize=name=>name.toLowerCase().replace(/[.'’]/g,'').replace(/[,·]/g,' ')
 .replace(/\bsouthie\b/g,'south boston').replace(/\bmass ave(nue)?\b/g,'massachusetts avenue')
 .replace(/\bjfk (st|street)\b/g,'john f kennedy street')
 .replace(/\bassembly square\b/g,'assembly row').replace(/\bsouth boston waterfront\b/g,'seaport')
 .replace(/\b([ewns]) (?=broadway\b)/g,k=>direction[k[0]]+' ')
 .replace(/\b(st|ave|rd|blvd|dr|sq|ln|ct|cir|pl|hwy|ter|pkwy|mt)\b/g,k=>suffix[k])
 .replace(/\s+/g,' ').trim()

const shopKey=text=>text.normalize('NFD').replace(/\p{M}/gu,'').replace(/\bcaffe\b/g,'cafe')
 .replace(/&/g,'and').replace(/[^\p{L}\p{N}]/gu,'')

// Keep navigation on the road graph. Only the initial camera looks across
// the street at the sign, independently of the car's driving direction.
function shopStop(g,{name,area,shop}){
 const {x,z,normalX:nx,normalZ:nz}=shop
 const facing=s=>{
  if(s.road.u||s.road.b||s.road.t.startsWith('motorway')||s.road.t==='trunk')return false
  const t=Math.max(0,Math.min(s.len,(x-s.a.x)*s.dx+(z-s.a.z)*s.dz))
  const dx=s.a.x+t*s.dx-x,dz=s.a.z+t*s.dz-z
  return dx*nx+dz*nz>.65*Math.hypot(dx,dz)
 }
 const tagged=shop.street&&g.nearest(x,z,s=>s.road.n===shop.street&&s.road.t!=='service'&&facing(s))
 const main=tagged?.d<=40?tagged:g.nearest(x,z,s=>s.road.n&&s.road.t!=='service'&&facing(s))
 const front=main?.d<=40?main:g.nearest(x,z,facing)
 const h=front?.d<=40?front:g.nearest(x,z,s=>!s.road.u&&!s.road.b)
 if(!h||h.d>40||!g.inBounds(h.x,h.z))return null
 const stop={...h,name,area}
 if(shop.camera){
  // A few entrances face a plaza. The nearest lane can be behind
  // the station. Keep the drive origin on the road under the chosen view.
  const [X,Z]=shop.camera,d=Math.hypot(X-x,Z-z)
  if(d<55&&g.inBounds(X,Z)&&g.onRoad(X,Z)&&!g.collides(X,Z)&&(X-x)*nx+(Z-z)*nz>0){
   const road=g.nearest(X,Z,null,true)
   return {...road,name,area,shopView:{x:X,z:Z,yaw:Math.atan2(X-x,Z-z),
    pitch:Math.atan2(.67+g.height(x,z)-g.height(X,Z),d),
    fov:Math.max(20,Math.min(76,360/Math.PI*Math.atan(Math.max(4.5,shop.width*.36)/d)))}}
  }
 }
 if(h!==front)return stop
 const {s}=h
 const offset=Math.sign(s.dx*nz-s.dz*nx)*Math.min(3.6,s.w*.56)
 const startX=h.x-s.dz*offset,startZ=h.z+s.dx*offset
 const obstacles=g.sightlines?[...g.sightlines.within(x,z,h.d+8)]:[]
 const span=Math.min(5.5,(shop.width||7)*.47)
 let best=Infinity
 for(const shift of [0,2,-2,4,-4,6,-6,9,-9]){
  const X=startX+shift*s.dx,Z=startZ+shift*s.dz,d=Math.hypot(X-x,Z-z)
  if(!g.inBounds(X,Z)||!g.onRoad(X,Z)||g.collides(X,Z))continue
  const lx=(X-x)/d,lz=(Z-z)/d
  if(lx*nx+lz*nz<.56)continue
  let score=Math.abs(shift)*.1,blocked=false
  for(let t=1;t<d;t+=1)if(g.solids.contains(x+lx*t,z+lz*t)){blocked=true;break}
  if(blocked)continue
  for(const o of obstacles){
   const dx=o.x-x,dz=o.z-z,depth=dx*lx+dz*lz
   if(depth<.2||depth>d)continue
   const clear=Math.abs(dx*lz-dz*lx)-(o.r||.14)
   const width=span*(1-depth/d)
   if(clear<width+.14)score+=2.7+3*Math.max(0,1-clear/(width+.14))
  }
  if(score<best){
   best=score
   const half=Math.max(4.5,Math.min(8,(shop.width||0)*.36))
   stop.shopView={x:X,z:Z,yaw:Math.atan2(X-x,Z-z),pitch:Math.atan2(.67+g.height(x,z)-g.height(X,Z),d),
    fov:Math.max(20,Math.min(76,360/Math.PI*Math.atan(half/d)))}
  }
  if(score===0)break
 }
 return stop
}

// Keep duplicate street names separate. A local block lookup can override
// the representative segment, but only within the requested municipality.
export function locationSearch(g,pts){
 const streets=new Map(),areas=new Set(pts.map(p=>normalize(p.area)))
 for(const s of g.segments){
  const name=s.road.n
  if(!name)continue
  const area=g.city((s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2)
  areas.add(normalize(area))
  const key=name+' · '+area
  if((streets.get(key)?.s.len??0)<s.len)streets.set(key,{name,area,s})
 }
 // Boundary streets can be numbered on both sides even if every segment
 // midpoint falls in just one city. Preserve those additional block lookups.
 for(const [area,ranges] of Object.entries(g.addressRanges||{})){
  areas.add(normalize(area))
  for(const name of Object.keys(ranges)){
   const key=name+' · '+area
   if(!streets.has(key))streets.set(key,{name,area,rangeOnly:true})
  }
 }
 const cities=[...areas].sort((a,b)=>b.length-a.length)
 const entries=[...pts,...streets.values()].map(p=>{
  const title=normalize(p.name),city=normalize(p.area)
  return {...p,title,city,key:title+' '+city,place:pts.includes(p)?p:null}
 })
 function street(p){
  const {s}=p
  return g.nearest((s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2,q=>q===s)
 }
 let source,shops=[]
 function storefronts(){
  if(source===g.shops&&shops.length===(source?.length||0))return shops
  source=g.shops
  const names=new Map()
  shops=(source||[]).map(shop=>{
   const {name,x,z}=shop,area=g.city(x,z),city=normalize(area),title=shopKey(normalize(name))
   const branch=title+' '+city
   names.set(branch,(names.get(branch)||0)+1)
   return {shop,name,area,city,title,branch,key:branch+' '+x+' '+z}
  })
  for(const p of shops)p.chain=names.get(p.branch)>1
  return shops
 }
 function resolve(p){
  if(p.hit===undefined)p.hit=shopStop(g,p)
  return p.hit
 }
 const compare=(a,b)=>a.rank-b.rank||a.p.title.length-b.p.title.length||a.p.title.localeCompare(b.p.title)
 return (text,area)=>{
  const value=text.trim().replace(/,?\s+MA(\s+\d{5})?$/i,'')
  // Chelsea Street also runs through Charlestown. Resolve the restaurant
  // addresses to their actual storefronts before interpolating a block.
  const address=normalize(value)
  const label=/^111 chelsea street(?: (?:east )?boston)?$/.test(address)?'santarpiospizza':
   /^11(?:½| 1\/2) thacher street(?: (?:north end|boston))*$/.test(address)?'pizzeriaregina':null
  if(label){
   const p=storefronts().find(p=>p.title===label)
   if(p&&resolve(p))return {results:[{name:p.name,area:p.area,get:()=>resolve(p)}],hint:''}
  }
  const number=Number(value.match(/^(\d+)\w?\s+/)?.[1])
  const q=normalize(value.replace(/^\d+\w?\s+/,''))
  if(!q)return {results:[],hint:''}
  const found=[]
  // Boston also serves as a postal city for South Boston addresses.
  const wholeCity=areas.has(q)&&pts.some(o=>normalize(o.area)===q)
  const city=cities.find(name=>q.endsWith(' '+name))
  const query=city?q.slice(0,-city.length-1):q
  for(const p of entries){
   if(p.rangeOnly&&!number)continue
   if(wholeCity){
    if(q===p.city&&p.place)found.push({p,rank:found.length})
    continue
   }
   if(city&&city!==p.city&&!(city==='boston'&&p.city==='south boston'))continue
   const i=p.title.indexOf(query)
   if(i===-1)continue
   const rank=(query===p.title?0:i===0?1:2)*10+
    (p.place?0:2)+(p.area===area?0:1)
   found.push({p,rank})
  }
  const results=[]
  if(number){
   found.sort(compare)
   const exact=found.some(({p})=>!p.place&&p.title===query)
   for(const {p} of found){
    if(exact&&p.title!==query)continue
    if(p.place||!(g.addressRanges?.[p.area]||(p.area==='Cambridge'&&g.ranges)))continue
    const hit=findBlock(g,number,p.name,p.area)
    if(hit)results.push({name:number+' '+p.name,area:p.area+' block',get:()=>hit})
    if(results.length>=6)break
   }
   if(results.length){
    if(exact||results.length>=6||!g.shops)return {results,hint:''}
    // A partial address can also be a shop name, as with 75 Chestnut.
    found.length=0
   }
  }
  const hasBlock=results.length>0
  // Keep digits in business names such as 1369 Coffee House. A full street
  // address above still takes priority. Only resolve roads for matching shops.
  const full=normalize(value),literal=shopKey(full)
  const raw=city?shopKey(full.slice(0,-city.length-1)):literal
  const term=/^reginas?(?:pizza|pizzeria)?(?:northend)?$/.test(raw)?'pizzeriaregina':
   /^santarpios?(?:pizza)?(?:east)?$/.test(raw)?'santarpiospizza':raw
  if(!wholeCity&&term.length>=2)for(const p of storefronts()){
   // A city name can be part of a business name, e.g. Hot Chix Boston.
   const exact=p.title===literal
   if(!exact&&city&&city!==p.city&&!(city==='boston'&&p.city==='south boston'))continue
   let i=p.title.indexOf(term)
   if(i===-1&&!exact){
    if(!p.title||!term.startsWith(p.title))continue
    const suffix=term.slice(p.title.length)
    const road=shopKey(normalize(p.shop.street||resolve(p)?.s.road.n||''))
    if(!road.startsWith(suffix)&&!((p.shop.number||'')+road).startsWith(suffix))continue
    i=0
   }
   const rank=(exact||p.title===term?0:i===0?1:2)*10+4+(p.area===area?0:1)
   found.push({p,rank})
  }
  found.sort(compare)
  const seen=new Set()
  let hasShop=false
  for(const {p} of found){
   if(p.rangeOnly||seen.has(p.key))continue
   seen.add(p.key)
   if(p.shop){
    const hit=resolve(p)
    if(!hit)continue
    const branch=p.shop.street?[p.shop.number,p.shop.street].filter(Boolean).join(' '):hit.s.road.n
    const name=p.chain&&branch?p.name+' · '+branch:p.name
    const item={name,area:p.area,get:()=>hit}
    if(hasBlock&&p.title===term)results.unshift(item)
    else results.push(item)
    hasShop=true
   }else results.push({name:p.name,area:p.area,get:()=>p.place||street(p)})
   if(results.length>=6)break
  }
  const hint=!results.length?'No street, landmark or shop found':number&&!hasShop&&!hasBlock?'No matching block. Showing streets instead.':''
  return {results,hint}
 }
}

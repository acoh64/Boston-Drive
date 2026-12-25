import {nearby} from '../../nearby.js'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'

const {min,max,abs,ceil,hypot}=Math
const side=['left','right']
function street(name){
 return (name||'').toLowerCase().replace(/\b(street|avenue|boulevard|parkway|road|place|highway|way|drive|terrace|plaza|square|court|ln|lane|st|ave?|blvd|pkwy|rd|pl|hwy|dr|ter|sq|ct)\.?$/g,'')
  .replace(/[^a-z0-9]/g,'').replace(/^massachusetts$/,'mass').replace(/^mount/,'mt')
}

function mapLines(rows){
 const span=[]
 for(const [tags,path] of rows){
  const name=street(tags.name)
  if(tags.highway==='cycleway'||tags.tunnel==='yes')continue
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[X,Z]=path[i]
   const length=hypot(X-x,Z-z)
   if(length<.18)continue
   const n=ceil(length/26),len=length/n,dx=(X-x)/length,dz=(Z-z)/length
   for(let j=0;j<n;j++){
    const d=(j+.5)*len
    span.push({x:x+d*dx,z:z+d*dz,dx,dz,l:len*.5,tags,name})
   }
  }
 }
 return nearby(span,20)
}


// Only completed paving categories enter the fit. The state's early
// network survey is used as a weak prior on routes without local data.
function municipal(folder,file,match){
 const items=JSON.parse(readFileSync(resolve(folder,file))).features
 const rows=[]
 for(const {geometry,properties} of items){
  const t=match(properties)
  if(!t||!t.name||!geometry)continue
  for(const path of geometry.type==='LineString'?[geometry.coordinates]:geometry.coordinates)
   rows.push([t,path.map(([x,z])=>[(x+71.075)*82290,(42.354-z)*111150])])
 }
 return mapLines(rows)
}
export function ratings(folder){
 const city=JSON.parse(readFileSync(resolve(folder,'ratings.json')))
 return new Map(city.map(([id,r,complete])=>[id,{r,complete}]))
}
export function associations(cwd){
 const somerville=municipal(cwd,'somerville.geojson',row=>{
  const a=row.PlannedPavingYear
  if(!['Paved within the last 5 years','Paved over 5 years ago'].includes(a))return null
  return {name:row.STREETNAME,wear:a.startsWith('Paved within')?23:63}
 })
 const state=municipal(cwd,'oldState.geojson',row=>{
  const wear=({Excellent:26,Good:36,Fair:55,Poor:74})[row.Condition]
  if(wear)return {name:row.St_Name,wear}
 })
 const [osm,city]=JSON.parse(readFileSync(resolve(cwd,'sources.json')))
 const tag=(set,s,namesOnly=false)=>{
  const name=street(s.road.n)
  let best=null
  for(const along of s.len>61?[.48,.795,.205]:[.5]){
   const x=s.a.x+s.dx*s.len*along,z=s.a.z+s.dz*s.len*along
   for(const q of set.within(x,z,27)){
    if(namesOnly&&name!==q.name)continue
    const turn=s.dx*q.dx+s.dz*q.dz
    if(abs(turn)<.867)continue
    const u=x-q.x,v=z-q.z
    const off=u*q.dz-v*q.dx,d=max(0,abs(u*q.dx+v*q.dz)-q.l)
    const distance=hypot(d,off)
    const related=q.name&&q.name===name
    if(distance>(related?namesOnly?10.38:5.31:1.02))continue
    if(q.tags.oneway==='yes'&&s.road.o&&turn<0&&distance>.62)continue
    const score=distance+(1-abs(turn))*12.6+(related?0:3.32)+(along!==.5&&along!==.48?.036:0)
    if(!best||best.score>score)best={score,off:off*Math.sign(turn),distance,same:turn>0,t:q.tags}
   }
  }
  return best
 }
 const open=mapLines(osm),publicWorks=mapLines(city)
 return (s,cambridge)=>{
  const road=tag(open,s),cityLine=cambridge?tag(publicWorks,s,true):null
  const t=road?.t||{},type=cityLine?.t.type
  const past=tag(somerville,s,true),highway=tag(state,s,true)
  const result={t,type,local:past?.t.wear,dot:highway?.t.wear,dist:road?.distance,offset:road?.off,
   left:lane(t,road?.same===false?1:0),right:lane(t,road?.same===false?0:1)}
  if(type){
   const k=Math.floor(type/100),code=({1:2,3:4,4:6,6:1,8:type===830?8:4,9:3,10:7})[k]
   if(!code)return result
   // The city identifies both sides, a one-way direction or a general
   // facility on one side. In the last case preserve the mapped side.
   const direction=cityLine.off>0?'right':'left'
   const one=type%100
   const impose=t=>{
    if(t.kind===5&&code===4||t.kind===8&&code>=4)return
    t.kind=code
   }
   if(!one&&k!==3&&!s.road.o){
    impose(result.left);impose(result.right)
   }else if(type===840||k===3){
    if(!result.left.kind)impose(result.left)
    result.left.against=true
   }else if(one===20||s.road.o&&!result.left.kind)impose(result.right)
   else if(Math.abs(cityLine.off)>1.27)impose(result[direction])
   else if(result.right.kind!==0&&result.left.kind===0)impose(result.right)
   else if(result.left.kind!==0&&result.right.kind===0)impose(result.left)
   else if(!result.left.kind&&!result.right.kind)impose(result.right)
  }
  return result
 }
}

// Codes 1 shared, 2 paint, 3 paint and buffer, 4 flexible posts,
// 5 curb, 6 off-road, 7 shared bus, 8 two-way cycle track.
function lane(t,i){
 const edge=side[i],one=t.oneway==='yes'
 const get=suffix=>t['cycleway:'+edge+suffix]||t['cycleway:both'+suffix]||t['cycleway'+suffix]
 const raw=get(''),sep=get(':separation'),flow=get(':oneway')
 const parking=t['parking:'+edge]||t['parking:both']||t['parking:lane:'+edge]||t['parking:lane:both']
 const against=raw==='opposite_lane'||flow==='-1'
 let kind=0
 if(one&&!i&&!t['cycleway:left']&&!t['cycleway:both'])kind=0
 else if(raw==='shared_lane'||raw==='shared')kind=1
 else if(raw==='share_busway')kind=7
 else if(raw==='track'||sep==='flex_post')kind=flow==='no'?8:sep==='kerb'?5:4
 else if(raw==='lane'||raw==='opposite_lane')kind=get(':buffer')==='yes'?3:2
 else if(raw==='separate')kind=6
 return {parking:parking==='no'?-1:parking==='lane'||parking==='yes'?1:0,kind,against}
}

// Use the same building decoder as the viewer. Work in metres.
import {resolve} from 'node:path'
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {world} from '../river/map.js'
import {prepareRooms} from '../../places/index.js'
import {businessDistricts} from '../../shops/districts.js'
import {applySurvey} from '../../neighborhoods.js'
import {storefronts} from '../../storefronts.js'
import {stitches} from './stitch.js'
import {repair} from '../../houses/register.js'
import {wallPhase} from '../../cityModel.js'
import * as T from 'three'
const path=resolve(process.argv[2])
mkdirSync(path,{recursive:true})
const {g,data,blocks,stores}=await world({streets:false,paint:false})
g.desktop=true
const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
applySurvey(data.buildings,JSON.parse(gunzipSync(read('facades.bin'))))
prepareRooms(data,stores,blocks,g)
businessDistricts(data,stores,blocks,g)
storefronts(T,null,g,data.buildings,stores,false)
const {max,min,hypot,round,abs}=Math
const fixes=[],rows=[],walls=[],shops=new Set(g.shops.map(q=>q.id))
let rejected=0
for(const b of blocks)for(const r of b.rows){
 const defined=!!(r.rebuilt||r.trimmed||r.outlets||shops.has(r.id))
 const {X,Z,id,step}=r
 const rings=[]
 let i=id
 const owner=data.buildings[i].model
 while(data.buildings[i]?.model===owner)rings.push(data.buildings[i++].p)
 rows.push([id,owner,X,Z,r.seed,r.type,r.ground,r.top,step,+defined,rings])
 if(defined){rejected++;continue}
 const match=stitches(r)
 if(match.length){const changes=[r.id,...match];repair(r,changes);fixes.push(changes)}
 for(let k=0;k<r.nw;k++){
  const a=wallPhase(r,k)
  if(!(a.flags&1)||a.flags&8||a.base!==a.datum||a.h<2.68||a.w<1.49||a.low>a.base+.92)continue
  const {rise,type,u,v,w}=a
  if(type>13||type!==13&&a.plain)continue
  const x=X+a.x,z=Z+a.z,q=x+w*.5*u,p=z+w*.5*v
  const hit=g.nearest(q-2*v,p+2*u,s=>abs(s.dx*u+s.dz*v)>.721&&
   (s.a.x-q)*(-v)+(s.a.z-p)*u>1.31&&s.road.n&&!s.bridge)
  const n=hit?.s.road.n||''
  const edge=hit?hypot(hit.x-q,hit.z-p)-hit.s.w:4
  const widths=[]
  for(let t=.25;t<1;t+=.25){
   const h=g.nearest(x+w*t*u,z+w*t*v)
   widths.push(h?h.d-h.s.w:5)
  }
  const room=max(0,min(edge,...widths))
  walls.push([id,k,type,a.flags,x,z,u,v,w,a.base,a.h,rise,a.levels,a.bays,n,room,edge].map((v,i)=>
   i===6||i===7||i===14?v:round(v*100)*.01))
 }
}
writeFileSync(resolve(path,'stitches.json'),JSON.stringify(fixes))
console.log(fixes.length,'models with',fixes.reduce((n,a)=>n+(a.length-1)/2,0),'face repairs')
writeFileSync(resolve(path,'rows.json'),JSON.stringify(rows))
writeFileSync(resolve(path,'walls.json'),JSON.stringify(walls))
console.log(rows.length,'models,',rejected,'reserved for custom fronts,',walls.length,'facing walls')

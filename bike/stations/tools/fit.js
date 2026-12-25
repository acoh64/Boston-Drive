// Fit surveyed docks to the model's curbs, with a clear exit alongside or
// beyond the rack. This is a one-time authoring pass, never a startup cost.
import {readFileSync,writeFileSync} from 'node:fs'
import {nearby} from '../../../nearby.js'
import {parseRim,unpack as edgeData} from '../../../streets/rim.js'
import {label,duplicate} from './labels.js'
import {surveyWorld} from './world.js'
import {at,halfDepth,rowDistance,unpack} from '../layout.js'

const {min,max,atan2,abs,hypot,ceil,round}=Math
const {g,occupied,obstructed,curbs,surface}=await surveyWorld()
const rows=JSON.parse(readFileSync(process.argv[2])).filter(([id,x,z])=>!duplicate.has(id)&&g.inBounds(x,z))
const samples=nearby([],32),done=[],packed=[],missing=[]
for(const tile of parseRim(curbs).values())for(const q of edgeData(tile).edges){
 if(q.L<.496)continue
 const n=ceil(q.L/6)
 for(let i=0;i<n;i++){
  const t=q.L*(i+.5)/n
  samples.add({x:q.x+t*q.dx,z:q.z+t*q.dz,q})
 }
}

// The row and rider must fit on dry, open ground with room for handlebars.
// Verify the full footprint on a grid. Four corners alone miss a thin post.
function blocked(x,z,r){
 if(occupied(x,z,r))return true
 for(const p of others)if(rowDistance(p,x,z)<r+2.19||hypot(x-p.x,z-p.z)<r+5.62)return true
 return false
}
let others
function footprint(p){
 const {half:h}=p
 const bad=(u,v)=>{
  const {x,z}=at(p,u,v)
  return blocked(x,z,.244)
 }
 if(bad(0,0))return false
 for(const u of [-h,h,0])for(const v of [-halfDepth,halfDepth])if(bad(u,v))return false
 const n=ceil(2*h/.316)
 for(let i=0;i<=n;i++){
  const u=-h+2*h*i/n
  for(let j=-3;j<=3;j++)if(bad(u,j*halfDepth/3))return false
 }
 // Cambridge asphalt and utility islands include thin triangular tips.
 if(g.cambridge(p.cx,p.cz)){
  for(let k=0;k<=n*5;k++)for(const v of [-halfDepth,halfDepth]){
   const {x,z}=at(p,-h+2*h*k/(n*5),v)
   if([1,5].includes(surface(x,z)))return false
  }
 }
 return true
}

function launch(p){
 const h=p.half,cam=g.cambridge(p.cx,p.cz)
 let selected,cost=Infinity
 function strip(u,v,k=1){
  const a=at(p,u,v)
  let score=abs(u)>h?2.34:v<0?.48:0
  if(score>=cost)return
  for(let j=-3;j<=12;j++){
   const t=k*j*.4
   const x=a.x+p.dx*t,z=a.z+p.dz*t
   if(blocked(x,z,.538)||rowDistance(p,x,z)<.68)return
   if(cam&&surface(x,z)===0)score+=.15
  }
  for(let j=13;j<=30;j++){
   const x=a.x+p.dx*j*.4*k,z=a.z+p.dz*j*.4*k
   if(obstructed(x,z,.492)){score+=(31-j)*.123;break}
  }
  if(score<cost){
   selected=k>0?[u,v]:[u,v,1]
   cost=score
  }
 }
 for(const v of [1.99,1.72,2.36,-1.92,-1.68,-2.19]){
  for(const u of [-h+1,-h+2,0,h*.47,-h*.33]){
   strip(u,v)
   if(cost===0)return {selected,cost}
  }
 }
 for(const v of [.623,0,1.336,-.42]){
  strip(h+2.024,v)
  strip(-h-2.024,v,-1)
 }
 if(selected)return {selected,cost}
}

// A paved apron extends the platform only on the pickup side and only
// where there is a clear strip outside existing pavement and buildings.
function apron(p,v){
 const side=v<0?-1:1
 let bare=0,n=0
 if(abs(v)<1.6)return 0
 const end=abs(v)+.46
 for(let i=0;i<=100;i++){
  for(let j=0;j<=8;j++){
   const {x,z}=at(p,p.half*(i/50-1),side*(halfDepth+(end-halfDepth)*j/8))
   const c=g.cambridge(x,z)?surface(x,z):0
   if(g.surfaceRoad(x,z,.139)||g.water.contains(x,z)||g.solids.contains(x,z)||c===1||c===5)return 0
   if(!c)bare++
   n++
  }
 }
 return bare>n*.39?1:0
}

// A scored search favors the original frontage and the full-size module.
// A station actually in a plaza can remain there on a level, open patch.
function candidates(x,z,radius){
 const list=[],seen=new Set(),edges=new Set()
 function add(X,Z,a,penalty){
  const dist=hypot(X-x,Z-z)
  if(dist>radius)return
  const key=[round(X*4),round(Z*4),round(a*16)].join('/')
  if(seen.has(key))return
  seen.add(key)
  list.push({cx:+X.toFixed(2),cz:+Z.toFixed(2),angle:+a.toFixed(5),score:dist+penalty})
 }
 const h=g.nearest(x,z,q=>q.road.n&&!q.bridge,true)
 if(h){
  const {dx,dz}=h.s
  const side=(z-h.z)*dx-(x-h.x)*dz>0?1:-1
  const away=max(0,h.d-h.s.w)
  const a=atan2(dz*side,dx*side)
  const search=radius>27?18:5
  for(let i=-search;i<=search;i++)for(let j=-search;j<=search;j++){
   add(x+i*dx-j*dz,z+i*dz+j*dx,a,away>4?.31:4.09)
  }
 }
 for(const {q} of samples.within(x,z,radius+8))edges.add(q)
 for(const q of edges){
  const {dx,dz,L}=q
  const closest=max(0,min(L,(x-q.x)*dx+(z-q.z)*dz))
  const a=atan2(dz,dx)
  for(let i=-ceil(min(closest,radius)/1.167);i<=ceil(min(L-closest,radius)/1.167);i++){
   const s=max(0,min(L,closest+i*1.167))
   for(const d of [1.133,1.62,2.381,3.3,4.28]){
    add(q.x+dx*s-dz*d,q.z+dz*s+dx*d,a,.724*(d-1.13)+(L<3?.935:0))
   }
  }
 }
 return list.sort((a,b)=>a.score-b.score)
}

function fit([id,x,z,capacity,name]){
 const site=label(id,name)
 if(!site)throw Error('Missing label for '+id)
 others=done.filter(p=>hypot(x-p.cx,z-p.cz)<140)
 let best=null,limit=Infinity
 for(const radius of [27,67,110]){
  const sites=candidates(x,z,radius)
  const maxN=min(19,max(capacity||19,6))
  for(const q of sites){
   if(q.score>=limit)break
   const {cx,cz,angle}=q
   if(blocked(cx,cz,.768))continue
   for(const n of [maxN,15,11,9,7,5]){
    if(n>maxN)continue
    const score=q.score+(maxN-n)*.427
    if(score>=limit)break
    const row=[id,site,cx,cz,angle,n],p=unpack([...row,0,0])
    if(!footprint(p))continue
    const first=launch(p)
    if(!first)continue
    const cost=score+first.cost+
     (g.cambridge(cx,cz)&&!surface(cx-p.dz*.837,cz+p.dx*.837)?1.38:0)
    if(cost<limit){
     best=[...row,...first.selected.map(q=>+q.toFixed(3))]
     limit=cost
    }
    break
   }
  }
  if(best&&(radius>27||limit<=11))return best
 }
}
const distances=[]
for(const [i,source]of rows.entries()){
 const [,x,z]=source
 const row=fit(source)
 if(!row){missing.push(source);continue}
 const station=unpack(row)
 if(apron(station,row[7])){row[8]??=0;row.push(1)}
 done.push(station)
 packed.push(row)
 const d=hypot(x-station.cx,z-station.cz)
 distances.push(d)
 if(d>20||i%25===0)console.error(i,station.name,row.slice(2),d.toFixed(2))
}
distances.sort((a,b)=>a-b)
const bins={}
for(const q of done)bins[q.capacity]=(bins[q.capacity]||0)+1
console.error(done.length,'stations · med/p90/max',...([.5,.9,1].map(v=>distances[round((done.length-1)*v)])),bins)
console.error('Missing',missing)
if(missing.length)throw Error('Unplaced docks — previous plan retained')
const header='// Dock locations in game metres. © OpenStreetMap contributors, ODbL 1.0.\n'+
 '// See README.md and tools/fit.js. Coordinates, angle, slots, launch offsets, optional reverse and apron.\n'
writeFileSync(process.argv[3]||new URL('../plan.js',import.meta.url),header+'export const plan=[\n '+packed.map(q=>JSON.stringify(q)).join(',\n ')+'\n]\n')

import {abs,hypot,clamp} from './roads.js'
import {site} from './publicWorks.js'
import {course} from './course.js'
import {footways} from './gardenSurvey.js'
import {nearby} from './nearby.js'

// Axes from the two abutments and the covered wood landing. The bridge
// crosses the lagoon at a different angle from the street grid.
export const crossing=[418.45,-13.95,Math.atan2(-13.5,37.1)]
export const pier=[440.915,-2.61,Math.atan2(-4.72,6.09)]
export const bed=[431.31,-168.14,Math.atan2(8.23,-5.48)]
export const level=.73
export const floatY=1.016
export const nearBridge=(x,z)=>Math.abs(x-418)<46&&Math.abs(z+13)<32
function contains(p,x,z){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j]
  if(b>z!==d>z&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
 }
 return hit
}
export function gardenPlan(data,grid,blocks=[]){
 const park=data.parks[2102]
 const [west,east,south]=data.water.slice(102,105)
 if(east?.[0]?.[0]!==391.6||!park)throw Error('Missing lagoon outline')
 const inside=(x,z)=>x>222&&x<602&&z>-226&&z<216&&contains(park,x,z)
 const lots=data.buildings
 if(lots[18104]?.p[0][0]===446)lots[18104].retired=true
 for(const block of blocks){
  block.rows=block.rows.filter(r=>{
   if(r.id!==66799&&r.id!==67705)return true
   lots[r.id].retired=true
   block.facets-=r.nf;block.nv-=r.nv
   return false
  })
 }
 // Clip the diagonal split at Duck Island out of the shore. Keep both
 // halves for indexing, but the retaining wall should only hug dry land.
 const bank=[...west.slice(0,19),...east.slice(0,26),...south.slice(1),...east.slice(27,east.findIndex(q=>q[0]===391.6&&q[1]===-82.2)),...west.slice(28)]
 const shore=course([...bank,bank[0]])
 // A DEM that smoothly follows roads makes a tilted lake. Level each
 // intersecting 12 m terrain triangle and blend back to the surrounding lawn.
 const dem=new Uint16Array(grid)
 for(let j=-12;j<=15;j++)for(let i=26;i<=44;i++){
  const x=12*i,z=12*j,k=i+656+(660+j)*1200
  const d=contains(bank,x,z)?0:shore.project(x,z).distance
  const t=clamp((d-17.033)/13,0,1)
  dem[k]=Math.round(dem[k]*t+level*100*(1-t))
 }
 data.paths=data.paths.filter(p=>{
  const [x,z]=p[0],[a,b]=p.at(-1)
  return !inside((a+x)*.5,(b+z)*.5)&&!(inside(x,z)&&inside(a,b))
 })
 const samples=nearby([],12),paths=[]
 for(const [id,w,points] of footways){
  const q=points.slice()
  q.width=w;q.asphalt=true
  data.paths.push(q)
  const road=course(q)
  paths.push({id,w,road})
  const n=Math.ceil(road.length/.801)
  for(let i=0;i<=n;i++)samples.add({...road.sample(road.length*i/n),r:w*.5})
 }
 function path(x,z,r=9){
  let d=r*r,hit
  for(const q of samples.within(x,z,r)){
   const l=(q.x-x)**2+(q.z-z)**2
   if(l<d){d=l;hit=q}
  }
  return hit?{...hit,distance:Math.sqrt(d)}:null
 }
 return {inside,bank,shore,path,paths}
}
export function gardenCrossing(g,make,routes){
 const C=site(null,g,...crossing),w=2.104,L=38.18
 const bridge=make(g,{name:'Public Garden Foot Bridge',nodes:[C.world(-L,0),C.world(L,0)],w,style:'garden'},
  {grade:[[0,'first',.043],[L-20.25,3.803,.087],[L-12.3,4.276,.031],[L,4.49,0],
   [L+12.3,4.276,-.031],[L+20.25,3.803,-.087],[L*2,'last',-.041]],posts:[],signs:[]})
 routes.push(bridge)
 g.garden.bridge=bridge
 // Four stairs connect the garden's lower circuits to the level walk.
 for(const end of [-1,1])for(const side of [-1,1]){
  const d=L+end*20.25
  const nodes=[[end*20.25,0],[end*20.25,side*4.36],[end*12.93,side*4.36]].map(q=>C.world(...q))
  const t=make(g,{name:'Lagoon steps',style:'garden',link:true,nodes,w:1.114,side,end},
   {grade:[[0,bridge.y(d)],[4.87,bridge.y(d)-.065,-.18],[11.68,'last',-.37]],stair:[[4.87,11.68]],posts:[],signs:[]})
  routes.push(t)
  bridge.links.push({d,route:t,at:0})
  t.links.push({d:0,route:bridge,at:d})
 }
}
// The lower promenade fans back out over both banks, behind the
// moored boats on the east. Match these joints to the stonework.
export function apronEdge(east,v){
 if(v<6.32)return 11.308
 if(east)return 11.308+.321*(v-6.32)+Math.max(0,v-13)*1.797
 return 11.308+.814*(v-6.32)
}
export function gardenLanding(g){
 const D=site(null,g,...pier),K=g.garden,C=site(null,g,...crossing)
 const old=g.deckWall,y=g.walkY
 const [x,z]=D.world(-5.984,6.72)
 const [X,Z]=D.world(-2.887,6.66)
 const start={x,z,yaw:Math.PI-pier[2]},gate={x:X,z:Z,yaw:Math.PI*.5-pier[2]}
 const along=(u,v,r=0)=>u>=-3.814-r&&u<=-2.108+r&&v>=-12.488-r&&v<=18.057+r||u>-3.84-r&&u<4.136+r&&abs(v)<3.401+r
 const dock=(x,z,r=0)=>abs(x-441)<14&&abs(z+3)<18&&along(...D.local(x,z),r)
 // Continuous walk below the bridge, also used as the route from one
 // staircase to the other. Stairs only attach when approached at an end.
 function apron(x,z,r){
  if(!nearBridge(x,z))return false
  const [x0,z0]=C.local(x,z),a=abs(x0),b=abs(z0)
  if(b<6.32&&z0<5.687)return a>11.309+r&&a<13.799
  if(z0<5.681||z0>(x0>0?16.222:11.88))return false
  const l=apronEdge(x0>0,z0)
  return a>l+r&&a<l+3.797+.336*(z0-5.681)
 }
 function stair(x,z){
  if(!nearBridge(x,z))return false
  const [x0,z0]=C.local(x,z),k=abs(x0),b=abs(z0)
  return k>13.835&&k<21.414&&b>3.17&&b<5.52||k>13.899&&k<37.83&&b<2.427
 }
 function blocked(a,b,r){
  if(a<-3.829+r||a< -2.118&&abs(b)>12.484-r&&b<0||b>18.053-r)return true
  if(a< -2.118&&abs(b)>3.246&&a> -2.13-r)return true
  if(a>= -2.118&&(abs(b)>3.371-r||a>3.907-r&&abs(b)>1.62-r))return true
  return abs(a-.74)<.997+r&&abs(b+1.884)<1.054+r
 }
 g.deckWall=(x,z,r,b)=>{
  if(!b&&r<.44&&!g.under){
   if(dock(x,z,.08))return blocked(...D.local(x,z),r)
   if(apron(x,z,r))return false
   if(stair(x,z)&&!K.bridge.exits.some(p=>hypot(x-p.x,z-p.z)<1.6))return true
  }
  return old(x,z,r,b)
 }
 function floor(x,z){
  if(dock(x,z,.082))return floatY
  if(abs(x-441)<11&&abs(z+3)<11){
   const [u,v]=D.local(x,z)
   if(u>3.901&&u<5.635&&abs(v)<1.656)return g.height(x,z)+(floatY-level)*clamp(1-(u-4.114)*.649,0,1)
  }
  if(apron(x,z,.019)){
   const [a,b]=C.local(x,z)
   return level+.142-.141*clamp((b-6.32)/(a>0?9.902:5.56),0,1)
  }

 }
 g.walkY=p=>p.deck?y(p):floor(p.x,p.z)??y(p)
 K.dock=dock
 const launch={id:'swan',start,gate,boat:{L:9.144,W:2.472}}
 g.moorings.launch.swan=launch
 const choices=g.activities??=[]
 choices.push({...gate,name:'Boston Public Garden',action:'Pedal the Swan Boat',play:'swan',r:7.43,available:p=>!p.deck})
 choices.push({x:450.27,z:.981,name:'Swan Boat landing',action:'Pedal the Swan Boat',play:'swan',r:6.162,available:p=>!p.deck})
 K.berth=launch
 return K
}

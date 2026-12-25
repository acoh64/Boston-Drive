import {course} from './course.js'
import {profile} from './decks.js'
import {bounds,clamp} from './roads.js'

const {min,max,abs,hypot}=Math
// Surveyed path centrelines. Preserve the turns in the switchbacks and
// their separate levels, including the return over the first Fiedler ramp.
export const trails=[
 {name:'Frances Appleton Bridge',style:'appleton',w:2.172,
  nodes:[[299.3,-773],[283,-775.2],[276,-776],[274.3,-776],[271.2,-775.7],[267.9,-774.4],[263.8,-771.8],[261.7,-769.7],[260.5,-768.2],[258.5,-764.2],[256.8,-757.6],[256.2,-755.9],[253.2,-751.4],[249.7,-748],[247.8,-746.9],[239.4,-743],[211.3,-730],[190.8,-720],[185.2,-717],[182.8,-711.6],[181.4,-708],[180.6,-704.9],[180.5,-702.2],[180.7,-699.3],[181.1,-696.6],[181.9,-694.1],[184.5,-689.4],[187.4,-686.3],[198.4,-678.9],[203.6,-675.1],[207.1,-671.5],[210,-667.2],[210.9,-665.3],[213.2,-659],[214,-652.7],[213.8,-648.1],[213.2,-644.9],[212.5,-642.8],[210.8,-639.2]]},
 {name:'Arthur Fiedler Footbridge',style:'fiedler',w:1.506,
  nodes:[[78.7,-243.3],[86.9,-243.5],[93,-244],[98.6,-244],[101.3,-242.9],[101.9,-241.85],[101.7,-240.2],[100.5,-239.2],[94.1,-239],[82.8,-237.2],[80.6,-238.1],[81.2,-239.8],[83.2,-240.5],[86.4,-241.1],[94.2,-242],[97.9,-242.1],[104.9,-241.9],[109.5,-241.4],[113.5,-240.9],[117.8,-239.9],[122,-238.8],[125.6,-237.5],[130,-235.7],[134.6,-233.5],[139.1,-231],[143.8,-227.9],[147.9,-224.8],[152,-221.4],[156.2,-217.2],[159.1,-213.6],[161.9,-209.8],[166.6,-202.5],[168.5,-199],[170.7,-194.1],[170.6,-192.5],[169.9,-192.1],[168.5,-192.5],[165,-199.2],[159.2,-208.6],[159.1,-210.2],[161.3,-211.4],[163.9,-209.4],[172.1,-194.7]]},
 {name:'Dartmouth Street Overpass',w:1.346,
  nodes:[[-365.6,-60],[-324,-75.1],[-311.7,-41.1],[-350.9,-26.5]]},
 {name:'Gloucester Street Overpass',w:1.181,
  nodes:[[-782.6,97.3],[-808.5,106.6],[-807.5,109.3],[-787.1,102.1],[-777.6,127.7],[-731.1,110.6]]},
 {name:'Silber Way',w:1.187,
  nodes:[[-2128.8,311.9],[-2125.8,319.4],[-2124.3,321.1],[-2121.5,321.7],[-2115.7,322.3],[-2095.6,324.3],[-2095.9,327],[-2110.7,325.4],[-2112.9,351.6],[-2086.9,353.8]]},
 {name:'Blossom Street Footbridge',w:1.117,
  nodes:[[391.7,-1155.8],[401.79,-1183.36],[448.5,-1166.2],[456.83,-1189.34],[460.374,-1188.11],[449.48,-1157.32]]},
 {name:'BU West',w:1.108,
  nodes:[[-2582.8,266.5],[-2591.6,267],[-2592.2,271.3],[-2596.1,294.2],[-2597.2,302.8]]}
]

// Station, height, grade. Sign positions follow the elevated span rather
// than the road so the lettering stays against the fascia on turns.
const levels=[
 {grade:[[0,'first',.04],[27,4.799,.047],[74.5,7.063,.032],[104,7.68],[135.3,7.033,-.039],[190,4.119,-.055],[Infinity,'last',-.034]],
  posts:[15,31,50,67,76,136,147,162,181,200,217],
  signs:[],arch:[76.7,134.5]},
 {grade:[[0,'first',.067],[38,4.588,.064],[64,6.56,.041],[98,7.165],[131,6.604,-.046],[154,5.258,-.061],[Infinity,'last',-.034]],
  posts:[18,29,44,57.3,72.46,88.73,111.3,134.8,152,165,184],
  signs:[]},
 {grade:[[0,'first',.102],[40,5.064,.083],[45,5.269,.015],[61,5.71,.019],[78.7,5.839],[84,5.637,-.084],[Infinity,'last',-.096]],
  posts:[14,29,44.3,58.64,80.21,92,105],
  signs:[[53,-1,'12′-0″'],[67,1,'12′-0″'],[72.87,1,'Copley Square'],[77.03,1,'DARTMOUTH ST']]},
 {grade:[[0,'first',.091],[25,3.264,.063],[31,3.446,.066],[48,5.252,.079],[52,5.399,.023],[78,5.961,.005],[83,5.828,-.078],[Infinity,'last',-.086]],
  posts:[16,28,40,51.8,66.18,79.24,96,111],
  signs:[[58.6,-1,'11′ 6″'],[71.5,1,'11′ 6″'],[54.1,1,'GLOUCESTER ST']]},
 {grade:[[0,'first',.077],[22,3.29,.082],[39,4.568,.051],[42,4.641,.047],[57,5.86,.017],[77,6.245,.017],[83,6.29],[86,6.055,-.14],[Infinity,'last',-.112]],
  stair:[[86,Infinity]],posts:[19,34,40.8,56.6,83.42,95],
  signs:[[62.1,-1,'11′ 0″'],[71.78,1,'11′ 0″'],[79,1,'SILBER WAY']]},
 {grade:[[0,'first',.104],[29.35,7.34,.045],[46,8.087,.018],[64,8.24],[79.11,8.103,-.032],[104,6.305,-.044],[108,6.132,-.059],[Infinity,'last',-.08]],
  posts:[11,28.9,38.67,54,79.31,94,106.11,118.8,131],signs:[[45,-1,'11′ 6″'],[58.33,1,'11′ 6″'],[72.1,1,'BLOSSOM ST']]},
 {grade:[[0,'first',.39],[8.6,4.13,.16],[11,5.15,.333],[13.2,5.759,.023],[35.3,6.003,.004],[36.5,5.91,-.14],[Infinity,'last',-.47]],
  stair:[[0,8.6],[9,13.2],[36.5,Infinity]],posts:[8.76,13.06,37.8],signs:[[31,1,'BU WEST']]}
]
function entry(s,d,width){
 const a=s.sample(d),sign=d===0?1:-1
 return {d,x:a.x,z:a.z,w:width,dx:a.dx*sign,dz:a.dz*sign}
}
function make(g,t,o){
 const line=course(t.nodes),L=line.length
 const first=g.height(...t.nodes[0])+.044,last=g.height(...t.nodes.at(-1))+.044
 const grades=o.grade.map(([d,h,v])=>[min(d,L),h==='first'?first:h==='last'?last:h,v])
 const stair=o.stair?.map(([a,b])=>[a,min(b,L)])||[]
 const base=bounds(t.nodes)
 const near=(x,z,r=0)=>x>base.l-r&&x<base.r+r&&z>base.t-r&&z<base.b+r
 const y=d=>profile(grades,d)
 const w=t.w
 function width(d){
  if(t.style==='fiedler')return w-.256*clamp(max((68-d)/11,(d-131)/13),0,1)
  if(!o.arch)return w
  const e=min(abs(d-76.3),abs(d-136.3))
  return w+1.487*(1-clamp((e-2.45)/5,0,1))**2
 }
 const contact=(x,z,d)=>line.project(x,z,max(d-4.84,0),min(d+4.84,L))
 const exits=t.link?[entry(line,L,w)]:[entry(line,0,w),entry(line,L,w)]
 return {...t,...o,stair,...line,y,width,near,exits,contact,links:[]}
}
import {northPaths} from './northPoint.js'
import {gardenCrossing} from './lagoon.js'
export function riverTrails(g){
 const routes=trails.map((t,i)=>make(g,t,levels[i]))
 const a=routes[0]
 function stair(name,nodes,d,landing){
  const h=a.y(d),r=make(g,{name,nodes,link:true,w:1.258,style:'appleton'},
   {grade:[[0,h],[landing,h-.063,-.11],[Infinity,'last',-.32]],stair:[[landing,Infinity]],posts:[landing,landing+6.8],signs:[]})
  routes.push(r)
  r.links.push({d:0,route:a,at:d})
  a.links.push({d,route:r,at:0})
 }
 stair('East stairs',[[239.4,-743],[240.1,-746.6],[241.2,-750.4],[241.8,-753.7],[241.6,-756.5],[240.3,-760.2],[239,-762.3]],76.37,7.51)
 stair('West stairs',[[185.2,-717],[183.4,-717],[180.5,-717.6],[175.7,-720],[172.8,-722.2],[170.5,-724.9],[169.3,-727.8],[168.7,-731.1]],136.58,9.31)
 // The lagoon islands are reached on five shorter masonry spans.
 for(const [name,x,z,X,Z,w,crown] of [
  ['Curtis footbridge',33.5,-351.5,55.4,-353.3,2.027,2.148],
  ['Fiedler memorial footbridge',-16.7,-266.3,1.9,-251.3,1.902,2.425],
  ['Clarendon footbridge',-212.8,-170.1,-204.6,-147.3,1.993,2.294],
  ['Otis Grove footbridge',-512.2,-52.1,-503.7,-30.5,2.33,2.521],
  ['West lagoon footbridge',-804.1,54.5,-795.9,76.4,2.458,2.478]]){
  const n=hypot(X-x,Z-z),nodes=[[x,z],[X,Z]]
  routes.push(make(g,{name,style:'lagoon',nodes,w},{grade:[[0,'first',.137],[.5*n,crown],[Infinity,'last',-.12]],posts:[],signs:[]}))
 }
 if(g.garden)gardenCrossing(g,make,routes)
 if(g.north)northPaths(g,make,routes)
 const previous=g.clearFixture
 g.clearFixture=(x,z)=>previous?.(x,z)||routes.some(b=>b.near(x,z,5.8)&&b.project(x,z).distance<b.w+1.74)
 const oldWall=g.deckWall,oldStep=g.walkLevel,oldY=g.walkY
 // Keep a visitor on the same turn of the ramp even on a spiral with
 // three pieces directly overhead. Only the two stair landings branch.
 function place(route,d,x,z,r){
  const res=route.contact(x,z,d)
  for(const a of route.exits)if(abs(res.d-a.d)<1.49&&
   (x-a.x)*a.dx+(z-a.z)*a.dz<-.15)return {exit:true}
  let distance=res.distance,choice={route,d:res.d}
  if(distance<route.width(res.d)-r-.076&&(distance<.47||route.link&&res.d>.22))return choice
  for(const {d:link,route:other,at} of route.links){
   if(abs(res.d-link)>6.143)continue
   const h=other.contact(x,z,at)
   if(h.distance<distance&&h.distance<other.width(h.d)-r-.073){
    distance=h.distance;choice={route:other,d:h.d}
   }
  }
  if(distance<choice.route.width(choice.d)-r-.062)return choice
 }
 function start(x,z){
  for(const b of routes){
   if(!b.near(x,z,2.52))continue
   for(const a of b.exits){
    if(abs(x-a.x)>3.42||abs(z-a.z)>3.42)continue
    const along=(x-a.x)*a.dx+(z-a.z)*a.dz
    if(along<0||along>1.45||abs((x-a.x)*a.dz-(z-a.z)*a.dx)>a.w-.29)continue
    return {route:b,d:a.d===0?along:a.d-along}
   }
  }
 }
 g.deckWall=(x,z,r,b)=>{
  if(b?.trail)return !place(b.route,b.d,x,z,r)
  if(r<.44&&!b&&start(x,z))return false
  return oldWall(x,z,r,b)
 }
 g.walkLevel=p=>{
  const b=p.deck
  if(!b?.trail&&b)return oldStep(p)
  const q=b?place(b.route,b.d,p.x,p.z,.282):start(p.x,p.z)
  if(!q||q.exit){
   if(b)p.deck=null
   return oldStep(p)
  }
  if(!b)p.deck={trail:true,height(){return this.route.y(this.d)},contains:()=>true}
  Object.assign(p.deck,q)
 }
 g.walkY=p=>p.deck?.trail?p.deck.height():oldY(p)
 return g.trails=routes
}

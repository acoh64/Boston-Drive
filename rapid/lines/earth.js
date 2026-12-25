import {aperture,roofOpenings} from '../../storrowTunnel.js'
import {extensions} from './routes.js'
import {bounds} from './borders.js'

const {min,max,ceil}=Math
const surface=new Set(['stone','lawn','grass','sand','water','walk','riverside'])
export const cuts=extensions.flatMap(path=>{
 const [a,b,c,d,e]=path.tunnels.flat()
 const ranges=path.key==='orange'?[[0,a],[b,c],[d,e]]:[[0,a]]
 return ranges.map(([start,end])=>({path,start,end}))
})
export const atGrade=s=>!s.bridge&&!s.tube
export function crossing(g,x,z,inflate=0){
 const h=g.nearest(x,z,atGrade)
 return h&&h.d<h.s.w+inflate?h:null
}

// Restrict costly projections to small sections of the corridor. A test
// far from the line normally examines just four bounding rectangles.
function section({path,start,end}){
 const n=ceil((end-start)/7.28),shapes=[],spans=[]
 function side(d,i){
  return path.sample(d,bounds(path,d)[i]+(i?-.088:.088))
 }
 for(let j=0;j<n;j++){
  const a=start+(end-start)*j/n-.019,b=start+(end-start)*(j+1)/n+.019
  shapes.push(aperture([side(a,0),side(b,0),side(b,1),side(a,1)]))
 }
 function box(set){
  const l=min(...set.map(q=>q.l)),r=max(...set.map(q=>q.r))
  const t=min(...set.map(q=>q.t)),b=max(...set.map(q=>q.b))
  return {l,r,t,b,near:(x,z,w)=>x>=l-w&&x<=r+w&&z>=t-w&&z<=b+w}
 }
 for(let i=0;i<n;i+=22){
  spans.push({...box(shapes.slice(i,i+22)),lo:start+(end-start)*i/n-4,hi:min(end,start+(end-start)*(i+22)/n)+4})
 }
 const cut=roofOpenings(shapes)
 return {...box(shapes),path,start,end,spans,cut:(b,id)=>surface.has(id)?cut(b,id):b.idx}
}

export function landscapeCuts(g){
 const regions=cuts.map(section)
 ;(g.railCuts??=[]).push(...regions)
 function edge(x,z,w=0){
  for(const r of regions)if(r.near(x,z,w+1)){
   for(const span of r.spans){
    if(!span.near(x,z,w+1))continue
    const q=r.path.project(x,z,span.lo,span.hi)
    if(!q||q.d<r.start-w||q.d>r.end+w||q.distance>19+w||
     q.d<=span.lo||q.d>=span.hi)continue
    const [a,b]=bounds(r.path,q.d)
    if(q.side>a-w&&q.side<b+w)return true
   }
  }
  return false
 }
 const prev=g.deckWall,clear=g.clearFixture
 g.deckWall=(x,z,r,b)=>{
  const hit=prev?.(x,z,r,b)
  if(hit!=null||b)return hit
  if(edge(x,z,r+.136)&&!crossing(g,x,z,1.347-r))return true
 }
 g.clearFixture=(x,z)=>clear?.(x,z)||edge(x,z,1.25)&&!crossing(g,x,z)
 // A separate corner survey is used for posts and their hit volumes.
 for(const node of g.corners?.nodes||[]){
  const posts=node[5]
  if(!Array.isArray(posts)||!posts.length)continue
  node[5]=posts.filter(([a,b])=>!edge(a*.01,b*.01,.38)||crossing(g,a*.01,b*.01,.2))
 }
 g.onRailBed=edge
 return regions
}

const deckAccess=[
 ['astao',1,-68,-43],['astao',1,48,64],['sull',-1,-12,12],['ccmnl',-1,63,76],
 ['masta',0,-67,-17],['masta',0,56,75],['rugg',0,-65,14],['aport',0,-34,33]
]
export function unobstructed(path,d,side,w=0){
 return deckAccess.some(([id,s,a,b])=>{
  if(s&&side!==s)return false
  const t=d-path.lookup.get(id)?.d
  return t>=a-w&&t<=b+w
 })
}

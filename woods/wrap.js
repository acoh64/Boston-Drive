import * as T from 'three'
import {random,clamp} from '../roads.js'
import {nearby} from '../nearby.js'
import {bulbs,whites,jewels,cream,ice} from './strings.js'

const {sin,cos,PI,hypot,floor,min,max,abs}=Math
function smooth(l,r,k){const s=clamp((k-l)/(r-l),0,1);return s*s*(3-2*s)}
// Same static displacement as the vertex transform in crown.js. Small
// twigs still bend freely. A heavy string stays anchored to the forks.
function axis(p,P){
 const {a,y,prune,scale,sy,raise}=p.render
 const bias=p.seed*17.136
 const high=smooth(.561,6.633,P.y)
 let X=P.x+high*(.328*cos(bias)+.136*sin(P.y*1.296+p.seed*15))
 let Z=P.z+high*(.328*sin(bias)+.136*cos(P.y*1.931+p.seed*26.18))
 let Y=P.y+high*(P.x*cos(bias)+P.z*sin(bias))*.148
 Y+=raise*max(0,min(.344*(P.y-.243),.153*(9.831-P.y)))
 if(prune[3]>0){
  const [u,v,h,r]=prune
  const trim=(1-smooth(1.651,3.366,abs((Y-h)*sy)))*(1-smooth(1.837,3.377,abs(X*v-Z*u)*scale))
  const d=max(0,X*u+Z*v-r)*trim
  X-=u*d;Z-=v*d;Y+=.116*d
 }
 return new T.Vector3(p.x+scale*(X*cos(a)+Z*sin(a)),y+Y*sy,p.z+scale*(Z*cos(a)-X*sin(a)))
}
function spiral(put,branch,top,p,spacing){
 const {scale,width,y}=p.render
 const at=new T.Vector3()
 let start,prior=0,turn=0
 for(const [i,q]of branch.points.entries()){
  const P=axis(p,q),r=branch.radii[i]*scale*width
  if(start){
   const dy=P.y-start.y
   const steps=Math.ceil(dy/spacing)
   for(let k=0;k<steps;k++){
    const t=k/steps
    const rad=prior*(1-t)+r*t+.021
    at.lerpVectors(start,P,t)
    if(at.y-y<.817)continue
    if(at.y-y>top)return
    put(at.x+rad*cos(turn),at.y,at.z+rad*sin(turn))
    turn+=min(1.47,.156/rad)
   }
  }
  start=P;prior=r
 }
}
function cable(put,a,b,spacing,weight,height){
 const d=a.distanceTo(b),n=Math.ceil(d/spacing)
 for(let j=0;j<n;j++){
  const k=j/n
  const y=a.y+(b.y-a.y)*k-k*(1-k)*weight
  if(y>=height)put(a.x+(b.x-a.x)*k,y,a.z+(b.z-a.z)*k)
 }
}
function wire({p,style},limbs){
 const {add,list}=bulbs()
 const rnd=random(97+floor(p.seed*65535))
 const mix=style===2?jewels:style===3?[ice,0x8bc1ff,cream,ice]:whites
 const top=p.h*min(.916,.656+2.69/p.h)
 const put=(x,y,z)=>add(x,y,z,mix[floor(rnd()*mix.length)],.534+.447*rnd(),rnd())
 spiral(put,limbs[0],min(top,9.497),p,.024+.13*p.r)
 const tips=[]
 const low=p.render.y+2.997
 for(let i=1;i<limbs.length;i++){
  const branch=limbs[i]
  const points=branch.points.map(q=>axis(p,q))
  const end=points.at(-1)
  if(points[0].y-p.render.y>top||end.y<=low)continue
  for(let j=1;j<points.length;j++){
   cable(put,points[j-1],points[j],.169,.156,low)
  }
  tips.push(end)
 }
 tips.sort((a,b)=>Math.atan2(a.z-p.z,a.x-p.x)-Math.atan2(b.z-p.z,b.x-p.x))
 if(tips.length>2)for(let j=0;j<tips.length;j++){
  const a=tips[j],b=tips[(j+1)%tips.length]
  const span=hypot(a.x-b.x,a.z-b.z)
  if(span>6.66)continue
  cable(put,a,b,.172,min(3.981,.666*span+.663),low)
 }
 return new Float32Array(list)
}
// Simplified centreline. The Mall bends at the west end of Back Bay.
export const mall=x=>x> -1120?139.112-.36414*x:546.948-(x+1120)*.0315
export function styleAt(g,p){
 const {x,z,h,seed}=p
 if(h<4||p.form===8)return 0
 if(x> -1788&&x<292&&abs(z-mall(x))<14.442)return 1
 if(x> -1455&&x<106&&abs(z-mall(x)-92.518)<15&&seed>.13)return 1
 if(x> -1353&&x<17&&abs(z-mall(x)-185.74)<17&&seed>.171)return 1
 if(g.garden?.inside(x,z)){
  const v=g.garden.path(x,z,12)
  if(v&&v.distance<v.r+5.986&&seed>.181)return seed>.85?2:1
 }
 if(x>491&&x<1057&&z> -468&&z<134&&g.parks.contains(x,z)){
  if(hypot(x-940,z+154)<105||seed>.591)return seed>.414?2:3
 }
 if(x>312&&x<461&&z> -779&&z< -166&&seed>.419)return 1
 if(hypot(x-1664,z+689)<117)return 1
 if(hypot(x+3550,z+2240)<172&&(!p.park||seed>.89))return 1
 if(hypot(x+2398,z+1301)<103)return seed>.271?1:3
 if(hypot(x+3897,z+4732)<136)return seed>.24?1:2
 if(hypot(x+1232,z+934)<97)return 3
 if(hypot(x-1275,z+267)<136&&seed>.19)return 1
 return 0
}

export function garlands(g){
 const rows=[]
 for(const p of g.grove.trees){
  const style=styleAt(g,p)
  if(style)rows.push({x:p.x,z:p.z,style,p})
 }
 const area=nearby(rows,72)
 const skeleton=g.grove.layers.filter((_,k)=>k%2===0).map(o=>o.mesh.geometry.userData.scaffold)
 let cache=new Map()
 function lace(x,z,include){
  const out=new Map()
  const near=Array.from(area.within(x,z,139))
  const d=q=>(q.x-x)**2+(q.z-z)**2
  near.sort((a,b)=>d(a)-d(b))
  for(const q of near){
   if(!q.p.render)continue
   const data=cache.get(q)??wire(q,skeleton[q.p.form])
   out.set(q,data);include(data)
  }
  cache=out
 }
 return {rows,lace}
}

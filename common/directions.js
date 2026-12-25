import {footways} from './survey.js'
import {distance} from '../walkSpace.js'

// Reuse surveyed junctions, with no transfer across the streets that
// frame the Common. Resolve this graph only on the first park walk.
const plans=new WeakMap()
function graph(g){
 const ids=new Map(),paths=[]
 function index(p){
  const key=p.join(',')
  if(ids.has(key))return ids.get(key)
  const n={x:p[0],z:p[1],edges:[]}
  ids.set(key,n)
  return n
 }
 for(const [,,points] of footways){
  let a=index(points[0])
  for(const p of points.slice(1)){
   const b=index(p)
   if(a===b)continue
   const d=distance(a,b),edge={a,b,d}
   a.edges.push(edge);b.edges.push(edge);paths.push(edge)
   a=b
  }
 }
 // Only static obstacles are cached. People and vehicles still get
 // normal collision checks on each step, including manual detours.
 function clear(a,b){
  const count=Math.max(1,Math.ceil(distance(a,b)/.34))
  for(let i=0;i<=count;i++){
   const x=a.x+(b.x-a.x)*i/count,z=a.z+(b.z-a.z)*i/count
   if(g.onRoad(x,z,.31)||g.water.contains(x,z)||g.collides(x,z,.375,null)||g.streetProps?.blocks(x,z,.36))return false
  }
  return true
 }
 function accessible(edge){return edge.pass??=clear(edge.a,edge.b)}
 // Join mid-block as well as at junctions. Penalize the short walk
 // across grass to keep the guide on a paved path whenever possible.
 function joins(p){
  const list=[]
  for(const edge of paths){
   const {a,b,d}=edge,u=b.x-a.x,v=b.z-a.z
   const t=Math.max(0,Math.min(1,((p.x-a.x)*u+(p.z-a.z)*v)/(d*d)))
   const mid={x:a.x+t*u,z:a.z+t*v},gap=distance(p,mid)
   if(gap<30)list.push({edge,mid,gap})
  }
  list.sort((a,b)=>a.gap-b.gap)
  const out=[]
  for(const link of list){
   if(out.length>5||(out.length&&link.gap>out[0].gap+5))break
   if(accessible(link.edge)&&clear(p,link.mid))out.push(link)
  }
  return out
 }
 return {joins,accessible}
}

export const atViewpoint=(from,to)=>!!from&&!!to&&distance(from,to)<2

export function parkRoute(g,from,to){
 if(!g.common||!from||!to||!g.common.inside(from.x,from.z)||!g.common.inside(to.x,to.z)||atViewpoint(from,to))return
 if(!plans.has(g))plans.set(g,graph(g))
 const {joins,accessible}=plans.get(g)
 const start=joins(from),finish=joins(to)
 if(!start.length||!finish.length)return
 const open=new Set(),cost=new Map(),back=new Map(),ends=new Map()
 function relax(node,d,prev){
  if(d>=(cost.get(node)??Infinity))return
  cost.set(node,d);back.set(node,prev);open.add(node)
 }
 for(const l of start){
  for(const n of [l.edge.a,l.edge.b])relax(n,l.gap*2+distance(n,l.mid),l.mid)
  for(const r of finish)if(l.edge===r.edge)
   relax(to,2*(l.gap+r.gap)+distance(l.mid,r.mid),{...r.mid,prev:l.mid})
 }
 for(const {edge,mid,gap} of finish){
  for(const n of [edge.a,edge.b]){
   const d=gap*2+distance(n,mid)
   if(!ends.has(n)||d<ends.get(n).d)ends.set(n,{d,mid})
  }
 }
 while(open.size){
  let node,best=Infinity
  for(const n of open){
   const next=cost.get(n)+distance(n,to)
   if(next<best){best=next;node=n}
  }
  if(node===to)break
  open.delete(node)
  const d=cost.get(node)
  if(ends.has(node)){
   const end=ends.get(node)
   relax(to,d+end.d,{...end.mid,prev:node})
  }
  for(const e of node.edges){
   const next=e.a===node?e.b:e.a
   if(d+e.d<(cost.get(next)??Infinity)&&accessible(e))relax(next,d+e.d,node)
  }
 }
 if(!back.has(to))return
 const chain=[]
 for(let n=to;n;n=back.get(n)||n.prev)chain.push({x:n.x,z:n.z})
 const points=[{x:from.x,z:from.z}]
 let metres=0
 for(const n of chain.reverse()){
  const d=distance(points.at(-1),n)
  if(d>.01){points.push(n);metres+=d}
 }
 return {points,metres,crossings:[],goal:to}
}

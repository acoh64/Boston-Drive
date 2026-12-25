// Central Square. Metre offsets along Mass Ave (positive toward Boston).
// Footprints from Cambridge GIS and MBTA existing-conditions plan. Keep
// walkable space through the covered stops and under both escalator porches.
import {aperture,roofOpenings} from '../storrowTunnel.js'
export const mass=[-2386.5,-1287.8,.67646]
const c=Math.cos(mass[2]),s=Math.sin(mass[2])
const xy=(x,z)=>[mass[0]+x*c-z*s,mass[1]+z*c+x*s]
const box=(x,z,l,r,t,b)=>[xy(x+l,z+t),xy(x+r,z+t),xy(x+r,z+b),xy(x+l,z+b)]
// X, Z, half length, rail centre, open end, west-of-Prospect sign
export const stairs=[
 [117.51,13.64,2.128,.779,1],[117.49,-9.56,2.23,.844,1],
 [56.16,11.34,6.97,.931,0],[18.97,-9.59,2.125,.907,-1],
 [-24.05,11.74,3.846,1.075,-1,true],[-23.72,-10.06,3.871,1.119,-1,true]
]
// Orient the ascending end toward positive local X. The shelter survey
// includes the curved eaves around the two single-column supports.
export const escalators=[
 [85184,32.56,-10.29,1,6.123],[85881,39.62,10.91,-1,4.443]
]
export const lifts=[[47.83,-10.11,false],[73,11.156,true]]
export const shelters=[[86073,60.412,-10.513,1,7.714],[85515,128.65,12.58,-1,12.61]]
export const coveredStops=new Set([981381484,11951116477])
export function stationLots(data,blocks){
 if(!blocks.length)return
 const ids=new Set([...escalators,...shelters].map(a=>a[0]))
 for(const b of blocks){
  if(!b.rows.some(r=>ids.has(r.id)))continue
  b.rows=b.rows.filter(r=>{
   if(!ids.has(r.id))return true
   b.nv-=r.nv;b.facets-=r.nf
   return false
  })
 }
 for(const [id,x,z,u,d] of escalators){
  const a=(-d-.342)*u,b=(d-1.761)*u
  data.buildings[id].footprints=[box(x,z,Math.min(a,b),Math.max(a,b),-1.189,1.189)]
 }
 for(const [id] of shelters)data.buildings[id].footprints=[]
 // The building identity belongs to one structure. Supplemental collision
 // shapes go in their own layer, leaving the numbered survey intact.
 const entries=data.portals??=[]
 for(const [x,z,d,w] of stairs)entries.push(box(x,z,-d,d,-w-.07,w+.07))
 for(const [x,z] of lifts)entries.push(box(x,z,-1.689,1.689,-1.275,1.275))
}
export function reserveStation(g,detail){
 const cuts=g.portals??=[]
 function cut(p){
  const q=aperture(p.map(([x,z])=>({x,z})))
  cuts.push(q)
  ;(g.foundations??=[]).push({...q,cut:roofOpenings([q])})
 }
 for(const [x,z,d,w] of stairs)cut(box(x,z,-d+.104,d-.104,-w+.018,w-.018))
 for(const [,x,z,u,d] of escalators)cut(box(x,z,-d+1.211,d-1.211,-.974,.974))
 if(detail){
  detail.subway=detail.subway.filter(([x,z])=>Math.abs(x-mass[0])>145||Math.abs(z-mass[1])>115)
  // Closed ring of temporary work fencing around the inbound elevator.
  const [X,Z]=xy(68.12,14.56)
  detail.fences=detail.fences.filter(a=>a.length!==13||Math.hypot(a[1]-X,a[2]-Z)>.12)
 }
}

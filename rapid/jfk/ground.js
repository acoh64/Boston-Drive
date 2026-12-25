import {linear} from '../../decks.js'
import {aperture,roofOpenings} from '../../storrowTunnel.js'
import {redPath as path,columbia} from '../red.js'
const {min,max,ceil}=Math

export const boundary=14555
// The west wall follows the Ashmont track through the turnout. The
// east wall widens to take two additional running tracks and Old Colony.
const east=[[columbia,-4.61],[13660,-5.93],[13700,-7.85],[13764,-12.23],[13823,-16.91],
 [13891,-23.49],[13978,-30.31],[14025,-31.82],[14070,-30.63],[14137,-27.54],
 [14204,-27.77],[14229,-28.94],[14282,-29.16],[14390,-29.16],[14555,-24.66]]
export const left=d=>linear(east,d)
export const right=d=>path.offset(d,1)+2.36+min(.356,max(0,d-columbia)*.063)
export const stopD=14326.6
export function point(d,l,y){
 const p=path.sample(d,l)
 return [p.x,y,p.z]
}
export function along(B,d,l=0,y=0,dir=1){
 const p=path.sample(d,l)
 return B.frame(p.x,p.z,p.dx*dir,p.dz*dir,y)
}
export function across(B,d,l=0,y=0,dir=1){
 const p=path.sample(d,l)
 return B.frame(p.x,p.z,p.dz*dir,-p.dx*dir,y)
}
export function cutJFK(g){
 const cuts=[],count=ceil((boundary-columbia)/10)
 for(let i=0;i<count;i++){
  const a=columbia+(boundary-columbia)*i/count-.015,b=columbia+(boundary-columbia)*(i+1)/count+.015
  const wall=(d,edge,s)=>path.sample(d,edge(d)+s*.087)
  const p=[wall(a,left,1),wall(b,left,1),wall(b,right,-1),wall(a,right,-1)]
  const shape=aperture(p)
  cuts.push(shape)
 }
 ;(g.railCuts??=[]).push({l:min(...cuts.map(s=>s.l)),r:max(...cuts.map(s=>s.r)),
  t:min(...cuts.map(s=>s.t)),b:max(...cuts.map(s=>s.b)),cut:roofOpenings(cuts)})
 const barrier=g.deckWall
 const projection=(x,z)=>x>=1506&&x<=1907&&z>=3098&&z<=3946&&path.project(x,z,columbia-4,boundary+3)
 g.deckWall=(x,z,r,b)=>{
  // An elevated ramp has priority even where its map footprint crosses
  // the fenced right-of-way. Pedestrians at ground level stay outside.
  const hit=barrier?.(x,z,r,b)
  if(hit!=null||b)return hit
  const a=projection(x,z)
  if(a&&a.d>=columbia-r&&a.side<right(a.d)+r+.112&&a.side>left(a.d)-r-.112)return true
 }
 const prev=g.clearFixture
 g.clearFixture=(x,z)=>{
  if(prev?.(x,z))return true
  if(x>1818&&x<1946&&z>3623&&z<3797)return true
  const a=projection(x,z)
  return !!(a&&a.d>=columbia-3&&a.side<right(a.d)+1.1&&a.side>left(a.d)-1.1)
 }
}

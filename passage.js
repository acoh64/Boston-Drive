import {planArtery,split} from './artery.js'
import {course} from './course.js'
import {clamp} from './roads.js'

// Drive under the city without creating shortcuts at projected crossings.
// Each surface mouth overlaps its own enclosed deck for 24 m. Change level
// only with the entire chase camera inside the overlapping part of the tube.
export function passages(g){
 const doors=[]
 planArtery(g)
 for(const tube of g.tubes){
  tube.track??=course(tube.road.p)
  const L=tube.length
  for(const side of tube.main?[-1]:[1,-1]){
   const p=tube.track.sample(side===1?0:L)
   doors.push({...p,dx:p.dx*side,dz:p.dz*side,side,tube,w:tube.w,approach:tube.id?0:side===-1&&p.x<3000?12:25})
  }
  tube.level??=d=>-36-33*Math.sin(Math.PI*clamp(d/L,0,1))**2
  tube.height=(x,z)=>{
   const h=g.underground(x,z,tube)
   return h?tube.level(h.s.offset+h.t):tube.level(0)
  }
 }
 function choose(tube){
  if(g.under===tube)return
  g.under=tube
  g.driveHeight=tube?.height||g.height
  g.deckChange?.(tube)
 }
 function step(p){
  if(g.under){
   if(g.under.id){
    const next=split(g.under,p.x,p.z)
    if(next){choose(next);return}
   }
   const h=g.underground(p.x,p.z,g.under)
   if(!h){choose(null);return}
   const d=h.s.offset+h.t
   const back=g.under.id?6:10
   if(d<back&&!g.under.main||d>g.under.length-back)choose(null)
   return
  }
  for(const gate of doors){
   const X=p.x-gate.x,Z=p.z-gate.z
   if(Math.abs(X)>24||Math.abs(Z)>24)continue
   const d=X*gate.dx+Z*gate.dz
   if(gate.w){
    if(d>8.5&&d<12.2&&Math.abs(Z*gate.dx-X*gate.dz)<gate.w-.68){choose(gate.tube);return}
    continue
   }
   if(d>13&&d<18&&Math.abs(Z*gate.dx-X*gate.dz)<4.42){choose(gate.tube);return}
  }
 }
 g.clearFixture=(x,z)=>x>4080&&x<4950&&z>-1850&&z< -675||
  doors.some(p=>Math.abs(p.x-x)<22&&Math.abs(p.z-z)<22)
 g.portalWall=(x,z,r)=>{
  for(const gate of doors){
   const X=x-gate.x,Z=z-gate.z
   if(Math.abs(X)>30||Math.abs(Z)>30)continue
   const d=X*gate.dx+Z*gate.dz
   if(d< -gate.approach-r||d>23+r)continue
   const l=Math.abs(Z*gate.dx-X*gate.dz)
   if(gate.w){
    if(l>gate.w+1.11+r||d>14+r)continue
    if(l>gate.w-r||d>12.63)return true
    continue
   }
   if(d<-r){
    if(Math.abs(l-5.91-.073*d)<r+.18)return true
    continue
   }
   if(l>6.21+r)continue
   if(l>4.95-r||d>19)return true
  }
  return false
 }
 g.driveHeight=g.height
 g.driveLevel=step
 return {step,choose,doors}
}

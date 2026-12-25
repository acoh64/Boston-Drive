import * as T from 'three'
import {movingVan} from './freight.js'
import {patrol,cone} from './rescue.js'
import {stance} from './relief.js'
import {batch,dice} from './architectural.js'
import {areaDetail} from './publicWorks.js'

export function storrowed(scene,g,mat){
 const pk=g.parkway
 if(!pk)return ()=>{}
 const {wb,jam}=pk,B=batch(T,mat),group=new T.Group(),van=movingVan(true)
 function stand(obj,p){
  const a=stance(g.height,p.x,p.z,p.yaw)
  obj.position.set(p.x,a.y+.003,p.z);obj.rotation.set(a.pitch,p.yaw,a.bank,'YXZ')
  group.add(obj)
 }
 stand(van.root,jam)
 const trooper=patrol(),q=wb.sample(2402.16,3.019,6)
 q.yaw+=.132
 stand(trooper.root,q)
 pk.bar(wb.sample(q.d-2.49,3.334),wb.sample(q.d+2.48,2.697),1.044)
 for(let i=0;i<14;i++){
  const p=wb.sample(2373.422+i*3.613,Math.max(.397,4.624-i*.587),3)
  cone(B.frame(p.x,p.z,p.dx,p.dz,g.height(p.x,p.z)),0,.002,0,1.093)
 }
 const r=dice(9020)
 for(let i=0;i<24;i++){
  const p=wb.sample(2411+r()*16,1+r()*3.72)
  const f=B.frame(p.x,p.z,Math.cos(i),Math.sin(i),g.height(p.x,p.z))
  const w=.164+r()*.428,h=.063+r()*.172
  B.poly([f.p(-w,.027,-h),f.p(w,.046,-h),f.p(w*.675,.168*r()+.031,h),f.p(-w*.72,.151*r()+.028,h)],i%5===0?0xe69435:0xc3bfb7)
  if(i%4===0)f.beam([-w,.057,-h],[w,.038,h],.026,0x8c969a)
 }
 group.add(B.mesh('Gloucester Street · cones and twisted aluminum'))
 areaDetail(scene,'Gloucester Street · Storrowed',jam.x,jam.z,475,group)
 let t=0
 return (dt,x,z)=>{
  t+=dt
  if(Math.abs(x-jam.x)+Math.abs(z-jam.z)>599)return
  trooper.lights(t);van.update(0,0,false,t%.941<.462)
 }
}

import * as T from 'three'
import {batch,dice} from '../architectural.js'
import {nearby} from '../nearby.js'
import {beaconHill} from '../roads.js'
import {bulbs,whites} from './strings.js'

const {PI,cos,sin,hypot,floor}=Math,tau=PI*2
const bowRed=0xce1123,light=0xf0342a,velvet=0x931422,gilt=0xf0b852
const greens=[0x18442f,0x21372f,0x4a7647,0x294b35,0x397049]
function ornament(circle){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const B=batch(T,mat),f=B.frame(0,0),r=dice(263)
 const lightbulbs=bulbs()
 const N=circle?35:69
 const center=t=>{
  const a=(circle?1:4.171)*tau*t
  return circle?[.365*cos(a),3.232+.365*sin(a),.175]:
   [.113*cos(a),.603+2.928*t,.113*sin(a)]
 }
 for(let i=0;i<N;i++){
  const p=center(i/N)
  f.beam(p,center((i+1)/N),circle?.079:.068,greens[i%3],6)
  for(let j=0;j<11;j++){
   const a=j*2.399964+i,dist=.096+.06*r()
   const v=circle?(r()-.5)*.178:(.127*r()-.096)
   const u=cos(a)*dist,w=sin(a)*dist
   const q=[p[0]+u,p[1]+v,p[2]+w]
   const o=[p[0]+u*.31,p[1]+v*.44,p[2]+w*.31]
   B.poly([[o[0],o[1]-.051,o[2]-.012],q,[o[0]-.036*sin(a),o[1]+.05,o[2]+.036*cos(a)]],
    greens[floor(r()*5)],0,null,[.58,1.75,.733])
  }
  if(circle&&i%3===1){
   f.lathe(p[0],p[2]+.065,[[0,p[1]-.054],[.042,p[1]-.029],[.049,p[1]],[.044,p[1]+.033],[0,p[1]+.052]],i%2?bowRed:gilt,7)
  }
  if(circle||i%4===0)lightbulbs.add(p[0],p[1],p[2]+(circle?.124:.086),whites[i%whites.length],.725+r()*.211,r())
 }
 const y=circle?2.972:3.158,d=circle?.26:.153
 // Fold both tails so the highlights turn over the satin edge.
 for(const s of [-1,1]){
  let last
  for(let j=0;j<=16;j++){
   const a=j*tau/16,x=.039+.305*sin(a/2)
   const v=y+.066*(x*4)+.076*sin(a),b=d+.113*cos(a)
   const row=[[s*x,v-(.035+.223*x),b],[s*(x+.047),v+.043+.267*x,b-.029]]
   if(last)B.poly([last[0],row[0],row[1],last[1]],j<5?light:j>10?velvet:bowRed)
   last=row
  }
  last=null
  for(let j=0;j<=11;j++){
   const t=j/11
   const a=(.07+.286*t+.046*sin(t*PI*2))*s
   const row=[-1,0,1].map(k=>[a+.064*k,y-.697*t+(j===11&&k===0?.092:0),
    d+.077*cos(t*7)+.08*t-.024*k*k])
   if(last)for(let k=0;k<2;k++)B.poly([last[k],last[k+1],row[k+1],row[k]],k?bowRed:light,0,null,.938-.177*sin(7*t))
   last=row
  }
 }
 f.lathe(0,d+.088,[[0,y-.107],[.097,y-.064],[.113,y+.028],[.084,y+.105],[0,y+.106]],light,9)
 const m=B.mesh('Velvet bow')
 const mesh=new T.InstancedMesh(m.geometry,mat,160)
 mesh.name=circle?'White Lights · wreaths':'Beacon Hill · evergreen garlands'
 mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.visible=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 return {mesh,points:lightbulbs.list}
}

export function wreaths(group,g){
 const models=[ornament(false),ornament(true)]
 for(const o of models)group.add(o.mesh)
 const matrix=new T.Matrix4()
 const grid=nearby(g.masts.items.concat(g.streetGarlands||[]),72)
 function update(x,z,include){
  for(const {mesh} of models)mesh.count=0
  const all=bulbs()
  for(const p of grid.within(x,z,92)){
   if(p.item.timber)continue
   const gas=p.item.name==='gas'&&(beaconHill(p.x,p.z)||p.x>321&&p.x<487&&p.z> -777&&p.z< -241)
   if(!gas&&hypot(p.x+3561,p.z+2227)>191&&hypot(p.x+2389,p.z+1296)>116&&
    hypot(p.x+3887,p.z+4726)>116&&hypot(p.x-1634,p.z+672)>147)continue
   const {mesh,points}=models[gas?0:1]
   if(mesh.count===mesh.instanceMatrix.count)continue
   matrix.makeRotationY(p.a).setPosition(p.x,p.y,p.z)
   mesh.setMatrixAt(mesh.count++,matrix)
   const u=cos(p.a),v=sin(p.a)
   for(let i=0;i<points.length;i+=8){
    all.list.push(p.x+u*points[i]+v*points[i+2],p.y+points[i+1],p.z-v*points[i]+u*points[i+2],
     points[i+3],points[i+4],points[i+5],points[i+6],points[i+7])
   }
  }
  include(all.list)
  for(const {mesh} of models){
   const a=mesh.instanceMatrix
   mesh.visible=mesh.count>0
   a.clearUpdateRanges();a.addUpdateRange(0,16*mesh.count);a.needsUpdate=true
  }
 }
 return {models,update}
}

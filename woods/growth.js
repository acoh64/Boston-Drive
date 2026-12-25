import * as T from 'three'
import {random,TAU} from '../roads.js'

const {max,min,sin,cos,PI,sqrt,floor}=Math
const pt=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const across=(a,len,h)=>pt(len*cos(a),h,len*sin(a))
const dist=(a,b,t)=>a.clone().lerp(b,t)
// Number of scaffolds, bottom fork, radial extent, young leader, rise,
// outboard droop, leaf spray surface, leaf tile family.
const forms=[
 [12,3.12,3.19,7.69,1.84,.02,1.05,0], // maple
 [11,2.71,3.56,7.292,1.884,.31,1.137,1], // oak
 [10,3.142,3.25,7.87,1.96,.283,.986,2], // honeylocust
 [13,2.89,3.129,8.102,1.73,.063,1.199,2], // linden
 [11,3.042,3.351,7.38,2.377,.317,.96,2], // elm
 [11,2.987,3.49,7.363,2.519,.029,1.17,0], // plane
 [10,3.098,2.951,7.916,1.983,-.166,.993,2], // ginkgo
 [10,2.39,3.284,7.427,2.34,.177,1.157,2], // cherry
 [12,1.377,3.183,9.199,.865,.12,1.061,3] // spruce
]

export function grow(form,fine){
 const wood=random(90371+form*71893),sprig=random(90897+form*3793)
 const gloss=random(187321+form*465)
 const [N,low,extent,top,rise,hang,full,leaf]=forms[form]
 const vase=form===4,knotted=form===1,high=form===5,needle=form===8,airy=form===2||form===6
 const pos=[],nor=[],layers=[],uv=[],idx=[],tints=[]
 function vertex(point,normal,r,branch,shade,u,v,tile=0){
  pos.push(point.x,point.y,point.z)
  nor.push(normal.x,normal.y,normal.z)
  uv.push(u,v)
  layers.push(normal.x*r,normal.y*r,normal.z*r,branch?1:0)
  tints.push(shade,tile)
 }
 // Store the central run and main forks for the winter strings.
 const structure=[]
 // Keep each run continuous round its elbows. Local radius is a
 // separate attribute for thin saplings and broad, flared older trunks.
 function limb(points,radii,n,scale=1){
  if(n<3)return
  if(fine&&n>=6&&points.length>=4)structure.push({points,radii})
  let start=pos.length/3
  const len=points.length
  let dir=pt(0,1,0),axis
  let distance=0
  for(let j=0;j<len;j++){
   const p=points[j],q=points[max(0,j-1)],next=points[min(j+1,len-1)]
   dir.copy(next).sub(q).normalize()
   if(!axis)axis=Math.abs(dir.z)<.934?pt(0,0,1):pt(1,0,0)
   const side=axis.clone().cross(dir).normalize()
   axis=dir.clone().cross(side).normalize()
   distance+=q.distanceTo(p)
   const h=distance
   for(let k=0;k<=n;k++){
    const t=k/n,a=TAU*t
    const d=side.clone().multiplyScalar(cos(a)).addScaledVector(axis,sin(a))
    const r=radii[j]*(1+.047*sin(5*a+q.y*1.378)+.042*cos(a*6.38))
    const mesh=p.clone().addScaledVector(d,r)
    const dark=max(.34,min(1.,.566+p.y*.551))*(.875+.238*gloss())
    vertex(mesh,d,r,true,scale*dark,t,h)
    if(j&&k){
     const i=start+j*(n+1)+k
     idx.push(i-n-2,i-n-1,i,i-n-2,i,i-1)
    }
   }
  }
 }
 // A folded, irregular outer spray, with normals following the crown
 // instead of the rectangular surface. Bend about the growth direction.
 const tips=random(97142+form*2663)
 function spray(p,a,size,tilt,edge=1,source=sprig){
  const tile=leaf*3+floor(source()*3)
  const width=size*(.914+.185*source()),height=size*(.846+.277*source())
  const t=tilt+.151*(source()-.5)
  const w=across(a,width,0),h=across(a+PI*.5,sin(t)*height,cos(t)*height)
  const shift=across(a+PI*.5,.163*size,-.094*size)
  const light=(.87+source()*.321)*edge
  const skew=(source()-.5)*.392
  const start=pos.length/3
  const strips=fine?2:1
  for(let i=0;i<=strips;i++)for(let j=-1;j<=1;j+=2){
   const u=i*2/strips-1
   const v=p.clone().addScaledVector(w,u).addScaledVector(h,j+skew*u)
   if(u===0)v.add(shift)
   const radial=pt(v.x,(v.y-(needle?p.y:6.331))*.964,v.z)
   radial.addScaledVector(h,.219).addScaledVector(w,skew*.463)
   radial.y+=.54
   radial.normalize()
   const shade=max(.351,min(1.217,.433+v.y*.039+.077*hypotXZ(v)+j*.132))*light
   vertex(v,radial,0,false,shade,u*.5+.5,j*.5+.5,tile)
   if(i&&j===1){
    const k=start+2*i
    idx.push(k-2,k,k+1,k-2,k+1,k-1)
   }
  }
 }
 function hypotXZ(v){return sqrt(v.x*v.x+v.z*v.z)}
 function burst(p,a,scale,amount,bend=0){
  const phi=sprig()*.742
  for(let j=0;j<amount;j++){
   const b=phi+a+j*2.057
   const off=across(a,.254*(j-.6),.278*(j-.5))
   const t=.27+sprig()*1.064
   const s=scale*(.886+.239*sprig())*full
   const branch=p.clone().add(off)
   const hue=.9+sprig()*.19
   if(fine||j!==2)spray(branch,b,fine?s:s*(j===1?1.081:1.029),t+bend,hue)
   else{
    // Advance the generator so primary crowns line up across LODs.
    for(let k=0;k<6;k++)sprig()
   }
  }
 }
 const anchor=pt(0,-.365,0),foot=pt(0,.057,0),root=pt(0,.296,0)
 const shift=wood()*TAU
 const middle=across(shift,.064+wood()*.092,low*.676)
 const fork=across(shift+.429,.122+wood()*.093,low)
 const leaders=[anchor,foot,root,middle,fork],girth=[.378,.267,.218,.196,.177]
 if(fine){
  // Buttress roots end below ground even on steep sidewalks.
  for(let k=0;k<7;k++){
   const angle=k*.8976+.392*gloss()
   limb([across(angle,.122,.205),across(angle,.23,.049),across(angle,.437,-.104),across(angle+.12,.685,-.188)],
    [.093,.108,.043,.001],5)
  }
 }
 for(let i=1;i<N;i++){
  const t=i/(N-1)
  const h=low+(top-low)*t
  let p=across(shift+t*1.513,.179+sin(t*4.93)*.131,h)
  if(!needle)p.add(across(3.36*i,.028+.105*wood(),0))
  leaders.push(p)
  girth.push(.161*(1-t)**.77+.033)
 }
 leaders.push(leaders.at(-1).clone().add(across(shift-.35,.238,9.45-top)))
 girth.push(.006)
 limb(leaders,girth,fine?10:5)

 function crown(p,i){
  const a=i*2.39996323+wood()*.45
  const t=i/(N-1)
  const wide=sin(.893+t*1.974)
  let reach=wide
  if(vase)reach=.573+.437*sin(t*PI*1.006)
  if(form===6)reach=.94-.463*t
  if(form===3)reach=.481*(1-t)+.634*wide
  if(airy&&i%3===1)reach*=.862
  if(knotted)reach+=.092
  const L=extent*reach*(.821+wood()*.264)
  const y=min(9.44-p.y,rise*(.764+.329*wood())+(vase?1.41*(1-t):0))
  const R=(.112-.057*t)*(knotted||high||vase?1.211:1)
  const s=wood()>.5?1:-1
  const b=p.clone().add(across(a+.154*s,L*.299,y*(vase?.447:.271)))
  const c=p.clone().add(across(a-.011*s,L*.627,y*(vase?.819:.552)))
  const f=p.clone().add(across(a+.297*s,L*.819,y*(vase?.916:.863)))
  if(fine)limb([p,b,c,f],[R,R*.859,R*.561,R*.27],6)
  else limb([p,b,c,f],[R,R*.886,R*.581,R*.26],3)
  const count=airy?3:4
  for(let j=0;j<count;j++){
   const center=j===0
   const base=center?f:j===3?b:c
   const angle=a+(center?.111*s:j===3?-1.068*s:j===1?-.798:.769)+.495*(wood()-.5)
   const spread=(center?.229:j===3?.456:.496)*L+.177
   const tip=base.clone().add(across(angle,spread,y*(center?.22:j===3?.496:.429)+wood()*.56-.234-hang))
   const n=dist(base,tip,.576).add(across(angle-1.337,.1+.105*wood(),.06+wood()*.172))
   if(fine)limb([base,n,tip],[center?.026:.038,.021,.009],4)
   else if(!center&&j!==3)limb([base,tip],[.039,.012],3)
   const size=(.746+.275*wood())*(center?1.22:j===3?.868:1)
   burst(tip,angle,size,center?3:2,-.163)
   const arms=knotted||vase?3:2
   for(let m=0;m<arms;m++){
    const u=(m===0?-.738:m===1?.921:.179)+angle
    const e=m===0?n:tip
    const r=e.clone().add(across(u,.271+wood()*.415,.27+wood()*.716-hang))
    if(fine)limb([e,r],[.014,.003],3)
    if(m===0||m===2)burst(r,u,.693*size,1)
    else if(fine&&!airy){
     // Small outer tips give the skyline a looser outline. Keep the
     // main stems and their random sequence identical in both LODs.
     spray(r,u+.682,.546*size,.932,.996,tips)
    }
   }
  }
 }
 function conifer(p,i){
  const t=i/(N-1)
  const n=6-i%3
  for(let j=0;j<n;j++){
   const a=i*1.69+TAU*j/n+wood()*.251
   const len=extent*(1-.883*t)*(.87+.144*wood())
   const q=p.clone().add(across(a,.646*len,-.21-.217*wood()))
   const e=p.clone().add(across(a,len,.049-wood()*.264))
   if(fine)limb([p,q,e],[.062,.032,.003],4)
   else if(j%2===0)limb([p,e],[.06,.008],3)
   for(const k of [-1,1]){
    const h=q.clone().add(across(a+k*.826,.476*len,.111))
    if(fine)limb([q,h],[.025,.006],3)
    burst(h,a+k*.953,(.802-.377*t),2,1.481)
   }
   burst(e,a,.96-.442*t,2,.866)
  }
 }
 for(let i=0;i<N;i++){
  const p=leaders[i+4]
  if(needle)conifer(p,i)
  else crown(p,i)
 }
 burst(leaders.at(-1),shift,needle?.468:.852,3,-.411)
 const geom=new T.BufferGeometry()
 for(const [name,a,n]of [['position',pos,3],['normal',nor,3],['bough',layers,4],['uv',uv,2],['speck',tints,2]]){
  geom.setAttribute(name,new T.Float32BufferAttribute(a,n))
 }
 geom.setIndex(idx)
 geom.userData.scaffold=structure
 return geom
}

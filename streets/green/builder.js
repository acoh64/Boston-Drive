import * as T from 'three'
import {batch} from '../../architectural.js'
import {panelAtlas} from '../../panels.js'
import {areaDetail} from '../../publicWorks.js'
import {lamp} from '../../spans.js'

const {hypot,round}=Math
// Share the city's light response, glass and masonry. Small relief is
// separated from the skyline so a distant view still sees the silhouette.
export function builder(scene,g,data,mat,name,x,z,range=310){
 const B=batch(T,mat),trim=batch(T,mat),art=panelAtlas(1024,{pack:true})
 const detail=new T.Group(),body=new T.Group()
 const lot=id=>data.buildings[id].p
 // Chain tenants can have more than one location along a single line.
 // Match the street number where given and always stay in this block.
 const shop=(name,number)=>{
  const row=g.outlets.find(q=>q.opt.railStreet&&q.name===name&&
   (number===undefined||q.number===String(number))&&hypot(q.x-x,q.z-z)<range)
  if(!row)throw Error('No local frontage for '+name+' in '+x+', '+z)
  return row
 }
 const frame=({x,z,u,v,datum})=>B.frame(x,z,u,v,datum)
 function between([x,z],[X,Z],level){
  const w=hypot(X-x,Z-z),a=(x+X)/2,b=(z+Z)/2
  const args=[a,b,(X-x)/w,(Z-z)/w,level??g.height(a,b)]
  return {f:B.frame(...args),t:trim.frame(...args),w,args}
 }
 function face(id,i,j,y){
  const p=lot(id)
  return between(p[i],p[j],y)
 }
 function top(p,y,color){
  const q=p.map(([x,z])=>new T.Vector2(x,z))
  for(const r of T.ShapeUtils.triangulateShape(q,[])){
   B.poly(r.map(i=>[q[i].x,y,q[i].y]),color)
  }
 }
 function shell(id,level,rise,color,holes,roof=0x5c5750,finish=2){
  const p=lot(id)
  for(let i=0;i<p.length;i++){
   const {w,f}=between(p[i],p[(i+1)%p.length],level)
   const sill=holes(i)
   if(sill==null)continue
   f.panel(0,sill,0,w,rise-sill,color,finish)
   if(w>8&&sill<0)for(let j=0;j<round(w/3.7);j++){
    const a=w*((j+.5)/round(w/3.7)-.5)
    for(let y=1.25;y<rise-2;y+=3.69)f.panel(a,y,.047,1.28,1.92,0xe9e6db,8)
   }
  }
  top(p,level+rise,roof)
 }
 function light(f,a,h,d,amount=1,c=0xffdb98,y=0){
  lamp(scene,f.p(a,h,d),amount,c,f.p(a,y,d)[1])
 }
 function finish(){
  body.add(B.mesh(name+' | Street walls'))
  detail.add(trim.mesh(name+' | Trim'))
  art.finish(detail,name+' | Signs')
  areaDetail(scene,name+' | Skyline',x,z,Math.max(1040,range*3.4),body)
  areaDetail(scene,name,x,z,range,detail)
  return {body,detail}
 }
 return {B,trim,art,scene,g,body,detail,shop,frame,between,face,level:g.height,lot,top,shell,light,finish}
}

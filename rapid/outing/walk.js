import * as T from 'three'
import {trace,distanceLabel,follow,arrivalView} from './route.js'
import {distance} from '../../walkSpace.js'
import {atViewpoint} from '../../common/directions.js'
import {add,icon,label} from '../planner/widgets.js'

const {min,max,sin,cos,PI}=Math
const $=id=>document.getElementById(id)

// One small dynamic mesh, depth-tested against traffic and the sidewalk.
// A thin dark lower edge keeps the route readable on bright snow.
export function footmarks(scene,g){
 const limit=16,positions=new Float32Array(limit*36*3)
 const colors=new Float32Array(positions.length)
 const geometry=new T.BufferGeometry()
 const p=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage)
 const c=new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',p);geometry.setAttribute('color',c)
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.91,vertexColors:true,
  depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 const mesh=new T.Mesh(geometry,material)
 mesh.visible=false;mesh.frustumCulled=false;mesh.name='On foot · station to entrance';mesh.renderOrder=2
 const ink=new T.Color(0x103232),mint=new T.Color(0x61f5d6),gold=new T.Color(0xffcb52)
 const indices=[0,1,4,1,5,4,1,2,5,2,3,5]
 let i=0
 function chevron(at,y,scale,paint){
  const a=cos(at.yaw)*scale,b=sin(at.yaw)*scale
  const shape=[[-.24,.058],[0,-.12],[.24,.058],[.24,.146],[0,-.03],[-.24,.146]]
  for(const j of indices){
   const [x,z]=shape[j]
   p.setXYZ(i,at.x+x*a+z*b,y,at.z-x*b+z*a)
   c.setXYZ(i++,paint.r,paint.g,paint.b)
  }
 }
 function clear(){mesh.visible=false}
 function show(path,loc){
  if(loc.atDoor||loc.remaining<.96)return clear()
  if(!mesh.parent)scene.add(mesh)
  const end=min(path.length-.4,loc.s+29)
  i=0
  for(let d=Math.ceil((loc.s+1.67)/2.37)*2.37;d<end&&i+24<=p.count;d+=2.37){
   const at=path.sample(d),y=(g.walkY?.(at)??g.height(at.x,at.z))+.109
   const shade=path.crossings.some(q=>d>=q.s-.62&&d<q.limit)?gold:mint
   const size=min(1,(end-d)*.23+.17)
   chevron(at,y,size*1.22,ink);chevron(at,y+.008,size,shade)
  }
  p.needsUpdate=c.needsUpdate=true
  geometry.setDrawRange(0,i)
  mesh.visible=i>0
 }
 return {show,clear,mesh}
}

function draw(ctx,base,path,pos,yaw,progress){
 const goal=path.legs.at(-1).b,origin=path.legs[0].a
 ctx.fillStyle='#112536';ctx.fillRect(0,0,240,240)
 ctx.save()
 ctx.translate(120,142);ctx.rotate(yaw)
 const k=3.32
 ctx.scale(k,k);ctx.translate(-pos.x,-pos.z)
 base(ctx,pos.x,pos.z)
 ctx.lineCap='round';ctx.lineJoin='round'
 function circle(p,r,fill){
  ctx.beginPath();ctx.arc(p.x,p.z,r,0,PI*2);ctx.fillStyle=fill;ctx.fill()
 }
 function line(points,width,color){
  ctx.beginPath()
  ctx.moveTo(points[0].x,points[0].z)
  for(const p of points.slice(1))ctx.lineTo(p.x,p.z)
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
 }
 const ink='#0c2231'
 const left=path.sample(progress.s)
 const points=[left,...path.legs.filter(l=>l.s+l.d>progress.s).map(l=>l.b)]
 line([origin,...path.legs.map(l=>l.b)],1.15,'#b3d9e8bb')
 line(points,3.85,ink);line(points,2.02,'#6cf2d4')
 for(const c of path.crossings)if(c.limit>=progress.s)line([path.sample(max(c.s,progress.s)),path.sample(c.limit)],2,'#ffd462')
 circle(origin,3.12,ink);circle(origin,2.37,'#f6faff')
 circle(goal,4.23,ink);circle(goal,3.21,'#ffd259');circle(goal,1.38,ink)
 ctx.restore()
 ctx.fillStyle='white';ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.lineJoin='round'
 ctx.beginPath();ctx.moveTo(120,122);ctx.lineTo(134,156);ctx.lineTo(120,149);ctx.lineTo(106,156);ctx.closePath()
 ctx.stroke();ctx.fill()
}

export function walkingGuide(g,scene,walk,mini){
 const box=add($('walkPanel'),'aside','glass')
 box.id='footGuide';box.hidden=true;label(box,'Walking directions')
 const map=add(box,'canvas')
 map.width=map.height=240;map.setAttribute('aria-hidden','true')
 const panel=add(box,'div'),title=add(panel,'strong'),dist=add(panel,'small')
 const row=add(panel,'div'),arrow=add(row,'i')
 arrow.innerHTML='<svg aria-hidden="true"><use href="#way"/></svg>'
 const action=add(row,'b')
 action.setAttribute('role','status')
 const end=add(box,'button')
 icon(end,'close');label(end,'End walking directions')
 end.title='End walking directions';end.onclick=close
 let path,target,progress,last,marks,guide,message
 function close(){
  path=progress=target=guide=message=null
  marks?.clear();box.hidden=true
 }
 function start(place,route){
  close()
  target=place;path=trace(route);title.textContent=place.name
  const entry=g.activities?.find(a=>a.place?.id===target.place&&distance(a,route.goal)<a.r)
  const room=target.place==='pub'?{id:'pub'}:entry?.place
  const view=place.parkWalk
  const face=view?{x:view.x-10*sin(view.yaw),z:view.z-10*cos(view.yaw),pitch:view.pitch}:arrivalView(room,entry?.gate)
  guide=follow(path,face)
  last=-1e5;box.hidden=false
  marks??=footmarks(scene,g)
  step(0)
 }
 function step(now){
  if(!path)return
  const pos=walk.position
  if(!pos||walk.inside||walk.riding||g.transit?.rider?.active)return close()
  if(now-last<48&&now>=last)return
  last=now
  const door=path.legs.at(-1).b
  const near=target.parkWalk?atViewpoint(pos,target.parkWalk):distance(pos,door)<3.9&&walk.reaches(target.place)
  progress=path.directions(pos,walk.yaw,progress?.s,near)
  const {remaining,direction,atDoor}=progress
  // Walking beside the last segment can put its end ahead of your
  // projected position before the viewpoint itself is in reach.
  const symbol=target.parkWalk&&!atDoor&&progress.symbol==='door'?'ahead':progress.symbol
  if(progress.gap>96)return close()
  const detail=atDoor?(target.parkWalk?'At the viewpoint':'At the entrance'):distanceLabel(remaining)+'  ·  On foot'
  if(dist.textContent!==detail)dist.textContent=detail
  const hint=target.parkWalk&&atDoor?'E to look around':target.parkWalk&&remaining<15&&progress.gap<2.5?'Viewpoint ahead':atDoor?progress.action:message||progress.action
  if(action.textContent!==hint)action.textContent=hint
  if(box.dataset.action!==symbol)box.dataset.action=symbol
  arrow.style.transform='rotate('+direction.toFixed(3)+'rad)'
  if(!atDoor)draw(map.getContext('2d'),mini,path,pos,walk.yaw,progress)
  marks.show(path,progress)
 }
 function steer(p,held,manual){
  if(!guide)return
  const target=guide.steer(p,held,manual)
  message=target?.message
  if(guide.curb&&!held)message='Look both ways · Space to cross'
  return target
 }
 return {start,step,close,steer,get target(){return target},get progress(){return progress}}
}

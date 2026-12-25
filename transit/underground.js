import {commuterKit} from '../crowd/prints.js'
import {commuter} from '../crowd/jerseys.js'
import * as T from 'three'
import {batch} from '../architectural.js'
import {crowd} from '../crowd/render.js'
import {staticGeometry,releaseCanvas} from '../staticBuffers.js'
import {hallHalf,below} from './central.js'
import {exchange} from './exchange.js'
import {cabin} from './carriage.js'
import {hall} from './halls.js'
import {lining} from './lining.js'
import {tube} from './subwayTrack.js'

const {ceil,abs,max,min,sin,hypot}=Math
export function inventory(path){
 const parts=[]
 let start=path.extension?-37.56:966
 function between(end){
  const n=ceil((end-start)/169)
  for(let i=0;i<n;i++){
   const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n
   parts.push({a,b})
  }
  start=end
 }
 for(const stop of path.halls){
  const [id,,at]=stop
  between(at-hallHalf(id))
  const end=at+hallHalf(id)
  parts.push({a:start,b:end,stop})
  start=end
 }
 between(path.length)
 return parts
}

function discard(section){
 const geo=new Set(),materials=new Set()
 section.removeFromParent()
 section.traverse(child=>{
  if(!child.isMesh)return
  geo.add(child.geometry)
  if(!child.material.userData.lining)materials.add(child.material)
 })
 for(const g of geo)g.dispose()
 for(const m of materials){
  if(m.map?.isCanvasTexture)releaseCanvas(m.map.image)
  m.map?.dispose();m.dispose()
 }
}

// City materials sample a directional shadow atlas. On a direct link
// below ground that atlas may never be created. The station has its own
// fixtures, so the car paint and saloon glass use local lighting too.
function carPaint(cars){
 const local=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
  shininess:31,specular:0x424443})
 local.onBeforeCompile=s=>{
  s.vertexShader='attribute float finishId; varying float lampCode;\n'+s.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\n lampCode=finishId;')
  s.fragmentShader='varying float lampCode;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   if(lampCode>15.5&&lampCode<16.5)outgoingLight+=diffuseColor.rgb*2.76;
   if(mod(lampCode,16.)>7.5&&mod(lampCode,16.)<8.5){
    vec3 reflected=reflect(-normalize(vViewPosition),normal);
    float streak=pow(max(0.,1.-abs(reflected.y-.29)*5.),4.);
    outgoingLight=outgoingLight*vec3(.332,.417,.462)+vec3(.026,.042,.052)
     +vec3(.218,.214,.199)*streak*(.57+.43*cos(reflected.x*16.));
   }
   #include <opaque_fragment>
  `)
 }
 const rows=[]
 cars.traverse(mesh=>{
  if(!mesh.isMesh)return
  const m=mesh.material
  if(m.isMeshLambertMaterial)rows.push([mesh,m,local])
  else if(m.isMeshPhongMaterial)rows.push([mesh,m,m.clone()])
 })
 return room=>{for(const [mesh,day,sub] of rows)mesh.material=room?sub:day}
}

// All 11 halls are dormant while driving. Stream the nearest linings
// along the route instead of loading a whole second city at start-up.
export function underground(surface,g,cars){
 const portal=new T.Group(),setPaint=carPaint(cars)
 surface.add(portal)
 const {rail}=g,parts=new Map(rail.paths.map(p=>[p,inventory(p)]))
 const light={position:{value:new T.Vector3()},direction:{value:new T.Vector3()}}
 const stock=new Map(),world=new T.Scene(),track=new T.Group()
 world.background=new T.Color(0x070c10)
 world.fog=new T.Fog(0x080b10,73,239)
 const hemi=new T.HemisphereLight(0xfff9ed,0xac9893,1.463)
 const key=new T.DirectionalLight(0xf1f9ff,1.174)
 key.position.set(.28,.946,-.404)
 world.add(hemi,key)
 track.name='Central subway'
 const visible=[],boarders=exchange(),interior=cabin(g,portal,world)
 let draw,lastCap,bores,stations,counter=0
 function section(p,part){
  if(!bores){
   bores=lining(false,light);stations=lining(true,light)
   bores.userData.lining=stations.userData.lining=true
   draw=crowd(track,86,{name:'Subway passengers',kit:commuterKit,local:true})
  }
  const B=batch(T,part.stop?stations:bores),group=new T.Group()
  const chunk=part.stop?hall(B,p,part.stop,group,rail):{boards:[],people:[]}
  chunk.people.forEach(commuter)
  if(!part.stop)tube(B,p,part.a,part.b)
  const main=B.mesh('Green Line · '+(part.stop?.[1]||'tunnel'))
  main.castShadow=main.receiveShadow=false
  group.add(main)
  group.traverse(o=>{
   if(o.isMesh)staticGeometry(o.geometry)
  })
  track.add(group)
  return {group,...chunk}
 }
 function clear(){
  if(lastCap){lastCap.visible=true;lastCap=null}
  if(cars.parent!==surface){setPaint(false);surface.add(cars)}
  if(!track.parent)return
  track.removeFromParent()
  for(const {group} of stock.values())discard(group)
  stock.clear()
 }
 return (watch,cam)=>{
  const frame=watch?.tunnel
  interior(watch,below(frame))
  if(!frame){clear();return}
  const {path,d,dir}=frame,t=rail.clock,room=below(frame)
  const stage=room?world:surface
  if(cars.parent!==stage){setPaint(room);stage.add(cars)}
  const shell=room?world:portal
  if(track.parent!==shell)shell.add(track)
  const cap=path.south.cap
  if(lastCap&&lastCap!==cap)lastCap.visible=true
  if(cap)cap.visible=false
  lastCap=cap
  const unit=path.centre(d,dir)
  const at=watch.ride?rail.trains.find(t=>t.number===watch.number):rail.trains.find(t=>
   t.route===watch.route&&t.dir===watch.dir&&abs(t.d-watch.d)<86)
  const nose=at?at.distance+at.direction*22.578:d
  const lead=path.centre(nose,dir)
  const farther=path.centre(nose+dir*8,dir)
  light.position.value.set(lead.x,path.level(nose,dir)+(at?1.249:-154),lead.z)
  light.direction.value.set(farther.x-lead.x,path.level(nose+dir*8,dir)-path.level(nose,dir)-.285,
   farther.z-lead.z).normalize()
  visible.length=0
  let station=0
  counter++
  for(const part of parts.get(path)){
   const delta=max(0,part.a-d,d-part.b)
   if(delta>262)continue
   let chunk=stock.get(part)
   if(!chunk){
    chunk=section(path,part)
    stock.set(part,chunk)
   }
   chunk.tick=counter
   chunk.group.visible=true
   if(part.stop)station=max(station,min(1,(32-delta)/29))
   if(chunk.refresh==null||abs(t-chunk.refresh)>.262){
    for(const b of chunk.boards)b.refresh()
    chunk.refresh=t
   }
   if(!part.stop||delta>145)continue
   for(const p of chunk.people){
    const distance=hypot(p.x-cam.position.x,p.z-cam.position.z)
    if(distance>138)continue
    p.alpha=min(1,(138-distance)*.046)
    p.range=distance
    p.look=.437*sin(t*.571+p.phase)
    visible.push(p)
   }
  }
  for(const [part,chunk] of stock){
   if(chunk.tick===counter)continue
   chunk.group.visible=false
   if(stock.size>7||!parts.get(path).includes(part)||max(part.a-d,d-part.b)>472){
    discard(chunk.group)
    stock.delete(part)
   }
  }
  // A near portal can put the eye beyond the last section.
  boarders(rail,visible,cam.position.x,cam.position.z,true)
  draw?.(visible,g,t)
  hemi.intensity=.451+station*1.223
  key.intensity=.439+station*1.109
  key.position.set(unit.dz*.553,.745,-unit.dx*.553)
  return room?world:undefined
 }
}

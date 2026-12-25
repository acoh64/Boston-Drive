import * as T from 'three'
import {coachData} from './data.js'
import {silhouette} from './mask.js'
import {hardware} from './rig.js'
import {coachMaterial} from './finish.js'
import {townie} from '../townie.js'
import {viewProbe} from './probe.js'

const {min,max,sin,cos,abs,hypot}=Math
const names=['driver door','passenger door','left rear door','right rear door','liftgate']
const grips=[[-.873,.108],[.873,.108],[-.887,1.075],[.887,1.075],[0,2.321]]
export function handle(p,car){
 if(!p||!car)return -1
 const dx=p.x-car.x,dz=p.z-car.z,c=cos(car.yaw),s=sin(car.yaw)
 const x=dx*c-dz*s,z=dz*c+dx*s
 let best=-1,reach=1.644
 for(let i=0;i<5;i++){
  const [a,b]=grips[i]
  const d=hypot(x-a,z-b)
  if(d<reach){best=i;reach=d}
 }
 return best
}

// Test a point on the ground against the segment from hinge to latch.
// All positions are in car-local metres, even at negative map headings.
export function swing(x,z,car,pin,t){
 const dx=x-car.x,dz=z-car.z,c=cos(car.yaw),s=sin(car.yaw)
 const u=dx*c-dz*s-pin.x,v=dz*c+dx*s-pin.z
 const a=sin(t),b=cos(t)
 const d=min(pin.z>0?.93:1.021,max(0,u*a+v*b))
 return (u-a*d)**2+(v-b*d)**2
}
function driver(){
 const person=townie(T)
 const group=new T.Group()
 group.name='Sully at the wheel'
 person.root.position.set(-.426,.594,-.024)
 person.root.scale.setScalar(.894)
 group.add(person.root)
 const line=new T.CatmullRomCurve3([
  [-.778,1.258,.218],[-.687,1.188,.011],[-.601,1.158,-.137],[-.437,.982,-.183],[-.292,.831,-.171],
  [-.215,.727,-.101],[-.225,.68,.009],[-.328,.734,-.183],[-.562,.731,-.186],[-.721,.717,.019]
 ].map(q=>new T.Vector3(...q)))
 const sash=new T.TubeGeometry(line,29,.025,6,false)
 const fabric=new T.MeshStandardMaterial({color:0x514c44,roughness:.792})
 const belt=new T.Mesh(sash,fabric)
 const latch=new T.Mesh(new T.BoxGeometry(.052,.075,.046),new T.MeshStandardMaterial({color:0xa7291a}))
 latch.position.set(-.209,.682,.011)
 group.add(belt,latch)
 return {group,pose:person.sit}
}

export function exterior(scene,g,renderer,fx,car,lighting,toast){
 const {custom,plates,wheels}=car
 const probe=fx.supported?viewProbe(scene,renderer,car,fx,g.grove?.banks):null
 let loading,rig,motorist,meshes,dome=0
 const lamp=new T.Vector4()
 const signals={bcSignals:{value:lamp},bcSweep:{value:0},bcPowder:{value:0}}
 let settled=false
 function load(){
  if(loading)return
  loading=coachData().then(({rows,maps})=>{
   const body=new T.Group()
   body.name='Highlander • 2004'
   rig=hardware(plates.rear)
   motorist=driver()
   body.add(motorist.group)
   meshes=rows.map(({g:geo,glass,count,tail})=>{
    const panel=new T.Mesh(geo,coachMaterial(glass,maps,signals,rig))
    panel.name=glass?'Highlander • glass':'Highlander • paint, wheels and chassis'
    panel.receiveShadow=true
    if(glass)panel.renderOrder=1
    body.add(panel)
    return {geo,count,tail}
   })
   body.traverse(lighting.prepare)
   body.visible=false
   car.root.add(body)
   custom.rig=rig
   if(custom.heater)custom.heater.open=rig.panes
   custom.bodyDepth=silhouette(meshes[0],rig)
   custom.coach=body
  }).catch(error=>{loading=null;console.warn('Using compact body.',error)})
 }
 function reset(){rig?.reset()}
 function nearby(){
  return rig&&custom.active&&!g.transit?.riding&&(!g.walkY||!g.onFoot||abs(g.walkY(g.onFoot)-g.driveHeight(g.player.x,g.player.z))<2.25)?handle(g.onFoot,g.player):-1
 }
 function guide(){
  const i=nearby()
  return i<0?'':'X  '+(rig.target[i]?'Close ':'Open ')+names[i]+
   (i===4?'':'   ·   U  '+(rig.down[i]?'Raise':'Lower')+' window')
 }
 function windowToggle(i){
  if(!rig)return
  rig.down[i]=1-rig.down[i]
  const label=['driver','passenger','left rear','right rear'][i]
  toast((rig.down[i]?'Lowering ':'Raising ')+label+' window')
  return true
 }
 function blocking(x,z){
  if(!rig||!g.onFoot||abs(x-g.player.x)>3||abs(z-g.player.z)>3)return false
  for(let i=0;i<4;i++)if(rig.pos[i]>.05){
   const t=rig.pos[i]
   const pin=rig.pins[i],theta=pin.angle*t*t*(3-2*t)
   const d=swing(x,z,g.player,pin,theta)
   if(d<.35**2&&d<swing(g.onFoot.x,g.onFoot.z,g.player,pin,theta))return true
  }
  return false
 }
 function clearance(i){
  const {x,yaw,z}=g.player,pin=rig.pins[i]
  const c=cos(yaw),s=sin(yaw)
  for(let k=1;k<=5;k++){
   const t=pin.angle*(k*.2)
   if(swing(g.onFoot.x,g.onFoot.z,g.player,pin,t)<.345**2)return 'Take a step back to open the door'
   for(let d=.55;d<=1.02;d+=.223){
    const a=pin.x+d*sin(t),b=pin.z+d*cos(t)
    const u=x+c*a+s*b,v=z+c*b-s*a
    if(g.collides(u,v,.095)||g.trafficNear?.(u,v,.127,0,g.over)||
      !g.over&&!g.under&&g.streetProps?.blocks(u,v,.141))return 'No room on this side'
   }
  }
 }
 function latch(k){
  const i=nearby()
  if(i<0)return
  if(k==='KeyX'){
   if(i<4&&!rig.target[i]){
    const warning=clearance(i)
    if(warning){toast(warning);return true}
   }
   rig.target[i]=1-rig.target[i]
   toast((rig.target[i]?'Opening ':'Closing ')+names[i])
  }else if(k==='KeyU'&&i<4){
   return windowToggle(i)
  }else return
  return true
 }
 function step(dt,foot){
  if(!rig)return
  const p=g.player
  rig.advance(dt,!!foot)
  dome=rig.pos.some(x=>x>0)?.695:max(0,dome-dt)
  const light=dome>0?min(1,dome*2.59):0
  custom.courtesy=light
  custom.tour=!!foot&&hypot(foot.x-p.x,foot.z-p.z)<11.5
 }
 function pose(dt){
  if(!rig||!custom.coach.visible)return
  const p=g.player
  const target=g.weather?.snow?max(.169,.947-.029*abs(p.v)):0
  const snow=signals.bcPowder,rate=snow.value>target?.23:.054
  snow.value=settled?snow.value+(target-snow.value)*(1-Math.exp(-rate*dt)):target*.69
  settled=true
  const hero=custom.tour||custom.view==='orbit'&&abs(p.v)<8.4
  for(const m of meshes)m.geo.setDrawRange(hero?0:m.count,hero?m.count:m.tail)
  rig.wheels(wheels)
  motorist.group.visible=!g.onFoot&&!p.truck
  if(motorist.group.visible){
   const turn=max(-1,min(1,p.steer*3.4))
   motorist.pose(dt,{drive:true,rim:true,turn,gaze:p.v<-.41?-.677:.29*turn})
  }
  lamp.set(+!!custom.lamps.left,+!!custom.lamps.right,+!!(p.brake&&!g.onFoot&&p.v>=-.05),+!!(p.v<-.05&&!g.onFoot))
  signals.bcSweep.value=custom.heater?.wiper||0
 }
 return {load,reset,step,pose,guide,latch,blocking,windowToggle,
  begin:(cam,now,ok,paced,water)=>probe?.begin(cam,now,ok&&!!custom.coach?.visible,paced,water),
  end:()=>probe?.end()}
}

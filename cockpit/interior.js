import * as T from 'three'
import {drivingHands,prepareHands} from './hands/index.js'
import {cabinData} from './data.js'
import {sunMask,leather} from './finish.js'
import {setHands} from './state.js'
import {dialMaterial} from './gauges.js'
import {binnacle as G,hub as W,stereo,displays} from './panels.js'
import {adjustClimate} from './climate.js'
import {phone,mountPoint} from './phone.js'

export function articulations(group){
 const joints={}
 function pivot(name,old,axis,home=old){
  const p=joints[name]=new T.Group()
  p.position.copy(home)
  p.axis=axis;p.home=home;p.anchor=old
  p.name=name;group.add(p)
 }
 for(const name of ['FL','FR','RL','RR'])pivot(name,new T.Vector3())
 pivot('shell',new T.Vector3())
 pivot('shift',new T.Vector3())
 pivot('wheel',W(),W.axis)
 for(const [i,name]of ['fan','mix','vent'].entries())pivot(name,stereo((i-1)*76,48,21),stereo.axis)
 pivot('indicator',W(-68,6,-129),W.axis)
 pivot('wiper',W(68,6,-129),W.axis)
 pivot('mph',G(0,0,-20),G.axis)
 pivot('rpm',G(-103,-18,-33),G.axis,G(-103,-25.6,-33))
 pivot('fuel',G(98,-9,-33),G.axis,G(96,-.7,-33))
 pivot('temp',G(116,-42,-33),G.axis,G(129,-32,-33))
 return joints
}
const V=()=>({value:new T.Vector4()})
export async function interior(car,g,nav,lighting){
 const [{rows,textures}]=await Promise.all([cabinData(),prepareHands()])
 const group=new T.Group(),joints=articulations(group)
 group.name='2004 Highlander interior'
 const controls={bdCourtesy:{value:0},bdDash:V(),bdWarn:V(),bdOptions:V(),...lighting.cabin}
 for(const row of rows){
  const mat=row.kind==='instruments'?dialMaterial(controls):
   row.kind==='glass'?new T.MeshStandardMaterial({roughness:.109,metalness:.31,color:0x73869a,
    opacity:.053,transparent:true,depthWrite:false,side:T.DoubleSide,envMapIntensity:.52}):
    leather(row,textures,controls)
  mat.forceSinglePass=true
  const joint=joints[row.motion]
  const part=new T.Mesh(row.geo,mat)
  part.position.copy(joint.anchor).negate()
  part.name=row.kind;part.receiveShadow=true
  joint.add(part)
 }
 const draw=displays(group,g),gps=phone(group,nav,g)
 const hands=drivingHands(group,controls,g)
 const light=sunMask(group,car.root)
 Object.assign(controls,light.controls)
 group.visible=false
 car.root.add(group)
 car.custom.group=group
 const buttons=hitZones()
 function update(renderer,now,d,sheltered){
  if(!group.visible||!car.root.visible)return
  const rig=car.custom.rig
  if(rig)for(let i=0;i<4;i++){
   const h=joints[rig.pins[i].name]
   h.matrixAutoUpdate=false
   h.matrix.copy(rig.M[i+1])
   h.matrixWorldNeedsUpdate=true
  }
  const steer=g.player.steer
  setHands(joints,d,steer)
  const opts=g.heater
  adjustClimate(joints,opts)
  controls.bdCourtesy.value=car.custom.courtesy||0
  controls.bdDash.value.set(d.left,d.right,d.blink*d.left,d.night)
  controls.bdWarn.value.set('PRND'.indexOf(d.selector),+d.park,d.bulb,+(d.remaining<.106))
  controls.bdOptions.value.set(+opts.recirc,+opts.cool,+opts.defrost,+g.radio.enabled)
  draw(d);gps.paint(d,now)
  light.draw(renderer,now,steer*13,sheltered,rig?.pos,car.custom.bodyDepth,hands.stamp)
 }
 return {group,joints,hands,update,toggle:gps.toggle,
  hover:(cam,x,y)=>buttons(cam,x,y,car.root,joints.wheel)}
}

function hitZones(){
 const ray=new T.Raycaster(),inv=new T.Matrix4(),q=mountPoint()
 const targets=[
  ['trip',G(43,-29,14.5),.011],['trip',G(-78,-60,9),.012],['trip',G(0,-31,-19.64),.018],
  ['hazards',stereo(-107,178,19.38),.022],
  ['radio',stereo(-94,-77,32),.023],['next',stereo(94,-77,32),.023],
  ['next',stereo(-89,-121,18),.023],['next',stereo(87,-121,18),.024],
  ['radio',stereo(0,-76,16.9),.034],
  ['fan',stereo(-76,48,30),.028],['mix',stereo(0,48,30),.028],['vent',stereo(76,48,30),.028],
  ['recirc',stereo(-74,126,17),.024],['cool',stereo(0,126,17),.024],['defrost',stereo(74,126,17),.024],
  ['blades',new T.Vector3(-.265,1.011,-.321),.042],
  ['mount',q.origin.clone().addScaledVector(q.out,.03),.069]
 ]
 return (cam,x,y,root,rim)=>{
  ray.setFromCamera({x,y},cam)
  const r=ray.ray.clone().applyMatrix4(inv.copy(root.matrixWorld).invert())
  for(const [id,pt,radius]of targets)if(r.distanceSqToPoint(pt)<radius*radius){
   const hit=ray.intersectObject(rim,true)[0]
   if(!hit||hit.distance>r.origin.distanceTo(pt))return id
  }
 }
}

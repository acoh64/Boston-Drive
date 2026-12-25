import {moving} from '../../../daylight/mobility.js'
import {plate} from '../../../places/diamond.js'
import {gates,jersey} from '../../../traffic/homeStand.js'
import {T,PI,v,group,max,min} from './model.js'
import {pose,seconds} from './flight.js'
import {box} from './box.js'
import {player} from './kit.js'
import {equipment} from './props.js'

function ease(a,b,k){
 const t=max(0,min(1,(k-a)/(b-a)))
 return t*t*(3-2*t)
}
export function view(i,vertical){
 const stride=ease(1,28,i),follow=ease(24,56,i)
 const lift=ease(26,45,i)
 return vertical?
  [[.372+.242*stride-.599*follow,1.27+.668*stride-.791*follow,3.57-.57*stride+.623*follow],
   [-.594+.012*stride-.39*lift,1.021-.109*stride+.487*lift,-.14],59.56-2.73*ease(17,26,i)+1.4*lift]:
  [[1.512+.341*stride-1.284*follow,1.164+.539*stride-.648*follow,3.091-.664*stride+.854*follow],
   [-.38-.091*stride-.247*follow,1.09-.084*stride+.706*lift,-.142],37.75+.88*follow]
}
export function gateView(u){
 const eye=jersey(110-11*u),post=jersey(gates[1])
 return [[eye.x,4.87-.03*u,eye.z],[post.x,5.54,post.z],55]
}
function atGate(scene,aim){
 let ready=false
 return {view(i,u){
  if(!ready){
   // The lens is up to 19 m ahead of the parked player. Keep each fan's
   // motion and pose row, but lock the close model through the entire
   // dolly, including the turn from the sidewalk into the scanner line.
   const pool=level=>scene.getObjectByName('Fenway faithful · '+level).geometry
   const detail=pool('close')
   for(const level of ['mid','far']){
    const geo=pool(level)
    for(const [key,attr]of Object.entries(detail.attributes))if(key!=='crowdRow')geo.setAttribute(key,attr)
    geo.setIndex(detail.index)
   }
   ready=true
  }
  aim(...gateView(u))
 }}
}
export function fenwayCamera({name,scene,renderer,aim,vertical}){
 if(name==='fenway')return atGate(scene,aim)
 if(name!=='bat')return
 const root=new T.Group()
 root.name='Fenway · 04'
 root.position.set(...plate);root.rotation.y=-PI/4
 box(root)
 const boxActors=group(root,'Home run derby')
 boxActors.position.y=.018
 const animate=player(boxActors),play=equipment(boxActors)
 moving(boxActors)
 scene.add(root)
 let field
 const world=p=>root.localToWorld(v(...p)).toArray()
 return {
  view(i){
   if(!field){
    // The game supplies the real stadium, the crowd and pitching machine.
    // Replace its timing-meter demonstration only for the hero close-up.
    const rig=scene.getObjectByName('Pitching machine')?.parent
    if(!rig)throw Error('Missing Fenway practice rig')
    for(const child of rig.children.slice(2))child.visible=false
    field=rig.parent
   }
   const t=seconds(i),p=pose(t)
   const crowd=field.children.find(q=>q.userData.cheer)
   if(crowd)crowd.userData.cheer.value=ease(.15,.56,t)*(.852+.114*Math.sin(t*14))
   animate(p);play(p,t)
   const [eye,target,fov]=view(i,vertical)
   aim(world(eye),world(target),fov)
   renderer.shadowMap.needsUpdate=true
  }
 }
}

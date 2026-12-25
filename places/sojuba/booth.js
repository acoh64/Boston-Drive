import * as T from 'three'
import {townie} from '../../townie.js'
import {actionBar} from '../actions.js'
import {lens} from '../space.js'
import {staticTexture} from '../../staticBuffers.js'

const hues=[['Rose',0xff3678],['Lime',0x87ef44],['Electric blue',0x3792ff],['Mango',0xff9c23]]
const poses=['Chill','Wave','Goal!']
const views=[
 [[6.976,1.371,15.893],[6.976,1.622,18.896],53],
 [[5.476,1.672,16.387],[6.915,1.392,18.81],56],
 [[7.618,1.352,16.852],[6.976,1.095,18.745],43]
]
const {sin,cos,PI}=Math
export function photoBooth(v,K){
 let player,t=0,expression=0,frame=0,index=0
 const emphasis=K.uniforms.emphasis
 function make(){
  const guest=townie(T),{root}=guest
  const actor=root.getObjectByName('Boston • Driver')
  actor.receiveShadow=false
  const material=actor.material
  staticTexture(material.map)
  material.customProgramCacheKey=()=> 'SOJUba · pink sofa'
  material.onBeforeCompile=shader=>{
   shader.uniforms.tint=emphasis
   shader.fragmentShader='uniform vec3 tint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float halo=1.-max(0.,normal.z);
    vec3 fill=vec3(.724,.581,.535)+vec3(.3,.351,.266)*normal.y;
    outgoingLight=diffuseColor.rgb*(fill+(.417+.615*normal.x)*tint)
     +halo*halo*mix(vec3(.051,.122,.097),tint*.275,.5+.5*normal.x);
    #include <opaque_fragment>
   `)
  }
  const arms=[-1,1].map(s=>({s,upper:root.getObjectByName('Shoulder '+s),
   fore:root.getObjectByName('Elbow '+s),palm:root.getObjectByName('Palm '+s)}))
  v.group.add(root)
  root.rotation.y=PI
  root.position.set(6.976,.446,-18.794)
  return {root,step(dt){
   t+=dt
   guest.sit(dt,{gaze:[0,-.39,.262][frame],lean:.043,heel:.036*sin(1.92*t)})
   for(const {s,upper,fore,palm} of arms){
    if(expression===2||expression===1&&s===1){
     const wave=expression===1
     upper.rotation.set(.274,.21*s,s*(wave?1.066:1.92))
     fore.rotation.set(.197,.08*s,s*(wave?1.862+.267*cos(t*6.31):1.014))
     palm.rotation.set(-.381,.18*sin(t*7.31),s*.297*sin(t*6.17))
    }
   }
  }}
 }
 return ()=>{
  player??=make();player.root.visible=true
  t=0
  player.step(0)
  function snap(){
   v.sound.click();v.g.takePostcard?.()
   v.complete()
  }
  const ui=actionBar(v,[],{
   pose(cam){
    const [eye,aim,fov]=views[frame]
    lens(cam,v.plan,eye,aim,Math.max(fov,60/cam.aspect))
   },
   step:player.step,
   hotkey(key,repeat){
    if(repeat)return
    if(key==='KeyK'){snap();return true}
    if(key==='KeyV'){change(1);return true}
   },
   close(){player.root.visible=false}
  })
  function change(id){
   if(id===0)expression=(expression+1)%poses.length
   if(id===1)frame=(frame+1)%views.length
   if(id===2)index=(index+1)%hues.length
   v.sound.click();refresh()
  }
  function refresh(){
   emphasis.value.setHex(hues[index][1])
   ui.setTitle('Neon booth','Pick a pose and press K to save a photo on this device.','SOJUba   /   Fenway')
   ui.setButtons([['Pose · '+poses[expression],()=>change(0)],['View '+(frame+1)+' / '+views.length,()=>change(1)],
    ['Light · '+hues[index][0],()=>change(2)],['Save photo',snap,'primary']])
  }
  refresh()
  return {...ui,get settings(){return {expression,frame,index}}}
 }
}

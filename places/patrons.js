import * as T from 'three'
import {character} from '../people.js'
import {clamp} from '../roads.js'
import {angle} from '../sim.js'
import {panelAtlas,ink} from '../panels.js'
import {staticTexture} from '../staticBuffers.js'
import {bowtie} from './redSign.js'

const {sin,cos,atan2,exp,PI}=Math
// Bounce from the light plaster and fixtures stays on after sunset.
export function roomLight(object,gain=.687){
 object.traverse(o=>{
  if(!o.material||!o.material.isMeshStandardMaterial)return
  o.material.onBeforeCompile=shader=>{
   shader.uniforms.spill={value:gain}
   shader.fragmentShader='uniform float spill;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=outgoingLight*.668+diffuseColor.rgb*vec3(1.12,1.013,.97)*spill*(.767+.25*(vec4(normal,0.)*viewMatrix).y);
    #include <opaque_fragment>
   `)
  }
  o.material.customProgramCacheKey=()=> 'warm indoor fill'
 })
}
// Print the same bowtie as the counter sign directly into the cotton.
// Use unscaled shirt coordinates so the logo stays between the sleeves
// on both the fitted Prospect uniform and the broader kitchen tees.
function tastyPrint({material},build=1){
 const el=document.createElement('canvas')
 el.width=512;el.height=192
 const c=el.getContext('2d')
 c.translate(12,10)
 bowtie(c,488,172,'#9c1724','#fff9e6','#ffefcc')
 const map=staticTexture(new T.CanvasTexture(el))
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 material.map=map
 const fill=material.onBeforeCompile
 material.onBeforeCompile=s=>{
  fill(s)
  s.uniforms.teeWidth={value:.231*build}
  s.vertexShader='varying vec3 tee; uniform float teeWidth;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   tee=vec3(.5-position.x/teeWidth,.5+(position.y-.366)/.085,position.z);
  `)
  s.fragmentShader='varying vec3 tee;\n'+s.fragmentShader.replace('#include <map_fragment>','')
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec4 printColor=texture2D(map,tee.xy);
    if(tee.z<-.064 && tee.z>-.16 && all(lessThan(abs(tee.xy-.5),vec2(.5))))
     diffuseColor.rgb=mix(diffuseColor.rgb,printColor.rgb,printColor.a);
   `)
 }
 material.customProgramCacheKey=()=> 'warm indoor fill with screen print'
}
export function patron(v,seed,x,d,yaw,opt={}){
 const actor=character(seed,{belt:false,faceLead:.167,...opt})
 const {root}=actor,y=opt.y??(opt.standing?.865*(opt.size||1):.531)
 root.position.set(x,y,-d)
 root.rotation.y=yaw
 roomLight(root,opt.fill)
 if(opt.uniform==='TASTY BURGER')tastyPrint(actor.body,opt.build)
 else if(opt.uniform){
  const art=panelAtlas(256),shirt=art.plate('Printed tee',206,124,(c,w,h)=>{
   const words=opt.uniform.split(' ')
   for(let i=0;i<words.length;i++)ink(c,words[i],103,34+i*55,54,186,'#ffe655','bold 57px Race, Impact, Arial')
  })
  shirt.face([[.14,.331,-.124],[.021,.331,-.146],[.021,.4,-.135],[.14,.4,-.1]])
  art.finish(root,'Name on shirt')
 }
 v.group.add(root)
 let look=0
 function step(dt,t,watch=false,speaking=false){
  const p=v.g.onFoot
  let a=.19*sin(t*.87+seed)
  if(watch&&p){
   const h=v.plan.local(p.x,p.z)
   a=clamp(angle(atan2(root.position.x-h.a,h.d+root.position.z)-yaw),-1.14,1.14)
  }
  look+=(a-look)*(1-exp(-dt*5.2))
  root.rotation.y=yaw+look*.213
  root.rotation.z=.013*sin(t*2.51+seed)
  root.position.y=y+.0038*cos(t*1.93+seed)
  actor.update(t,speaking,0,look*.738,dt)
 }
 return {...actor,step}
}
export function dinerCast(v,kit){
 const jules=patron(v,872,-5.86,5.705,PI,{standing:true,name:'Jules',size:.975,build:.844,
  skin:0xda9877,hair:0x452315,style:'tee',uniform:'TASTY BURGER',coat:0xc41a20,pants:0x2f3239,eyes:0x534834,bun:true,long:true,fringe:true})
 const dom=patron(v,351,-6.423,17.074,-1.545,{name:'Dom',y:.508,size:1.061,build:1.1,
  skin:0xaa694e,hair:0x29170d,coat:0x384e65,style:'hood',pants:0x34383e,beard:9,cap:0x2e3548})
 const lee=patron(v,513,-1.088,6.069,0,{skin:0xa1603c,coat:0xc67041,style:'hood',long:true,eyes:0x2c1714,pose:'cup',size:.935})
 const jo=patron(v,461,-1.068,7.445,PI,{skin:0xe1a281,hair:0x191613,coat:0x2c3a4b,pants:0x242733,style:'denim',beard:4})
 return (dt,t,d)=>{
  if(!v.current&&d>28)return
  const a=v.g.dialogue?.active||'',p=v.g.onFoot
  const spot=p&&v.plan.local(p.x,p.z)
  const serve=v.task==='order'||v.task==='pickup'
  const up=kit.pickup
  const shift=clamp((up||v.task==='pickup'?-8.196:-5.817)-jules.root.position.x,-dt*1.35,dt*1.35)
  jules.root.position.x+=shift
  jules.step(dt,t,!serve&&v.current&&spot?.d<7.7,a.startsWith('jules_'))
  if(Math.abs(shift)>.002){
   jules.root.position.y+=.029*Math.abs(sin(t*6))
   jules.root.rotation.y-=.62*Math.sign(shift)
  }
  dom.step(dt,t,v.task==='pool'||v.current&&spot?.d>13.14,a.startsWith('dom_'))
  lee.step(dt,t,false,sin(t*.762)>.06)
  jo.step(dt,t,false,sin(t*.762)<-.31)
 }
}

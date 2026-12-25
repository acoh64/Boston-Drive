
import * as T from 'three'
import {fabric} from '../../../tailor.js'

export {T}
export const {abs,cos,sin,exp,min,max,PI,sqrt}=Math
export const clamp=x=>min(1,max(0,x))
export function ease(a,b,t){
 const x=clamp((t-a)/(b-a))
 return x*x*(3-2*x)
}
export const pulse=(t,at,w)=>exp(-(((t-at)/w)**2))
export function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
}

// Fabric uses millimetres in the modeller's space. Separate vertex blends
// make the character seekable at subframe times without a physics tick.
export function sculpt(parent,name,draw,targets=[]){
 function build(pose){
  const f=fabric()
  draw(f,pose)
  return f.mesh(name)
 }
 const m=build({})
 if(targets.length){
  const morphs=m.geometry.morphAttributes
  morphs.position=[]
  morphs.normal=[]
  targets.forEach(key=>{
   const alt=build({[key]:1})
   const a=alt.geometry.attributes
   if(m.geometry.attributes.position.count!==a.position.count)throw new Error('Mismatched pose topology in '+name)
   for(const k of ['position','normal'])morphs[k].push(a[k])
   alt.geometry.dispose()
   alt.material.dispose()
  })
  m.updateMorphTargets()
 }
 // Local dashboard bounce and a warm key, so the face stays legible under
 // a streetlamp without adding a light to the entire city.
 const mat=m.material
 mat.roughness=.78
 mat.envMapIntensity=.24
 mat.customProgramCacheKey=()=>'reaction-knit-v2'
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 seam;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nseam=position;')
  shader.fragmentShader='varying vec3 seam;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',String.raw`
   float key=max(0.,dot(normal,normalize(vec3(-.54,.43,.76))));
   float edge=max(0.,dot(normal,normalize(vec3(.77,.41,-.56))));
   float dash=max(0.,dot(normal,normalize(vec3(-.14,-.62,.74))));
   vec3 bounce=vec3(.088,.113,.157)+key*vec3(.71,.56,.45)+edge*edge*vec3(.56,.79,1.08)+dash*vec3(.109,.094,.08);
   outgoingLight+=.56*diffuseColor.rgb*bounce;
   float knit=sin(2300.*(seam.y+seam.z*.32))*sin(1900.*(seam.x-.51*seam.z));
   float drape=sin(221.*(seam.y+seam.x*.14-.19*seam.z))+sin(176.*(seam.x-.34*seam.y+.21*seam.z));
   float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
   outgoingLight*=(1.+.062*drape+.14*knit);
   outgoingLight+=rim*edge*vec3(.046,.071,.119);
   gl_FragColor=vec4(outgoingLight*.70,diffuseColor.a);
`)
 }
 m.receiveShadow=false
 parent.add(m)
 return m
}

export function group(parent,name){
 const g=new T.Group()
 g.name=name
 parent.add(g)
 return g
}

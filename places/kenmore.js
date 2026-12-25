import * as T from 'three'
import {batch} from '../architectural.js'
import {air} from '../atmosphere.js'
import {nightMix} from '../nightState.js'
import {ink,rect} from '../panels.js'
import {staticTexture} from '../staticBuffers.js'
import {areaDetail} from '../publicWorks.js'

// A steel quadruped over 660 Beacon. Both faces have 39 white rows,
// constant blue lettering and three shades of red on a raised prism.
export function kenmore(scene,mat){
 const group=new T.Group(),w=18.288
 group.position.set(-1716.21,37.597,511.88)
 group.rotation.y=-.418
 const B=batch(T,mat),f=B.frame(0,0)
 for(const y of [.611,4.653,9.177,11.503,15.88,21.28,26.036]){
  f.block(0,y,0,w,.183,1.052,0x515354)
  for(let k=0;k<5;k++)f.block(-8.46+4.231*k,y,0,.193,.177,5.38,0x4f5254)
 }
 for(const s of [-1,1]){
  for(let k=0;k<=4;k++){
   const x=-8.461+4.23*k
   f.block(x,-3,s*.343,.172,30.3,.156,0x554944)
   f.block(x,-3,s*2.56,.22,12.41,.196,0x646058)
   f.beam([x,0,s*2.56],[x,9.3,s*.347],.114,0x524945,4)
   if(k<4)for(let i=0;i<2;i++)for(const d of [-1,1])f.beam([x,2.42+i*4.331-2.13*d,s*2.521],[x+4.23,2.42+i*4.331+2.13*d,s*2.521],.067,0x575454,4)
  }
 }
 group.add(B.mesh('Kenmore · rooftop sign frame'))
 const side=512,el=document.createElement('canvas')
 el.width=el.height=side
 const c=el.getContext('2d')
 rect(c,2,2,508,508,'#565557',23)
 rect(c,7,7,498,498,'#f6f3eb',19)
 ink(c,'CITGO',256,428,119,373,'#123572','900')
 const map=staticTexture(new T.CanvasTexture(el))
 map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.444})
 material.customProgramCacheKey=()=> 'Kenmore 28 seconds'
 material.onBeforeCompile=s=>{
  s.uniforms.clockK=air.bdTime;s.uniforms.kenNight=nightMix
  s.fragmentShader='uniform float clockK,kenNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 xy=vMapUv;
   float t=mod(clockK,28.);
   float line=floor(39.*xy.y)/39.;
   float rim=step(.473,max(abs(xy.x-.5),abs(xy.y-.5)));
   float white=step(clamp(min((t-1.5)/4.,(9.6-t)/4.),-.2,1.04),line)+rim;
   float blue=step(.064,diffuseColor.b-diffuseColor.r);
   float red=step(.081,diffuseColor.r-diffuseColor.g);
   float triangle=max(.328-xy.y,abs(xy.x-.5)*.866+.5*(xy.y-.486));
   float strip=clamp((triangle+.088)*3.31,0.,1.);
   float circuit=step(strip,clamp(max(1.-(t-10.4)/3.,(t-14.7)/3.),-.14,1.01));
   float flash=1.-step(23.,t)*step(t,26.)*step(.52,fract((t-23.)/1.5));
   float light=mix(mix(min(1.,white),circuit,red)*flash,1.,blue);
   float lineGlow=.88+.12*min(1.,fwidth(xy.y)*39.)+.12*cos(xy.y*6.283*39.);
   vec3 neon=diffuseColor.rgb*mix(.062,1.731,light)*lineGlow;
   neon+=vec3(.047,.103,.79)*blue;
   outgoingLight=mix(outgoingLight,neon,kenNight);
   #include <opaque_fragment>`)
 }
 const L=batch(T,material)
 for(const s of [1,-1]){
  const a=L.frame(0,0,s,0,9.144)
  a.panel(0,0,.589,w,w,0xffffff)
  const u=[[.5,.926],[.126,.309],[.874,.309]],tip=[.5,.523]
  for(let k=0;k<3;k++){
   const t=[u[k],u[(k+1)%3],tip]
   L.poly(t.map(([x,y],j)=>a.p(w*(x-.5),w*y,j===2?1.42:.61)),[0xf62d20,0xba1c2f,0xfa5a21][k],0,t.flat())
  }
 }
 group.add(L.mesh('Beacon Street · Kenmore Square'))
 areaDetail(scene,'CITGO sign',-1716.21,511.88,1360,group)
}

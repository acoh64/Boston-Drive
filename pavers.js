
import * as T from 'three'
import {batch,dice} from './architectural.js'
import {site} from './publicWorks.js'
import {weatherPaving} from './streetscape.js'

// Stone setts, brick and flags in the building's own survey frame. Unit
// dimensions are metres. Soften joints beyond the available pixel density.
const courses=`
 varying vec3 court;
 float stone(float n){return fract(sin(n)*43758.5453);}
 vec3 units(vec2 u,float group){
  float row=floor(u.y);
  u.x+=group==3.?0.:.5*mod(row,2.)+(group==1.?stone(row*2.11)*.38:0.);
  float n=stone(dot(floor(u),vec2(6.1,93.37)));
  vec2 q=fract(u);
  float a=group==3.?.007:group==2.?.024:.042;
  vec2 p=min(q,1.-q)*vec2(group==3.?1.34:2.,1.);
  float d=min(p.x,p.y);
  float w=min(.2,fwidth(d)*.61+.004);
  float mortar=smoothstep(a-w,a+w,d);
  float wobble=group==1.?.082:.047;
  float high=smoothstep(a-w,a+w,d)-smoothstep(a+w,3.*a+w,d);
  float shade=dot(step(q,vec2(.5)),step(p,p.yx))-.658;
  float stoneTone=.956+2.9*wobble*(n-.5)+shade*high*.366;
  vec3 color=vec3(stoneTone,stoneTone,stoneTone)+vec3(n,0.,.9-n)*wobble;
  return mix(vec3(group==2.?.519:.421),color,mortar);
 }
`
export function pavers(parent,g,plan,name='Market court'){
 const rand=dice(98722),data=new Uint8Array(256*256)
 for(let i=0;i<data.length;i++)data[i]=Math.min(255,Math.round(51+104*(rand()+rand())))
 const grain=new T.DataTexture(data,256,256,T.RedFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter
 grain.needsUpdate=true
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 weatherPaving(mat)
 mat.userData.ground='walk'
 const base=mat.onBeforeCompile
 mat.onBeforeCompile=s=>{
  base(s)
  s.uniforms.bdSetts={value:grain}
  s.vertexShader='attribute float finishId;varying vec3 court;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    court=vec3(uv,finishId);
  `)
  s.fragmentShader='uniform sampler2D bdSetts;\n'+courses+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 loc=court.xy;
    float kind=floor(court.z+.5);
    float m=texture2D(bdSetts,loc*.419).r-.604;
    vec2 pitch=kind==1.?vec2(.303,.154):kind==2.?vec2(.219,.108):vec2(.947,.716);
    vec2 site=loc+vec2(m*.006);
    if(kind==1.)site+=.00186*sin(site.yx*168.+site.xy*57.);
    float falloff=1.-smoothstep(.21,.82,length(fwidth(site/pitch)));
    diffuseColor.rgb*=mix(vec3(.945),units(site/pitch,kind),falloff)+vec3(.57*m);
  `)
 }
 const B=batch(T,mat),S=site(B,g,plan.x,plan.z,-plan.yaw)
 function pave(poly,color,tile=1,lift=.03){
  S.surface(poly.map(([x,d])=>[x,-d]),color,tile,lift,1)
 }
 function rectangle(l,r,d,D,...style){pave([[l,d],[l,D],[r,D],[r,d]],...style)}
 function finish(){
  const mesh=B.mesh(name)
  mesh.castShadow=false
  parent.add(mesh)
 }
 return {pave,rectangle,finish}
}

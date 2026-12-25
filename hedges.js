import * as T from 'three'
import {random} from './roads.js'
import {air} from './atmosphere.js'

// A clipped privet hedge, in units of one fence interval. The solid
// inner plant and the new growth share one material and GPU draw.
export function privet(atlas){
 const rng=random(51900)
 const vert=[],shade=[],uv=[],normal=[],idx=[],skin=[]
 const add=(x,y,z,u,v,r,n,k)=>{
  vert.push(x,y,z);normal.push(n.x,n.y,n.z);uv.push(u,v);skin.push(k)
  const s=(.66+r*.37)*(.226+Math.max(0,y)*.447)
  shade.push(s*.152,s*.227,s*.104)
 }
 const profile=[[-.143,-.086],[-.282,.188],[-.296,.717],[-.277,1.131],[-.211,1.271],[.002,1.296],[.218,1.264],[.274,1.126],[.298,.883],[.295,.266],[.157,-.087]]
 const P=profile.length
 for(let i=0;i<=6;i++){
  const x=(i-3)*.172
  for(let j=0;j<P;j++){
   const [z,y]=profile[j],o=vert.length/3
   const n=new T.Vector3((rng()-.5)*.275,y>1?y-1:-.142,z).normalize()
   const u=i/6
   add(x,y+.054*(rng()-.5),z+(rng()-.5)*.035,.106+u*1.331,1.886*j/P,rng(),n,0)
   if(i&&j)idx.push(o-P-1,o-P,o,o-P-1,o,o-1)
  }
 }
 for(const i of [0,6])for(let j=2;j<P;j++){
  const k=i*P;idx.push(k,k+j-1,k+j)
 }
 for(let j=0;j<64;j++){
  const at=vert.length/3,tile=Math.floor(4*rng())
  const x=(rng()-.5)*1.021,side=j%2?1:-1
  const y=j<18?1.244+.127*rng():.312+1.015*rng()
  const z=j<18?(rng()-.5)*.471:side*(.229+rng()*.083)
  const w=.079+rng()*.064,h=j<18?.216:.321+rng()*.179
  const tilt=rng()-.477,slope=rng()-.37
  const n=new T.Vector3(tilt*.44,j<18?.67:.186+slope*.376,z).normalize()
  const k=rng()
  for(const [a,b]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const Y=y+a*tilt*.109+(j<18?b*slope*.176:h*b)
   const Z=z+a*.206*tilt+(j<18?b*h:b*.175*slope)
   add(x+minW(x,a*w),Y,Z,((tile%2)+.5+.497*a)*.5,((tile>>1)+.5+.497*b)*.5,k,n,1)
  }
  idx.push(at,at+1,at+2,at,at+2,at+3)
 }
 function minW(x,w){return Math.max(-.554,Math.min(.554,x+w))-x}
 const geometry=new T.BufferGeometry()
 for(const [name,values,n]of [['position',vert,3],['color',shade,3],['normal',normal,3],['uv',uv,2],['sprig',skin,1]])
  geometry.setAttribute(name,new T.Float32BufferAttribute(values,n))
 geometry.setIndex(idx)
 geometry.name='Privet · leafy edges and winter caps'
 const mat=new T.MeshLambertMaterial({map:atlas,vertexColors:true,side:T.DoubleSide,alphaTest:.376})
 mat.customProgramCacheKey=()=> 'Privet 1'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,air)
  s.vertexShader=`
    attribute float sprig; varying vec3 leaf;
    uniform vec2 bdWind;uniform float bdTime;
   `+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float seed=fract(sin(dot(instanceMatrix[3].xz,vec2(.04741,1.589)))*1709.33);
    leaf=vec3(sprig,position.y,seed);
    transformed.y*=.985+seed*.054;
    transformed.z+=.008*sprig*sin(seed*16.+bdTime*3.2+position.x*16.)*bdWind.x;
   `)
  s.fragmentShader=`
    varying vec3 leaf;uniform float bdSnow,bdSeason;
   `+s.fragmentShader.replace('#include <map_fragment>',`
    vec4 texel=texture2D(map,fract(vMapUv));
    if(leaf.x>.5){
      diffuseColor.a=texel.a;
      diffuseColor.rgb*=texel.rgb*1.041;
    }else{
      diffuseColor.rgb*=mix(.247,.37+.373*texel.g,texel.a);
    }
   `).replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 autumn=vec3(1.371,.946,.63);
    vec3 pigment=(bdSeason<.5?vec3(1.1,1.31,.865):bdSeason<1.5?vec3(.86,1.,.83):bdSeason<2.5?autumn:vec3(.826,.913,.893));
    diffuseColor.rgb*=pigment*(.897+.192*leaf.z);
    float cap=smoothstep(1.103,1.337,leaf.y+(texel.r-.521)*.12);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.769,.793,.831),bdSnow*cap);
   `)
 }
 return {geometry,mat}
}

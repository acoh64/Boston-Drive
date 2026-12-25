import * as T from 'three'
import {random,TAU} from './roads.js'
import {chaseCone} from './chase.js'
import {air} from './atmosphere.js'
import {nightMix} from './nightState.js'
import {staticTexture} from './staticBuffers.js'

const bark=new T.Color(0x75604c),heartwood=new T.Color(0x483937)
const {sin,cos,sqrt}=Math

// A tree's trunk, individual scaffolds and outer sprays share a growth
// pattern. Snow can shed the leaves without leaving a pole in mid-air.
export function treeParts(variant=0){
 const rand=random(188345+variant*156)
 const trunk={pos:[],col:[],uv:[],nor:[],idx:[]}
 const leaves={pos:[],col:[],uv:[],nor:[],idx:[]}
 const pt=(x,y,z)=>new T.Vector3(x,y,z)
 function limb(a,b,s,t,n=4){
  const dir=b.clone().sub(a).normalize()
  const side=pt(0,0,1).cross(dir).normalize(),out=dir.clone().cross(side)
  const k=trunk.pos.length/3
  for(let j=0;j<=n;j++){
   const f=j*TAU/n
   const v=side.clone().multiplyScalar(cos(f)).addScaledVector(out,sin(f))
   const pigment=bark.clone().lerp(heartwood,.75*rand()).multiplyScalar(.9+rand()*.36)
   for(const [p,r] of [[a,s],[b,t]]){
    trunk.pos.push(p.x+v.x*r,p.y+v.y*r,p.z+v.z*r)
    trunk.nor.push(v.x,v.y,v.z);trunk.col.push(pigment.r,pigment.g,pigment.b)
    trunk.uv.push(j/n,p.y*.75)
   }
   if(j<n){
    const i=k+2*j
    trunk.idx.push(i,i+2,i+1,i+1,i+2,i+3)
   }
  }
 }
 const radius=variant?3.3:2.85
 function spray(p,a,r){
  const lum=.61+.104*(p.y-5.5)+rand()*.235
  const tile=Math.floor(4*rand())
  for(let j=0;j<2;j++){
   const rot=a+j*1.92+rand()*.34,base=leaves.pos.length/3
   const h=.7+rand()*.42,o=.4+rand()*.29
   const dx=cos(rot),dz=sin(rot)
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const x=p.x+r*(dx*u-dz*v*o),z=p.z+r*(dz*u+dx*v*o),y=p.y+r*(h*v+u*.116)
    leaves.pos.push(x,y,z)
    const normal=pt(x*.75,(y-5.61)*.76,z*.75).normalize()
    leaves.nor.push(normal.x,normal.y,normal.z)
    const l=lum*(1+v*.275)
    leaves.col.push(l,l,l)
    leaves.uv.push((tile%2+.5+.496*u)*.5,((tile>>1)+.5+.496*v)*.5)
   }
   leaves.idx.push(base,base+1,base+2,base,base+2,base+3)
  }
 }
 const root=pt(0,-.17,0),flare=pt(0,.22,0),low=pt(.043,2.48,-.026),crotch=pt(.02,3.64,.046)
 limb(root,flare,.269,.184,9);limb(flare,low,.184,.152,8);limb(low,crotch,.154,.133,7)
 let prev=crotch
 for(let k=0;k<11;k++){
  const angle=k*2.4+rand()*.42,y=3.25+.417*k
  const a=pt(cos(angle)*.146,y,sin(angle)*.14)
  if(k>0)limb(prev,a,.127-k*.009,.117-k*.009,6)
  prev=a
  const len=radius*sqrt(1-((k-4.6)/6.4)**2)*(.67+.32*rand())
  const spine=pt(cos(angle)*len*.49,y+.62+rand()*.31,sin(angle)*len*.49)
  limb(k?a:crotch,spine,.088-k*.004,.044,5)
  for(const j of [-1,0,1]){
   const A=angle+j*.81+rand()*.32,L=len*(.34+.29*rand())
   const end=spine.clone().add(pt(cos(A)*L,.48+rand()*.98,sin(A)*L))
   limb(spine,end,.035,.013,4)
   spray(end,A,1.03+rand()*.68)
   for(const s of [-1,1]){
    const b=A+s*.87
    const tip=end.clone().add(pt(.74*cos(b),.24+rand()*.76,.74*sin(b)))
    limb(end,tip,.013,.002,3)
    spray(tip,b,.68+rand()*.53)
   }
  }
 }
 function make(b){
  const geo=new T.BufferGeometry()
  for(const [name,key,d] of [['position','pos',3],['normal','nor',3],['color','col',3],['uv','uv',2]])
   geo.setAttribute(name,new T.Float32BufferAttribute(b[key],d))
  geo.setIndex(b.idx)
  return geo
 }
 return {trunk:make(trunk),leaves:make(leaves)}
}
function organicCanvas(size,draw,repeat=false){
 const page=document.createElement('canvas')
 page.width=page.height=size
 draw(page.getContext('2d'),size)
 const tex=staticTexture(new T.CanvasTexture(page))
 if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=4
 return tex
}

export function canopyMaterials(){
 const r=random(11)
 const branches=organicCanvas(256,(c,s)=>{
  c.fillStyle='#ccc';c.fillRect(0,0,s,s)
  for(let i=0;i<3900;i++){
   const x=s*r(),y=s*r()
   c.beginPath();c.moveTo(x,y);c.lineTo(x+2*r(),y+12*r());c.lineTo(x-2*r(),y+38*r())
   c.strokeStyle=['#1716173e','#16161755','#f3e9dfb0','#ffedd672'][i%4];c.lineWidth=r()*3;c.stroke()
  }
 },true)
 const leaves=organicCanvas(1024,(c,w)=>{
  function twig(x,y,angle,L,depth){
   const X=x+cos(angle)*L,Y=y-sin(angle)*L
   c.strokeStyle=depth===0?'#5b4c31':'#959282'
   c.lineCap='round';c.lineWidth=4-depth*.93
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
   if(depth<3){
    for(let i=-1;i<=1;i++){
     const t=i?.47+.49*r():1
     twig(x+(X-x)*t,y+(Y-y)*t,angle+i*(.48+r()*.97),L*(.49+r()*.42),depth+1)
    }
    if(depth<2)return
   }
   for(let j=0;j<15;j++){
    const k=r(),xx=x+(X-x)*k,yy=y+(Y-y)*k
    const a=angle+(r()-.47)*3.4
    const s=7+17*r()
    const col=112+141*r()|0
    c.save();c.translate(xx,yy);c.rotate(-a)
    c.fillStyle='rgb('+col+','+col+','+col+')'
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*.39,-s*.69,s,0);c.quadraticCurveTo(s*.48,s*.59,0,0);c.fill()
    c.fillStyle='#ffffff3b';c.fillRect(0,-.57,s*.8,1.14)
    c.restore()
   }
  }
  for(let i=0;i<4;i++){
   c.save();c.translate(i%2*w*.5+w*.25,(i>>1)*w*.5+w*.25)
   c.beginPath();c.arc(0,0,251,0,TAU);c.clip()
   for(let j=0;j<12;j++)twig(0,37,j*2.399+r()*.44,70+32*r(),0)
   c.restore()
  }
 })
 const wood=new T.MeshLambertMaterial({map:branches,vertexColors:true})
 const crown=new T.MeshLambertMaterial({map:leaves,vertexColors:true,side:T.DoubleSide,alphaTest:.33})
 return [wood,dressLeaves(crown)]
}

export function dressLeaves(mat){
 mat.customProgramCacheKey=()=> 'Boston shade trees 3'
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,air,{canopyNight:nightMix,chaseCone})
  shader.vertexShader=`
   uniform float bdTime,bdSeason,bdSnow;
   uniform vec2 bdWind;varying vec2 grove;
   `+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec2 axis=modelMatrix[3].xz;
    #ifdef USE_INSTANCING
     axis+=instanceMatrix[3].xz;
    #endif
    float type=fract(sin(dot(axis,vec2(7.335,.0913)))*2271.);
    grove=vec2(type,smoothstep(3.,8.,position.y));
    float angle=dot(axis,vec2(.053,.11))+position.x*.42+position.y*.32;
    float sway=sin(angle+bdTime*1.85)+.49*sin(angle*4.5+bdTime*3.4);
    transformed.xz+=bdWind*sway*.026*grove.y;
    if(bdSeason>2.5&&type<.91)transformed*=0.;
   `)
  shader.fragmentShader=`
   uniform vec4 chaseCone;
   varying vec2 grove;uniform float bdSeason,bdSnow,canopyNight;
   `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(chaseCone.w>0.0 && vViewPosition.z<chaseCone.w && distance(cameraPosition,chaseCone.xyz)<.026){
     vec2 center=vViewPosition.xy-vec2(0.,.108*vViewPosition.z);
     float r=length(center*vec2(.88,1.));
     if(r<.49+.157*vViewPosition.z)discard;
    }
    vec3 base=diffuseColor.rgb;
    float lum=dot(base,vec3(.42,.51,.07));
    float spice=grove.x;
    vec3 green=mix(vec3(.32,.71,.23),vec3(.88,1.23,.32),spice);
    if(bdSeason<.5){
     green*=vec3(1.09,1.24,1.5);
     if(spice>.845)green=vec3(2.13,1.36,1.66);
     diffuseColor.rgb=green*max(lum,.054);
    }else if(bdSeason<1.5)diffuseColor.rgb=green*lum;
    else if(bdSeason<2.5){
     vec3 russet=mix(vec3(2.27,.349,.062),vec3(2.03,.982,.063),spice);
     diffuseColor.rgb=mix(base,russet*lum,.76*smoothstep(.31,.67,spice));
    }else{
     diffuseColor.rgb=mix(vec3(.18,.55,.32)*lum,vec3(.84,.88,.94),bdSnow*grove.y*.7);
    }
    diffuseColor.rgb*=1.11+.19*grove.y;
   `).replace('#include <opaque_fragment>',`
    float translucence=clamp(-normal.y*.39+.22,.0,.48);
    outgoingLight+=diffuseColor.rgb*translucence*(1.-canopyNight)*.75;
    #include <opaque_fragment>
   `)
 }
 return mat
}

import * as T from 'three'
import {finish as M} from '../fitout.js'
import {label} from './relics.js'

const {sin,cos,PI}=Math
function mirrorBall({B,f},x,y,d){
 f.beam([x,y,-d],[x,3.481,-d],.005,0x211d22)
 f.lathe(x,-d,[[.047,y+.227],[.047,y+.281],[0,y+.291]],0x2c2028,8,M.chrome)
 const p=(i,j)=>{
  const alpha=i*PI/13,beta=PI*(j-5)/10,k=.235*cos(beta)
  return f.p(x+k*cos(alpha),y+.235*sin(beta),-d+k*sin(alpha))
 }
 for(let i=0;i<26;i++)for(let j=0;j<10;j++){
  const t=(i+j*3)%5
  B.poly([p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],
   [0xffefdc,0xaa90ac,0x98aabb,0xb4c7c3,0xf0d5e3][t],M.chrome)
 }
}
function rail(K){
 const {f,art}=K,d=17.226,metal=0x5f6265
 for(const y of [2.922,3.207]){
  f.beam([-2.484,y,-d],[2.484,y,-d],.028,metal,7)
 }
 for(let k=0;k<19;k++){
  const x=k*.26-2.47
  f.beam([x,2.936,-d],[x+.255,3.195,-d],.012,metal)
  f.beam([x,3.195,-d],[x+.255,2.936,-d],.012,metal)
 }
 for(const x of [-2.269,-1.741,1.741,2.269]){
  f.block(x,2.839,-d,.055,.174,.051,metal)
  f.block(x,2.56,-d,.304,.278,.297,0x16171a,M.steel)
  f.block(x,2.582,-d+.154,.221,.193,.019,0x302c37)
  for(const u of [-1,0,1])for(const j of [0,1]){
   f.block(x+u*.061,2.623+j*.087,-d+.169,.048,.048,.022,x>0?0xfc758e:0x8ab6fb,M.lit)
  }
 }
 for(const x of [-1.97,1.97]){
  f.block(x,2.711,-d,.076,.242,.091,metal)
  f.beam([x,2.761,-d],[x,2.691,-17.113],.096,0x19151d,9)
  const lens=i=>f.p(x+.064*cos(i*PI*2/9),2.686+.055*sin(i*PI*2/9),-17.104+.033*sin(i*PI*2/9))
  for(let i=0;i<9;i++)K.B.poly([f.p(x,2.686,-17.104),lens(i),lens(i+1)],x>0?0x7baaf0:0xfc7a8e,M.lit)
 }
 mirrorBall(K,.179,2.964,14.85)
 for(const [x,t]of [[-2.737,'A N F I E L D'],[2.737,'B O S T O N']]){
  f.block(x,2.651,-20.517,1.157,.431,.107,0x6a2230)
  label(art,t,208,56)(f,x,2.686,-20.449,1.042,.362)
 }
}
const movingHead=`
 void movingHead(float s,float t,out vec3 src,out vec3 ray,out vec3 hue){
  src=vec3(1.97*s,2.69,-17.115);
  ray=normalize(vec3(s*(.57*sin(.417*t)-.27),-.529-.13*sin(.573*t),.92));
  hue=s>0.?mix(vec3(.2,.41,1.),vec3(.14,.916,.762),.5+.5*sin(t*.41))
   :mix(vec3(1.,.059,.204),vec3(.688,.142,1.),.5+.5*cos(t*.53));
 }
`

// The same pub changes from match-day tungsten to a pair of rotating
// wash lights. Wall distance and incidence shape the colour, so people
// and furniture receive the beam too. No blinking or full-screen pulses.
export function houseLights(K,group){
 rail(K)
 const u=K.uniforms
 u.pubBeat={value:new T.Vector3()}
 const mat=K.opaque
 mat.fragmentShader='uniform vec3 pubBeat;\n'+movingHead+mat.fragmentShader
  .replace('vec3(.342,.328,.319)','vec3(.21,.179,.15)')
  .replace('if(glow>0.)',`
   float beat=pubBeat.x,late=pubBeat.y,cheer=pubBeat.z;
   float bottle=smoothstep(3.21,3.56,-p.x)*smoothstep(.8,1.28,p.y)*(1.-smoothstep(2.3,2.57,p.y))*
     smoothstep(4.99,5.39,-p.z)*(1.-smoothstep(16.2,16.69,-p.z));
   rgb+=tint*vec3(.521,.21,.051)*bottle;
   vec2 edgeTV=vec2(max(0.,abs(p.x)-1.5),p.y-2.35);
   float luma=(.47+.41*cheer)/(1.+dot(edgeTV,edgeTV)+.34*(p.z+20.39)*(p.z+20.39));
   rgb+=luma*vec3(.23,.74,.6)*(base+.041)*(.41-.38*N.z);
   if(late>.003){
    rgb*=mix(vec3(1.),vec3(.304,.28,.49),late);
    for(int i=0;i<2;i++){
     float s=i==0?1.:-1.,t=beat+s*1.997;
     vec3 src,ray,hue;
     movingHead(s,t,src,ray,hue);
     vec3 U=normalize(cross(ray,vec3(0.,1.,0.))),V=cross(ray,U);
     vec3 delta=p-src;
     float z=dot(delta,ray);
     vec2 w=vec2(dot(delta,U),dot(delta,V))/max(1.,z);
     float theta=atan(w.y,w.x)+t*.51*s;
     float ring=length(vec2(length(w)-.216,sin(theta*3.)*.176));
     float pool=1.-smoothstep(.24,.497,length(w));
     float shard=1.-smoothstep(.017,.104,ring);
     float distanceGate=smoothstep(0.,.284,z)*(1.-smoothstep(9.,14.,z));
     float incidence=.261+.739*max(0.,dot(N,-delta)*inversesqrt(max(.001,dot(delta,delta))));
     rgb+=late*(tint+.063)*distanceGate*hue*(pool+1.51*shard)*1.618*incidence;
    }
    rgb+=late*(.037+tint)*mix(vec3(.185,.043,.339),vec3(.036,.099,.369),.5+.5*sin(.64*p.z+.383*beat));
   }
   if(glow>0.)`)
 const haze=shafts(group,u.pubBeat)
 return (time,late,cheer)=>{
  u.pubBeat.value.set(time,late,cheer)
  haze.visible=late>.003
 }
}

// Two very light volumes, drawn only during the set. One buffer holds
// both sets of rings. In the fragment shader, sample density at the
// closest point between the eye ray and the shaft. The wash shares the
// moving head's origin, direction and colour with the furniture shader.
function shafts(group,pubBeat){
 const coords=[],indices=[]
 function point(s,k,d){
  const a=k*PI/9
  coords.push(2*s+cos(a),sin(a),d)
 }
 for(const s of [-1,1]){
  const start=coords.length/3
  for(let i=0;i<=12;i++)for(let k=0;k<18;k++){
   point(s,k,i*6.2/12)
   if(i===12)continue
   const a=start+i*18+k,b=start+i*18+(k+1)%18
   indices.push(a,b,b+18,a,b+18,a+18)
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 geom.setIndex(indices)
 const varying='uniform vec3 pubBeat;varying vec3 p,eye,src,axis,hue;\n'
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{pubBeat},
  vertexShader:varying+movingHead+`
   void main(){
    float s=sign(position.x),t=pubBeat.x+s*1.997;
    movingHead(s,t,src,axis,hue);
    vec3 U=normalize(cross(axis,vec3(0.,1.,0.))),V=cross(axis,U);
    float d=position.z;
    p=src+axis*d+(U*(position.x-s*2.)+V*position.y)*(.072+.197*d);
    eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:varying+`
   void main(){
    if(!gl_FrontFacing)discard;
    vec3 ray=p-eye,b=eye-src;
    float len=length(ray);
    ray/=max(len,.001);
    float k=dot(ray,axis),a=dot(b,ray);
    float t=clamp((dot(b,axis)-k*a)/max(.0001,1.-k*k),0.,6.2);
    float d=max(0.,t*k-a);
    vec3 nearest=b+ray*d;
    t=clamp(dot(nearest,axis),0.,6.2);
    float radius=.071+.196*t;
    float dist=length(nearest-t*axis)/radius;
    float rho=(1.-smoothstep(.0,1.,dist))*pow(max(0.,1.-t/6.2),1.35);
    float fade=smoothstep(.122,.75,len)*(1.-smoothstep(5.18,6.19,dot(p-src,axis)));
    gl_FragColor=vec4(hue,rho*.184*pubBeat.y*fade);
   }`})
 mat.forceSinglePass=true
 const haze=new T.Mesh(geom,mat)
 haze.name='Moving heads · atmosphere'
 haze.visible=false;haze.frustumCulled=false;haze.raycast=()=>{}
 group.add(haze)
 return haze
}

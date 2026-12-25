import * as T from 'three'
import {batch} from '../../architectural.js'
import {passenger} from '../../passengers.js'
import {patron} from '../patrons.js'
import {tables} from './plan.js'

const {sin,cos,PI}=Math
const reds=[0xc42431,0xa91820,0xc02420,0x15292f,0xd94737,0x91212b,0xe7d8ba,0xc72627]
export function rosette(B,P,team,index){
 function sash(a,b,x,y,z,tone){
  B.poly([P(a,b,z),P(x,b,z),P(x,y,z),P(a,y,z)],tone)
 }
 for(const s of [-1,1]){
  const x=s*.115
  sash(x-.026,.264,x+.026,.478,-.131,team)
  for(let j=0;j<3;j++)sash(x-.026,.265+.025*j,x+.026,.273+.025*j,-.134,0xffeec2)
  sash(s*.173,.412,s*.088,.459,-.084,0xfff1cf)
 }
 sash(-.136,.405,.136,.455,.118,team)
 for(const s of [-1,1])for(let j=0;j<3;j++)sash(s*(.11-.019*j),.405,s*(.118-.019*j),.455,.121,0xffe6c7)
 // Block-stitched squad number on the shirt back.
 const digits=[[0,1,2,4,5,6],[1,2],[0,1,3,4,6],[0,1,2,3,6],[1,2,3,5],
  [0,2,3,5,6],[0,2,3,4,5,6],[0,1,2],[0,1,2,3,4,5,6],[0,1,2,3,5,6]]
 const tiles=[[-3,5,3,6],[2,0,3,5],[2,-5,3,0],[-3,-.5,3,.5],[-3,-5,-2,0],[-3,0,-2,5],[-3,-6,3,-5]]
 for(const n of digits[index%10]){
  const [a,b,x,y]=tiles[n]
  sash(a*.012,.316+b*.012,x*.012,.316+y*.012,.142,0xffeec2)
 }
}
export function supporters(v,K){
 const mat=K.opaque.clone(),walk=new T.Vector2(82,82)
 mat.uniforms={...K.uniforms,pubWalk:{value:walk}}
 const B=batch(T,mat,true),F=B.frame(0,0)
 const pivots=[]
 let count=0,total=0
 function fan(x,d,y,turn,pose='',standing=false,dancing=false){
  const j=count++,size=.909+.124*(.5+.5*cos(j*4.193))
  const hip=standing?.866*size+y:y
  // Collect body and supporter gear in a single draw. Each person gets
  // a knee/hip anchor so the feet stay on the rail during a celebration.
  let n=0
  const kit={poly(points,...args){
   n+=points.length;total+=points.length===4?6:3
   B.poly(points,...args)
  }}
  const coat=dancing?[0x58869a,0x359282,0xd54472,0x102123,0xe8904d,0x482a73][j%6]:reds[j%reds.length]
  passenger(kit,F,x,hip,-d,146+j*13,{pose,turn,standing,size,coat,
   gaze:.149*sin(j*2.161),shorts:false,indoor:true,cap:j%5===1?0xa51d2d:0})
  if(j%4!==3&&!dancing){
   const p=(a,b,z)=>F.p(x+size*(a*cos(turn)+z*sin(turn)),hip+b*size,-d+size*(z*cos(turn)-a*sin(turn)))
   rosette(kit,p,j%4===2?0x1b353c:0x971723,j+2)
  }
  for(let k=0;k<n;k++)pivots.push(x,-d,hip,dancing?-size:size)
  if(!dancing)K.shadow(x,d,.424,.397,.505,.224)
 }
 fan(-1.916,.791,0,.096,'phone',true)
 fan(.147,.749,0,-.314,'cup',true)
 fan(-.88,5.743,.777,1.258,'cup')
 fan(-.88,6.614,.776,1.702)
 fan(-.88,9.227,.776,1.286,'wave')
 fan(-.88,10.969,.777,1.639)
 fan(-.88,12.711,.776,1.326,'dance')
 fan(-.88,13.582,.776,1.378)
 fan(-.88,15.324,.776,1.133,'cheer')
 fan(-.88,16.195,.776,1.682,'cup')
 for(const [i,d]of tables.entries()){
  if(i!==2)fan(2.807,d+.097,.527,1.428,i===4?'cheer':'')
  if(i!==1&&i!==5)fan(2.089,d-.795,.577,.122,i===0?'phone':'wave')
  if(i===2||i===5)fan(2.086,d+.792,.577,PI-.518,i===5?'cup':'')
 }
 fan(-2.698,14.462,0,-1.486,'cup',true)
 fan(-.843,20.104,.181,PI,'dance',true)
 fan(-1.816,17.662,0,-.682,'wave',true)
 fan(2.813,18.541,0,.983,'dance',true)
 fan(1.957,17.899,0,.454,'cheer',true)
 // Keep the second shift in the same batch. Only draw them while the
 // DJ is on. The sign of the size marks a guest in the open aisle.
 const match=total
 fan(-.126,14.591,0,-1.091,'dance',true,true)
 fan(1.112,14.992,0,1.934,'cheer',true,true)
 fan(.211,15.739,0,-.127,'wave',true,true)
 fan(1.089,16.331,0,-1.073,'dance',true,true)
 fan(-.101,16.804,0,1.045,'dance',true,true)
 fan(.751,17.597,0,-.266,'cheer',true,true)
 fan(-.445,18.106,0,-.89,'dance',true,true)
 const crowd=B.mesh('Match crowd · scarves, jerseys and cups')
 crowd.geometry.setAttribute('fanPivot',new T.Float32BufferAttribute(pivots,4))
 crowd.castShadow=false;crowd.receiveShadow=false
 mat.vertexShader='attribute vec4 fanPivot;uniform vec3 pubBeat;uniform vec2 pubWalk;\n'+mat.vertexShader.replace('p=position;',`
   p=position;
   if(fanPivot.y< -19.5&&pubBeat.y<.12)p.y-=4.;
   float seed=dot(fanPivot.xy,vec2(26.477,8.331)),t=pubBeat.x+.16*sin(seed);
   float dy=(p.y-fanPivot.z)/abs(fanPivot.w);
   float upper=smoothstep(.01,.686,dy),head=smoothstep(.49,.646,dy);
   float swing=t*8.9+seed*.018;
   float turn=(.139*head+.037*upper)*sin(seed+t*1.193);
   bool dancing=fanPivot.w<0.;
   turn+=(dancing?.357:.166)*pubBeat.y*upper*sin(swing*.5);
   vec2 v=p.xz-fanPivot.xy;
   mat2 twist=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
   p.xz+=twist*v-v;
   n.xz=twist*n.xz;
   p.x+=upper*(.005*sin(seed+t*2.9)+.052*pubBeat.y*sin(swing*.5));
   p.y+=upper*(.006*sin(seed+t*2.17)+.044*pubBeat.y*cos(swing)+.105*pubBeat.z*abs(sin(8.87*t)));
   if(dancing){
    vec2 delta=fanPivot.xy-pubWalk;
    float dist=length(delta);
    vec2 aside=dist<.01?vec2(1.,0.):delta/max(dist,.01);
    vec2 shift=aside*max(0.,.658-dist);
    vec3 eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
    p.xz+=shift+sin(swing*.25)*smoothstep(-.79,.05,dy)*vec2(.12,.069);
    p.y+=smoothstep(-.81,.27,dy)*.056*sin(swing);
    float raised=smoothstep(.134,.263,length(v))*smoothstep(.266,.664,dy);
    p.y+=raised*.077*cos(.5*swing+clamp(v.x*3.,-1.,1.));
    p.xz+=raised*.057*sin(swing)*v;
    if(pubBeat.y<.12||distance(eye.xz,fanPivot.xy+shift)<.427)p.y-=4.;
   }
  `).replace('modelViewMatrix*vec4(position,1.)','modelViewMatrix*vec4(p,1.)')
 v.group.add(crowd)
 // The server is seen at close range, including over the counter.
 const server=patron(v,557,-2.679,8.174,-1.582,{standing:true,name:'Bar · service',uniform:'PHOENIX LANDING',
  size:1.017,build:.965,skin:0xc68765,hair:0x3d2720,beard:5,style:'tee',coat:0x202626,pants:0x33343b,
  eyes:0x34635f,fill:.462})
 return (dt,t)=>{
  const point=v.g.onFoot&&v.plan.local(v.g.onFoot.x,v.g.onFoot.z)
  if(point)walk.set(point.a,-point.d)
  crowd.geometry.setDrawRange(0,K.uniforms.pubBeat.value.y>.119?total:match)
  const ordering=v.task==='kitchen'
  server.step(dt,t,true,ordering&&sin(t*1.563)>.01)
 }
}

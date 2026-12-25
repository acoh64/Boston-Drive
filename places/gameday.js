import * as T from 'three'
import {band} from './session.js'
import {performer} from './players.js'
import {rallyTunes} from './rally.js'
import {pennants,tables,griddle} from './gateD.js'
import {footfall} from './footfall.js'
import {extras} from '../crowd/body.js'
import {clamp} from '../roads.js'
import {gates} from '../traffic/homeStand.js'
const {abs,sin,cos,atan2,PI,max,min,floor,hypot}=Math
const X=-31.7,Z=5.674
const navy=0x102947,red=0xb52231,white=0xefece0
const stage=[
 ['tuba',497,-1.96,-.12, .351,{coat:navy,hair:0x251810,skin:0x94593d,cap:navy,beard:9}],
 ['trumpet',817,-.838,.482,.097,{skin:0xd7ad86,coat:red,cap:red}],
 ['trumpet',961,.19,.398,-.056,{skin:0x9c5f47,coat:navy,bun:true,hair:0x1b1512}],
 ['trombone',1062,1.399,.282,-.227,{skin:0xe3c5a2,coat:red,hair:0x453121,beard:12}],
 ['kit',1075,2.143,-.394,-.302,{skin:0xb88357,coat:navy,cap:navy}]
]
const role=i=>i%7===0?'tourist':i%3?'sox':'fan'
// Gate D sits across Jersey just north of Van Ness. Feed its six lanes
// from the two sidewalks, instead of starting each line on the zebra
// crossing. Concentric turns keep everyone heading for their own scanner
// even as the rush reverses after the game.
function vanNess(j,d){
 const side=Math.sign(j),lane=2.5-abs(j)
 const bend=97.6,r=1.31+lane*.955
 const b=j===-2.5?d+.381:d // Leave room for the light pole at the curb.
 const path=[[bend+r,9.61+side*(20.36+.64*lane)]]
 for(let n=0;n<=6;n++){
  const angle=PI/12*n
  path.push([bend+r*cos(angle),b+side*r*(1-sin(angle))])
 }
 path.push([gates[1]+.634,d],[gates[1]-1.36,d])
 return path
}
export function fans(plan){
 const rests=[],moving=[]
 const path=(p,n,s)=>moving.push([p,n,s,role,.475])
 // Aim each stream through the centre of a different scanner lane.
 for(const sign of [-1,1]){
  const gate=sign<0?gates[0]:gates[1]
  for(const [i,j]of [-2.5,-1.5,-.5,.5,1.5,2.5].entries()){
   const d=9.61+j*1.776
   const line=sign<0?[[gate-5.453,d],[gate+1.36,d]]:vanNess(j,d)
   const dest=sign<0?[
    [[-38.1,3.276],[-32.54,2.549],[-18.794,3.143],[-1.894,3.133],[0,.943]],
    [[-38.22,6.396],[-36.432,8.232],[-33.076,9.676],[-30.787,9.923]],
    [[-39.613,9.096],[-34.263,11.331],[-24.916,11.128],[-12.401,8.99],[.294,7.19],[1.482,3.24],[.426,1.211]],
    [[-34.328,12.411],[-18.939,12.122],[-6.22,11.135],[6.613,10.841],[19.513,9.985],[35.991,8.112],[38,5.832],[39.192,3.092]],
    [[-37.725,13.299],[-21.316,13.167],[-17.743,13.005]],
    [[-37.929,14.09],[-34.883,13.337],[-31.29,13.449],[-28.483,14.226]]
   ][i]:[
    [[87.415,4.615],[83.855,3.818],[78.582,3.739],[69.917,3.754],[67,2.41]],
    [[80.593,6.881],[69.02,6.916],[58.004,6.619],[56.85,4.39],[56.73,3.085]],
    [[73.44,8.921],[43,8.315],[21.59,7.79],[6.852,6.816],[2.237,4.596],[.61,1.457]],
    [[86.391,10.384],[55.58,10.094],[22,9.205],[14,8.807],[2.156,6.864],[-1.715,4.74],[-.13,1.18]],
    [[69.682,11.96],[61.401,13],[59.64,17.508]],
    [[89.227,13.342],[86.837,13.361],[84.77,13.78],[83.451,14.187],[82.86,14.981],[82.83,17.836]]
   ][i]
   line.push(...dest)
   let length=0
   for(let k=1;k<line.length;k++)length+=hypot(line[k][0]-line[k-1][0],line[k][1]-line[k-1][1])
   path(line,Math.max(4,Math.round(length/(2.571+.54*(i%3)))),1.06+.094*(i%4))
  }
  for(const j of [-2,-1,1,2]){
   rests.push([gate-sign*1.671,9.61+j*1.776,1.37*sign,'usher'])
  }
 }
 for(let j=0;j<26;j++){
  const a=(j%13-6)*.162+(j>=13?-.079:0)
  const r=3.583+(j>=13?.915:0)+sin(7.6*j)*.216
  rests.push([X+r*sin(a),Z+r*cos(a),PI+a,role(j)])
 }
 for(const [i,[x,z]]of tables.entries()){
  const r=1.023
  for(const s of [-1,1]){
   const a=(i%2?.23:.41)*s
   rests.push([x+s*r*cos(a),z+r*sin(a),-PI*.5*s-a,role(i+s)])
  }
 }
 for(const x of [25.433,36.746,45.683,56.493,58.953]){
  const n=x===45.683?3:5
  for(let i=0;i<n;i++)rests.push([x+.146*sin(x*i),3.261+.684*i,PI+.071*cos(i),role(i)])
 }
 for(let j=0;j<6;j++)rests.push([15.708+2.212*j,15.259,-.242+sin(j*47.1),'staff'])
 for(let j=0;j<7;j++)rests.push([-14.425-j*.533,16.797-.181*sin(j),j===0?0:1.24,role(j)])
 const local=(x,z)=>{const {a,d}=plan.local(x,z);return[a,-d]}
 const stroll=(l,r,z,n)=>path([local(l,z),local(r,z-.27)],n,1.131)
 stroll(-1731,-1815,752.458,19)
 stroll(-1910,-1846,751.534,13)
 stroll(-1927,-1881,763.9,14)
 const [x,z]=griddle
 rests.push([...local(x,z-.934),-plan.yaw,'grill'])
 for(let i=0;i<11;i++){
  const l=x+.698*i+.096*sin(i*1.665)
  const d=z+1.012-.846*clamp(i*.472,0,1)+.191*cos(i*.747)
  rests.push([...local(l,d),-plan.yaw+(i?4.73:PI),role(i+3)])
 }
 for(const k of [1,-1]){
  const n=k<0?-55.819:111.4
  const a=k<0?-99.176:181.022
  const z=k<0?13.757:14.834
  if(k>0)path([[a,z],[n,z]],17,1.278)
  if(k<0)path([[-69.24,-67.15],[-79.72,-36.934],[-79.94,-33.916],[-57.499,2.4],[-47.181,3.08]],23,1.326)
 }
 return {moving,rests}
}
function dress(p,i){
 const plain=p.role==='fan'
 const uniform=p.role==='usher'||p.role==='staff'||p.role==='grill'
 if(plain||uniform){
  p.jacket=uniform?(p.role==='grill'?0x254c8e:p.role==='staff'?0x25342f:red):[navy,red,navy,white,0x748aa9][i%5]
  p.accent=uniform?navy:i%2?red:navy;p.hat=.19;p.bag=false
  if(uniform){
   p.pants=0x283044;p.phone=false
   p.uniform=extras.cap|extras.tee|(p.beard?extras.beard:0)
  }
 }
 if(!uniform&&i%11===3){p.cup=true;p.drink=red}
}

function musicians(group,g,plan){
 const troupe=stage.map(([kind,id,a,b,yaw,options])=>{
  const x=X+a,z=Z+b,y=g.height(...Object.values(plan.world(x,-z)))-plan.y+.112
  return performer({group},kind,id,x,-z,PI+yaw,{standing:true,fill:.277,...options,y})
 })
 const drum=troupe[4].root
 const side=new T.MeshStandardMaterial({color:0xa72c28,roughness:.373,metalness:.273})
 const head=new T.MeshStandardMaterial({color:0xfcf9e8,roughness:.528})
 for(const y of [0,.079,-.074]){
  const body=new T.Mesh(new T.CylinderGeometry(.239,.239,y?.024:.146,16),y?head:side)
  body.position.set(.035,.032+y,-.326);drum.add(body)
 }
 return troupe
}
// Personal space in the cross-flows near the stands. Solve with small
// persistent offsets, so crossing paths shoulder past one another and
// gradually merge back onto their own routes. No animation time is lost.
function personalSpace(){
 const grid=new Map(),visible=[]
 const key=(x,z)=>floor(x)*1000+floor(z)
 return (bodies,at,dt)=>{
  const damp=Math.exp(-dt*2.121)
  grid.clear();visible.length=0
  for(const p of bodies){
   if(abs(p.x-at.a)>46||abs(p.z+at.d)>46)continue
   if(!p.still){
    p.du=(p.du||0)*damp;p.dv=(p.dv||0)*damp
    p.x+=p.du;p.z+=p.dv
    visible.push(p)
   }
   const k=key(p.x,p.z)
   p.next=grid.get(k);grid.set(k,p)
  }
  const relax=1-Math.exp(-dt*32)
  for(const p of visible){
   let x=0,z=0
   const k=key(p.x,p.z)
   for(const i of [-1000,0,1000])for(let j=-1;j<2;j++){
    for(let a=grid.get(k+i+j);a;a=a.next){
     if(a===p||a.alpha<.24)continue
     const dx=p.x-a.x,dz=p.z-a.z
     const r=dx*dx+dz*dz
     if(r>.4356)continue
     const u=(.66/Math.sqrt(r+.001)-1)*(a.still?1:.56)
     x+=dx*u;z+=dz*u
    }
   }
   const dx=p.x-at.a,dz=p.z+at.d,d=hypot(dx,dz)
   if(d<1.23){
    const u=(1.23-d)*.626/max(.08,d)
    x+=dx*u;z+=dz*u
   }
   const X=clamp(p.du+x*relax,-.571,.571),Z=clamp(p.dv+z*relax,-.571,.571)
   p.x+=X-p.du;p.z+=Z-p.dv
   p.du=X;p.dv=Z
  }
 }
}
function cheers(v){
 const {g,plan}=v
 const {moving,rests}=fans(plan)
 function height(a,b){
  const {x,z}=plan.world(a,-b)
  let lift=.061
  // Follow the dropped curbs under the Van Ness crossing. The rest of
  // the concourse keeps its own datum, including the raised stands.
  if(a>89&&a<107&&g.rim){
   const road=abs(b-9.61)<4.57
   const ground=max(.016,g.rim.contact(x,z,road))
   lift+=(ground-lift)*clamp(min(a-89,107-a)*.25,0,1)
  }
  return g.height(x,z)-plan.y+lift
 }
 const people=footfall(v,moving,rests,{name:'Fenway faithful',range:86,seed:781523,clearance:.669,space:personalSpace(),height,reverse:()=>g.dispatch.day.outgoing,actor(p,t){
  if(p.role==='usher')p.wave=clamp(.274+1.21*sin(1.369*t+p.bias*18),0,1)
  if(p.role==='sox'&&p.still&&p.x< -23&&p.z<12)p.wave=.573+.414*sin(t*4.19+p.bias*13)
 }})
 people.bodies.forEach(dress)
 return people
}
export function gameDay(scene,g,mat,plan,audio,sound,listen,toast){
 const day=()=>g.dispatch?.day
 const bandPos=plan.world(X,-Z-2.107)
 const active=()=>day()?.open
 let group,local,onStage,live,people,track,song,now=0,muted=true
 function build(){
  group=new T.Group();group.name='Home game · access and crowd'
  local=new T.Group()
  local.position.set(plan.x,plan.y,plan.z);local.rotation.y=plan.yaw
  group.add(local)
  const v={g,plan:{...plan,range:317},group:local,audio,sound,get current(){return !muted},get time(){return now},get pulse(){return performance.now()*.001}}
  song=band(v,rallyTunes)
  onStage=new T.Group();local.add(onStage)
  people=cheers(v)
  pennants(group,g,mat,plan)
  scene.add(group)
 }
 g.activities.push({...bandPos,name:'Park Street Brass',action:'Request a tune',available:active,r:5.553,
  use(){
   if(!audio.enabled)listen()
   if(!song)build()
   song.set(song.index+1)
   toast('Now playing   ·   '+song.song.name)
  }
 })
 const [a,b]=griddle
 g.activities.push({x:a,z:b+1.071,name:'The Sausage Guy',action:'Hot or sweet?',available:active,r:3.25,
  use(){
   if(!audio.enabled)listen()
   sound.rush(3187,.61,.185,.742)
   sound.bell()
   track=((track??-1)+1)%3
   toast(['Hot Italian  ·  Peppers and onions','Sweet Italian  ·  Extra onions','Hot Italian  ·  Peppers and mustard'][track])
  }
 })
 function step(x,z,dt,t,inside){
  now=t
  const range=hypot(x-plan.x-55,z-plan.z+28)
  const loaded=active()&&range<266
  const dst=hypot(x-bandPos.x,z-bandPos.z)
  const playing=loaded&&!inside&&dst<53
  if(!playing&&!muted)song.leave()
  muted=!playing
  if(!loaded){if(group)group.visible=false;return false}
  if(!group)build()
  group.visible=true
  const near=plan.local(x,z)
  local.visible=range<228
  if(local.visible)people.step(dt,t,range,near)
  onStage.visible=dst<81
  if(onStage.visible){
   live??=musicians(onStage,g,plan)
   if(playing){
    const gain=clamp((52-dst)/42,0,1)**1.719
    song.step(dt,gain*(g.onFoot?.753:.408))
   }
   const u=playing?song.playing:t*4.014
   for(const a of live)a.step(dt,t,u,floor(u/8))
  }
  return playing
 }
 return step
}

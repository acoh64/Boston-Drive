import {site} from '../publicWorks.js'
import {chain} from '../places/tennis/surface.js'
import {courts,pressBox,softballSkin} from './survey.js'
import {tennis,fields,fences,stands,rectangle} from './diamonds.js'
import {circle} from './plan.js'
import {label,turn,pavement,iron,ivory} from './masonry.js'

const {PI,hypot,cos,sin,SQRT1_2}=Math
const green=0x3b7358,black=0x24302c,metal=0x88908c,clay=0xb27b51,chalk=0xf8f4e3

function chainLink({B,g,wire},height,edge,hood=false){
 const f=B.frame(0,0),c=height===3.041?iron:0x545b51
 const rim=height<1.5?0xd2ad50:c
 const side=edge[0][1]>0?-1:1
 for(let j=1;j<edge.length;j++){
  const [x,z]=edge[j-1],[u,v]=edge[j]
  const length=hypot(u-x,v-z),n=Math.ceil(length/(hood?3.9:3.508))
  const X=-(v-z)/length*1.252*side,Z=(u-x)/length*1.252*side
  const point=i=>{
   const a=x+(u-x)*i/n,b=z+(v-z)*i/n
   return [a,g.height(a,b),b]
  }
  let previous
  for(let i=0;i<=n;i++){
   const [a,y,b]=point(i)
   const foot=[a,y+.053,b],top=[a,y+height,b],high=[a+X,y+height+1.183,b+Z]
   if(i||j===1)f.beam([a,y-.062,b],[a,y+height+.052,b],hood?.069:.039,c)
   if(hood)f.beam(top,high,.058,c)
   if(previous){
    const [p,q,r]=previous
    const w=length/n
    f.beam(q,top,.036,rim)
    f.beam(p,foot,.025,c)
    wire.poly([p,foot,top,q],black,0,[0,0,w,0,w,height,0,height])
    if(hood){
     wire.poly([q,top,high,r],black,0,[0,0,w,0,w,1.72,0,1.72])
     f.beam(r,high,.048,c)
    }
   }
   previous=[foot,top,high]
  }
 }
}

function bleachers({B,g},x,z,a,w){
 const C=site(B,g,x,z,a)
 const n=Math.round(w/4.7)
 for(let j=0;j<n;j++){
  const l=w/n,u=(j+.5-n/2)*l
  const f=C.ground(u,0)
  for(const k of [-1,0,1]){
   const X=(l/2-.191)*k
   f.block(X,-.334,-1.199,.084,1.884,.091,metal)
   f.beam([X,.251,1.284],[X,1.297,-1.254],.046,black)
   f.beam([X,-.116,-1.191],[X,.167,1.268],.039,black)
  }
  for(let i=0;i<4;i++){
   const y=.411+.338*i,d=1.153-.767*i
   f.block(0,y,d,l-.023,.102,.372,0xbbc0bb,4)
   f.block(0,y+.094,d,l-.023,.031,.375,0xcecfc9)
   f.block(0,y-.086,d,l-.026,.109,.072,metal)
   if(i>0)f.block(0,y-.324,d+.398,l-.054,.073,.333,0x8c9790)
  }
  for(const s of [-1,1]){
   const X=(l/2-.268)*s
   f.beam([X,.21,1.308],[X,-.139,1.329],.043,black)
   f.beam([X,1.286,-1.365],[X,2.202,-1.365],.036,metal)
  }
  for(const y of [1.838,2.184])f.beam([-l/2,y,-1.365],[l/2,y,-1.365],.033,metal)
 }
}

function diamond({B,g,art},x,z,a,left,right,title,softball){
 const C=site(B,g,x,z,a)
 const arc=softball?softballSkin.map(p=>C.local(...p)):[[0,-2.986],[-2.2,-2.39],[-2.965,.07]]
 if(!softball){
  for(let j=0;j<=28;j++){
   const t=(j-14)*.095
   arc.push([15.137*sin(t),9.482+15.137*cos(t)])
  }
  arc.push([2.965,.07],[2.2,-2.39])
 }
 C.surface(arc,clay,4,.014,2.257)
 pavement(g,arc.map(p=>C.world(...p)))
 const run=18.288*SQRT1_2
 if(!softball){
  const grass=[[0,2.446],[run-2.489,run],[0,run*2-2.446],[2.489-run,run]]
  C.surface(grass,0x7f9b4e,4,.019,2.087)
 }
 const rubber=softball?13.11:14.02
 C.surface(circle(0,rubber,softball?2.442:2.815),0xaa7049,4,.023)
 C.ground(0,rubber).block(0,.021,0,.614,.043,.169,chalk)
 C.surface([[-.216,.377],[.216,.377],[.216,.161],[0,0],[-.216,.161]],ivory,4,.041)
 for(const s of [-1,1]){
  const l=(s===-1?left:right)*SQRT1_2
  C.path(0,0,l*s,l,.092,chalk,0,.035)
  const pole=C.ground(l*s,l)
  pole.beam([0,0,0],[0,5.389,0],.063,0xe7af37)
  pole.block(0,3.904,0,.122,1.507,.137,0xe4a433)
  C.post(l*s,l,.144)
  const path=[[.352,-.72],[1.167,-.72],[1.167,1.084],[.352,1.084],[.352,-.72]]
  for(let j=1;j<path.length;j++){
   const [u,v]=path[j-1],[U,V]=path[j]
   C.path(s*u,v,s*U,V,.056,chalk,0,.042)
  }
 }
 for(const k of [-1,0,1]){
  const f=C.ground(k*run,k?run:2*run,SQRT1_2,SQRT1_2)
  f.block(0,.011,0,.427,.067,.427,ivory)
  f.block(0,.077,0,.384,.018,.384,chalk)
 }
 const back=softball?[[643.77,96.22],[653.66,103.97]]:[[649.71,-63.21],[660.67,-58.85]]
 const [[A,D],[U,V]]=back
 const l=hypot(U-A,V-D)*(softball?-1:1)
 const q=B.frame((A+U)/2,(D+V)/2,(U-A)/l,(V-D)/l,g.height((A+U)/2,(D+V)/2))
 const sign=label(art,title,544,68,'#1a4134','#f4eecd','bold 35px Arial')
 q.block(0,3.706,0,5.105,.713,.153,green)
 sign(q,0,3.744,.079,5.053,.643)
 sign(turn(B,q,0,0,PI),0,3.744,.079,5.053,.643)
}

function hardCourt({B,g,wire},x,z,a){
 const C=site(B,g,x,z,a),f=C.ground(0,0)
 C.surface(rectangle(0,0,0,10.97,23.77),0xa44e3e,4,.021,2.493)
 for(const s of [-1,1]){
  for(const x of [4.115,5.485])C.path(s*x,-11.885,s*x,11.885,.055,chalk,0,.029)
  C.path(-5.495,s*11.885,5.495,s*11.885,.077,chalk,0,.031)
  C.path(-4.115,s*6.4,4.115,s*6.4,.053,chalk,0,.031)
  C.path(0,s*11.885,0,s*11.75,.06,chalk,0,.031)
  f.beam([s*6.403,0,0],[s*6.403,1.119,0],.051,black,7)
  f.beam([s*6.403,1.091,0],[s*6.403,1.137,0],.059,metal,7)
 }
 C.path(0,-6.4,0,6.4,.054,chalk,0,.029)
 const y=u=>.943+.156*(u/6.4)**2
 for(let i=0;i<12;i++){
  const u=(i-6)*6.4/6,v=(i-5)*6.4/6
  wire.poly([f.p(u,.045,0),f.p(v,.045,0),f.p(v,y(v),0),f.p(u,y(u),0)],black,1,[u,0,v,0,v,y(v),u,y(u)])
  B.poly([f.p(u,y(u)-.066,0),f.p(v,y(v)-.066,0),f.p(v,y(v),0),f.p(u,y(u),0)],ivory)
 }
 f.block(0,.018,0,.041,.957,.048,ivory)
}

function equipment(S){
 const f=S.ground(654.47,100.44,-.908,.42)
 f.block(0,-.322,0,5.69,3.322,3.315,0x908e81,2)
 f.block(0,2.964,0,5.956,.196,3.557,0x535955)
 f.block(0,3.138,0,5.964,.093,3.558,0x9a998b)
 f.block(0,-.289,0,5.765,.524,3.357,0x716d64,4)
 for(const s of [-1,1]){
  f.block(s*.53,.054,1.693,1.01,2.148,.108,0x315242)
  f.block(s*.124,1.038,1.766,.064,.274,.112,0xb5b19c)
  f.block(s*1.927,1.94,1.737,.74,.445,.09,0x424d48)
  for(let j=0;j<4;j++)f.block(s*1.927,1.969+j*.099,1.794,.712,.048,.056,metal)
 }
}

export function sports(ctx){
 const {B,S,art,g,group}=ctx
 const wire=chain()
 const local={...ctx,wire}
 S.surface(pressBox,0xb6b3a7,4,.014)
 S.surface(courts,0x446f58,4,.013)
 pavement(g,courts);pavement(g,pressBox)
 for(const t of tennis)hardCourt(local,...t)
 for(const edge of fences)chainLink(local,...edge)
 for(const field of fields)diamond(ctx,...field,field===fields[1])
 for(const stand of stands)bleachers(ctx,...stand)
 equipment(S)
 const f=S.ground(749.591,19.14,.147,.989)
 const q=turn(B,f,0,0,PI)
 q.block(0,1.258,0,1.186,.466,.071,green)
 label(art,'TENNIS COURTS',268,81)(q,0,1.283,.042,1.144,.407)
 const mesh=wire.mesh('Common · court mesh and ballfield backstops')
 mesh.castShadow=false
 group.add(mesh)
}

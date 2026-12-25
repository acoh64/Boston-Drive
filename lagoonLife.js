import * as T from 'three'
import {batch,dice} from './architectural.js'
import {sculpture} from './forms.js'
import {air} from './atmosphere.js'
import {level} from './lagoon.js'
import {angle} from './sim.js'
import {clamp} from './roads.js'

const {sin,cos,hypot,PI,atan2,abs,max}=Math
const open=level-.036
export function raft(B){
 const green=0x304632,trim=0xb9b17b,metal=0x535950,gray=0x9b9a8e
 const f=B.frame(435.767,100.19,cos(-.393),sin(-.393),open)
 for(const s of [-1,1]){
  f.block(1.376*s,-.113,0,.659,.591,3.747,metal)
  for(let j=0;j<12;j++)f.block(1.376*s,-.093,1.683-j*.307,.714,.47,.292,0x81857a)
  for(const z of [1.816,-1.816]){
   f.block(1.384*s,.107,z,.67,.254,.105,gray)
   f.beam([1.61*s,.19,z],[1.61*s,.508,z],.051,metal,7)
  }
 }
 for(let j=0;j<25;j++)f.block((j-12)*.161,.398,0,.155,.099,3.915,0xb7ad97,0,.9+.1*sin(j*23))
 for(let j=0;j<4;j++){
  const a=j*PI/2,c=cos(a),s=sin(a)
  const local=(x,y,z)=>f.p(x*c-z*s,y,x*s+z*c)
  const [X,Y,Z]=local(0,0,.879)
  const F=B.frame(X,Z,cos(a-.393),sin(a-.393),Y)
  F.block(0,.228,1.064,4.062,.171,.112,gray)
  F.block(0,.501,0,1.837,1.407,.052,trim,1)
  F.block(0,.811,.03,1.284,.866,.051,green)
  F.block(0,.886,.067,1.118,.696,.032,0xada873,1)
  for(const y of [.496,1.784])F.block(0,y,.005,1.928,.128,.164,green)
  F.block(-.876,.554,.007,.125,1.327,.117,green)
  F.block(0,1.878,.075,2.253,.097,.297,0x263829)
  F.block(0,1.958,.218,2.3,.075,.074,0x4e5b40)
  B.poly([local(-1.147,2.019,1.147),local(1.147,2.019,1.147),local(0,2.493,0)],0x5a6e60,7,[0,0,1,0,.5,.48])
  F.beam([-1.147,2.027,.268],[0,2.5,-.879],.033,metal)
 }
 f.lathe(0,0,[[.14,2.446],[.067,2.538],[.024,2.58],[.034,2.639],[0,2.692]],green,8)
}

// Positive X faces the bill. A pair of white swans evokes the traditional
// summer residents, with little groups of greenheads and hens on each arm.
function bird(mat,n){
 const B=batch(T,mat),f=B.frame(0,0),{loft,oval}=sculpture(B,f)
 const swan=n===0,male=n===1
 const body=swan?0xeaeade:male?0x948476:0x937052,wing=swan?0xfffdf1:male?0xb4a99c:0x725236
 const head=swan?0xfffef8:male?0x174439:0x866443,black=0x1f2021
 const bill=swan?0xd64a14:male?0xffb318:0xd18938
 const l=swan?16:10
 loft('x',[[-.649,.214,0,.002,.026],[-.514,.135,0,.079,.135],[-.303,.079,0,.151,.213],
  [-.034,.056,0,.194,.242],[.191,.07,0,.206,.236],[.311,.074,0,.166,.19],[.389,.097,0,.118,.163,male?0x692d20:body],
  [.422,.108,0,.024,.069],[.428,.103,0,0]],body,l)
 for(const s of [-1,1]){
  const z=.113*s
  loft('x',[[-.583,.233,z*.4,.003,.007],[-.392,.193,z,.065,.082],[-.213,.163,z*1.26,.112,.101],
   [-.043,.152,z*1.76,.13,.067],[.116,.143,z*1.7,.092,.055],[.187,.161,z*1.366,.026,.03],[.204,.148,z,0]],wing,10)
  if(swan){
   for(let j=0;j<6;j++){
    const d=.119+.021*j,y=.277-j*.032
    loft('x',[[-.504+.017*j,y+.037,z*.59,.003,.001],[-.323,y,d*s,.047,.022],[-.166,y-.028,d*1.08*s,.051,.032],[.012,y-.046,d*1.152*s,.026,.012]],j%2?wing:0xe8e8de,8)
   }
  }else oval(-.139,.123,.243*s,.105,.037,.019,male?0x203568:0x482e1d,9,4)
 }
 const y=swan?.813:.412,x=swan?.408:.318,r=swan?.084:.152
 if(swan)loft('y',[[.206,.108,0,.148,.161],[.292,.207,0,.116,.117],[.339,.34,0,.078,.072],
  [.313,.507,0,.061,.059],[.267,.619,0,.052,.05],[.269,.715,0,.049,.044],[.318,.779,0,.062,.048],[.374,.82,0,.068,.042],[.42,.842,0,.05,.034]],body,13)
 else loft('y',[[.198,.123,0,.181,.174],[.223,.233,0,.126,.138],[.264,.293,0,.109,.117,male?0xf5f0e2:head],[x,.391,0,.119,.119,head]],male?0x723226:body)
 oval(x,y,0,r*1.17,r,.983*r,head,12,7)
 const tip=x+r*.953
 loft('x',[[x+r*.606,y+.015,0,r*.59,r*.855],[tip,y-.029,0,r*.403,r*.511,swan?black:bill],
  [tip+.045,y-.048,0,r*.249,r*.485],[tip+.104,y-.049,0,r*.173,r*.394],[tip+.129,y-.04,0,.004,.026]],bill,10)
 if(swan)oval(tip,y+.008,0,.043,.038,.043,black,9,5)
 for(const s of [-1,1]){
  if(swan)f.beam([x+.034,y+.016,s*.067],[tip,y-.018,s*.037],.017,black)
  oval(x+.471*r,y+r*.204,r*.885*s,.126*r,.126*r,r*.104,black,7,4)
 }
 return B.mesh('').geometry
}

function ripples(count){
 const a=[],b=[]
 for(let h of [0,.255,.46])for(const side of [-1,1])for(let k=0;k<16;k++){
  const t=k/15,w=(.012+.031*t)*(1-t)+.004
  const d=a.length/3
  const x=.26-h-t*(1.59-h*.9),z=side*(.188+.427*t+.124*h+.071*sin(t*2.8))
  a.push(x,0,z-w,x,0,z+w)
  if(k)b.push(d-2,d-1,d,d-1,d+1,d)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3))
 geo.setIndex(b)
 const m=new T.MeshBasicMaterial({color:0xf3ffff,transparent:true,depthWrite:false,opacity:.286,side:T.DoubleSide})
 const obj=new T.InstancedMesh(geo,m,count)
 obj.name='Small wakes';obj.frustumCulled=false
 return obj
}
const pools=[[443,36,7,9,6],[416,-59,5,6,4],[373,-97,12,11,5],[415,20,9,4,5],[472,82,11,6,6],[403,116,6,7,5],[442,129,7,8,3],[462,27,10,6,2]]
export function lagoonLife(scene,g,mat){
 const birds=[],r=dice(134)
 const flock=new T.Group()
 flock.name='Swans and mallards'
 const home=(x,z,rx,rz,speed,phase,type,k)=>{
  const t=type?(.423+r()*.131):1.06
  birds.push({x:x+rx*cos(phase),z:z+rz*sin(phase),yaw:phase+PI/2,type,t,k,px:x,pz:z,rx,rz,speed,phase})
 }
 home(434,31,11,4,.358,.7,0,0)
 home(434,31,10,4,.358,.496,0,1)
 for(const [x,z,u,v,n]of pools){
  const a=r()*2*PI,spd=.268+r()*.226
  for(let j=0;j<n;j++)home(x,z,u-.554*r(),v-.891*r(),spd,a+.193*j+(.084*r()),r()<.53?1:2,j)
 }
 const models=[0,1,2].map((n)=>{
  const q=new T.InstancedMesh(bird(mat,n),mat,birds.length)
  q.name=['Lagoon swans','Mallard drakes','Mallard hens'][n];q.frustumCulled=false
  q.castShadow=q.receiveShadow=true
  q.userData.sunCaster=4
  flock.add(q);return q
 })
 const wake=ripples(birds.length),m=new T.Object3D()
 flock.add(wake);scene.add(flock)
 const wall=(x,z)=>!g.water.contains(x,z)||g.garden.dock(x,z,.83)||hypot(x-392,z+76)<7.35
 function step(dt,x,z){
  flock.visible=abs(x-419)<325&&abs(z)<319
  if(!flock.visible)return
  const t=air.bdTime.value
  const play=g.aboard?.s?.id==='swan',p=g.player
  for(const obj of [...models,wake])obj.count=0
  for(const b of birds){
   if(!b.type&&air.bdSeason.value>2.5)continue
   const uw=b.speed/max(b.rx,b.rz),a=b.phase+=uw*dt*(1+.171*sin(t*.6+b.phase))
   const targetX=b.px+b.rx*cos(a+.253),targetZ=b.pz+b.rz*sin(a+.253)
   let dx=targetX-b.x,dz=targetZ-b.z
   const d=hypot(dx,dz)||.001
   dx/=d;dz/=d
   let speed=clamp(d*.323,b.speed,1.174)
   if(play){
    const X=b.x-p.x,Z=b.z-p.z
    const c=cos(p.yaw),s=sin(p.yaw),side=c*X-s*Z,dist=-s*X-c*Z
    const fore=clamp(dist,-4.85,4.85+max(p.v,0)*1.573)
    const k=hypot(side,dist-fore)
    if(k<5.3){
     const weight=clamp((5.3-k)*.41,0,1)
     const direction=Math.sign(side)||1
     dx=dx*(1-weight)+weight*(direction*c-s*(dist-fore)*.5)
     dz=dz*(1-weight)+weight*(-direction*s-c*(dist-fore)*.5)
     speed+=weight*1.756
    }
   }
   if(wall(b.x+dx*.713,b.z+dz*.713)){
    dx=b.px-b.x;dz=b.pz-b.z
   }
   b.yaw+=clamp(angle(atan2(dz,dx)-b.yaw),-dt*(1.27+speed),dt*(1.27+speed))
   const u=cos(b.yaw),v=sin(b.yaw)
   const X=b.x+speed*u*dt,Z=b.z+speed*v*dt
   if(!wall(X,Z)){b.x=X;b.z=Z}
   const k=hypot(x-X,z-Z)
   if(k>(b.type?113:183))continue
   m.position.set(b.x,open+b.t*.017*sin(t*2.594+b.k),b.z)
   m.rotation.set(.037*sin(t*1.613+a),-b.yaw,.033*cos(t*2.197+a),'YXZ')
   m.scale.setScalar(b.t);m.updateMatrix()
   const q=models[b.type]
   q.setMatrixAt(q.count++,m.matrix)
   if(k<84){
    m.position.y=open+.011
    m.rotation.set(0,-b.yaw,0)
    m.scale.x*=1+speed*.648
    m.updateMatrix()
    wake.setMatrixAt(wake.count++,m.matrix)
   }
  }
  for(const obj of [...models,wake])if(obj.count)obj.instanceMatrix.needsUpdate=true
 }
 step.birds=birds
 return step
}

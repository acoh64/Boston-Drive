import * as T from 'three'
import {fabric} from '../tailor.js'
import {crowd} from './render.js'
import {links} from './limbs.js'
import {glints} from '../vehicleLights.js'
import {nightMix} from '../nightState.js'
import {extras,shades} from './body.js'

const {cos,sin,PI}=Math
const steel=0x9b9f9f,tyre=0x202125,black=0x1b1e23,ivory=0xf7f1dd,rubber=0x303130
const cadmium=0xffb82e,rose=0xe6152a,sky=0x2e7faa
const rim=.343,reach=.521
const frame=1,marker=3,city=1
const trueHands=[-.375,-.293]
// Bike parts and their rider have the same local frame, -Z forward.
// The two rims and pedals are separate joints. The fork, handlebar,
// cable guides and front wheel turn around an inclined steering tube.
function model(lod){
 const sharp=lod===0,mid=lod<2,n=sharp?30:mid?18:10,m=sharp?8:mid?6:4
 let bone=0,flag=0
 const layout=[],color=[],cache={}
 const F=fabric((p,key,t)=>{
  const dye=key<=marker?key:0
  layout.push(bone,dye,flag,0)
  if(dye)color.push(t,t,t)
  else{
   const c=cache[key]??=new T.Color(key)
   color.push(c.r*t,c.g*t,c.b*t)
  }
 })
 const {strand,oval,patch}=F
 const joint=(i,f=0)=>{bone=i;flag=f}
 const ball=(x,y,z,w,h,d,c)=>oval(x,y,z,w,h,d,c,m,sharp?6:4)
 const pipe=(a,b,r,c=frame,N=m)=>strand([[...a,r],[...b,r]],c,N)
 function tube(cx,cy,cz,R,r,c,N=n,k=m){
  patch(N,k,c,(u,v)=>{
   const x=v*2*PI,a=u*2*PI,d=R+r*cos(x)
   return [cx+r*sin(x),cy+sin(a)*d,cz+cos(a)*d,.953+.051*sin(a)]
  },true)
 }
 function ring(x,y,z,r,w,c,N=n){
  patch(N,1,c,(u,v)=>[x,y+sin(2*PI*u)*(r-w*v),z+cos(2*PI*u)*(r-w*v)],true)
 }
 function rack(x,y,z,w,h,d,c){
  const V=[[-1,-1,-1],[1,-1,-1],[-1,1,-1],[1,1,-1],[-1,-1,1],[1,-1,1],[-1,1,1],[1,1,1]]
  for(const [a,b,e,f] of [[0,1,2,3],[5,4,7,6],[0,2,4,6],[1,5,3,7],[3,7,2,6],[0,4,1,5]]){
   patch(1,1,c,(u,v,i,j)=>{
    const [l,t,q]=V[[a,b,e,f][i+2*j]]
    return [x+l*w/2,y+t*h/2,z+q*d/2,.859+t*.091]
   })
  }
 }
 for(let k=0;k<2;k++){
  joint(k+1)
  tube(0,0,0,322,21,tyre,n,sharp?10:mid?6:4)
  pipe([-61,0,0],[61,0,0],23,steel)
  for(const s of [-1,1]){
   ring(s*13,0,0,316,19,steel)
   ring(s*14,0,0,309,7,black)
   if(mid){
    ring(s*21,0,0,326,4,ivory)
    for(let i=0;i<(sharp?13:6);i++){
     const a=PI*(2*i+s*.22)/(sharp?13:6)
     pipe([s*34,sin(a)*15,cos(a)*15],[s*9,sin(a+.41*s)*301,cos(a+.41*s)*301],1.67,steel,3)
    }
    ring(s*30,0,0,72,28,steel,12)
   }
  }
  for(const s of [-1,1])ball(0,218*s,0,12,31,9,cadmium)
 }
 // Down tube, chain stays, seat post and split seat rails.
 joint(0)
 const axle=[0,316,24],top=[0,761,171]
 pipe(axle,top,23);pipe(top,[0,893,218],14,steel)
 pipe(axle,[0,658,-373],31);pipe([0,685,-372],[0,778,-349],35)
 joint(0,-city)
 pipe([0,749,162],[0,748,-351],21)
 if(mid){
  pipe([0,413,22],[0,571,-169],39,ivory)
  pipe([0,429,1],[0,454,-32],40,marker)
  pipe([0,555,-149],[0,597,-199],21,black)
 }
 joint(0,city)
 strand([[0,626,124,23],[0,515,45,34],[0,532,-75,36],[0,738,-344,27]],frame,m)
 joint(0)
 for(const s of [-1,1]){
  pipe([s*62,343,521],top,14)
  pipe([s*62,343,521],[s*42,316,24],15)
  if(mid){
   pipe([s*38,891,239],[s*13,904,129],8,steel)
   ball(s*41,913,247,53,27,94,tyre)
   ring(s*53,343,521,61,29,black,14)
  }
 }
 ball(0,918,184,47,25,112,black)
 ball(0,907,251,86,24,85,rubber)
 pipe([0,334,14],[0,396,-76],34,frame)
 pipe([-72,316,24],[72,316,24],37,steel)
 if(mid){
  for(const s of [-1,1])pipe([54,316+s*99,24],[54,343+s*63,521],5,black,5)
  pipe([-31,835,218],[31,835,218],18,black)
  ball(0,832,243,28,18,8,rose)
 }
 joint(0,city)
 rack(0,751,532,148,24,445,tyre)
 for(const s of [-1,1]){
  pipe([s*68,342,520],[s*68,743,703],8,black)
  pipe([s*68,744,377],[s*68,343,519],7,steel)
  rack(76*s,573,541,12,221,348,frame)
  rack(83*s,556,541,6,29,286,ivory)
  rack(83*s,512,513,6,18,229,0x78d6df)
 }
 rack(0,721,752,109,43,27,rose)
 joint(3)
 tube(57,0,0,91,8,steel,sharp?22:12,5)
 for(const s of [-1,1]){
  pipe([78*s,0,0],[81*s,0,171*s],15,black)
  pipe([79*s,0,171*s],[177*s,0,171*s],9,steel)
  if(mid)for(const i of [-1,1])pipe([42,i*91,0],[42,0,i*93],7,steel,4)
  joint(s===1?4:5)
  rack(0,0,0,104,19,67,rubber)
  if(mid)rack(s*51,0,0,6,14,49,cadmium)
  joint(3)
 }
 joint(6)
 // Head tube, fork, stem and handlebars are in frame coordinates.
 for(const s of [-1,1]){
  strand([[61*s,343,-521,13],[59*s,509,-432,17],[41*s,636,-385,21],[0,681,-369,19]],frame,m)
  if(mid)ball(s*58,346,-524,17,16,17,black)
 }
 pipe([0,769,-358],[0,925,-314],17,steel)
 for(const hi of [0,1]){
  joint(6,hi?city:-city)
  const x=hi?278:248,y=hi?1058:983,z=trueHands[hi]*1000
  pipe([0,921,-319],[0,y,z-37],17,black)
  for(const s of [-1,1]){
   strand([[0,y,z-37,14],[111*s,y-12,z-46,14],[197*s,y,z-14,14],[s*(x+59),y,z+14,14]],steel,m)
   pipe([s*(x-46),y,z-6],[s*(x+61),y,z+12],19,tyre)
   if(mid){
    ball(s*(x-60),y,z-15,20,29,26,black)
    pipe([s*(x-55),y,z-14],[s*(x+33),y-31,z-52],6,black)
    strand([[s*(x-42),y,z-25,4],[s*104,y-73,z-122,4],[s*41,773,-443,4],[s*28,644,-398,3]],tyre,4)
   }
  }
 }
 joint(6,city)
 if(mid){
  for(const y of [764,914]){
   for(const s of [-1,1]){
    pipe([s*179,y,-451],[s*179,y,-751],8,black)
    pipe([-179,y,s<0?-451:-751],[179,y,s<0?-451:-751],8,black)
   }
  }
  for(let i=0;i<7;i++){
   pipe([-174+58*i,765,-746],[-174+58*i,915,-746],6,black)
   for(const s of [-1,1])pipe([s*179,765,-751+50*i],[s*179,914,-751+50*i],5,black)
  }
  rack(0,767,-607,355,16,312,black)
  pipe([0,861,-355],[0,769,-526],14,black)
 }
 joint(6)
 ball(0,656,-419,41,33,43,tyre);ball(0,657,-458,26,21,8,0xffe9be)
 const mesh=F.mesh('Bicycle'),geo=mesh.geometry
 mesh.material.dispose()
 geo.setAttribute('bindInfo',new T.Float32BufferAttribute(layout,4))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 return geo
}

// Rotate each component around the head tube. The fork and wheel
// turn together. Hand targets follow those same transformed grips.
const V=()=>new T.Vector3()
const origin=V().set(0,.71,-.364),front=V().set(0,rim,-reach)
const axis=V().set(0,.966,.259).normalize(),M=new T.Matrix4(),steer=new T.Matrix4()
const arm=V(),bar=V(),pole=V(),shoe=V(),leg=V()
function fork(angle){
 steer.makeRotationAxis(axis,angle)
 return steer.setPosition(arm.copy(origin).sub(bar.copy(origin).applyMatrix4(steer)))
}
function rig(p,bone,pigment,t,write){
 pigment(1,p.hire?sky:p.frame)
 pigment(3,p.accent)
 bone(0,0,0,0)
 bone(1,0,rim,reach,-p.roll)
 write(6,fork(p.steer))
 M.makeRotationX(-p.roll).setPosition(front)
 write(2,M.premultiply(steer))
 const a=p.pedal
 bone(3,0,.316,.024,-a)
 bone(4,.133,.316+.171*sin(a),.024+.171*cos(a))
 bone(5,-.133,.316-.171*sin(a),.024-.171*cos(a))
}
// Vented bicycle helmet, chin straps and concealed ankle reflectors.
function helmet({section,select,strand,n,m,sharp,mid}){
 const shell=shades.brim
 select(1)
 section([[0,135,9,116,141,.61],[0,159,11,117,157,.78],
  [0,205,19,112,143],[0,249,24,78,112],[0,265,16,34,64],[0,267,18,1,2]],shell,n+3)
 section([[0,135,3,103,146],[0,149,9,119,156],[0,162,14,119,159]],black,n+3)
 if(mid)for(const s of [-1,1]){
  for(const i of [31,68])strand([[i*s,194,-119+(i-31)*.74,14,9],
   [i*s,233,-79+(i-31)*.29,16,7],[i*.72*s,257,9,13,7],[i*.77*s,242,112,7]],tyre,m,[0,1,0])
  strand([[s*82,146,-83,6],[s*78,76,-31,6],[s*75,46,-21,7],[s*53,1,-47,7],[s*14,3,-64,6]],tyre,4)
  strand([[s*87,151,116,6],[s*87,76,62,6],[s*72,48,-21,6]],tyre,4)
  if(sharp){
   strand([[s*17,192,156,11],[s*16,216,147,12]],ivory,5)
   strand([[s*97,189,-65,11],[s*109,197,14,7],[s*96,194,91,7]],black,5)
  }
 }
}
function pose(p,write,t){
 const foot=p.foot||0
 const hip=1.012+.009*cos(2*p.pedal)-.128*foot,sway=.016*sin(p.pedal)+.062*foot
 const upright=p.hire,flex=upright?.342:.674
 const A=sin(flex),B=cos(flex)
 M.makeRotationX(-flex).scale(leg.set(p.build,1,1)).setPosition(sway,hip,.203)
 write(0,M)
 M.makeRotationY(.14*sin(t*1.497+p.phase)+p.steer*.81).multiply(steer.makeRotationX(-.103))
 write(1,M.setPosition(sway,hip+B*.52-.011,.193-A*.52))
 fork(p.steer)
 for(const s of [-1,1]){
  const u=s<0?8:11
  arm.set(s*.211*p.build+sway,hip+B*.399,.203-A*.399)
  bar.set(s*(upright?.278:.248),upright?1.058:.983,trueHands[+upright]).applyMatrix4(steer)
  links(write,u,arm,bar,pole.set(s*.43,-1,.71),.297,.308,true)
  leg.set(s*.11+sway,hip,.196)
  const tilt=(-.109-.115*s*sin(p.pedal+.36))*(s>0?1-foot:1)
  const y=.316+s*.171*sin(p.pedal),z=.024+s*.171*cos(p.pedal)
  shoe.set(s*.133,y+.094*cos(tilt)-.108*sin(tilt),z+.108*cos(tilt)+.094*sin(tilt))
  if(foot&&s>0)shoe.lerp(arm.set(.31,.082,.233),foot)
  const j=s<0?2:5
  links(write,j,leg,shoe,pole.set(s*.123,.05,-1),.425,.425)
  write(j+2,M.makeRotationX(tilt).setPosition(shoe))
 }
}
export function cyclist(p,r){
 p.hire=r()<.518
 p.frame=[0x1e2b33,0xa8282e,0xf3e8ca,0x343343,0x4ba38a,0x72a3c3][Math.floor(r()*6)]
 p.scale=.942+.107*r();p.build=.904+.183*r()
 p.bag=r()<(p.hire?.73:.24);p.shades=r()<.395
 p.jacket=p.hire?p.jacket:[0xe66d36,0x2a3b46,0xb71831,0x47bfb7,0xedebdc,0xe2ec5b][Math.floor(6*r())]
 p.pants=[0x1e2029,0x23242b,0x314362,0x31383a][Math.floor(4*r())]
 p.hat=.634;p.helmet=true;p.steer=p.bank=p.grade=0
 p.roll=2*PI*r();p.pedal=PI*r()
 p.gear=p.hire?1.459:1.149
 p.pace=(p.hire?3.96:5.25)+r()*1.885
 return p
}
export const bikeKit={model,rig,flags:p=>p.hire?city:0}
const riderKit={pose,clothing:helmet,allowed:extras.tee|extras.shorts|extras.scarf|extras.long|extras.pack|extras.beard|extras.shades}
export function bikeGroup(scene,limit){
 const draw=crowd(scene,limit,{kit:bikeKit,name:'Trail bicycles',contrast:.395})
 const riders=crowd(scene,limit,{kit:riderKit,name:'Cyclists',contrast:0})
 const halos=glints(scene,limit*2,'Bicycle lamps')
 const obj=new T.Object3D(),ruby=new T.Color(0xff2512),led=new T.Color(0xfff8ed)
 return (list,g,clock)=>{
  draw(list,g,clock)
  riders(list,g,clock)
  if(nightMix.value>0)for(const p of list){
   const k=nightMix.value*p.alpha
   obj.position.set(p.x,p.base,p.z)
   obj.rotation.set(p.grade,p.yaw+PI,p.bank,'YXZ');obj.scale.setScalar(p.scale);obj.updateMatrix()
   halos.bulb(obj.matrix,0,p.hire?.729:.836,p.hire?.774:.265,.467,ruby,k*.47)
   halos.bulb(obj.matrix.multiply(fork(p.steer)),0,.663,-.482,.676,led,k*.593)
  }
  halos.flush()
 }
}

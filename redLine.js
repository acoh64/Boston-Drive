import * as T from 'three'
import {batch} from './architectural.js'
import {areaDetail} from './publicWorks.js'
import {panelAtlas,ink,rect} from './panels.js'
import {lamp,green,iron,granite} from './spans.js'
import {rail,railY,gauge,trainPoint,lineState,stationFrame,spacing,end} from './redRoute.js'

const {sin,cos,atan2,hypot,abs,min,max,PI}=Math
const tin=0x9d9c98,black=0x242b32,chrome=0xbfc6c5,scarlet=0xd11a27,red=0xad1721
function infrastructure(scene,g,B,L){
 const curb=0x958b80,q=0x525652
 function run(d,D,l,r,k,h,color,t=0){
  const a=rail(d,l,k),b=rail(d,r,k),c=rail(D,r,k),e=rail(D,l,k)
  const A=rail(d,l,h),F=rail(d,r,h),C=rail(D,r,h),E=rail(D,l,h)
  const length=(D-d)/2.4
  B.poly([A,F,C,E],color,t,[0,0,0,(r-l)/2,length,(r-l)/2,length,0])
  B.poly([a,e,c,b],color,0,null,.46)
  B.poly([e,a,A,E],color,0,null,.768)
  B.poly([b,c,C,F],color,0,null,.711)
 }
 for(let d=-521;d<end;d+=3.201){
  const D=min(end,d+3.201)
  run(d,D,-3.809,3.809,-.786,-.216,0x524740,4)
  for(const s of [-1,1]){
   const c=s*gauge(d)
   for(let i=0;i<5;i++){
    const p=d+i*.6402
    if(p>=D)break
    stationFrame(B,p,c).block(0,-.232,0,.214,.116,2.564,0x6b5d50,4)
   }
   for(const m of [-1,1]){
    const e=c+m*.718
    run(d,D,e-.051,e+.051,-.144,-.032,0x5d5142)
    run(d,D,e-.073,e+.073,-.044,.001,tin)
   }
   const a=c+s*1.117
   run(d,D,a-.084,a+.084,-.108,.146,0x39342e)
   run(d,D,a-.105,a+.105,.146,.182,0xc1bcb0)
   if(d>=243&&d<401){
    run(d,D,s*2.461,s*2.798,-1.099,-.424,0x273e3a)
    run(d,D,s*2.427,s*2.84,-1.124,-1.014,0x535857)
   }
   if(d>=397){
    const l=4.291*s
    const f=stationFrame(B,d,l)
    run(d,D,l-.137,l+.137,-1.144,1.255,green)
    run(d,D,l-.186,l+.186,-1.151,-1.013,0x394b44)
    run(d,D,l-.187,l+.187,1.187,1.323,0x4a5e53)
    f.block(0,-1.114,0,.164,2.41,.438,0x4d665f)
    if(d<450){
     f.block(0,1.245,0,.094,1.68,.132,0x78746c)
     run(d,D,l-.044,l+.044,1.29,2.826,0x8d8f83,7)
    }
   }
  }
  if(d>260&&d<481){
   const r=d<341?7.151:d<388?8.746:4.661
   const f=stationFrame(B,d)
   f.block(0,-1.019,0,.228,.314,2*r,green)
   f.block(0,-.774,0,.11,.07,r*1.925,0xbfb8a6)
  }
  if(d>179&&d<251)run(d,D,-3.353,3.353,-1.094,-.584,green)
 }
 // Fence and coping of the Main Street cut. At its western portal
 // train cars disappear naturally behind the street and tunnel roof.
 for(const s of [-1,1]){
  const t=stationFrame(B,-357)
  const xoff=s*3.592
  for(let d=-578;d<-352;d+=2.84){
   const [x,,z]=rail(d,xoff),base=g.height(x,z)
   const a=B.frame(x,z,L.u,L.v,base)
   a.block(1.424,-.103,0,2.87,.781,.332,curb,4)
   a.block(1.424,.671,0,2.87,.116,.422,granite)
   a.block(0,.76,0,.128,1.483,.128,iron)
   for(let j=0;j<11;j++)a.panel(.132+j*.258,.779,.028,.045,1.317,0x30393b)
   for(const h of [.896,1.953,2.104])a.block(1.424,h,0,2.88,.065,.063,iron)
  }
  t.block(0,-.369,xoff,9.556,.525,.464,granite)
 }
 const oldWall=g.portalWall
 g.portalWall=(x,z,r)=>x> -573&&x< -349.6&&abs(L.side(x,z))<3.587+r||oldWall?.(x,z,r)
 // Viaduct bents and the broad stone supports visible from Charles
 // Street. Locate the frame legs beyond the usable carriageway.
 for(const d of [280,299,319.27,335.211,350.2,367.8,391,423.7,443.3,459.5,478.28]){
  const [x,v,z]=rail(d),h=v-g.height(x,z),f=stationFrame(B,d)
  const wide=d>392?4.56:7.83,stone=d<324||d===350.2||d>470
  f.block(0,-1.476,0,1.021,.478,wide*2,green)
  f.block(0,-1.515,0,1.2,.132,wide*2+.21,0x283b37)
  for(const s of [-1,1]){
   const [X,,Z]=rail(d,s*(wide-.569))
   if(g.onRoad(X,Z,-.2))continue
   f.lathe(0,s*(wide-.569),[[.602,-h-.53],[.532,-h+.124],[.363,-h+.254],[.358,-1.777],[.494,-1.443],[.514,-1.372]],d>333&&d<400?chrome:0x554e43,10)
   g.addPost(X,Z,.345)
  }
  if(!stone||g.onRoad(x,z,.41))continue
  f.block(0,-h-.39,0,2.65,h-1.167,4.151,0x80786e,4)
  f.block(0,-2.12,0,2.938,.591,4.779,0x8f8b81,4)
  f.block(0,-h-.2,0,3.144,.811,4.881,0x726759,4)
  g.addPost(x,z,1.63)
 }
 for(let d=477;d<end;d+=3.024){
  const [x,v,z]=rail(d),h=v-g.height(x,z)
  stationFrame(B,d).block(0,-h-.611,0,3.216,max(.124,h-.235),8.772,0xa19487,2)
 }
 const f=stationFrame(B,500.42)
 f.block(8.19,4.331,0,18.89,.657,11.99,granite,2)
 for(const s of [-1,1])f.block(8.53,-2.451,5.287*s,19.17,6.956,1.284,0x776e67,2)
 if(!g.rapid)f.block(16.48,-1.12,0,.138,5.887,11.64,0x141419)
}
function emblem(art){
 return art.plate('T',102,102,(c,w,h)=>{
  for(const [r,col]of [[50,'#0a1016'],[44,'#fffefa']]){
   c.fillStyle=col;c.beginPath();c.arc(51,51,r,0,2*PI);c.fill()
  }
  rect(c,20,23,62,13,'#101316');rect(c,43,35,16,45,'#101316')
 })
}
function destination(art,dir){
 return art.plate(dir>0?'Ashmont':'Alewife',267,54,(c,w,h)=>{
  rect(c,0,0,w,h,'#140e0a')
  const text=dir>0?'ASHMONT':'ALEWIFE'
  ink(c,text,w/2,28,39,241,'#ffc760','bold 42px monospace')
  for(let i=0;i<w;i+=3.72)rect(c,i,0,.889,h,'#17100b99')
  for(let i=0;i<h;i+=3.72)rect(c,0,i,w,.77,'#17100b9f')
 })
}
export function carPosition(d,dir){
 // Rigid body between two trucks, independent suspension on the
 // approach ramps and the tight curve into the Cambridge Street portal.
 const [x,y,z]=trainPoint(d-dir*7.22,dir),[X,Y,Z]=trainPoint(d+dir*7.22,dir)
 const heading=atan2(Z-z,X-x)
 return {x:.5*(x+X),y:.5*(y+Y),z:.5*(z+Z),heading,pitch:atan2(Y-y,hypot(X-x,Z-z))}
}

function rollingStock(scene,finish){
 const cars=batch(T,finish),saloon=cars.frame(0,0)
 const glassMat=new T.MeshStandardMaterial({color:0x415363,opacity:.43,transparent:true,depthWrite:false,side:T.DoubleSide,metalness:.56,roughness:.173,envMapIntensity:1.18})
 const pane=batch(T,glassMat),glass=pane.frame(0,0),leaf=batch(T,finish),door=leaf.frame(0,0)
 const badge=panelAtlas(512,{brightness:.912}),Tmark=emblem(badge)
 const ribbed=0x999e9e,warm=0xffe6b2
 const tick=(x,y,z,w,h,l,col,t)=>saloon.block(x,y,z,w,h,l,col,t)
 tick(0,.866,0,20.726,.357,2.958,black)
 tick(0,1.135,0,20.767,.084,2.94,0x706762)
 tick(0,.29,0,8.817,.675,2.225,0x4b4c48,7)
 tick(0,3.483,0,20.734,.198,2.975,0xd3d0c6)
 tick(0,3.653,0,20.47,.195,2.594,chrome)
 tick(0,3.839,0,19.728,.08,1.878,tin)
 for(const a of [-1,1]){
  tick(6.785*a,3.873,0,4.18,.171,1.673,0x696961,7)
  tick(7.22*a,.248,0,3.158,.678,2.519,black)
  tick(10.349*a,.65,0,.36,.391,1.338,black)
  for(const x of [-1.046,1.046])for(const s of [-1,1]){
   const p=7.22*a+x
   saloon.beam([p,.383,.771*s],[p,.383,1.309*s],.375,0x393932,12)
   saloon.beam([p,.383,1.309*s],[p,.383,1.34*s],.167,0x595951,8)
  }
  const z=1.448*a
  const sideplate=cars.frame(0,0,a,0)
  tick(0,3.221,z,20.641,.321,.132,scarlet)
  tick(0,3.497,z*.979,20.631,.204,.138,chrome)
  for(const [x,w]of [[-9.463,1.75],[-3.82,6.158],[3.82,6.158],[9.463,1.75]]){
   tick(x,1.179,z,w,1.007,.11,chrome)
   tick(x,1.761,z,w,.343,.158,scarlet)
   tick(x,.937,z,w,.256,.131,0x7d7975)
   tick(x,2.112,z,w,.107,.146,black)
   for(let i=0;i<4;i++)tick(x,1.252+i*.117,z+a*.067,w,.019,.027,0x8e908d)
   const n=w<2?1:4
   for(let i=0;i<n;i++){
    const X=x+w*((i+.5)/n-.5)
    glass.panel(X,2.182,z+a*.033,w/n,1.031,0xffffff)
    for(const j of i?[-1]:[-1,1])tick(X+j*(w*.5/n-.071),2.164,z,.133,1.072,.105,black)
    if(i<n-1)tick(X+w*.5/n,2.177,z,.154,1.064,.116,chrome)
    tick(X,3.156,z,w/n,.08,.127,0x263338)
   }
   if(n>1){
    tick(x,1.242,a*1.118,w-.552,.342,.56,0x4a565f)
    tick(x,1.652,a*1.103,w-.455,.112,.574,0x9b4246)
    tick(x,1.681,a*1.32,w-.461,.601,.158,0x752629)
    for(const m of [-1,1]){
     const X=x+m*(w*.5-.158)
     tick(X,1.19,a*.834,.048,2.339,.052,chrome)
    }
    for(let i=-3;i<=3;i++){
     const X=x+i*.701
     if(sin(a*14+X*4)>-.013)continue
     const top=2.331+.104*cos(X*11),c=i%2?0x274964:0x3e3531
     tick(X,1.772,1.109*a,.365,top-1.804,.319,c)
     for(const m of [-1,1]){
      saloon.beam([X+m*.099,1.717,.964*a],[X+m*.096,1.688,.698*a],.081,black)
      saloon.beam([X+m*.096,1.689,.698*a],[X+m*.096,1.294,.674*a],.075,black)
     }
     saloon.lathe(X,1.093*a,[[.074,top-.092],[.118,top+.012],[.105,top+.167],[.107,top+.189,0x282723],[.01,top+.218,0x27231d]],i%3?0xb6846a:0xd7a481,7)
    }
   }
  }
  tick(0,3.409,a*.799,20.47,.062,.215,0xfff6df,16)
  tick(0,3.236,a*.676,19.66,.046,.055,0x9b9083)
  Tmark(sideplate,5.992,1.311,1.54,.383)
  Tmark(sideplate,-9.426,1.25,1.528,.382)
  // The front has two cab windows separated by the end storm door.
  const head=cars.frame(10.263*a,0,0,-a)
  head.block(0,1.136,0,2.978,2.41,.177,scarlet)
  head.block(0,1.934,.068,2.892,1.242,.109,0x192834)
  head.block(0,1.228,.151,.864,2.109,.115,0xa9abac)
  head.block(0,1.967,.225,.723,1.025,.06,0x394d56)
  head.block(0,1.669,.207,.899,.261,.077,scarlet)
  head.block(0,1.081,.07,2.986,.389,.204,chrome)
  for(const e of [-1,1]){
   head.block(e*1.117,1.513,.183,.392,.239,.061,black)
   head.block(e*1.119,1.547,.221,.276,.164,.037,warm,16)
   head.beam([e*.5,2.118,.16],[e*1.102,2.459,.156],.016,black)
   head.block(e*1.195,3.294,.13,.149,.121,.061,0xd93619,32)
  }
  for(const x of [-7.726,0,7.726]){
   tick(x,3.239,z,.815,.155,.188,black)
   tick(x,3.278,z+.097*a,.446,.077,.021,0xffc466,32)
  }
 }
 // One sliding door leaf, instanced at each of the thirty-six pairs.
 door.block(0,1.174,0,.764,2.065,.046,tin)
 door.block(0,1.757,.032,.749,.298,.03,scarlet)
 door.block(0,2.139,.039,.544,.948,.021,0x17202d)
 door.block(0,2.18,.056,.475,.865,.024,0x384a51)
 for(const i of [-1,1])door.block(i*.352,1.186,.038,.024,2.044,.036,0x434849)
 const m=new T.Object3D(),doorAt=new T.Object3D(),dAt=new T.Matrix4()
 function fleet(mesh,N){
  const o=new T.InstancedMesh(mesh.geometry,mesh.material,N)
  o.frustumCulled=false;o.name=mesh.name;o.count=0
  o.castShadow=mesh.material===finish;o.receiveShadow=o.castShadow
  if(o.castShadow)o.userData.sunCaster=4
  o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(o)
  return o
 }
 const body=fleet(cars.mesh('Red Line · rolling stock'),12)
 const glassCar=fleet(pane.mesh('Red Line · glazing'),12)
 const doors=fleet(leaf.mesh('Red Line · sliding doors'),12*12)
 const group=new T.Group()
 const emblems=fleet(badge.finish(group,'MBTA roundels')[0],12)
 const destinations=[1,-1].map(dir=>{
  const a=panelAtlas(512),d=destination(a,dir)
  d(cars.frame(10.487,0,0,-1),0,3.181,.007,1.16,.229)
  for(const j of [-1,1])d(cars.frame(0,0,j,0),2.12,3.268,1.535,1.061,.183)
  return fleet(a.finish(group,'Red Line · '+(dir>0?'Ashmont':'Alewife'))[0],6)
 })
 const all=[body,glassCar,doors,emblems,...destinations]
 function draw(train,x,z){
  if(!train.visible)return
  const {dir,d,opening}=train
  for(let j=0;j<6;j++){
   const t=d+dir*(2.5-j)*spacing
   if(t< -573||t>end+2.67)continue
   const p=carPosition(t,dir),dist=(p.x-x)**2+(p.z-z)**2
   if(dist>1180**2)continue
   m.position.set(p.x,p.y,p.z)
   m.rotation.set(0,-p.heading,p.pitch,'YXZ');m.updateMatrix()
   body.setMatrixAt(body.count++,m.matrix)
   glassCar.setMatrixAt(glassCar.count++,m.matrix)
   const dest=destinations[dir<0?1:0]
   dest.setMatrixAt(dest.count++,m.matrix)
   emblems.setMatrixAt(emblems.count++,m.matrix)
   for(const s of [-1,1])for(const a of [-7.726,0,7.726])for(const side of [-1,1]){
    // Each train opens on the outside platform only.
    const v=s===1?opening:0
    doorAt.position.set(a+side*(.384+.714*v),0,s*(1.449+.114*v))
    doorAt.rotation.y=s<0?PI:0;doorAt.updateMatrix()
    doors.setMatrixAt(doors.count++,dAt.multiplyMatrices(m.matrix,doorAt.matrix))
   }
  }
 }
 return (south,north,x,z)=>{
  for(const o of all)o.count=0
  draw(south,x,z);draw(north,x,z)
  for(const o of all){
   o.visible=!!o.count
   if(o.count)o.instanceMatrix.needsUpdate=true
  }
 }
}

export function redLine(scene,g,mat,L){
 const group=new T.Group(),B=batch(T,mat)
 infrastructure(scene,g,B,L)
 group.add(B.mesh('Red Line · third rail, sleepers and approach viaduct'))
 areaDetail(scene,'Kendall to Charles',-49,-814,1680,group)
 if(g.rapid){
  const station=g.rapid.path.lookup.get('chmnl')
  const arrivals=()=>{g.redLine={south:g.rapid.arrival(station,1),north:g.rapid.arrival(station,-1)}}
  arrivals()
  return arrivals
 }
 const move=rollingStock(scene,mat)
 let time=96
 g.redLine=lineState(time)
 return (dt,x,z)=>{
  time+=dt
  const state=g.redLine=lineState(time)
  move(state.south,state.north,x,z)
 }
}

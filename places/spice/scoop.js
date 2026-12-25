import * as T from 'three'
import {disposeObject} from '../../raceMarks.js'
import {clamp} from '../../roads.js'
import {dice} from '../../architectural.js'
import {station,weighAt,wells} from './display.js'
import {utensil,morsels,foot} from './cookware.js'
import {wok} from './wok.js'

const {PI,cos,sin,min,max,sqrt,exp,hypot}=Math
const {x:X,y:Y,d:D}=station
const lerp=(a,b,t)=>a+(b-a)*t
const ease=u=>{const s=clamp(u,0,1);return s*s*(3-2*s)}
const steel=0xb9c0c1,edge=0xede7cf

function basin(){
 // Pale glazed interior with cobalt bands and a rolled steel rim. A
 // shallow sloping side keeps the first few ingredients visible.
 return utensil('Counter · enamel mixing bowl',f=>{
  f.lathe(0,0,[[0,0],[.095,0],[.096,.006],[.135,.015],[.159,.029],[.177,.048],
   [.193,.081],[.199,.083,steel],[.201,.087,edge],[.199,.091,steel],[.194,.091,edge],
   [.189,.086,0x1d5084],[.185,.08,0xfdf4d9],[.181,.072,0x285884],[.18,.07,0xedce83],
   [.172,.054,0xfff8de],[.155,.034,0xe2decd],[.13,.021,0xd6d1bf],[.084,.013,0xecead5],[0,.013,0xfff7e3]],0x293d53,88)
  for(const y of [.051,.056])f.lathe(0,0,[[.156+y*.46,y],[.157+y*.46,y+.002]],0xbfa574,76)
 },.237)
}

function scale(){
 const canvas=document.createElement('canvas')
 canvas.width=384;canvas.height=80
 const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const lcd=new T.Mesh(new T.PlaneGeometry(.355,.09),new T.MeshBasicMaterial({map,toneMapped:false}))
 lcd.name='Scale · lb'
 lcd.position.set(-1.062,1.04,-weighAt.d)
 lcd.rotation.order='YXZ';lcd.rotation.set(-PI/2,PI/2,0)
 let value=''
 function set(pounds){
  const n=pounds.toFixed(2)
  if(n===value)return
  value=n
  c.fillStyle='#a8c488';c.fillRect(0,0,384,80)
  c.fillStyle='#1e3826';c.font='bold 66px monospace';c.textAlign='center';c.textBaseline='middle'
  c.fillText(n+' lb',192,43);map.needsUpdate=true
 }
 set(0)
 return {lcd,set,get value(){return +value}}
}

function tongs(side){
 const tool=new T.Group(),grip=side===1?0xaf2924:0x217451
 tool.name=side===1?'Red tongs · protein':'Green tongs · vegetable'
 const arms=[-1,1].map(s=>{
  const bar=utensil('Scalloped tong jaw',f=>{
   f.block(.148,-.011,-.002,.296,.022,.004,steel)
   f.block(.087,-.013,s>0?.001:-.007,.141,.026,.006,grip)
   for(let j=0;j<6;j++)f.block(.054+j*.015,-.012,-.007,.004,.024,.014,grip)
   for(let j=0;j<7;j++){
    const k=j/6
    const x=.254+.042*k
    const h=.011+.011*sin(PI*k)
    f.beam([x,-h,s*.004],[x,h,s*.004],.0047,j%2?steel:edge,9)
   }
   f.beam([.004,0,-.006],[.004,0,.006],.009,0x545656,10)
  },.197)
  bar.position.x=-.296
  tool.add(bar)
  return bar
 })
 // The tool origin follows the jaws. The grip position is returned in
 // the same space as the actor's elbow solver.
 function at(x,y,d,closed,tilt=.606){
  tool.position.set(x,y,-d)
  tool.rotation.z=-tilt
  const a=lerp(.133,.049,closed)
  arms[0].rotation.y=a;arms[1].rotation.y=-a
  return [x-.231*cos(tilt),y+.231*sin(tilt),-d]
 }
 return {tool,at}
}

const temp=new T.Object3D()
// One handful is a collection of independent pieces. They stay pinched
// in the jaws until the release, then tumble at slightly different times.
function handful(key,id,parent){
 const pan=wells.get(key),r=dice(9121+237*id+Math.round(pan.d*681))
 const shape=morsels(pan.name,B=>wok(B,325+id,true)(key,0,0,0))
 const mesh=new T.InstancedMesh(shape.geometry,shape.material,15)
 const shade=foot(.109,.364)
 shade.visible=false
 parent.add(shade)
 mesh.name='Scoop · '+pan.name
 mesh.frustumCulled=false
 mesh.visible=false
 parent.add(mesh)
 const chips=Array.from({length:mesh.count},(_,j)=>{
  const rad=.0163*sqrt(j),a=j*2.39996+r()*.4
  const dx=rad*cos(a),dz=rad*sin(a)
  return {dx,dz,y:.012+.022*r()+.037*(1-j/15),angle:r()*PI*2,
   size:1.32+r()*.583,delay:.167*r(),pitch:r()*.8-.27,roll:r()*.96-.42}
 })
 const start=id*.788
 function draw(index,total,weight,move){
  const n=max(6,total),tier=Math.floor(index/6)
  const angle=[PI,PI*2/3,PI*4/3,PI/3,PI*5/3,0][index%6]+tier*2.28
  const k=clamp((6/n)**.33,.47,1)*(.973+.029*weight)
  const radius=tier%2?.031:.078
  const dx=radius*cos(angle),dz=radius*sin(angle)
  const level=.013+.009*min(tier,6)+.01*min(2,tier)+weight*.0015
  const count=min(15,max(3,Math.round((84+weight*9)/n)))
  shade.visible=tier===0&&(!move||move.u>.879)
  shade.position.set(dx,.024,dz)
  mesh.count=count
  mesh.visible=!move||move.u>.298
  if(!mesh.visible)return
  for(let j=0;j<count;j++){
   const q=chips[j],t=move?clamp((move.u-.674-q.delay*.49)/.229,0,1):1
   const fall=t*t,spread=ease(t)
   const x=dx+q.dx*k,z=dz+q.dz*k
   const y=level+q.y*k+.024*clamp((hypot(x,z)-.068)/.071,0,1)
   const hop=.009*sin(PI*clamp((t-.786)/.214,0,1))
   if(move)temp.position.set(lerp(move.x-X+q.dx*.44,x,spread),lerp(move.y-Y+q.y*.327-.023,y,fall)+hop,
    lerp(D-move.d+q.dz*.388,z,spread))
   else temp.position.set(x,y,z)
   temp.rotation.set(q.pitch+(1-spread)*.9,q.angle+(1-t)*sin(start+j),q.roll-(1-t)*1.25)
   temp.scale.setScalar(q.size*k)
   temp.updateMatrix();mesh.setMatrixAt(j,temp.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
 return {key,pan,mesh,shade,draw,landed:false}
}

// A single bowl and one list of portions for the whole order. Reconcile
// against the ticket on edits so a removed scoop cannot arrive later.
export function counterService(parent,order,staff,sound){
 const area=new T.Group(),bowl=new T.Group(),readout=scale(),shade=foot(.229)
 area.name='Order at the counter'
 bowl.name='One dry pot · preparation to scale'
 bowl.add(basin())
 bowl.position.set(X,Y,-D)
 const tools=[tongs(1),tongs(-1)]
 area.add(bowl,shade,readout.lcd,...tools.map(q=>q.tool));parent.add(area)
 const scoops=[]
 let age=0,id=0,active=null,dirty=true,ready=false,weight=0,progress=0
 const pose={x:-2.041,d:D,focus:D,hand:null,down:false}
 function sync(){
  const keep=new Map()
  for(let i=0;i<scoops.length;){
   const q=scoops[i],n=(keep.get(q.key)||0)+1
   if(n<=order.get(q.key)){keep.set(q.key,n);i++;continue}
   if(q===active){active=null;age=0}
   disposeObject(q.mesh);disposeObject(q.shade)
   scoops.splice(i,1)
  }
  for(const k of order.pot){
   if(keep.get(k)){keep.set(k,keep.get(k)-1);continue}
   scoops.push(handful(k,++id,bowl))
  }
  dirty=true;ready=false
 }
 function place(x,y,d){
  bowl.position.set(x,y,-d)
  const lower=d>weighAt.d-.226?weighAt.y:Y
  shade.position.set(x,lower+.0015,-d)
  shade.material.uniforms.opacity.value=.58*(1-ease((y-lower)/.177))
 }
 function scoop(dt,t){
  if(!active){
   active=scoops.find(q=>!q.landed)
   age=0
  }
  const n=scoops.length
  if(dirty){
   for(let j=0;j<n;j++){
    const q=scoops[j]
    if(q.landed)q.draw(j,n,order.volume)
   }
   dirty=false
  }
  const tray=active?.pan,side=tray?.s||0
  const span=tray?Math.abs(tray.d-D):0
  const backlog=active?n-scoops.indexOf(active):0
  const pace=1+min(1.9,max(0,backlog-1)*.118)
  const before=age
  if(active)age=min(1,age+dt*pace/(.86+span*.33))
  const u=age,out=ease(u/.314),back=ease((u-.369)/.327),home=ease((u-.76)/.24)
  const reach=out*(1-back)
  pose.d=D+side*max(0,span-.417)*reach
  pose.x=-2.053+.071*reach
  pose.focus=D+side*span*reach
  pose.down=!!active
  const hands=[]
  for(const [j,pair]of tools.entries()){
   const s=j===0?1:-1
   pair.tool.visible=true
   const restY=1.189+.006*sin(t*2+j)
   let x=-1.654,y=restY,d=pose.d+s*.269,shut=.23
   if(side===s){
    const lift=sin(PI*back)
    x=lerp(lerp(lerp(x,tray.x,out),X,back),x,home)
    d=lerp(lerp(lerp(D+s*.269,tray.d,out),D+s*.023,back),D+s*.269,home)
    y=lerp(lerp(lerp(restY,1.074,out)+.074*sin(PI*out),1.281,back)+.132*lift,restY,home)
    shut=ease((u-.277)/.081)*(1-ease((u-.654)/.066))
    active.draw(n-backlog,n,order.volume,{x,y,d,u})
    if(before<.317&&u>=.317){
     sound.tone(2138,.035,.081,0,1807)
     sound.rush(3931,1.57,.077,.108)
    }
    if(before<.865&&u>=.865){
     sound.rush(side>0?649:1436,.93,.134,.161)
     sound.tone(794+backlog*7,.032,.19)
    }
   }
   hands.push(...pair.at(x,y,d,shut,.497+.212*(1-reach)))
  }
  pose.hand=hands
  if(active&&age>=1){
   active.landed=true;active=null
  }
 }
 function grip(x,y,d){
  return [x-.079,y+.067,-d-.166,x-.079,y+.067,-d+.166]
 }
 function weigh(t){
  // Set down both pairs of tongs, take the rim in two hands and carry
  // the bowl along the counter, clearing every pan and the raised scale.
  const set=ease(t/.259),reach=ease((t-.23)/.255)
  const lift=ease((t-.472)/.322),travel=ease((t-.68)/.916),lower=ease((t-1.539)/.293)
  const x=X-.063*lift*(1-lower),d=lerp(D,weighAt.d,travel)
  const y=Y+.226*lift-(.226+Y-weighAt.y)*lower
  place(x,y,d)
  pose.d=d;pose.focus=d;pose.x=-2.012;pose.down=t<2.185
  const hands=[]
  for(const [j,pair]of tools.entries()){
   const s=j===0?1:-1
   hands.push(...pair.at(-1.654+.305*set,1.189-.14*set,D+s*(.269-.057*set),.24+.52*set,.709-.71*set))
  }
  const picked=grip(x,y,d)
  const drop=ease((t-1.86)/.38)
  const rest=[-1.816,1.153,-d-.231,-1.816,1.153,-d+.231]
  pose.hand=hands.map((a,i)=>lerp(lerp(a,picked[i],reach),rest[i],drop))
  const on=t-1.814
  const tic=clamp(on/.476,0,1)
  const prev=weight
  weight=tic===1?order.net:Math.round(order.net*clamp((1-exp(-9*tic)*cos(tic*11.7)),0,1.085))
  if(prev===0&&weight>0){
   sound.tone(579,.113,.258,0,466)
   sound.rush(903,1.39,.13,.104)
  }
  if(tic<1)ready=false
  if(!ready&&tic===1){
   ready=true
   sound.tone(1684,.077,.138)
   sound.tone(2251,.049,.117,.102)
  }
  readout.set(weight*.01)
  progress=travel
 }
 function take(t){
  const s=ease(t/.34),k=ease((t-.29)/.37),go=ease((t-.531)/1.365)
  const d=weighAt.d+go*1.073
  const x=lerp(weighAt.x,-2.039,k)-go*.391
  const y=weighAt.y+.137*k+.038*go
  const h=grip(x,y,d)
  const rest=[-1.816,1.153,-d-.231,-1.816,1.153,-d+.231]
  pose.d=d;pose.focus=d;pose.x=lerp(-2.012,-2.476,k)-go*.387
  pose.down=t<.676
  pose.hand=rest.map((a,i)=>lerp(a,h[i],s))
  place(x,y,d)
  if(k>.092)readout.set(0)
 }
 function step(dt,t,page,elapsed){
  const weighing=page==='weigh'||page==='spice'||page==='confirm'
  const leaving=page==='cook'
  area.visible=weighing||leaving||['fill','welcome','veg','protein'].includes(page)
  if(!area.visible){staff.prep=null;return}
  staff.prep=pose
  if(weighing)weigh(page==='weigh'?elapsed:3)
  else if(leaving)take(elapsed)
  else{
   progress=0;ready=false;weight=0;readout.set(0)
   place(X,Y,D)
   scoop(dt,t)
  }
 }
 function pause(){staff.prep=null;area.visible=false}
 return {sync,step,pause,area,bowl,scoops,pose,get busy(){return scoops.some(s=>!s.landed)},
  get serving(){return active?.pan||scoops.find(s=>!s.landed)?.pan},
  get progress(){return progress},get ready(){return ready},get pounds(){return readout.value}}
}

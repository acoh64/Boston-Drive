import * as T from 'three'
import {olderStock} from './transit/typeSeven.js'
import {nose,mid,total,passengerUnit} from './transit/formation.js'
import {sameBore,below} from './transit/central.js'
import {batch} from './architectural.js'
import {panelAtlas,ink,rect} from './panels.js'
import {trolleyPosition,greenState,greenStart,greenEnd} from './greenRoute.js'

const {abs,PI}=Math
const mint=0x247955,green=0x126448,white=0xe6e7df,tin=0xaaaeae,grey=0x677379,carbon=0x292c2a,rubber=0x18211f
export function transitMark(art){
 return art.plate('T',166,166,(c,w,h)=>{
  for(const [r,k]of [[82,'#161917'],[72,'#fafaf7']]){
   c.beginPath();c.arc(83,83,r,0,2*PI);c.fillStyle=k;c.fill()
  }
  rect(c,32,37,102,20,'#121515');rect(c,72,57,22,71,'#121515')
 })
}
function badge(art,title){
 return art.plate(title,481,87,(c,w,h)=>{
  rect(c,0,0,w,h,'#100f0b')
  ink(c,title,w*.5,44,63,454,'#ffb746','700 65px monospace')
  for(let x=0;x<w;x+=5)rect(c,x,0,1.35,h,'#090c0d93')
  for(let y=0;y<h;y+=5)rect(c,0,y,w,1.35,'#090c0d94')
 })
}
// Three bodies and two flexible joints per 74-foot car. Each cab is
// reusable, facing outwards toward its coupler. Rails are at y = 0.
const L=nose/2
function cab(B,glaze,art){
 const f=B.frame(0,0),u=1.297
 f.block(-.497,.325,0,7.438,.327,2.518,mint)
 f.block(-.51,.671,0,7.486,.21,2.491,0x888272)
 f.block(-.312,3.048,0,7.842,.316,2.582,white)
 f.block(-.278,3.331,0,7.38,.16,2.267,tin)
 f.block(.838,3.456,0,3.107,.398,1.824,grey)
 f.block(.838,3.85,0,3.19,.041,1.903,tin)
 f.block(-2.273,3.441,0,2.068,.307,2.171,0x676d6e)
 f.block(.093,.102,0,1.861,.42,1.44,rubber)
 const right=B.frame(L,0,0,-1)
 const lampStrip=0xffe8b1
 for(const s of [-1,1]){
  const t=B.frame(0,s*u,s,0),v=s*u
  for(const x of [-.627,.736]){
   f.beam([x,.294,s*.591],[x,.294,s*.81],.303,carbon,10)
   f.beam([x,.294,s*.814],[x,.294,s*.859],.207,grey,9)
  }
  f.block(0,.371,s*.992,2.211,.254,.241,carbon)
  f.block(-.372,2.988,s*.654,7.524,.062,.169,lampStrip,16)
  f.block(.787,3.587,s*.943,2.913,.189,.022,carbon)
  for(let j=0;j<4;j++)f.block(.774,3.586+j*.058,s*.965,2.836,.016,.027,grey)
  const side=(a,b,count)=>{
   const X=(a+b)/2,w=b-a
   f.block(X,.349,v,w,.821,.069,green)
   f.block(X,1.143,v,w,.463,.083,white)
   f.block(X,1.559,v,w,.107,.081,rubber)
   f.block(X,2.771,v,w,.273,.088,0x242e2c)
   f.block(X,3.009,v,w,.093,.074,mint)
   for(let j=0;j<=count;j++){
    const q=a+j*w/count
    f.block(q,1.616,v,.116,1.264,.107,carbon)
    if(j===count)continue
    const tx=q+w/count/2
    glaze.frame(0,0).panel(tx,1.624,v,w/count-.076,1.249,0x9ccccc)
    f.block(tx,2.432,v,w/count-.037,.036,.063,black)
    f.block(tx,.912,v*.725,w/count*.897,.521,.522,0x43617b)
    f.block(tx,1.323,v*.824,w/count*.883,.592,.136,0x4d6b82)
    if(Math.floor(tx*9+s*1.74)%4){
     const hue=s*tx>0?0x465d76:0xa07a4f,skin=tx<0?0xc79261:0xe3ad73
     f.block(tx,1.311,s*.818,.4,.627,.282,hue)
     f.lathe(tx,s*.818,[[.099,1.882],[.121,2.039],[.085,2.202],[0,2.219]],skin,6)
     f.lathe(tx,s*.817,[[.119,2.108],[.124,2.163],[.072,2.254],[0,2.254]],0x463123,6)
    }
   }
  }
  const black=0x272f2d
  side(-4.115,-3.506,1);side(-2.196,1.071,3);side(2.368,3.495,1)
  for(const d of [-2.85,1.718]){
   f.block(d,.427,s*1.249,1.307,.216,.132,carbon)
   f.block(d,.446,s*1.339,1.31,.083,.176,0xd6bb74)
   f.block(d,2.799,s*1.276,1.378,.249,.139,white)
   f.block(d,1.042,s*.762,.048,1.949,.048,0xf5b953)
   f.block(d,2.556,s*1.35,.096,.073,.084,0xffb74c,16)
  }
  transitMark(art)(t,.648*s,1.134,.061,.435,.435)
  // Tapered black windshield and the green and white cowling.
  const points=(a,b,y,Y)=>[f.p(a,y,s*1.304),f.p(b,y,s*.932),f.p(b,Y,s*.934),f.p(a,Y,s*1.302)]
  for(const [y,Y,c] of [[.344,1.191,green],[1.191,1.543,white],[1.543,2.929,rubber],[2.929,3.262,white]]){
   B.poly(points(3.491,4.131,y,Y),c)
   right.block(0,y,-.209,1.915,Y-y,.176,c)
  }
  f.beam([3.267,2.632,v],[3.947,2.323,s*1.477],.032,carbon)
  f.block(3.773,2.024,s*1.464,.159,.482,.106,rubber)
  f.block(3.681,2.063,s*1.48,.037,.371,.111,tin)
  for(const j of [-1,1]){
   right.block(s*.806+j*.09,1.231,-.093,.143,.154,.076,black)
   right.block(s*.806+j*.09,1.244,-.048,.123,.116,.039,0x7c817c,8)
  }
  right.block(.703*s,2.833,-.072,.131,.086,.057,0xef8a34,16)
  right.block(.86*s,.96,-.089,.127,.103,.045,0x991613)
  right.panel(s*.448,1.612,-.092,.851,1.163,0x778c92,8)
  right.beam([s*.694,1.605,-.041],[.09*s,2.273,-.052],.014,carbon)
 }
 f.block(4.118,.468,0,.207,.287,2.127,carbon)
 f.block(4.212,.314,0,.337,.371,.581,blackMetal)
 f.block(-4.1,.49,0,.144,2.81,2.413,grey)
 transitMark(art)(right,0,.821,-.039,.323,.323)
}
const blackMetal=0x2f3435
function middle(B,glaze){
 const f=B.frame(0,0)
 f.block(0,.142,0,1.75,.336,1.643,carbon)
 f.block(0,.331,0,4.328,.385,2.543,mint)
 f.block(0,3.051,0,4.311,.34,2.568,white)
 for(const s of [-1,1]){
  for(let j=0;j<7;j++)f.block(s*(2.104+j*.134),.381,0,.14,2.864,2.476+.151*(j%2),j%2?0x414644:0x6b716e)
  f.block(0,.663,s*1.265,4.25,.511,.079,green)
  f.block(0,1.166,s*1.265,4.271,.465,.088,white)
  f.block(0,2.811,s*1.257,4.291,.206,.121,carbon)
  f.block(0,3.009,s*1.272,4.243,.089,.074,mint)
  glaze.frame(0,0).panel(0,1.626,s*1.274,4.224,1.213,0xaccac8)
  for(let j=-2;j<=2;j++)f.block(j,1.628,s*1.267,.079,1.263,.107,carbon)
  const k=s
  f.beam([-.923,3.694,k*.349],[.639,4.486,k*.414],.063,carbon,5)
  f.beam([.639,4.49,k*.414],[-.537,5.217,k*.453],.043,carbon,5)
  if(s>0)f.block(-.534,5.19,0,.154,.074,1.876,blackMetal)
  if(s>0)f.block(0,3.351,0,3.747,.323,1.662,grey)
  f.block(0,2.952,s*.725,4.183,.109,.134,0xffedc4,16)
 }
}
function leaf(B){
 const f=B.frame(0,0)
 f.block(0,.556,0,.638,2.376,.081,white)
 f.block(0,.582,.045,.618,.549,.014,mint)
 f.block(0,1.27,.048,.537,1.392,.038,carbon)
 f.panel(0,1.334,.073,.418,1.262,0x355259,8)
 for(let i of [-1,1])f.block(i*.309,.535,.069,.034,2.41,.065,carbon)
}
export function trolleys(scene,mat,network){
 const capacity=network?152:40
 const glass=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.43,shininess:78,depthWrite:false,side:T.DoubleSide})
 const c=batch(T,mat),cg=batch(T,glass),m=batch(T,mat),mg=batch(T,glass),d=batch(T,mat),art=panelAtlas(256)
 const group=new T.Group(),all=[]
 function stream(mesh,n=capacity){
  const o=new T.InstancedMesh(mesh.geometry,mesh.material,n)
  o.frustumCulled=false;o.name=mesh.name;o.castShadow=o.receiveShadow=mesh.material===mat
  if(o.castShadow)o.userData.sunCaster=4
  o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(o);all.push(o)
  return a=>o.setMatrixAt(o.count++,a)
 }
 cab(c,cg,art);middle(m,mg);leaf(d)
 const end=stream(c.mesh('Green Line · cab')),side=stream(cg.mesh('Green Line · saloon windows')),logo=stream(art.finish(group,'Green Line · T')[0])
 const hinge=stream(m.mesh('Breda · articulation')),pane=stream(mg.mesh('Breda · low floor'))
 const door=stream(d.mesh('Green Line · door leaf'),capacity*8)
 const lamps=new T.MeshBasicMaterial({color:new T.Color().setScalar(4.896),vertexColors:true})
 const head=batch(T,lamps),tail=batch(T,lamps)
 for(const s of [-1,1]){
  for(const j of [-1,1])head.frame(L,0,0,-1).block(s*.806+j*.09,1.244,-.012,.127,.119,.029,0xffffe9,16)
  tail.frame(L,0,0,-1).block(.86*s,.96,-.042,.13,.107,.033,0xff2515,16)
 }
 const lead=stream(head.mesh('Green Line · headlights')),rear=stream(tail.mesh('Green Line · markers'))
 const older=network&&olderStock(stream,mat,glass,lamps,transitMark,badge,capacity)
 const dest=new Map()
 const label=(line,terminal)=>line+'  '+terminal.toUpperCase().replace('GOVERNMENT CENTER','GOVT CENTER').replace('MEDFORD/TUFTS','MEDFORD / TUFTS').replace('HEATH STREET','HEATH ST')
 function destination(title){
  if(dest.has(title))return
  older?.sign(title)
  const text=panelAtlas(512),sign=badge(text,title)
  sign(c.frame(L,0,0,-1),0,2.771,-.068,1.179,.212)
  for(let i of [-1,1])sign(c.frame(0,1.349*i,i),-.47*i,2.798,.007,1.166,.202)
  dest.set(title,stream(text.finish(group,'Green Line · '+title)[0]))
 }
 for(const r of network?.routes||[{line:'E',in:'Medford/Tufts',out:'Heath Street'}]){
  destination(label(r.line,r.out));destination(label(r.line,r.in))
 }
 const rigid=new T.Object3D(),local=new T.Object3D(),matrix=new T.Matrix4()
 const put=(r,s)=>{
  rigid.position.set(r.x,r.y,r.z)
  rigid.rotation.set(0,-r.angle+(s<0?PI:0),r.pitch*s,'YXZ')
  rigid.updateMatrix()
  return rigid.matrix
 }
 return (time,x,z)=>{
  for(const o of all)o.count=0
  const states=network?network.advance(time,x,z):greenState(time)
  const tunnel=network?.watch?.tunnel
  for(const state of states){
   const {dir,d,station,opening,route}=state
   if(route&&(state.x-x)**2+(state.z-z)**2>988**2)continue
   if(route?.metro&&tunnel&&(!sameBore(state.path,tunnel.path,d)||abs(d-tunnel.d)>392))continue
   if(!route?.metro&&below(tunnel)&&(state.distance< -50||state.d>55))continue
   const line=route?.metro&&tunnel&&state.path!==tunnel.path?tunnel.path:state.path
   const pose=line?(a,s,len)=>{
    const at=state.distance+(a-d)*dir*state.direction
    if(line===state.path)return line.pose(at,state.direction,len)
    const pt=state.path.pose(at,state.direction,len)
    const from=state.path.sample(at),to=line.sample(at)
    return {...pt,x:pt.x+(to.x-from.x),z:pt.z+(to.z-from.z),y:pt.y+line.y(at)-state.path.y(at)}
   }:trolleyPosition
   const title=label(route?.line||'E',state.destination||(dir===1?'Heath Street':'Medford/Tufts'))
   const display=dest.get(title)
   for(const delta of [-1,1]){
    if(network?.watch?.ride&&network.watch.number===state.number&&network.watch.angle>=2&&delta===dir*passengerUnit(state))continue
    const t=d+delta*(total+.182)*.5
    if(!route&&(t<greenStart||t>greenEnd))continue
    if(route&&!route.metro&&!route.north&&t>route.service.end-13)continue
    const r=pose(t,dir,mid)
    if((r.x-x)**2+(r.z-z)**2>958**2)continue
    const core=put(r,1)
    if(older&&delta===dir*state.seven){
     older.place({state,pose,put,at:t,core,title})
     continue
    }
    hinge(core);pane(core)
    for(const s of [-1,1]){
     const a=put(pose(t+dir*s*(mid+nose)*.5,dir,nose),s)
     end(a);side(a);logo(a);display(a)
     if(delta*dir===s)(s===1?lead:rear)(a)
     for(let i of [-1,1]){
      const open=i*s===(station==='Lechmere'||state.island?-1:1)?opening:0
      local.rotation.y=i<0?PI:0
      for(let k of [-1,1])for(const X of [-2.85,1.718]){
       local.position.set(X+k*(.322+.599*open),0,i*(1.301+.141*open));local.updateMatrix()
       door(matrix.multiplyMatrices(a,local.matrix))
      }
     }
    }
   }
  }
  for(let o of all){
   o.visible=o.count!==0
   if(o.visible)o.instanceMatrix.needsUpdate=true
  }
  return states
 }
}

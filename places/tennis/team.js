import * as T from 'three'
import {random,clamp} from '../../roads.js'
import {crowd} from '../../crowd/render.js'
import {nightMix} from '../../nightState.js'
import {pose} from './mechanics.js'
import * as kit from './kit.js'
import {footing} from './footing.js'
import {courts} from './plan.js'
import {match,radius} from './rally.js'

const {abs,hypot,min,max}=Math

export function pointSounds(v){
 const rand=random(21843)
 return (what,data,volume,pan=0)=>{
  const bus=v.sound
  if(!bus.enabled||!v.current||volume<.021)return
  const gain=volume*(.85+.18*rand())
  const tone=(f,l,d,end,delay=0)=>bus.tone(f,gain*l,d,delay,end,'sine',pan)
  const air=(f,q,l,d,delay=0)=>bus.rush(f,q,l*gain,d,delay,pan)
  if(what==='hit'){
   const svc=data.kind==='serve'
   const base=201+rand()*42+(svc?56:0)
   tone(base,.156,.128,base*.61)
   tone(base*2.16,.088,.093,base*1.76)
   tone(base*3.1,.053,.135,base*2.8)
   air(1309,1.8,.411,.061);air(3718,2.1,.183,.035)
   air(680,.9,.293,.101,.056)
   tone(base,.034,.179,base*.73,.067)
  }else if(what==='bounce'){
   tone(313,.081,.091,124);air(743,1.83,.214,.094)
   air(1810,1.53,.234,.044)
  }else if(what==='screen'){
   air(410,1.2,.359,.242);air(2910,1.2,.079,.132)
  }else if(what==='split'){
   const f=1201+rand()*260
   air(f,9,.176,.121);tone(f,.031,.099,f*1.654)
   air(3884,13,.072,.077,.053)
  }
 }
}
function balls(group){
 const ball=new T.SphereGeometry(radius,16,12),obj=new T.Object3D()
 const mat=new T.MeshLambertMaterial({color:0xeafa40,emissive:0x9aa826,emissiveIntensity:.45})
 const gear=new T.InstancedMesh(ball,mat,12)
 gear.name='W53 · in play'
 const floor=new T.CircleGeometry(1,14).rotateX(-Math.PI/2)
 const shadow=new T.InstancedMesh(floor,new T.MeshBasicMaterial({color:0x021629,transparent:true,opacity:.402,depthWrite:false}),12)
 shadow.name='W53 · bounce shadows'
 for(const m of [gear,shadow]){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(m)}
 function draw(i,game,main){
  const {x,y,z}=game.ball
  const size=main?1.081+clamp((15-z)/24,0,1)*1.32:1.06
  obj.position.set(x+courts[i],max(y,radius*size),z)
  obj.scale.setScalar(size)
  obj.updateMatrix();gear.setMatrixAt(i,obj.matrix)
  obj.position.y=.012
  obj.scale.setScalar((radius+y*.022)*size)
  obj.updateMatrix();shadow.setMatrixAt(i,obj.matrix)
 }
 function end(){
  mat.emissiveIntensity=.422+.272*nightMix.value
  gear.instanceMatrix.needsUpdate=true;shadow.instanceMatrix.needsUpdate=true
 }
 return {draw,end}
}

// One 24-person palette. Each actor keeps their clothing while positions,
// grips and the direction of the sun update independently every frame.
export function practice(v){
 const {group,g,plan}=v
 const audio=pointSounds(v),foot=footing(group),equipment=balls(group)
 const team=crowd(group,24,{local:true,contrast:.43,name:kit.teamName,kit:{...kit,planar:true,
  pose:(p,write)=>foot.impression(p,pose,write)}})
 const uniforms=Array.from({length:24},(_,i)=>kit.uniform(i))
 let selected=6,eyeX=0,slow=1,playing=null,iteration=1,loading=true
 const spectators=courts.map((x,i)=>match(i,'watch',(what,data)=>{
  if(loading||what!=='hit'&&what!=='bounce'&&what!=='screen'||!v.current)return
  const focus=v.busy&&i===selected
  const d=abs(x-eyeX)
  if(!focus&&d>37)return
  const gain=focus?.63:v.busy?.032:.461*(1-d/44)
  audio(what,data,gain,focus?clamp(data.ball.x*.127,-1,1):Math.sign(x-eyeX)*min(.78,d*.04))
 }))
 loading=false
 function switchTo(i){
  selected=(i+12)%12
  return spectators[selected]
 }
 function play(mode,signal){
  playing=match(selected,mode,(what,data)=>{
   if(what==='hit'||what==='bounce'||what==='screen'){
    audio(what,data,.96,clamp(data.ball.x*.124,-1,1))
    if(what==='hit'&&data.pace>.618)audio('split',data,.41)
   }
   signal(what,data)
  },30857+iteration++*931)
  return playing
 }
 function close(){playing=null;slow=1}
 function step(dt,t,d){
  const footPos=g.onFoot||g.player
  const observer=footPos&&Number.isFinite(footPos.x)?plan.local(footPos.x,footPos.z):{a:0,d:0}
  eyeX=v.busy?courts[selected]:observer.a
  const eyeZ=v.busy?0:-observer.d
  foot.begin()
  for(let i=0;i<courts.length;i++){
   const watched=i===selected&&v.busy
   const game=watched&&playing?playing:spectators[i]
   game.step(dt*(watched?slow:1))
   const X=courts[i]
   for(const runner of game.players){
    const p=uniforms[runner.number]
    p.scale=runner.scale;p.x=runner.x+X;p.z=runner.z
    p.runner=runner;p.game=game
    p.range=watched?1:hypot(p.x-eyeX,p.z-eyeZ)
    if(!v.current&&d>118)p.range=max(p.range,d-98)
   }
   equipment.draw(i,game,watched&&!!playing)
  }
  team(uniforms,g,t)
  foot.finish()
  equipment.end()
 }
 return {spectators,uniforms,step,switchTo,play,close,
  get slow(){return slow},set slow(n){slow=n},get index(){return selected},get game(){return playing||spectators[selected]}}
}

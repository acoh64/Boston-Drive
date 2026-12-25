import * as T from 'three'
import {plaza} from './slidePlaza.js'
import {playground,steelSlide} from './slideModel.js'
import {slideRider} from './slideRider.js'
import {counts} from './stats.js'
import {track,opening,newRide,power,braceStart,braceEnd,pressRide,stepRide,leanCue,breakdown} from './slideTrack.js'

const $=id=>document.getElementById(id)
const v=(...a)=>new T.Vector3(...a)
const smooth=T.MathUtils.smoothstep
const mph=m=>Math.round(m*2.23694)
function set(el,text){
 if(el.textContent!==String(text))el.textContent=text
}

// Render on the city's context. Capture static reflections once per visit,
// and leave the drive's camera, day/night lighting and car state untouched.
function setUp(renderer){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.024,220)
 const key=new T.DirectionalLight(0xcde3ff,1.22)
 key.position.set(-10,16,13)
 key.castShadow=true
 key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-16,right:16,bottom:-16,top:16,near:1,far:50})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.bias=-.00027;key.shadow.normalBias=.027
 scene.add(key,key.target,new T.HemisphereLight(0xbad6ff,0xce9581,.81))
 for(const [x,y,z] of [[-2.7,6,.4],[9,4,4],[.65,5.1,15.8]]){
  const lamp=new T.PointLight(0xffd29a,49,16)
  lamp.position.set(x,y,z);scene.add(lamp)
 }
 plaza(scene);playground(scene)
 const probe=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const cube=new T.CubeCamera(.08,220,probe)
 cube.position.set(1,3.75,1)
 renderer.shadowMap.needsUpdate=true
 cube.update(renderer,scene)
 steelSlide(scene,probe.texture)
 renderer.shadowMap.needsUpdate=true
 const rider=slideRider()
 const shade=new T.Mesh(new T.PlaneGeometry(1.7,1.45),new T.ShaderMaterial({
  vertexShader:`varying vec2 at;
   void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 at;
   void main(){gl_FragColor=vec4(.022,.015,.08,.69*(1.-smoothstep(.04,.49,length(at-.5))));}`,
  transparent:true,depthWrite:false
 }))
 shade.rotation.x=-Math.PI/2
 scene.add(shade,rider.root)
 function dispose(){
  const assets=new Set([probe])
  scene.traverse(o=>{
   if(o.isInstancedMesh)assets.add(o)
   if(o.geometry)assets.add(o.geometry)
   if(o.shadow)assets.add(o.shadow)
   if(o.skeleton)assets.add(o.skeleton)
   if(o.material){
    assets.add(o.material)
    if(o.material.map)assets.add(o.material.map)
   }
  })
  for(const m of assets)m.dispose()
  renderer.shadowMap.needsUpdate=true
 }
 return {scene,camera,rider,shade,dispose}
}

function draw({scene,camera,rider,shade},renderer,r,mode,replay){
 const {center,forward,right,up}=track(r.u)
 const {root}=rider,ready=r.phase==='ready',out=r.u>=1
 const roll=r.roll*(1-smooth(r.u,.76,.965))
 root.position.copy(center).addScaledVector(up,-.405*Math.cos(roll)).addScaledVector(right,.405*Math.sin(roll))
 root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,forward.clone().negate()))
 root.rotateZ(roll)
 const flight=out?smooth(r.air,0,.17)*(1-smooth(r.land,0,.22)):0
 const land=smooth(r.land,0,.43)
 if(out){
  root.position.addScaledVector(forward,r.run)
  root.position.y=.145+r.height
  if(!r.clean){
   // Spin out across the rubber apron when the rider misses the landing.
   root.rotateY((r.roll<0?-1:1)*4.82*smooth(r.run,0,6.35))
   root.rotateZ(.33*flight*Math.sin(r.air*12))
  }else root.rotateX(-.07*Math.sin(land*Math.PI))
 }
 shade.visible=out
 shade.position.set(root.position.x,.022,root.position.z)
 shade.scale.setScalar(.85+r.height*.9)
 const firstPerson=!ready&&!replay&&(mode===1?r.u<1:mode===0&&r.u<.628)
 rider.pose({u:r.u,t:r.t,lean:r.lean,brace:r.braced?1:0,air:flight,land,firstPerson})
 camera.aspect=innerWidth/innerHeight
 const narrow=Math.max(1,1.38/camera.aspect)
 camera.up.set(0,1,0)
 if(ready||(!firstPerson&&r.u<opening)){
  const a=ready?Math.sin(r.t*.2)*.044-.042:0
  const d=23.3
  camera.position.set(.65+d*Math.sin(a),1.96,d*Math.cos(a))
  camera.lookAt(.78,2.56,1)
  camera.fov=T.MathUtils.radToDeg(2*Math.atan(.335*narrow))
 }else if(firstPerson){
  const local=(x,y,z)=>v(x,y,z).applyQuaternion(root.quaternion).add(root.position)
  camera.position.copy(local(0,.59,.21))
  camera.up.set(0,1,0).applyQuaternion(root.quaternion)
  camera.lookAt(local(0,.2,-1.6))
  camera.fov=76+Math.min(9,r.speed)+Math.min(20,9*(narrow-1))
 }else{
  // Keep the open chute and the flying rider in the same shot. Follow
  // the exit tangent so the camera never overtakes a shorter landing.
  const follow=smooth(r.u,opening,1)
  const tip=track(1),travel=tip.forward.clone().multiplyScalar(r.run*.93)
  const focus=root.position.clone().lerp(tip.center,.38*(1-follow))
  focus.y+=.12
  const dist=Math.min(1.33,Math.pow(narrow,.25))
  camera.position.copy(tip.center).add(travel)
  camera.position.x+=(-.85+follow*1.1)*dist
  camera.position.z+=(6.35-follow*2.55)*dist
  camera.position.y=1.66-.67*follow+.45*land
  camera.lookAt(focus)
  camera.fov=(46-follow*8)*Math.min(1.4,Math.pow(narrow,.32))
 }
 camera.updateProjectionMatrix()
 renderer.render(scene,camera)
}


export function slideGame(renderer,audio,actions){
 const hud=$('slideHUD'),meter=$('rideMeter'),go=$('rideGo'),viewBtn=$('rideView')
 const tip=$('rideTip'),speed=$('rideSpeed').firstChild
 const left=$('rideKeys').firstElementChild,right=$('rideKeys').lastElementChild
 const lean=$('leanMeter'),phase=$('ridePhase')
 let world,r,mode=0,record,best,film,playback,clock,firstFrame,pressed=0,linger=0
 function nudge(dir){
  // Preserve taps that start and end between animation frames.
  pressed=dir;linger=.09
 }
 function view(){
  mode=(mode+1)%3
  set(viewBtn.lastChild,['Auto','POV','Plaza'][mode])
 }
 function retry(){
  counts?.outcome('slide')
  r=newRide();film=[];clock=0;playback=null;pressed=linger=0
  audio.ride(0)
  update(r)
 }
 function press(){
  if(playback){skip();return}
  if(r.phase==='done'){retry();return}
  const ready=r.phase==='ready'
  if(!ready&&(r.braced||r.u>=1||r.phase==='tube'))return
  pressRide(r)
  if(ready)counts?.begin('slide')
  audio.cue(ready?'go':r.grip>=.5?'gate':'tick')
  if(ready)film.push({...r,at:0})
  update(r)
 }
 function replay(){
  if(r.phase!=='done'||playback)return
  const i=Math.max(0,film.findIndex(s=>s.u>=opening))
  playback={i,at:film[i].at}
  update(film[i])
 }
 function skip(){
  playback=null
  audio.ride(0)
  update(r)
 }
 function update(s){
  const ready=s.phase==='ready',done=s.phase==='done',tube=s.phase==='tube'
  $('rideControls').hidden=!!playback||done
  $('rideReport').hidden=!!playback||!done
  $('rideSkip').hidden=!playback
  const on=$('audio').getAttribute('aria-pressed')==='true'
  if($('rideAudio').getAttribute('aria-pressed')!==String(on)){
   $('rideAudio').setAttribute('aria-pressed',on)
   $('rideAudio').firstChild.firstChild.setAttribute('href',on?'#volume':'#muted')
  }
  if(done||playback)return
  set(speed,mph(s.speed))
  const airborne=s.u>=1,balancing=!ready&&!airborne
  const braceNow=s.u>=braceStart&&s.u<=braceEnd&&!s.braced
  const cue=balancing?leanCue(s):0
  $('rideBrief').hidden=!ready
  $('leanRow').hidden=!balancing
  $('timingRow').hidden=airborne||tube||s.braced
  left.disabled=right.disabled=!balancing
  left.classList.toggle('advice',cue<0)
  right.classList.toggle('advice',cue>0)
  left.classList.toggle('leaning',balancing&&pressed<0)
  right.classList.toggle('leaning',balancing&&pressed>0)
  go.disabled=airborne||s.braced||tube
  set(phase,ready?'Launch':'Brace')
  set(go.firstChild,ready?'Launch':tube?'Stay centered':airborne?s.clean?'Stuck it!':'Wipeout!':s.braced?s.grip>=.5?'Braced':'Missed':'Brace')
  const hint=cue<0?'← Lean left':cue>0?'Lean right →':pressed?'Release to center':'Keep centered'
  const brace=s.braced?s.grip>=.5?'Braced':s.u>braceEnd?'Missed':'Early':s.u>braceEnd?'Too late':'Brace on green'
  set(tip,ready?'Launch on green':airborne?'Peak · '+mph(s.peak)+' mph':braceNow?'Brace now!':
   tube?(s.cooldown?'Wall hit!  ':'')+hint:brace+' · '+hint)
  const needle=ready?power(s.t):(s.u-opening)/(1-opening)
  const start=ready?.83:(braceStart-opening)/(1-opening)
  const end=ready?1:(braceEnd-opening)/(1-opening)
  go.classList.toggle('onTarget',!go.disabled&&needle>=start&&needle<=end)
  meter.firstChild.style.left=start*100+'%'
  meter.firstChild.style.width=(end-start)*100+'%'
  meter.lastChild.style.left=100*Math.max(0,Math.min(1,needle))+'%'
  lean.lastChild.style.left=(.5+s.roll*.52)*100+'%'
  lean.classList.toggle('risk',Math.abs(s.roll)>.65)
 }
 function frame(dt,input){
  if(firstFrame){firstFrame=false;dt=0}
  if(input)pressed=input
  else if(linger<=0)pressed=0
  linger=Math.max(0,linger-dt)
  let s=r
  if(playback){
   playback.at+=dt*.53
   while(playback.i<film.length-1&&film[playback.i+1].at<=playback.at)playback.i++
   if(playback.i===film.length-1)skip()
   else s=film[playback.i]
  }else if(r.phase!=='done'){
   const hits=r.bumps,was=r.phase
   const n=Math.ceil(dt*120)
   for(let i=0;i<n&&r.phase!=='done';i++){
    stepRide(r,dt/n,pressed)
    if(r.phase!=='ready'){clock+=dt/n;film.push({...r,at:clock})}
   }
   if(r.bumps>hits)audio.ride(r.speed,true)
   if(was==='air'&&r.phase==='skid')audio.crash(r.clean?2:6)
   if(r.phase==='done'){
    counts?.outcome('slide',r.clean?'win':'loss')
    const top=record(r.score)
    best=Math.max(best,r.score)
    set($('rideOutcome'),(r.clean?'Stuck it!':'Wipeout!')+'  '+r.score+' pts')
    set($('rideStats'),mph(r.peak)+' mph · '+r.run.toFixed(1)+' m · '+r.bumps+' wall hit'+(r.bumps===1?'':'s')+' · '+(top?'New best':'Best '+best))
    const {launch,balance,landing,penalty}=breakdown(r)
    set($('rideScore'),'Launch '+launch+'/250 · Balance '+balance+'/450 · Landing '+landing+'/300'+(penalty?' · −'+penalty:''))
    set($('rideWhy'),!r.braced?'Press Space again when the brace bar turns green.':
     r.grip<.5?'Time your second press inside the green brace zone.':
     !r.clean?'Ease off the lean keys to land upright.':r.bumps?'Follow the lean arrows earlier to avoid wall hits.':
     launch<210?'Aim closer to the right edge of the launch bar.':'Clean run! Try to keep the balance marker in the middle.')
    audio.cue(r.clean?'win':'loss')
   }
  }
  audio.ride(s.phase==='air'?0:s.speed)
  update(s)
  draw(world,renderer,s,mode,!!playback)
 }
 $('rideMenu').onclick=actions.menu;$('ridePause').onclick=actions.pause
 $('rideAudio').onclick=actions.sound;viewBtn.onclick=view
 $('rideAgain').onclick=retry;$('rideExit').onclick=actions.exit
 $('rideReplay').onclick=replay;$('rideSkip').onclick=skip
 go.onclick=press
 return {frame,press,retry,view,nudge,
  open(highScore,save){
   actions.enter()
   world=setUp(renderer);record=save;best=highScore||0
   document.body.classList.add('sliding')
   hud.hidden=false
   firstFrame=true;retry()
  },
  close(){
   counts?.outcome('slide')
   hud.hidden=true
   document.body.classList.remove('sliding')
   audio.ride(0)
   world.dispose()
   world=r=film=playback=null
  }}
}

import * as T from 'three'
import {actionBar} from './actions.js'
import {lens} from './space.js'
import {clamp} from '../roads.js'
import {saveStill} from '../photo.js'

const {round,max,abs,exp}=Math
export const bearing=245.81
const run=244.903,deck=10.212
// Rehearse the alignment at any hour. This accelerated pass models
// angular separation from the corridor, not a calendar prediction.
export function alignment(phase,x){
 const az=bearing+phase*.654
 const entrance=x-(az-bearing)*3.849
 const altitude=.549-phase*.37
 const y=deck+1.129+altitude*3.795
 const light=clamp(1.043-(entrance/1.943)**2,0,1)*clamp(1-phase*phase*1.6,0,1)
 const score=round(100*exp(-((phase/.321)**2+(x/.683)**2+(entrance/2.184)**2)))
 return {az,altitude,entrance,y,light,score}
}
export function shaft(K,v){
 const sunset={value:new T.Vector4(0,0,0,0)}
 K.uniforms.sunset=sunset
 const glass=K.opaque
 glass.fragmentShader='uniform vec4 sunset;\n'+glass.fragmentShader.replace('gl_FragColor=vec4(rgb,1.);',`
  if(sunset.w>0.){
   vec3 gold=vec3(1.,.316,.036);
   vec3 fire=vec3(1.,.117,.009);
   float d=clamp((-p.z-27.6)/217.3,0.,1.);
   float ray=(1.-d)*sunset.x;
   float rim=exp(-abs(p.x-ray)*1.341);
   float pool=sunset.z*exp(-d*1.867);
   float h=p.y-10.212;
   rgb*=vec3(.073,.057,.049);
   rgb+=fire*base*(.103+pool*.78+rim*.072);
   if(glow>1.)rgb+=vec3(.173,.156,.096);
   if(N.y>.6&&h<.3){
    float dust=.85+.226*fleck(p.xz*vec2(41.,9.))+.153*fleck(p.xz*vec2(37.,61.));
    float beam=exp(-pow(abs(p.x-ray)*1.99,1.397))*sunset.z;
    float hot=exp(-abs(p.x-ray)*5.857)*sunset.z;
    float edge=1.-smoothstep(1.08,1.56,abs(p.x));
    float incident=pow(1.-d,.313);
    rgb+=fire*sunset.z*edge*(.219+.436*incident)*dust;
    rgb+=gold*beam*pow(1.-d,1.32)*3.1*dust;
    rgb+=vec3(1.,.66,.184)*hot*(1.-d)*2.3*dust;
    rgb+=vec3(.146,.084,.039)*rim*pow(1.-d,.4);
   }else if(h>0.&&abs(N.x)>.3){
    float angle=clamp(-N.x*sunset.x*.95,0.,1.);
    float pitch=pow(1.-min(abs(h-1.63)*.413,1.),1.3);
    rgb+=base*(fire+.37*gold)*(angle*.92+.061)*pitch*pool;
    rgb+=fire*pow(1.-d,3.)*sunset.z*.79;
   }else if(h>0.&&N.z<-.5){
    rgb+=gold*(.105+pool*.161)*base;
   }
   rgb+=gold*pow(1.-d,3.)*sunset.z*.31;
  }
  gl_FragColor=vec4(rgb,1.);`)
 // A thin disc at the west opening and scattered light between the eye
 // and Building 7. The front layer is additive so it also catches the
 // ceiling, walls and edges of the display cases.
 const flare=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,side:T.DoubleSide,
  uniforms:{sunset,center:{value:new T.Vector2()},aspect:{value:1},zoom:{value:1}},
  vertexShader:`
   varying vec2 spot;
   void main(){
    spot=position.xy;
    gl_Position=vec4(position.xy,.985,1.);
   }`,
  fragmentShader:`
   uniform vec4 sunset;
   uniform vec2 center;
   uniform float aspect,zoom;
   varying vec2 spot;
   void main(){
    vec2 v=(spot-center)*vec2(aspect,1.)/zoom;
    float r=length(v);
    float axis=atan(v.x,v.y);
    float beam=sunset.z;
    float spike=pow(abs(sin(axis*5.+.284)),9.);
    float rays=spike*exp(-r*11.);
    float halo=exp(-r*5.846);
    float sun=1.-smoothstep(.017,.025,r);
    float streak=exp(-abs(v.y)*136.-abs(v.x)*4.9);
    vec3 c=vec3(1.,.412,.071)*(.49*halo+.244*rays+.147*streak)*beam;
    c+=vec3(1.,.818,.4)*exp(-r*21.)*beam;
    c+=vec3(1.,1.,.932)*sun*beam;
    gl_FragColor=vec4(c,1.);
   }`
 }))
 flare.name='MIThenge · diffraction'
 flare.frustumCulled=false;flare.renderOrder=1132;flare.visible=false;v.group.add(flare)
 const world=new T.Vector3()
 function illuminate(cam,t,x){
  const a=alignment(t,x),u=flare.material.uniforms
  sunset.value.set(a.entrance,a.y,a.light,1)
  flare.visible=true
  cam.updateMatrixWorld(true)
  const p=v.plan.world(a.entrance,27.638)
  world.set(p.x,v.plan.y+a.y,p.z).project(cam)
  u.aspect.value=cam.aspect;u.zoom.value=13.21/cam.fov
  u.center.value.set(world.x,world.y)
 }
 function clear(){sunset.value.w=0;flare.visible=false}
 return {illuminate,clear}
}
function shutter(sound){
 sound.rush(2117,1.6,.281,.065)
 sound.tone(659,.08,.116,0,144)
 sound.rush(2785,1.35,.207,.097,.125)
 sound.tone(531,.037,.061,.149,188)
}
export function photographer(v,look,light,worlds){
 const held=new Set(),labels=[]
 v.group.traverse(o=>{
  if(o.name.endsWith('lettering')){labels.push(o);o.material.color.setScalar(.083)}
 })
 worlds.visible=false;look.dusk=true
 let phase=0,mode='still',x=0,wide=1,best=-1,trip=0
 let expose=false
 const dial=document.createElement('div')
 dial.className='sightLine'
 const reticle=document.createElement('div')
 reticle.className='sunRead'
 const scale=document.createElement('div'),bar=document.createElement('div')
 const slider=document.createElement('i'),timer=document.createElement('i')
 scale.append(slider);bar.append(timer)
 const guide=document.createElement('output')
 dial.append(guide,scale,bar)
 const ui=actionBar(v,[],{
  pose(cam){
   const fov=([8.77,16.385,34.79][wide])*max(1,1.25/cam.aspect)
   const eye=[x,deck+1.129,run]
   look.at=eye
   lens(cam,v.plan,eye,[x,deck+1.672,27.7],fov,.079)
   light.illuminate(cam,phase,x)
  },
  close(){
   light.clear();worlds.visible=true;look.dusk=false;look.at=null
   for(const m of labels)m.material.color.setScalar(1)
  },
  hotkey(k,repeat){
   const move=keys[k]
   if(move){
    held.add(k)
    if(!repeat)nudge(move*.046)
    return true
   }
   if(k==='KeyZ'){if(!repeat)zoom();return true}
  },
  step(dt){
   if(mode==='shot')return
   if(mode==='play'||mode==='watch'){
    phase+=dt*(mode==='watch'?.132:.208)
    if(phase>=1){
     if(mode==='play'){phase=1;release(true);return}
     phase=-1
    }
   }
   const a=Array.from(held).reduce((s,k)=>s+keys[k],0)
   nudge(clamp(a,-1,1)*dt*(mode==='still'?1.931:.991))
   update()
  }
 })
 ui.release=k=>held.delete(k)
 ui.reset=()=>held.clear()
 ui.frame=canvas=>{
  if(expose){expose=false;saveStill(canvas,'MIThenge',v.toast)}
 }
 const keys={KeyA:-1,ArrowLeft:-1,KeyD:1,ArrowRight:1}
 function nudge(delta){
  if(mode==='shot')return
  if(mode==='play')x=clamp(x-delta,-1.34,1.34)
  else if(delta){mode='still';phase=clamp(phase+delta*.74,-1,1)}
 }
 v.ui.layer.append(dial,reticle)
 const say=s=>v.say('mitq_'+s,true)
 function update(){
  const running=mode==='play',a=alignment(phase,x)
  slider.style.left=clamp(50-36.8*x,1,99)+'%'
  timer.style.left=(phase*49+50)+'%'
  dial.classList.toggle('single',!running)
  const aligned=abs(x)<.258
  const msg=!running?'Looking west':aligned?'Tripod centered':x>0?'Move right  →':'←  Move left'
  guide.textContent=msg+'   /   '+a.az.toFixed(2)+'°'
  guide.className=running&&aligned&&abs(phase)<.143?'lit':''
  reticle.hidden=!running
  reticle.classList.toggle('aligned',aligned&&abs(phase)<.143)
 }
 function save(){expose=true;v.sound.click()}
 function zoom(){wide=(wide+1)%3}
 function start(){
  mode='play';dial.hidden=false;phase=-1;trip++
  x=(trip%2===1?1:-1)*(.868+Math.random()*.344)
  held.clear();update()
  say('snap')
  ui.setTitle('Line up the sun','Hold ← or → to center the tripod. Press Space when the sun reaches the center of the lower bar.','Building 8   /   Exposure '+trip)
  ui.setButtons([['Shutter · Space',()=>release(false)],['Lens · Z',zoom],['Start over',start],['Free view',home]])
 }
 function release(late){
  if(mode!=='play')return
  mode='shot'
  const a=alignment(phase,x),won=a.score>=70
  best=max(a.score,best)
  held.clear();reticle.hidden=dial.hidden=true
  if(!late)shutter(v.sound)
  if(won){v.complete();say('hot')}
  else say('again')
  ui.setTitle(late?'The sun has set':won?'Caught the light':'Off center',
   won?'Save the photograph or try for a perfect 100.':
   late?'Press Space when both dots are in the gold bands.':
   abs(x)>.318?'Center the tripod on the upper bar before taking the shot.':
   phase<0?'A little early. Let the light fill the corridor.':'A little late. Watch the lower bar for the sun.',
   a.score+' / 100   ·   Best '+best+'   ·   Goal 70')
  ui.setButtons([['Try again',start],['Save photo',save],['Free view',home],['Keep walking',v.done]])
 }
 function home(){
  mode='still';phase=x=0;dial.hidden=false;held.clear();update()
  ui.setTitle('MIThenge','Twice a year, the setting sun shines through the Infinite Corridor. Scrub the sunset with ← and →.','Third floor    /    Building 8')
  ui.setButtons([['Photo challenge',start],['Watch sunset',()=>{mode='watch';phase=-1}],['Lens · Z',zoom],['Save photo',save],['Keep walking',v.done]])
 }
 home();say('set')
 return ui
}

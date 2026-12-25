// A reproducible take, driven by simulation time rather than display or encode speed.
import {Vector3,PointLight} from 'three'
import {createReaction} from './reaction/index.js'
import {portraitLens} from './reaction/lens.js'
import {setupHeadlights} from './headlights.js'
import {skylineCamera} from './skyline.js'
import {cambridgeCamera} from './cambridge.js'
import {commonCamera} from './common.js'
import {eatsCamera} from './eats.js'
import {fenwayCamera} from './fenway/index.js'
import {storrowCamera} from './storrow/index.js'
import {jaw} from './speech.js'
import {slideUnit} from './slide.js'
import {reverse} from './reaction/reverse.js'
import {tour,record} from './west/tour.js'
const {name,fps,selected,count,key,focus,offset,proof,vertical}=window.film
const realTime=performance.now.bind(performance)
let now=12000
async function send(event,data,i=-1){
 const body=data
 for(let attempt=0;attempt<3;attempt++){
  try{
   const reply=await fetch('record',{method:'POST',body,cache:'no-store',
    headers:{'x-unit':key,'x-event':event,'x-index':i}})
   if(!reply.ok)throw Error(event+' failed '+reply.status)
   return await reply.text()
  }catch(e){
   if(attempt===2||event!=='frame')throw e
   await new Promise(done=>setTimeout(done,350))
  }
 }
}
export const unit={show:false,error:e=>send('bad',String(e?.stack||e))}
addEventListener('error',e=>unit.error(e.error||e.message))
addEventListener('unhandledrejection',e=>unit.error(e.reason))
const mix=(a,b,u)=>a+(b-a)*u
const lerp=(a,b,u)=>a.map((x,i)=>mix(x,b[i],u))
const vec=a=>new Vector3(...a)
const tick=()=>new Promise(done=>setTimeout(done,0))

export async function roll(ctx){
 const {renderer,canvas,g,car,cam,drawFrame,seatControls,coach,keys,games,rooms,walk,ride}=ctx
 const p=g.player
 // The slide scene owns a separate camera that reads the window aspect on
 // every tick, instead of the game camera. Match the rendered viewport.
 if(vertical&&name==='slide'){
  Object.defineProperty(window,'innerWidth',{value:canvas.width,configurable:true})
  Object.defineProperty(window,'innerHeight',{value:canvas.height,configurable:true})
 }
 const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
 await send('info','Loaded '+[g.desktop,location.hash,info&&gl.getParameter(info.UNMASKED_RENDERER_WEBGL),games.mode].join(' '))
 if(!g.desktop)throw Error('Need desktop settings')
 if(Object.hasOwn(tour,name)){
  Object.defineProperty(performance,'now',{configurable:true,value:()=>now})
  ctx.setTime(now)
  return record(ctx,unit,send,lerp,()=>{now+=1000/fps;drawFrame(now)})
 }
 seatControls.load();coach.load()
 const deadline=realTime()+24000
 while(!car.custom.coach||!car.custom.group){
  if(realTime()>deadline)throw Error('Detailed vehicle unavailable '+Object.keys(car.custom))
  await new Promise(done=>setTimeout(done,25))
 }
 Object.defineProperty(performance,'now',{configurable:true,value:()=>now})
 ctx.setTime(now)
 const step=()=>{now+=1000/fps;drawFrame(now)}
 const hold=(key,on=true)=>on?keys.add(key):keys.delete(key)
 const tap=code=>rooms.focus?.key(code,false)
 const aim=(from,to,fov=32)=>{
  cam.near=.08;cam.fov=fov;cam.position.copy(vec(from));cam.lookAt(vec(to));cam.updateProjectionMatrix()
 }
 const local=(eye,to,fov)=>aim(...[eye,to].map(a=>car.root.localToWorld(vec(a)).toArray()),fov)
 const set={...ctx,name,vertical,aim,local,lerp,hold,step,p}
 const lightRig=['signal','commute','cover'].includes(name)?setupHeadlights(set):null
 const locationCamera=skylineCamera(set)??cambridgeCamera(set)??commonCamera(set)??eatsCamera(set)??fenwayCamera(set)??storrowCamera(set)
 await locationCamera?.prepare?.()
 const headlights=(u,fov)=>{
  // No pan until the two bright pairs have quite finished dissolving.
  const p=Math.max(0,(u-.23)/.77)
  local([2.28*p*p,.845+.45*p,-6.76-1.77*p],[0,.845+.2*p,-2.11+1.5*p],fov+(vertical?5:4)*p)
 }
 const glasses=['lamp','beacon','lights','signal','reaction'].includes(name)
 // The camera cuts down the driver's side of the Highlander. Keep the
 // following sedan on the same grade, with room for both bumpers.
 const rear=name==='reaction'?createReaction(await (await fetch('actor')).json()):null
 const iris=rear&&portraitLens(renderer)
 if(rear){
  ctx.scene.add(rear.root)
  // A film prop is outside the player collision system. Make ordinary
  // traffic queue behind it, including any cars turning off the cross street.
  const original=g.walkerLimit
  const px=p.x+6.41*Math.sin(p.yaw)-.26*Math.cos(p.yaw)
  const pz=p.z+6.41*Math.cos(p.yaw)+.26*Math.sin(p.yaw)
  const radius=3.82
  g.reserved=(x,z)=>Math.hypot(x-px,z-pz)<radius
  g.walkerLimit=(x,z,fx,fz,h)=>{
   const top=original?.(x,z,fx,fz,h)??Infinity
   const dx=px-x,dz=pz-z,a=fx*dx+fz*dz
   if(a<=0||Math.abs(dx*fz-dz*fx)>2.8)return top
   return Math.min(top,Math.max(0,(a-h-radius)*1.14))
  }
  for(const [hex,power,range,x,y,z] of [
   [0xffd2a1,4.1,4,-2.25,2.37,-1.65],
   [0x89bfff,1.17,3.6,-1.8,2.19,1.72],
   [0xff6136,.61,3.3,-.47,1.14,-1.65]
  ]){
   const light=new PointLight(hex,power,range,2)
   light.position.set(x,y,z)
   rear.root.add(light)
  }
 }
 if(focus){
  for(let i=0;rooms.focus?.id!==focus;i++){
   if(i>fps*21)throw Error('Missed focus '+focus+' '+rooms.focus?.id+' '+walk.active)
   step()
   if(i%45===0)await tick()
  }
  step()
 }
 if(games.mode&&games.mode!=='slide'&&games.mode!=='tennis'){
  for(let i=0;i<fps*3.08;i++)step()
 }
 if(name==='slide'){
  for(let i=0;i<fps*.75;i++)step()
  ride.press()
 }
 const stunt=name==='slide'?slideUnit(renderer,vertical):null
 const trainShot=name==='commute'||name==='cover'
 if(trainShot||['chase','dash','zakim','sprint'].includes(name)){
  // Wait at the mark for a gap in moving traffic before cueing the train.
  for(let i=0;i<5.3*fps;i++){step();if(i%45===0)await tick()}
 }
 if(trainShot||['chase','dash','cab','passenger'].includes(name)){
  g.rapid.clock.focus(g.rapid.path.lookup.get('knncl'),1,name==='passenger'?64.733:trainShot?59.76:60.315)
  if(trainShot||['chase','dash'].includes(name))p.v=19.1
 }
 if(name==='viaduct')g.rail.advance(31,ctx.view.x,ctx.view.z)
 if(name==='zakim'||name==='sprint'){p.v=23;hold('KeyW')}
 if(glasses)ctx.direct(Math.PI,0)
 if(['swan','sail','cbi'].includes(name)){g.aboard.key('KeyE');hold('KeyW')}
 if(name==='snow'||name==='rain'||name==='north')hold('KeyW')
 if(name==='shootout')tap('Space')
 if(name==='sting'){tap('Equal');tap('Equal');tap('Digit1')}
 const start=Math.round(offset*fps),records=[]
 let bite
 for(let i=-start;i<count;i++){
  const idx=i+start,u=Math.max(0,i/(count-1)),t=idx/fps
  unit.show=selected.includes(i)
  stunt?.frame(i,unit.show)
  locationCamera?.before?.(i,u)
  if(name==='dance'&&[0,22,45,67].includes(idx))tap(['KeyA','KeyS','KeyD','KeyS'][[0,22,45,67].indexOf(idx)])
  if(name==='tennis'){
   if(!idx){tap('KeyA');tap('Space')}
   if(idx===24){rooms.focus.release('Space');rooms.focus.release('KeyA')}
   if(idx===72){tap('KeyD');tap('KeyW');tap('Space')}
   if(idx===93)for(const code of ['Space','KeyW','KeyD'])rooms.focus.release(code)
  }
  if(name==='reef'){
   if(idx===0)tap('KeyD')
   if(idx===14)rooms.focus.release?.('KeyD')
   if(idx===57)tap('Space')
  }
  if(name==='shootout'){
   const s=rooms.focus.board.state
   if(s.phase==='flight'&&s.time>=.23&&s.shot.choice===null)tap('Key'+s.shot.key)
  }
  if(name==='sting'){
   const page=rooms.focus.page
   if(page==='spice'){tap('Digit3');tap('Digit5')}
   if(page==='eat'&&!bite){tap('Digit1');bite=idx}
   if(idx===bite+32)tap('KeyW')
  }
  if(name==='lights'||name==='signal'){
   if(idx===60)seatControls.key({code:'Comma'})
   if(idx===68)hold('KeyW')
  }
  if(name==='swan')ctx.direct(-2.15-.62*u,-.17)
  if(name==='sail')ctx.direct(.88-.75*u,-.117)
  if(name==='cbi')ctx.direct(-2.28+.9*u,-.061)
  unit.lens=()=>{
   if(!unit.show)return
   if(locationCamera){
    locationCamera.view(i,u)
    // A longer near plane gives the clocks, shingles and columns a
    // stable depth buffer, even from the far side of Copley Square.
    if(['rising','oldstate','trinity','regatta','bates'].includes(name)){
     cam.near=name==='bates'||name==='regatta'?.48:1.35
     cam.updateProjectionMatrix()
    }
    return
   }
   if(rear){
    rear.root.position.copy(car.root.localToWorld(vec([-.26,0,6.41])))
    rear.root.quaternion.copy(car.root.quaternion)
    rear.pose(i/fps,jaw[i]||0)
    const point=a=>rear.root.localToWorld(vec(a)).toArray()
    const [eye,mark,fov]=reverse(i,vertical)
    aim(point(eye),point(mark),fov)
    iris.aim(eye,mark,i>=37)
    return
   }
   if(vertical){
    // Give two headlights and both lanterns the same screen positions on
    // a tall phone. Re-aim the vehicle cams around the portrait safe area.
    if(name==='lamp'||name==='beacon'){
     const L=g.job.s.q.sight
     const d=name==='lamp'?4.146+9*(1-u)**2:38-18*u
     const a=L.yaw+(name==='lamp'?.21*(1-u)**2:.2-.14*u)
     const y=name==='lamp'?L.y-.04-1.84*(1-u)**2:32+7*u
     aim([L.x+Math.sin(a)*d,y,L.z+Math.cos(a)*d],[L.x,L.y-(name==='lamp'?.04:-4),L.z],58)
    }
    if(name==='signal')headlights(u,58)
    if(name==='commute')local([3.07,1.52+3.1*u,-15.22+1.6*u],[-2.15,2.18,-.5],52)
    if(name==='sprint')local([1.6-3.6*u,1.35+2.8*u,6.6+2*u],[0,1.84,-1.41],61)
    if(name==='chase')local([2.01,2.42+1.93*u,8.9],[-.9,2.27,-3.5],60)
    if(name==='river')aim([-852+108*u,49-15*u,24+86*u],[39,9,-138],46)
    lightRig?.view(i,u)
    if(name==='dance'){
     cam.fov=81
     cam.updateProjectionMatrix()
    }
    return
   }
   if(name==='beacon'||name==='lamp'){
    const L=g.job.s.q.sight
    const d=name==='lamp'?4.146+9*(1-u)**2:38-18*u
    const a=L.yaw+(name==='lamp'?.21*(1-u)**2:.2-.14*u)
    const y=name==='lamp'?L.y-.04-1.84*(1-u)**2:32+7*u
    aim([L.x+Math.sin(a)*d,y,L.z+Math.cos(a)*d],[L.x,L.y-(name==='lamp'?.04:-2.52),L.z],name==='lamp'?32:39)
   }
   if(name==='lights'||name==='signal')headlights(u,32)
   lightRig?.view(i,u)
   if(name==='balcony')aim(lerp([1505.663,14.547,-529.598],[1482.729,12,-528.2],u),[1460.361,19.5-3.3*u,-526.741],42-u*7)
   if(name==='commute')local([3.09,1.13+2.95*u,-15.4+2.35*u],[-2.15,1.64,-.7],27)
   if(name==='cover')local([2.6+1.2*u,1.12+.78*u,-9.15-2.65*u],[-1.94-.62*u,1.78+.24*u,-1.22],31.2)
   if(name==='sprint')local([2.2-4.35*u,1.26+2.52*u,6.3+2*u],[0,1.34,-2],48)
   if(name==='hatch')aim([-1244-62*u,53-18*u,-370-42*u],[-1389,22,-607],31)
   if(name==='market')aim([1741-39*u,38-6*u,-659+26*u],[1566,14,-673],37)
   if(name==='chase')local([2.55,2.11+2*u,8.35],[-1.2,1.8,-3.9],46)
   if(name==='aerial')aim([697+83*u,95-29*u,-1538+47*u],[965,42,-1651],47)
   if(name==='river')aim([-852+108*u,49-15*u,24+86*u],[39,9,-138],32)
  }
  step()
  if(!unit.show){if(i%45===0)await tick();continue}
  if(gl.isContextLost())throw Error('Graphics device lost')
  // Avoid the browser's finite blob storage during a long lossless take.
  const encoded=canvas.toDataURL(proof?'image/jpeg':'image/png',.94).split(',')[1]
  if(!encoded)throw Error('Readback failed on '+name)
  const frame=Uint8Array.fromBase64(encoded)
  records.push({i,t,car:[p.x,p.z,p.v],eye:cam.position.toArray(),fov:cam.fov,venue:rooms.focus?.id,hit:!!g.job?.s.hit,flashing:!!car.custom.lamps.left})
  await send('frame',frame,i)
 }
 stunt?.restore()
 iris?.finish()
 const next=await send('done',JSON.stringify({records}))
 if(next)location.replace('./?previous='+name+(next.startsWith('?')?'&'+next.slice(1):next))
}

import {downloads,AssetError} from './downloads.js'
import {addPlates} from './plate.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=id=>document.getElementById(id), V=(x,y,z)=>new T.Vector3(x,y,z)
const rad=Math.PI/180,clamp=T.MathUtils.clamp

import {MeshoptDecoder} from 'meshoptimizer/decoder'
const jumps=[...document.querySelectorAll('[data-view]')],pic={Front:'front',Rear:'rear',Driver:'driver',Passenger:'cabin',Cargo:'cargo',Wheels:'wheel'}
const jumpNames=['Front','Rear','Profile','Cabin','Driver','Cargo','Wheels','Below','Stereo','Dials','Door','Leather','Passenger','Bench','Plate']
let shareState=()=>"",restore=null
let chosen='Front', ready=false, navigate=null
const route=()=>{const n=location.hash.slice(1).split('~')[0];return jumpNames.find(v=>v.toLowerCase()===n.toLowerCase())||'Front'}
function linkView(n){
 chosen=n
 const group=n==='Plate'?'Rear':['Driver','Stereo','Dials'].includes(n)?'Driver':['Door','Leather','Bench','Passenger','Cabin'].includes(n)?'Passenger':n
 for(const b of jumps){
   b.classList.toggle('active',b.dataset.view===group)
   if(b.dataset.view===group)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')
 }
}
function still(n){
 linkView(n)
 const key=pic[n]||({Dials:'driver',Stereo:'driver',Door:'cabin',Bench:'cabin',Leather:'cabin',Cabin:'open',Plate:'rear'}[n]||'front')
 $('poster').src=key+'.webp';$('poster').alt='Highlander · '+key
}
function go(n){if(navigate)navigate(n);else still(n)}
for(const b of jumps)b.onclick=()=>go(b.dataset.view)
addEventListener('hashchange',()=>restore&&ready?restore(route()):go(route()))
still(route())
$('about').onclick=()=>$('info').showModal()
$('share').onclick=()=>{
 $('link').value=location.origin+location.pathname+'#'+chosen.toLowerCase()+(ready?shareState():'')
 $('result').textContent=''
 $('sharing').showModal()
}
$('copy').onclick=async()=>{
 const el=$('link')
 try{await navigator.clipboard.writeText(el.value);$('result').textContent='Link copied.'}
 catch(e){el.focus();el.select();$('result').textContent=document.execCommand('copy')?'Link copied.':'Copy the selected link to share it.'}
}
for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{
 if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}
})
function gallery(e){
 console.warn(e);document.body.classList.remove('waiting','inside');document.body.classList.add('fallback')
 $('tour').hidden=$('run').hidden=$('panel').hidden=true;$('still').hidden=$('load').hidden=false
 $('message').textContent=e instanceof AssetError?'The Highlander download was interrupted. Check your connection and reload to try again.':
  '3D is unavailable in this browser. Choose a photo below, or reload to try again.'
 $('progress').hidden=true;ready=false;navigate=null;still(chosen)
}
async function stream(){
 const read=downloads({update:({loaded,total,retry})=>{
  if(total)$('progress').value=3+82*loaded/total
  $('message').textContent=retry?'Retrying Highlander download…':'Loading the Highlander…'
 }})
 const buf=await read('highlander.bin')
 $('message').textContent='Setting up the model';$('progress').value=89
 if(new Uint8Array(buf)[0]===0x67)return buf
 return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
async function build(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 const pending=stream()
 const canvas=renderer.domElement;$('stage').prepend(canvas);canvas.setAttribute('aria-label','Highlander 3D viewer');canvas.setAttribute('role','img')
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();gallery('WebGL context lost')})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,innerWidth/innerHeight,.006,100)
 const control=new OrbitControls(cam,canvas);control.minDistance=.09;control.maxDistance=16
 control.zoomSpeed=.87;control.rotateSpeed=.75;control.enableDamping=true;control.dampingFactor=.118
 control.zoomToCursor=true;control.screenSpacePanning=true
 const key=new T.DirectionalLight(0xfff4e6,2.05);key.position.set(-3.25,7.4,3.1);key.castShadow=true
 Object.assign(key.shadow.camera,{left:-3.49,right:3.49,top:3.49,bottom:-3.49,near:.6,far:15});key.shadow.camera.updateProjectionMatrix()
 key.shadow.bias=-.00017;key.shadow.normalBias=.0028;key.shadow.mapSize.set(innerWidth<800?1024:2048,innerWidth<800?1024:2048)
 const rim=new T.DirectionalLight(0xd8e9ff,1.47);rim.position.set(3,2.5,-.7)
 const hemi=new T.HemisphereLight(0xfffcf2,0xaab1bd,1.01)
 const fill=new T.DirectionalLight(0xfff9ed,.75);fill.position.set(1.5,2.5,-3);scene.add(key,rim,hemi,fill)
 // Analytic HDR studio with curved overhead sweep and four luminous softboxes.
 const w=1024,h=512,data=new Float32Array(w*h*4)
 const cards=[[-.68,.61,.47,.64,.21,4.2],[.18,.42,-.89,1.28,.097,3.7],[-.91,.31,-.2,.19,.54,3.6],[.42,.45,.84,1.12,.065,2.3],[.92,.21,-.28,.18,.39,2.1]].map(([x,y,z,W,H,k])=>{
  const n=V(x,y,z).normalize(),a=V(0,1,0).cross(n).normalize(),b=n.clone().cross(a);return {n,a,b,W,H,k}
 })
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=Math.PI*(y/h-.5),u=2*Math.PI*(x/w-.5),d=V(Math.cos(u)*Math.cos(p),Math.sin(p),Math.sin(u)*Math.cos(p))
  let v=.045+.11*Math.max(0,d.y)+.36*Math.max(0,-d.y)**.55+.34*Math.max(0,d.y)**9
  for(const {n,a,b,W,H,k} of cards){
   const z=d.dot(n);if(z<=0)continue
   v+=k*clamp((1-Math.max(Math.abs(d.dot(a)/(W*z)),Math.abs(d.dot(b)/(H*z))))*24,0,1)
  }
  data.set([v*.978,v,v*1.04,1],(w*y+x)*4)
 }
 const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
 const gen=new T.PMREMGenerator(renderer);scene.environment=gen.fromEquirectangular(tex).texture;tex.dispose();gen.dispose()
 scene.environmentIntensity=1.02
 const shade=new T.Group();scene.add(shade)
 const plane=new T.Mesh(new T.PlaneGeometry(9,9),new T.ShadowMaterial({opacity:.016,depthWrite:false}));plane.receiveShadow=true;plane.rotation.x=-Math.PI/2;plane.position.y=-.002;shade.add(plane)
 function contact(x,z,X,Z,opacity,square){
  const c=document.createElement('canvas');c.width=384;c.height=224
  const ctx=c.getContext('2d'),im=ctx.createImageData(c.width,c.height)
  for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){
   const a=Math.abs(i/192-1),b=Math.abs(j/112-1),q=square?4:2
   const t=Math.max(0,1-(a**q+b**q)**(2/q))
   im.data.set([0,0,0,t*t*255],(j*c.width+i)*4)
  }
  ctx.putImageData(im,0,0)
  const mesh=new T.Mesh(new T.PlaneGeometry(X,Z),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity,depthWrite:false,toneMapped:false}))
  mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.0005,z);shade.add(mesh)
 }
 contact(.09,0,6.5,3.48,.52,true);contact(.04,0,5.25,2.62,.63,true)
 for(const x of [-1.3575,1.3575])for(const z of [-.79,.79]){contact(x,z,1.15,.65,.6,false);contact(x,z,.59,.39,.8,true)}
 const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await pending,'')
 const car=gltf.scene;scene.add(car);addPlates(T,car,'tour')
 $('progress').value=96
 const supports=[]
 const panels={},parts={},lamps=[],all=[],glow=new Map(),handled=new Set()
 const accents={
  'Dial backlight':[0xffffff,.13,1.13],'Dial needles':[0xff310d,.32,1.4],'Gear lamp':[0x42ff78,.4,1.15],
  'Dash indicators':[0xb4ff70,0,.74],'Dash clock':[0x95ff93,0,.82],'Dash radio':[0xb9f390,0,.58],
  'Dash legends':[0xd8fda5,0,.31],'Dash hazard':[0xff3310,0,.55],'Column legends':[0xffeacc,0,.14]
 }
 car.traverse(o=>{
  if(o.isMesh&&!o.userData.assembly&&o.parent.userData.assembly)o.userData={...o.parent.userData,...o.userData}
  const d=o.userData
  if(d.support)supports.push(o)
  if(d.joint){panels[d.joint]=o;parts[d.joint]=0}
  if(!o.isMesh)return
  all.push(o)
  const m=o.material,name=m.name
  const accent=accents[name.replace('Interior | ','')]
  if(accent){glow.set(m,accent);if(name.includes('Dial backlight'))m.emissiveMap=m.map}
  if(m.transmission>0){m.transmission=0;m.transparent=true;m.opacity=.3}
  if(m.transparent){m.depthWrite=false;m.forceSinglePass=true}
  else {o.castShadow=true;o.receiveShadow=true}
  if(name.match(/Headlamps|Fog |Tail \| ruby|Tail \| reflector/))lamps.push([m,name.includes('Tail')])
  if(handled.has(m))return;handled.add(m)
  if(name.match(/Solar glass|Privacy glass/)){m.roughness=.145;m.clearcoat=.15;m.envMapIntensity=.84;m.opacity=name.includes('Privacy')?.71:.39}
  if(name.includes('Headlamps'))m.opacity=.53
  if(name.includes('Tail | ruby'))m.opacity=.89
  if(name.startsWith('Interior')||name.startsWith('Cabin'))m.envMapIntensity=.64
  if(name.startsWith('Paint')||name.includes('enamel'))m.roughness=.209
  if(name.includes('Tire')||name.includes('Rubber'))m.envMapIntensity=.48
  if(name.startsWith('Interior')||name.startsWith('Cabin')){m.color.multiplyScalar(1.02)}
  if(name.startsWith('Bonnet')||name.startsWith('Roof | worn')){m.clearcoat=.12;m.envMapIntensity=.245;m.color.multiplyScalar(.77)}
  if(m.map)m.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 })
 // Use independent axle pivots for the four rotating wheel sets.
 car.updateMatrixWorld(true)
 const axles=new Map()
 for(const o of all){
  const k=o.userData.wheel_group
  if(!k||/Brackets|dull cast iron|guard/.test(o.material.name))continue
  if(!axles.has(k)){
   const hub=new T.Group();hub.position.set(k.endsWith('front')?-1.3575:1.3575,.36,k.startsWith('left')?.79:-.7825)
   car.add(hub);axles.set(k,hub)
  }
  axles.get(k).attach(o)
 }
 const seats={Driver:'Driver’s seat',Dials:'Instruments',Stereo:'Stereo',Passenger:'Passenger side',Door:'Door trim',Leather:'Upholstery',Bench:'Rear seat'}
 for(const [v,name] of Object.entries(seats))$('detail').add(new Option(name,v))
 $('detail').onchange=()=>frame($('detail').value)
 let rolling=false
 function rotate(on){rolling=on;press('run',on);$('run').textContent=on?'Stop wheels':'Spin wheels';dirty=true}
 $('run').onclick=()=>rotate(!rolling)

 function hatchSupports(){
  for(const o of supports){
   const s=o.userData.support.includes('springL')?1:-1
   const p=V(2.025,1.395,s*.579),q=V(2.176,.941,s*.579)
   q.sub(panels.H.position).applyQuaternion(panels.H.quaternion).add(panels.H.position)
   const sleeve=o.userData.support.endsWith('Sleeve')
   o.position.copy(sleeve?q:p)
   o.quaternion.setFromUnitVectors(V(0,1,0),(sleeve?p.sub(q):q.sub(p)).normalize())
  }
 }
 const views={
  Front:[[-5.7,2.78,6.38],[-.11,.77,0],26.5],
  Plate:[[3.35,1.075,.155],[2.27,.948,0],22.8],
  Rear:[[5.91,2.86,5.43],[.326,.778,0],28.4],
  Profile:[[.07,1.27,8.13],[.07,.784,0],27.8],
  Cabin:[[1.78,2.81,-3.66],[.428,.807,0],41],
  Driver:[[.087,1.329,.427],[-.47,.997,.166],69],
  Cargo:[[5.12,1.744,-.421],[1.89,1.015,0],41],
  Wheels:[[-1.89,.585,2.19],[-1.351,.367,.84],46.8],
  Below:[[.09,-6.14,2.62],[.09,.49,0],34],
  Stereo:[[-.038,1.11,0],[-.46,.882,0],59],
  Dials:[[.087,1.329,.427],[-.466,1.026,.414],34],
  Door:[[.545,1.29,-1.451],[-.422,.747,-1.17],51],
  Leather:[[-.44,1.292,-.431],[.117,.793,-.321],57],
  Passenger:[[-.026,1.39,-1.275],[-.15,.891,.023],57],
  Bench:[[.847,1.302,.035],[-.118,1.013,.058],63]
 }
 let mode='',driver=false,yaw=0,pitch=0,spin=false,dirty=true,angle={},roof=false,down=false,lights=false,night=false
 const doors=['FL','FR','RL','RR']
 const press=(id,on)=>$(id).setAttribute('aria-pressed',String(on))
 function setSpin(on){spin=on;press('spin',on);dirty=true}
 function layers(){
  for(const o of all){
   const a=o.userData.assembly,k=o.userData.hinge
   o.visible=!(a==='roof'&&roof||a==='rollglass'&&down)
   if(mode==='Cabin')o.visible=(a==='cabin'&&k!=='FR'&&k!=='RR')||a==='lining'
  }
  renderer.shadowMap.needsUpdate=true;dirty=true;press('windows',down);press('roof',roof)
  $('windows').disabled=$('roof').disabled=mode==='Cabin'
 }
 function refresh(){
  press('all',doors.every(k=>parts[k]));press('gate',!!parts.H)
  document.querySelectorAll('[data-part]').forEach(x=>x.setAttribute('aria-pressed',String(!!parts[x.dataset.part])))
  dirty=true
 }
 function setLight(on){
  lights=on;press('lights',on)
  for(const [m,[color,off,lit]] of glow){m.emissive.set(color);m.emissiveIntensity=on?lit:off}
  for(const [m,red] of lamps){m.emissive.set(red?0xff1100:0xffe7ae);m.emissiveIntensity=on?(red?1.36:4.5):0}
  dirty=true
 }
 function studio(on){night=on;press('night',on);document.body.classList.toggle('night',on);scene.environmentIntensity=on?.58:1.02;key.intensity=on?.88:2.05;rim.intensity=on?2.8:1.47;hemi.intensity=on?.55:1.01;dirty=true}
 function look(){
  const v=V(Math.cos(pitch)*Math.cos(yaw),Math.sin(pitch),Math.cos(pitch)*Math.sin(yaw))
  cam.lookAt(v.add(cam.position));dirty=true
 }
 function frame(n){
  const inSeat=Object.hasOwn(seats,n)
  $('plate').hidden=n!=='Rear'&&n!=='Plate';$('plate').textContent=n==='Plate'?'Rear view':'BCHERF';$('plate').onclick=()=>frame(n==='Plate'?'Rear':'Plate')
  $('run').hidden=n!=='Wheels';$('tour').hidden=!inSeat
  if(inSeat)$('detail').value=n
  if(n!=='Wheels')rotate(false)
  fill.intensity=inSeat?.64:({Cabin:1.38,Cargo:.54,Below:1.01})[n]||0;fill.position.set(1.9,n==="Below"?-4:1.78,-2.6);setSpin(false);document.body.classList.toggle('inside',inSeat||n==='Wheels'||n==='Below'||n==='Plate');mode=n;driver=inSeat;control.enabled=!driver
  control.zoomToCursor=!driver;control.autoRotate=false
  const [eye,aim,fov]=views[n]
  control.target.set(...aim);cam.position.set(...eye)
  if(n==='Driver'&&cam.aspect<.73)control.target.z=.303
  const fit=clamp((n==='Front'||n==='Rear'?(innerWidth<=680?1.28:1.43):n==='Plate'?1.16:n==='Cargo'?1.18:n==='Profile'||n==='Below'?1.72:n==='Cabin'?1.64:1.1)/cam.aspect,innerWidth>680?(n==='Cargo'?1.20:1.045):1,6)
  cam.fov=driver?clamp(2*Math.atan(Math.tan(fov*rad*.5)*Math.min(fit,1.56))/rad,31,98):fov
  if(!driver)cam.position.sub(control.target).multiplyScalar(fit*(innerWidth<671?.95:1)).add(control.target)
  cam.clearViewOffset()
  if(!driver&&['Cabin','Rear','Profile','Front','Below','Cargo'].includes(n))cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*(innerWidth<681?.043:.036),innerWidth,innerHeight)
  cam.updateProjectionMatrix()
  if(driver){const d=control.target.clone().sub(cam.position).normalize();yaw=Math.atan2(d.z,d.x);pitch=Math.asin(d.y);look()}
  else{control.enableDamping=false;control.update();control.enableDamping=true}
  if(!['Front','Rear','Profile'].includes(n)){doors.forEach(k=>parts[k]=0);parts.H=+(n==='Cargo')}
  if(n==='Plate')parts.H=0
  if(n==='Passenger'||n==='Door')parts.FR=1

  $('all').disabled=$('gate').disabled=n==='Cabin'
  document.querySelectorAll('[data-part]').forEach(x=>x.disabled=n==='Cabin')
  linkView(n)
  $('hint').textContent=innerWidth<=680?'Drag to orbit   ·   Pinch to zoom':n==='Cabin'?'Cabin cutaway   ·   Drag to orbit   ·   Scroll to zoom':'Drag to orbit   ·   Scroll to zoom   ·   Double-click to focus'
  layers();refresh()
 }
 function zoom(f){
  if(driver){cam.fov=clamp(cam.fov*f,24,110);cam.updateProjectionMatrix()}
  else{const d=cam.position.clone().sub(control.target);cam.position.copy(control.target).add(d.setLength(clamp(d.length()*f,.092,control.maxDistance)));control.update()}
  dirty=true
 }
 document.querySelectorAll('[data-jump]').forEach(x=>x.onclick=()=>{panel(false);frame(x.dataset.jump)})
 navigate=n=>{panel(false);frame(n)}
 $('all').onclick=()=>{const v=+!doors.every(k=>parts[k]);doors.forEach(k=>parts[k]=v);refresh()}
 $('gate').onclick=()=>{parts.H=1-parts.H;refresh()}
 document.querySelectorAll('[data-part]').forEach(x=>x.onclick=()=>{const k=x.dataset.part;parts[k]=1-parts[k];refresh()})
 $('lights').onclick=()=>setLight(!lights)
 $('spin').onclick=()=>setSpin(!spin)
 $('night').onclick=()=>studio(!night)
 $('windows').onclick=()=>{down=!down;layers()}
 $('roof').onclick=()=>{roof=!roof;layers()}
 $('plus').onclick=()=>zoom(.81);$('minus').onclick=()=>zoom(1.23)
 $('exp').oninput=()=>{renderer.toneMappingExposure=+$('exp').value;dirty=true}
 function panel(open){$('panel').hidden=!open;$('tools').setAttribute('aria-expanded',String(open));$('tools').classList.toggle('active',open)}
 $('tools').onclick=()=>panel($('panel').hidden);$('dismiss').onclick=()=>panel(false)
 function reset(){rotate(false);for(const h of axles.values())h.rotation.z=0;panel(false);studio(false);setLight(false);down=roof=false;for(const k in parts)parts[k]=0;$('exp').value=1;$('exp').oninput();frame('Front')}
 $('reset').onclick=reset
 addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||e.target.tagName==='SELECT')return;if(e.key==='Escape'){if(!$('panel').hidden)panel(false);else reset()}if(e.target.tagName==='INPUT')return
  if(+e.key>0&&+e.key<=8)frame(Object.keys(views)[+e.key-1]);if(e.key.toLowerCase()==='d')$('all').click();if(e.key.toLowerCase()==='h')$('gate').click()})
 let touch,pinch=0;const fingers=new Map()
 canvas.addEventListener('pointerdown',e=>{panel(false);setSpin(false);if(driver){fingers.set(e.pointerId,[e.clientX,e.clientY]);touch=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}})
 canvas.addEventListener('pointermove',e=>{if(!driver||!touch)return
  if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size===2){const [a,b]=[...fingers.values()];const dist=Math.max(2,Math.hypot(a[0]-b[0],a[1]-b[1]));if(pinch)zoom(pinch/dist);pinch=dist;return}
  yaw-=(e.clientX-touch[0])*.004;pitch=clamp(pitch+(e.clientY-touch[1])*.004,-1.54,1.54);touch=[e.clientX,e.clientY];look()})
 for(let s of ['pointercancel','pointerup'])canvas.addEventListener(s,e=>{fingers.delete(e.pointerId);pinch=0;touch=null})
 canvas.addEventListener('wheel',e=>{if(driver){e.preventDefault();zoom(Math.exp(.001*e.deltaY))}},{passive:false})
 canvas.ondblclick=e=>{
  if(driver)return
  const ray=new T.Raycaster();ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam)
  const hit=ray.intersectObjects(all.filter(m=>m.visible&&!m.material.transparent),false)[0]
  if(hit){let q=cam.position.clone().sub(hit.point);control.target.copy(hit.point);cam.position.copy(hit.point).add(q.setLength(clamp(.45*q.length(),.28,1.45)));control.update();dirty=true}
 }
 function resize(){renderer.setPixelRatio(Math.min(innerWidth<800?1.6:2,devicePixelRatio));renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;control.maxDistance=Math.max(18,17/cam.aspect);frame(mode||'Front')}
 addEventListener('resize',resize);control.addEventListener('change',()=>dirty=true)
 for(const k in parts)angle[k]=0
 // Reproduce the chosen preset, moving panels and lighting without embedding
 // any locally stored visitor data. Only known camera and part names are used.
 const keys=[...doors,'H']
 const defaults=n=>n==='Cargo'?16:['Door','Passenger'].includes(n)?2:0
 shareState=()=>{
  const flags=keys.reduce((v,k,i)=>v+(parts[k]?1<<i:0),0)+(night?32:0)+(lights?64:0)+(down?128:0)+(roof?256:0)
  return flags===defaults(mode)?'':'~'+flags.toString(36)
 }
 restore=n=>{
  const code=location.hash.slice(1).split('~')[1]||''
  const flags=/^[a-z0-9]{1,2}$/i.test(code)?parseInt(code,36):defaults(n)
  panel(false);frame(n)
  keys.forEach((k,i)=>parts[k]=+(!!(flags&(1<<i))))
  studio(!!(flags&32));setLight(!!(flags&64));down=!!(flags&128);roof=!!(flags&256);refresh();layers()
 }
 const initial=chosen
 resize();restore(initial)
 let last=0
 function tick(t){
  if(!ready)return;requestAnimationFrame(tick)
  const dt=Math.min(.066,(t-last)*.001);last=t
  if(rolling){for(const h of axles.values())h.rotation.z+=dt*1.5;dirty=true;renderer.shadowMap.needsUpdate=true}
  if(spin){
   if(driver){yaw+=.25*dt;look()}
   else{cam.position.sub(control.target).applyAxisAngle(V(0,1,0),-.24*dt).add(control.target);dirty=true}
  }
  for(const k in parts){
   const delta=parts[k]-angle[k]
   if(delta){
    angle[k]+=Math.sign(delta)*Math.min(dt*1.52,Math.abs(delta))
    const a=angle[k],v=a*a*(3-2*a),o=panels[k]
    o.rotation[k==='H'?'z':'y']=(k==='H'?-1:1)*o.userData.open_degrees*rad*v
    if(k==='H')hatchSupports()
    dirty=true;renderer.shadowMap.needsUpdate=true
   }
  }
  if(!driver)control.update()
  if(!dirty)return
  shade.visible=cam.position.y>0&&mode!=='Cabin'&&mode!=='Below'
  renderer.render(scene,cam);dirty=false
 }
 ready=true;tick(0)
 $('load').hidden=true;$('still').hidden=true;document.body.classList.remove('waiting')
}
build().catch(gallery)

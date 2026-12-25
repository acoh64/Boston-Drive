// Isolated local browser check of the actual train model, lighting, doors,
// camera and interlocking, without loading the rest of the city or audio.
import {build} from 'esbuild'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {join} from 'node:path'
import {tmpdir} from 'node:os'

function proof(){
 const ctx=document.querySelector('canvas').getContext('2d')
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,16/9,.12,1350)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const sky=new T.HemisphereLight(0xf2f8ff,0x867b65,2.11),sun=new T.DirectionalLight(0xffedc4,1.78)
 sun.position.set(3,4,1)
 scene.background=new T.Color(0xbcd7ed)
 scene.fog=new T.Fog(0xcbdde7,102,492)
 scene.add(sky,sun)
 const g={height:()=>0,onRoad:()=>false,addPost:()=>{},desktop:true,weather:{wet:rain?1:0,snow:0}}
 const rail=g.rail=railway(g),move=greenLine(scene,g,mat)
 function frame(id,line,dir,angle,x,y,width,height,mode){
  const v=platformView(rail,id,dir,line),watch=rail.watch=v.rail
  const keys=new Set(),panel=greenShift(rail,watch,keys)
  const {game,number}=panel
  Object.assign(watch,{game,number,ride:true,angle,window:1,next:game.dest()})
  if(mode){
   game.action();game.step(keys,2.5)
   keys.add('KeyW');game.step(keys,9.5)
   if(mode==='brake'){keys.clear();keys.add('KeyS');game.step(keys,1.35)}
  }
  const train=rail.advance(0,v.x,v.z).find(t=>t.manual)
  rideFrame(v,train)
  move(0,v.x,v.z)
  camera.position.set(v.x,v.altitude,v.z)
  camera.rotation.set(v.pitch,v.yaw,0,'YXZ')
  camera.fov=v.fov;camera.aspect=width/height;camera.updateProjectionMatrix()
  r.setSize(width,height)
  r.render(rail.stage(watch,camera)||scene,camera)
  ctx.drawImage(r.domElement,x,y,width,height)
 }
 if(station)frame('pktrm','D',1,first,0,0,1280,720)
 else if(tunnel)frame('north','E',1,first,0,0,1280,720,'brake')
 else frame('spmnl','E',1,first,0,0,1280,720)
 if(single)return
 frame('north','E',1,first,0,720,640,360,'brake')
 frame('spmnl','E',1,first,640,720,640,360,'power')
 frame('lech','E',1,2,0,1080,640,360)
 frame('lech','E',1,3,640,1080,640,360)
}
const height=process.argv.includes('--single')?720:1440
const refs=`import * as T from 'three'
import {greenShift} from './operator.js'
import {cabAngle} from './formation.js'
import {greenLine} from '../greenLine.js'
import {railway} from './network.js'
import {platformView,rideFrame} from './tour.js'
const first=${process.argv.includes('--outside')?'0':'cabAngle'}
const single=${height===720}
const tunnel=${process.argv.includes('--tunnel')}
const station=${process.argv.includes('--station')}
const rain=${process.argv.includes('--rain')}
`
const src=refs+';('+proof.toString()+')()'
const bundle=await build({stdin:{contents:src,resolveDir:fileURLToPath(new URL('.',import.meta.url))},
 platform:'browser',bundle:true,write:false,minify:true})
const dir=mkdtempSync(join(tmpdir(),'green-shift-')),page=join(dir,'proof.html'),shot=join(dir,'proof.png')
writeFileSync(page,'<!doctype html><body style="margin:0"><canvas width="1280" height="'+height+'"></canvas><script>window.onerror=(m,s,l,c,e)=>document.body.innerText=String(e?.stack||m)</script><script>'+bundle.outputFiles[0].text+'</script>')
const chrome=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const action=spawnSync(chrome,['--headless','--enable-gpu','--no-first-run','--no-default-browser-check',
 '--disable-extensions','--disable-sync','--disable-background-networking','--disable-component-update',
 '--disable-default-apps','--mute-audio','--no-pings','--disable-breakpad','--hide-scrollbars',
 '--user-data-dir='+join(dir,'profile'),'--window-size=1280,'+height,'--force-device-scale-factor=1',
 '--screenshot='+shot,pathToFileURL(page).href],{timeout:60000,encoding:'utf8'})
rmSync(join(dir,'profile'),{force:true,recursive:true})
if(action.status||action.error||readFileSync(shot).length<65000)throw Error(action.error||action.stderr)
console.log(shot)

// Isolated WebGL proof without loading Boston. Uses a temporary local HTML file.
import {build} from 'esbuild'
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {join} from 'node:path'
import {gunzipSync} from 'node:zlib'

function contactSheet(){
 const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 const world=new T.Scene(),camera=new T.PerspectiveCamera(17,16/9,.035,200)
 const {root,pose}=createReaction(window.surface)
 const sky=new T.HemisphereLight(0xbcd6fd,0x624239,.55)
 const sun=new T.DirectionalLight(0xfce2bd,.5)
 sun.position.set(1,3,-2)
 world.background=new T.Color(0x596575)
 world.add(root,sky,sun)
 for(const [hex,power,range,x,y,z] of [
  [0xffd2a1,5.2,4,-2.25,2.37,-1.65],
  [0x89bfff,2.9,3.6,-1.51,1.93,1.11],
  [0xff6136,.83,3.3,-.47,1.1,-1.65],
 ]){
  const light=new T.PointLight(hex,power,range,2)
  light.position.set(x,y,z)
  root.add(light)
 }
 nightMix.value=.95
 const sheet=document.querySelector('canvas'),ctx=sheet.getContext('2d')
 function take(x,y,w,h,t,energy,eye,target,fov){
  pose(t,energy)
  camera.aspect=w/h;camera.fov=fov;camera.updateProjectionMatrix()
  camera.position.fromArray(eye);camera.lookAt(...target)
  render.setSize(w,h);render.render(world,camera)
  ctx.drawImage(render.domElement,x,y,w,h)
 }
 const [eye,center]=reverse(102)
 const frame=(x,y,w,h,i,phone=false)=>take(x,y,w,h,i/30,jaw[i],...reverse(i,phone))
 if(window.angle==='expression'){
  const look=[-.792,1.164,-.29]
  take(0,0,790,800,3.41,.92,eye,look,8.3)
  take(790,0,510,800,1.92,0,eye,look,8.6)
  take(1300,0,385,800,3.41,.88,eye,[-1.133,1.268,-.082],13)
  take(0,800,560,280,.72,.51,[-1.66,1.2,-1.82],center,21)
  take(560,800,560,280,1.08,.7,[-2.88,1.43,-1.52],center,19)
  take(1120,800,560,280,3.05,.53,[-3.3,1.33,-.5],center,18)
  return
 }
 frame(0,0,1280,720,102)
 frame(1280,0,405,720,77,true)
 frame(0,720,640,360,0)
 frame(640,720,640,360,27)
 take(1280,720,405,360,3.86,0,eye,[-.792,1.164,-.29],10.4)
}
const script=['import * as T from "three";import {createReaction} from "./index.js";',
 'import {reverse} from "./reverse.js";import {jaw} from "../speech.js";',
 'import {nightMix} from "../../../nightState.js";(',contactSheet.toString(),')()'].join('')
const contents=(await build({stdin:{contents:script,resolveDir:fileURLToPath(new URL('.',import.meta.url))},
  bundle:true,platform:'browser',write:false,minify:true})).outputFiles[0].text
const dir=mkdtempSync(join(tmpdir(),'reaction-'))
const html=join(dir,'proof.html'),out=join(dir,'proof.png')
const surface=gunzipSync(readFileSync(new URL('./driver.bd',import.meta.url)))
writeFileSync(html,'<!doctype html><body style="margin:0"><canvas width="1685" height="1080"></canvas><script>window.angle='+JSON.stringify(process.argv[2]==='expression'?'expression':'standard')+';window.surface='+surface+';'+contents+'</script>')
const chrome=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const shot=spawnSync(chrome,['--headless','--enable-logging=stderr','--enable-gpu','--no-first-run','--no-default-browser-check',
 '--disable-extensions','--disable-sync','--disable-background-networking','--disable-component-update',
 '--disable-default-apps','--mute-audio','--no-pings','--disable-breakpad','--hide-scrollbars',
 '--user-data-dir='+join(dir,'profile'),'--window-size=1685,1080','--force-device-scale-factor=1',
 '--screenshot='+out,pathToFileURL(html).href],{timeout:30000,encoding:'utf8'})
if(shot.status||readFileSync(out).length<20000)throw new Error(shot.error||shot.stderr)
const shader=shot.stderr.match(/(?:Three|THREE)\.WebGLProgram:[\s\S]{0,1240}/)
if(shader)throw Error(shader[0])
console.log(out)

// Offline render tool. Build a temporary entry point, load only local dist
// assets, then write one image for each selected simulation tick. No debugger.
import {idleCheck} from './idle.mjs'
import {build} from 'esbuild'
import {assetInfo,workerProgram} from '../build.js'
import {fileURLToPath} from 'node:url'
import {basename,join,resolve,extname} from 'node:path'
import {readFileSync,mkdirSync,mkdtempSync,writeFileSync,createReadStream,statSync,existsSync,rm} from 'node:fs'
import {tmpdir} from 'node:os'
import {spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {takes as trailer} from './takes.js'
import {tour,sample} from './west/tour.js'
import {shortCuts} from './cut.js'

const base=fileURLToPath(new URL('../../',import.meta.url))
const dist=join(base,'dist'), read=p=>readFileSync(join(base,p),'utf8')
const fps=30
const [path,mode,...names]=process.argv.slice(2)
const takes={...trailer,...tour}
if(mode?.startsWith('phone')&&names.some(n=>Object.hasOwn(tour,n)))throw Error('West Street is a widescreen tour')
if(!path||!['proof','rush','film','phoneProof','phone'].includes(mode)||!names.length||names.some(n=>!Object.hasOwn(takes,n)))
 throw Error('Pass a new output directory, proof|rush|film|phoneProof|phone and one or more shot names: '+Object.keys(takes).join(' '))
const vertical=mode.startsWith('phone'),proof=mode==='proof'||mode==='phoneProof'
const folder=resolve(path),width={proof:960,rush:1920,film:2880,phoneProof:540,phone:1620}[mode],height=vertical?width*16/9:width*9/16
const suffix=proof?'jpg':'png'
const key=randomBytes(18).toString('hex')
let game=read('game.js')
function inject(from,to){
 if(game.split(from).length!==2)throw Error('Game code changed around '+from)
 game=game.replace(from,()=>to)
}
inject('async function run(){',`import {roll,unit} from './tools/trailer/camera.js'
async function run(){`)
inject('renderer.setDrawingBufferSize(innerWidth,innerHeight,ratio)',`renderer.setDrawingBufferSize(${width},${height},1)`)
inject('cam.aspect=innerWidth/innerHeight','cam.aspect='+width+'/'+height)
inject('const nextTier=budget.sample(elapsed,mode)','const nextTier=1')
// The rear inset and driver's reaction share a scissor with the HTML HUD.
inject('if(backing)rearView()','')
inject('closeup(seatControls.clear)','')
inject('function renderWorld(dt,now,slide=0){','function renderWorld(dt,now,slide=0){ if(!unit.show)return')
inject('g.holiday?.step(cam.position.x,cam.position.z)\n  g.marketGreen',`unit.lens?.()
  g.holiday?.step(cam.position.x,cam.position.z)
  g.marketGreen`)
inject('function failed(e,driving=false){','function failed(e,driving=false){ unit.error(e)')
game=game.replaceAll('requestAnimationFrame(frame)','void 0')
inject('if(g.desktop)setTimeout(seatControls.load,740)\n if(coach)setTimeout(coach.load,1140)',`
 await roll({g,car,scene,cam,renderer,canvas,keys,seatControls,coach,rooms,walk,games,ride,
  drawFrame,setTime(t){prev=t},show,get view(){return view},
  direct(y,pitch){look=y;tilt=pitch;lookTimer=Infinity;follow=state.yaw}})
`)
const js=(await build({stdin:{contents:game,resolveDir:base,sourcefile:'film-game.js'},
 bundle:true,platform:'browser',minify:false,write:false,define:{
 __BD_SYNTH__:JSON.stringify(await workerProgram()),__BD_ASSETS__:JSON.stringify(assetInfo())}})).outputFiles[0].contents
const root=read('dist/index.html')
const types={'.js':'text/javascript','.bin':'application/octet-stream','.json':'application/json','.woff2':'font/woff2','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp'}
const todo=names.map(name=>{
 const [url,duration,offset=0,focus]=takes[name]
 // The signal shot appears on both sides of a reverse angle, and supplies
 // the incoming image of a dissolve. Capture all its handles in portrait.
 const count=Math.round(duration*fps),cut=vertical&&name!=='signal'&&shortCuts.find(c=>c.shot===name)
 const first=cut?cut.source:0, length=cut?Math.min(count-first,cut.end-cut.start):count
 const selected=proof?sample(name)??Array.from({length:5},(_,i)=>first+Math.round((length-1)*i/4)):
    Array.from({length},(_,i)=>first+i)
 const dir=join(folder,name)
 if(existsSync(join(dir,'done.json')))throw Error('Completed take already exists: '+dir)
 mkdirSync(dir,{recursive:true})
 return {name,dir,url,count,fps,offset,focus,selected,mode,key,proof,vertical}
})
let index=0,received=0,renderer,done=false,last=performance.now(),started=last
function finish(error){
 if(done)return
 done=true
 if(error){console.error(String(error));process.exitCode=1}
 clearInterval(watch)
 if(renderer&&!renderer.killed)renderer.kill('SIGTERM')
 server.close();server.closeAllConnections()
}
const timedOut=idleCheck(160000,started)
const watch=setInterval(()=>{if(timedOut(last))finish('No new frames from '+todo[index]?.name)},2000)
const server=createServer(async(req,res)=>{
 try{
  const p=new URL(req.url,'http://localhost').pathname
  const take=todo[index]
  if(!take){res.writeHead(404).end();return}
  const {dir,...settings}=take
  if(req.method==='GET'){
   res.setHeader('Cache-Control','no-store')
   if(p==='/'+key+'/actor'&&take.name==='reaction'){
    res.writeHead(200,{'Content-Type':'application/json','Content-Encoding':'gzip'})
    createReadStream(join(base,'tools/trailer/reaction/driver.bd')).pipe(res)
    return
   }
   if(p==='/'+key+'/'){
    const inject='<script>window.film='+JSON.stringify(settings)+';let randomState=672313;Math.random=()=>((randomState=Math.imul(1664525,randomState)+1013904223>>>0)/4294967296)</script>'
    res.setHeader('Content-Type','text/html; charset=utf-8')
    res.end(root.replace('<script id="gameSource"',inject+'<script id="gameSource"'));return
   }
   const file=basename(p)
   if(p!=='/'+key+'/'+file||!Object.hasOwn(types,extname(file))){res.writeHead(404).end();return}
   res.setHeader('Content-Type',types[extname(file)])
   if(file==='play.js'){res.end(js);return}
   const asset=join(dist,file)
   if(!existsSync(asset)){res.writeHead(404).end();return}
   res.setHeader('Content-Length',statSync(asset).size)
   return createReadStream(asset).pipe(res)
  }
  if(req.method!=='POST'||p!=='/'+key+'/record'||req.headers['x-unit']!==key){res.writeHead(404).end();return}
  const size=Number(req.headers['content-length'])
  if(!(size>0&&size<32e6))throw Error('Bad frame length')
  const data=[]
  for await(const part of req)data.push(part)
  const bytes=Buffer.concat(data)
  const event=req.headers['x-event']
  last=performance.now()
  if(event==='bad'){finish(bytes.toString().slice(0,1200));return}
  if(event==='info'){console.log(take.name,bytes.toString().slice(0,380));res.end('');return}
  if(event==='done'){
   if(received!==take.selected.length)throw Error('Incomplete '+take.name)
   writeFileSync(join(dir,'done.json'),JSON.stringify({...JSON.parse(bytes),name:take.name,url:take.url,mode,fps,width,height,count:take.count,selected:take.selected},null,2))
   console.log(take.name,received,'frames finished in',((performance.now()-started)/1000).toFixed(2)+'s')
   started=performance.now()
   received=0;index++
   res.end(todo[index]?.url||'')
   if(!todo[index])finish()
   return
  }
  if(event==='frame'&&received>0&&take.selected[received-1]===+req.headers['x-index']){res.end('');return}
  if(event!=='frame'||take.selected[received]!==+req.headers['x-index'])throw Error('Out of order '+take.name)
  const file=String(take.selected[received]).padStart(4,'0')+'.'+suffix
  writeFileSync(join(dir,file),bytes);received++
  if(received===1||received%30===0)console.log(take.name,received,'/',take.selected.length,Math.round(bytes.length/1024)+' KiB',((performance.now()-started)/1000).toFixed(1)+'s')
  res.end('')
 }catch(e){finish(e)}
})
server.listen(0,'127.0.0.1',()=>{
 const profile=mkdtempSync(join(tmpdir(),'bd-camera-'))
 const url='http://127.0.0.1:'+server.address().port+'/'+key+'/'+todo[0].url
 const args=['--headless','--enable-gpu','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-sync','--disable-background-networking','--disable-component-update','--disable-default-apps','--mute-audio','--no-pings','--disable-breakpad','--window-size=1920,1080','--user-data-dir='+profile,url]
 console.log('Drawing',names.join(', '),width,height)
 renderer=spawn(process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args,{stdio:['ignore','ignore','pipe']})
 renderer.once('close',()=>rm(profile,{recursive:true,force:true,maxRetries:4},err=>{if(err)console.warn(err.message)}))
 renderer.stderr.on('data',data=>{if(/WebGL|GPU process|FATAL|ERROR:.*sandbox|failed to start/i.test(data))console.error(String(data).slice(0,268))})
 renderer.on('error',finish)
 renderer.on('exit',code=>{if(!done)finish('Render host exited '+code)})
})
process.on('SIGINT',()=>finish('Cancelled'))
process.on('SIGTERM',()=>finish('Cancelled'))

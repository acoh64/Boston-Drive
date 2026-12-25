// Batch film compositor. It serves a fixed list of local artwork and WebGL
// captures to one isolated render process, then pipes each frame to FFmpeg.
import {idleCheck} from './idle.mjs'
import {spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {createReadStream,statSync,existsSync,mkdtempSync,mkdirSync,renameSync,rm} from 'node:fs'
import {resolve,join,extname} from 'node:path'
import {tmpdir} from 'node:os'
import {randomBytes} from 'node:crypto'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {once} from 'node:events'
import {cuts,shortCuts,fps,frameInfo,frame,runtime,shortRuntime} from './cut.js'

const [dir,mode,output,...samples]=process.argv.slice(2)
if(!output||!['proof','film','poster','draft','cover','phone','phoneProof'].includes(mode))throw Error('Usage: node tools/trailer/finish.mjs <asset folder> proof|poster|draft|film|cover|phone|phoneProof <new output name> [proof times in seconds, cover frames, or --shot=ID for a single cut]')
const work=resolve(dir),here=fileURLToPath(new URL('.',import.meta.url))
const vertical=mode.startsWith('phone'),cover=mode==='cover'
const still=mode==='proof'||mode==='poster'||cover||mode==='phoneProof'
const width={proof:960,film:1920,poster:2880,draft:1280,cover:2880,phoneProof:540,phone:1080}[mode]
const height=vertical?width*16/9:width*9/16
const out=resolve(work,output)
if(existsSync(out))throw Error('Output exists: '+out)
if(still)mkdirSync(out,{recursive:true})
const duration=vertical?shortRuntime:runtime
const midpoint=({start,end})=>Math.floor((start+end)/2)
// A single-cut render keeps the master frame numbers, grain and color cues.
const shot=!still&&samples.length===1&&samples[0].startsWith('--shot=')?
 (vertical?shortCuts:cuts).find(c=>c.id===samples[0].slice(7)):null
if(!still&&samples.length&&!shot)throw Error('Expected one --shot=ID from this timeline')
const list=shot?Array.from({length:shot.end-shot.start},(_,i)=>shot.start+i):
 cover?(samples.length?samples.map(Number):[19]):
 still?(samples.length?samples.map(t=>frame(+t)):(vertical?shortCuts:cuts).map(midpoint)):
 Array.from({length:frame(duration)},(_,i)=>i)
if(!list.length||new Set(list).size<list.length)throw Error('Duplicate or missing time')
const formats={'.jpg':'image/jpeg','.png':'image/png'}
const files=new Map()
for(const i of list){
 const {file,incoming}=frameInfo(i,cover,vertical)
 for(const source of [file,incoming])if(source)files.set(source,join(work,source))
}
for(const file of files.values())if(!statSync(file).isFile())throw Error(file)
const script=(await build({entryPoints:[join(here,'composite.js')],platform:'browser',loader:{'.svg':'text'},bundle:true,write:false})).outputFiles[0].contents
const secret=randomBytes(22).toString('hex')
const html='<meta charset="utf-8"><script>window.plan='+JSON.stringify({width,height,list,mode,secret,vertical,duration})+'</script><script src="composite.js"></script>'
const format=still?['-compression_level','2','-pix_fmt','rgb24',join(out,'take%04d.png')]:
 ['-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p',
 '-c:v','libx264','-crf',mode==='draft'?'19':'15','-preset',mode==='draft'?'veryfast':'slow','-profile:v','high','-g','60',
 '-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-movflags','+faststart',out]
const media=spawn('ffmpeg',['-loglevel','error','-n','-f','rawvideo','-s',width+'x'+height,'-pix_fmt','rgba','-r',String(fps),'-i','pipe:0',...format],{stdio:['pipe','ignore','inherit']})
let done=false,n=0,engine,active=performance.now(),start=active
const timedOut=idleCheck(60000,start)
const timer=setInterval(()=>{if(timedOut(active))close('Renderer timed out at '+n)},2000)
const waitExit=once(media,'exit')
function close(error){
 if(done)return
 done=true
 clearInterval(timer)
 if(engine&&!engine.killed)engine.kill('SIGTERM')
 server.close();server.closeAllConnections()
 media.stdin.end()
 if(error){console.error(String(error));process.exitCode=1}
 waitExit.then(([code])=>{
  if(code){console.error('Encoder exited',code);process.exitCode=1;return}
  if(still)for(let j=0;j<n;j++)renameSync(join(out,'take'+String(j+1).padStart(4,'0')+'.png'),join(out,String(list[j]).padStart(4,'0')+'.png'))
  if(!error)console.log('Encoded',out,n,'frames in',Math.round((performance.now()-start)/1000),'s')
 })
}
media.stdin.on('error',close)
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost'),prefix='/'+secret+'/'
  if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return}
  const p=url.pathname.slice(prefix.length)
  if(req.method==='GET'){
   res.setHeader('Cache-Control','no-store')
   if(!p){res.setHeader('Content-Type','text/html');res.end(html);return}
   if(p==='composite.js'){res.setHeader('Content-Type','text/javascript');res.end(script);return}
   const file=files.get(p)
   if(!file){res.writeHead(404).end();return}
   res.writeHead(200,{'Content-Length':statSync(file).size,'Content-Type':formats[extname(file)]})
   return createReadStream(file).pipe(res)
  }
  if(req.method!=='POST'||req.headers['x-key']!==secret){res.writeHead(404).end();return}
  const size=width*height*4
  if(p==='problem'){
   const parts=[]
   for await(const c of req)parts.push(c)
   close(Buffer.concat(parts).toString().slice(0,1600));return
  }
  if(p!=='rgba'||+req.headers['x-tick']!==list[n]||+req.headers['content-length']!==size)throw Error('Unexpected frame '+list[n])
  let got=0
  for await(const chunk of req){
   got+=chunk.length
   if(!media.stdin.write(chunk))await once(media.stdin,'drain')
  }
  if(got!==size)throw Error('Short frame '+list[n])
  n++;active=performance.now();res.end('')
  if(n===1||n%150===0)console.log(n,'of',list.length,'frames,',Math.round((active-start)/1000),'s')
  if(n===list.length)close()
 }catch(e){close(e)}
})
server.on('error',close)
server.listen(0,'127.0.0.1',()=>{
 const profile=mkdtempSync(join(tmpdir(),'bd-film-'))
 const url='http://127.0.0.1:'+server.address().port+'/'+secret+'/'
 engine=spawn(process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
 ['--headless','--enable-gpu','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-sync',
 '--disable-background-networking','--disable-component-update','--disable-default-apps','--mute-audio','--no-pings','--disable-breakpad','--user-data-dir='+profile,url],{stdio:['ignore','ignore','ignore']})
 engine.once('close',()=>rm(profile,{recursive:true,force:true,maxRetries:4},err=>{if(err)console.warn(err.message)}))
 engine.on('error',close);engine.on('exit',code=>{if(!done)close('Render host exited '+code)})
})
process.on('SIGINT',()=>close('Cancelled'))
process.on('SIGTERM',()=>close('Cancelled'))

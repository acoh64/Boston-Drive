// Read only the playable files from each selected Git tree. This never
// checks out a branch, runs an old build script or writes to the index.
import {execFileSync,spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {Readable,pipeline} from 'node:stream'
import {extname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {shelf} from './shelf.js'

const root=fileURLToPath(new URL('../../',import.meta.url))
const git=(...argv)=>execFileSync('git',argv,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
const types={'.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.mp4':'video/mp4',
 '.woff2':'font/woff2','.html':'text/html','.txt':'text/plain','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}
const dir=new Map()

// Local, annotated release tags are indexed again whenever the shelf opens.
// Resolve tags to object IDs before handling any HTTP inputs.
export function versions(){
 const tags=git('for-each-ref','--sort=-refname','--sort=-creatordate',
  '--format=%(refname:short)%09%(*objectname)%09%(creatordate:short)%09%(subject)','refs/tags/drive-*')
 const saved=tags.split('\n').map(row=>{
  const [id,sha,date,subject]=row.split('\t')
  return {id,sha,date,subject}
 }).filter(({id,sha})=>/^drive-\d+-[a-z0-9-]+$/.test(id)&&/^[a-f0-9]{40,64}$/.test(sha))
 // In shallow clones or clones without a local main, show whatever exists.
 let past=''
 for(const ref of ['refs/heads/main','refs/remotes/origin/main','HEAD']){
  try{
   past=git('log','--first-parent','--format=%H%x09%cs%x09%s',ref)
   if(past)break
  }catch{}
 }
 for(const row of past.split('\n')){
  const [sha,date,s]=row.split('\t')
  const match=s?.match(/^(.+) \(#(\d+)\)$/)
  if(match)saved.push({sha,id:'release-'+match[2],date,subject:match[1],release:true})
 }
 // A fresh clone may have no tags or merged pull requests yet.
 if(past&&!saved.length){
  const [sha,date,subject]=past.split('\n')[0].split('\t')
  saved.push({sha,id:'snapshot',date,subject,release:true})
 }
 return saved.filter(v=>files(v.sha).has('index.html')&&files(v.sha).has('play.js'))
}
function files(sha){
 if(dir.has(sha))return dir.get(sha)
 const list=git('ls-tree','-rlz',sha,'--','dist/')
 const rows=new Map()
 for(const line of list.split('\0')){
  const item=line.match(/^100(?:644|755) blob (\w+) +(\d+)\tdist\/(.+)$/)
  if(item)rows.set(item[3],{id:item[1],size:Number(item[2])})
 }
 dir.set(sha,rows)
 return rows
}
// The movie player requests one byte range at a time. Git can stream a
// packed blob but cannot seek in it. Drop the prefix without keeping a whole
// movie in memory and stop reading as soon as the requested bytes are sent.
function mediaRange(value,size){
 const match=/^bytes=(\d*)-(\d*)$/.exec(value)
 if(!match||(!match[1]&&!match[2]))return null
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))
 const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1
 return start<=end?{start,end}:null
}
async function* slice(stream,{start,end}){
 let offset=0
 for await(const chunk of stream){
  if(offset+chunk.length>start)yield chunk.subarray(Math.max(0,start-offset),end+1-offset)
  offset+=chunk.length
  if(offset>end)return
 }
}
export function historyServer(){
 let list=versions()
 const server=createServer((req,res)=>{
  const no=code=>{res.writeHead(code);res.end()}
  const port=server.address().port
  if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return no(403)
  if(req.method!=='GET'&&req.method!=='HEAD')return no(405)
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  const path=req.url.split('?')[0]
  if(path==='/'){
   try{list=versions()}catch{return no(503)}
   res.setHeader('Content-Type','text/html; charset=utf-8')
   res.end(shelf(list))
   return
  }
  const [,name,...rest]=path.split('/')
  const selected=list.find(v=>v.id===name)
  if(!selected)return no(404)
  if(!rest.length||['garage','trailer'].includes(rest.join('/'))){
   res.writeHead(302,{Location:path+'/'});res.end();return
  }
  if(!rest.at(-1))rest[rest.length-1]='index.html'
  const asset=rest.join('/')
  const entry=files(selected.sha).get(asset)
  if(!entry)return no(404)
  const mime=types[extname(asset)]||'application/octet-stream'
  res.setHeader('Content-Type',mime+(mime.startsWith('text/')?'; charset=utf-8':''))
  let range
  if(mime==='video/mp4'){
   res.setHeader('Accept-Ranges','bytes')
   if(req.headers.range&&req.method==='GET'){
    range=mediaRange(req.headers.range,entry.size)
    if(!range){
     res.setHeader('Content-Range','bytes */'+entry.size)
     return no(416)
    }
    res.setHeader('Content-Range','bytes '+range.start+'-'+range.end+'/'+entry.size)
   }
  }
  res.setHeader('Content-Length',range?range.end-range.start+1:entry.size)
  if(range)res.writeHead(206)
  if(req.method==='HEAD'){res.end();return}
  const blob=spawn('git',['cat-file','blob',entry.id],{cwd:root,stdio:['ignore','pipe','ignore']})
  res.on('close',()=>{if(!blob.stdout.readableEnded)blob.kill()})
  blob.on('error',()=>res.destroy())
  const stream=range?Readable.from(slice(blob.stdout,range),{objectMode:false}):blob.stdout
  pipeline(stream,res,err=>{if(err&&!blob.stdout.readableEnded)blob.kill()})
 })
 return server
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const server=historyServer()
 server.on('error',err=>{
  console.error(err.code==='EADDRINUSE'?'Port in use. Try npm run history -- 8096':err.message)
  process.exitCode=1
 })
 server.listen(Number(process.argv[2]||8095),'127.0.0.1',()=>{
  console.log('Boston Drive • Saved versions at http://127.0.0.1:'+server.address().port+'/')
 })
}

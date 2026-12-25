import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {PassThrough} from 'node:stream'
import {once} from 'node:events'
import {versions,historyServer} from './server.js'
import {shelf} from './shelf.js'

const root=fileURLToPath(new URL('../../',import.meta.url))
const builds=versions()
const server=historyServer()
server.address=()=>({port:8095})
async function request(url,method='GET',host='127.0.0.1:8095',range){
 const res=new PassThrough(),chunks=[],headers={}
 let status=200
 res.setHeader=(key,value)=>{headers[key]=value}
 res.writeHead=code=>{status=code}
 res.on('data',c=>chunks.push(c))
 const done=once(res,'end')
 server.emit('request',{method,headers:{host,range},url},res)
 await done
 return {body:Buffer.concat(chunks),headers,status}
}
const landing=(await request('/')).body.toString()
assert(landing.includes('Saved versions'))
assert(!shelf([{subject:'<a href="x">',id:'drive-15-extra',sha:'abc123',date:'2026-12-14'}]).includes('<a href="x">'))
assert.equal((await request('/','POST')).status,405)
assert.equal((await request('/','GET','example.org')).status,403)
assert.equal((await request('/.git/HEAD')).status,404)
assert.equal((await request('/anything')).status,404)
assert.equal(new Set(builds.map(v=>v.id)).size,builds.length)
for(const v of builds){
 const p='/'+v.id+'/'
 assert(landing.includes('href="'+p+'"'))
 assert.equal((await request(p+'../game.js')).status,404)
 assert.equal((await request(p+'../.git/config')).status,404)
 assert.equal((await request(p+'%2e%2e%2fpackage.json')).status,404)
 assert.equal((await request(p+'play.js','HEAD')).body.byteLength,0)
 if(v.id==='drive-15-launch'||v.id==='snapshot'){
  const slug='signals-vi'
  const tour='?season=summer&time=14.2#common=walks'
  if(v.id==='drive-15-launch')assert.ok(landing.includes('href="'+p+tour+'"'))
  assert.ok((await request(p+'trailer/')).body.includes(slug+'.mp4'))
  for(const file of [slug+'.mp4',slug+'-vertical.mp4']){
   const movie=p+'trailer/'+file
   const info=await request(movie,'HEAD')
   assert.equal(info.headers['Content-Type'],'video/mp4')
   assert.equal(info.headers['Accept-Ranges'],'bytes')
   const size=info.headers['Content-Length']
   const bytes=spec=>request(movie,'GET',undefined,'bytes='+spec)
   const hdr=await bytes('4-7')
   assert.equal(hdr.status,206)
   assert.equal(hdr.headers['Content-Range'],'bytes 4-7/'+size)
   assert.equal(hdr.body.toString(),'ftyp')
   const first=await bytes('0-90000')
   assert.equal(first.body.length,90001)
   assert.ok((await bytes('63999-81924')).body.equals(first.body.subarray(63999,81925)))
   assert.ok((await bytes('-13')).body.equals((await bytes((size-13)+'-')).body))
   assert.equal((await bytes(size+'-')).status,416)
   assert.equal((await bytes('128-1')).status,416)
  }
 }
 // Check exact asset identity against the commit behind each link.
 for(const file of ['index.html','drive.css','play.js','garage/index.html','garage/app.js']){
  const url=p+file.replace('index.html','')+'?v=test'
  const want=execFileSync('git',['show',v.sha+':dist/'+file],{cwd:root,maxBuffer:48*1024*1024})
  const result=await request(url)
  assert.equal(result.status,200)
  assert.equal(result.headers['Content-Length'],want.byteLength)
  assert(result.body.equals(want),url)
 }
}
console.log('Local versions ·',builds.length,'builds, exact game and garage bundles, no checkout or file changes')

import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'
import {AssetError,downloads} from '../downloads.js'
import {assetInfo} from './build.js'

// Keep the cache keys tied to the actual published files, not a build number.
const game=assetInfo(),garage=assetInfo('garage/')
for(const [dir,manifest] of [['',game],['garage/',garage]]){
 for(const [name,[size,key]] of Object.entries(manifest)){
  const body=readFileSync(new URL('../dist/'+dir+name,import.meta.url))
  assert.equal(size,body.byteLength)
  assert.equal(key,createHash('sha256').update(body).digest('hex').slice(0,16))
 }
}
for(const name of ['metro.bin','asphalt.bin','city.json','storefronts.json','car.bin','cabin.bin','coach.bin','drivers-v4.bin','foxboro.bin','trolley.bin','rapid.bin','nightlife.bin','dialogue.bin'])assert(game[name],name)
assert(garage['highlander.bin'])
const bytes=Buffer.from('{"city":"Boston"}')
const stamp=createHash('sha256').update(bytes).digest('hex').slice(0,16)
const file='city.json',files={[file]:[bytes.length,stamp]}
const config={files,online:true,sleep:async()=>{}}
const complete=()=>new Response(bytes,{headers:{'Content-Length':'7'}})
for(const bad of [()=>new Response(null,{status:503}),()=>new Response(bytes.subarray(2)),
 ()=>new Response(Buffer.concat([bytes,bytes])),()=>new Response(Buffer.alloc(bytes.length)),
 ()=>{throw new TypeError('Connection interrupted')}]){
 const events=[],calls=[]
 const read=downloads({...config,update:e=>events.push(e),request:(url,options)=>{
  calls.push([url,options.cache])
  return calls.length===1?bad():complete()
 }})
 assert.deepEqual(await read.json(file),{city:'Boston'})
 const key=file+'?v='+stamp
 assert.deepEqual(calls,[[key,'force-cache'],[key,'reload']])
 assert(events.some(e=>e.retry===1))
 assert(events.every(e=>e.loaded<=e.total))
 assert.deepEqual(events.at(-1),{file,loaded:bytes.length,total:bytes.length,done:1,count:1,retry:0})
}

// A server can stop before headers or halfway through a body. Abort only
// idle transfers. A slow stream that regularly advances should run once.
for(const stalledBody of [false,true]){
 let attempts=0,aborted=false
 const read=downloads({...config,idle:35,request:(_, {signal})=>{
  if(++attempts>1)return complete()
  signal.addEventListener('abort',()=>{aborted=true})
  if(!stalledBody)return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)))
  return new Response(new ReadableStream({start(c){c.enqueue(bytes.subarray(0,4))}}))
 }})
 assert.deepEqual(await read.json(file),{city:'Boston'})
 assert(aborted)
 assert.equal(attempts,2)
}
{
 let attempts=0
 const read=downloads({...config,idle:120,request:()=>{
  attempts++
  return new Response(new ReadableStream({async start(c){
   for(let i=0;i<bytes.length;i+=3){await delay(30);c.enqueue(bytes.subarray(i,i+3))}
   c.close()
  }}))
 }})
 assert.deepEqual(await read.json(file),{city:'Boston'})
 assert.equal(attempts,1)
}
{
 let current=0,peak=0
 const read=downloads({...config,request:async()=>{
  peak=Math.max(peak,++current)
  await delay(2)
  current--
  return complete()
 }})
 await Promise.all(Array.from({length:21},()=>read(file)))
 assert.equal(peak,6)
}
{
 const backoff=[],calls=[]
 const read=downloads({...config,limit:1,update:()=>{},sleep:async ms=>backoff.push(ms),
  request:url=>{calls.push(url);return new Response(null,{status:502})}})
 const results=await Promise.allSettled([read(file),read('unused.bin')])
 for(const r of results){
  assert.equal(r.status,'rejected')
  assert(r.reason instanceof AssetError)
  assert.equal(r.reason.file,file)
 }
 assert.deepEqual(backoff,[420,1300])
 assert.equal(calls.length,3)
 assert(calls.every(u=>u===file+'?v='+stamp))
}
{
 // Optional sound banks must remain retryable after a failed request.
 let attempts=0
 const read=downloads({...config,request:()=>++attempts<=3?new Response(null,{status:404}):complete()})
 await assert.rejects(read(file),AssetError)
 assert.deepEqual(await read.json(file),{city:'Boston'})
 assert.equal(attempts,4)
}
{
 // File builds resolve plain asset names, without an HTTP cache or retries.
 let calls=0
 const read=downloads({...config,online:false,request:url=>{
  assert.equal(url,file)
  return ++calls===1?complete():new Response(bytes.subarray(0,3))
 }})
 assert.deepEqual(await read.json(file),{city:'Boston'})
 await assert.rejects(read(file),AssetError)
 assert.equal(calls,2)
}
console.log('Game and garage assets verified. Interrupted, stalled, corrupt, slow, queued and offline transfers passed.')

// Exercise the game loader, including HTTP recovery and the file: path.
import assert from 'node:assert/strict'
import {readFileSync,copyFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {after,test} from 'node:test'
import {gunzipSync} from 'node:zlib'
import {assetInfo} from '../build.js'
import {packSurveys} from './build.js'
import {webSurveys} from '../../surveys.js'
import {downloads} from '../../downloads.js'

const work=mkdtempSync(join(tmpdir(),'bd-network-'))
after(()=>rmSync(work,{recursive:true,force:true}))
const originals=file=>readFileSync(new URL('../../dist/'+file,import.meta.url))
const names=['metro.bin','asphalt.bin','relief.bin','city.json']
for(const file of names)copyFileSync(new URL('../../dist/'+file,import.meta.url),join(work,file))
const files=assetInfo(),plan=packSurveys(pathToFileURL(work+'/')),surveys=webSurveys(plan)
assert.deepEqual(Object.keys(surveys),names)
function client({damage,online=true,variants=surveys,limit=6}={}){
 const calls=[],events=[]
 let peak=0,inFlight=0
 const request=async(url,{cache})=>{
  calls.push({url,cache})
  peak=Math.max(peak,++inFlight)
  try{
   await new Promise(resolve=>setTimeout(resolve,2))
   const path=url.split('?')[0]
   const body=url.startsWith('packs/')?readFileSync(join(work,path)):originals(path)
   return damage?.(path,body,calls)||new Response(body)
  }finally{inFlight--}
 }
 const read=downloads({files,online,surveys:variants,request,limit,update:e=>events.push(e),sleep:async()=>{}})
 function check(count){
  assert.ok(peak<=limit)
  assert.equal(events.at(-1).count,count)
  assert.equal(events.at(-1).done,count)
  assert.equal(events.at(-1).loaded,events.at(-1).total)
  for(const [i,event] of events.entries()){
   assert.ok(event.loaded>=(events[i-1]?.loaded||0)&&event.loaded<=event.total)
  }
 }
 return {read,check,calls,events}
}
test('desktop downloads stay bounded and restore every byte of the surveys',async()=>{
 const {read,check,calls}=client()
 const batch=await Promise.all([...names,'storefronts.json'].map(read))
 for(const [i,file] of names.entries()){
  const raw=originals(file)
  assert.ok((i>=2?raw:gunzipSync(raw)).equals(Buffer.from(batch[i])))
 }
 assert.ok(originals('storefronts.json').equals(Buffer.from(batch[4])))
 assert.ok(calls.every(({cache})=>cache==='force-cache'))
 assert.equal(new Set(calls.map(({url})=>url)).size,calls.length)
 assert.ok(calls.every(({url})=>url.startsWith('packs/')||url.startsWith('storefronts.json?')))
 check(5)
})
test('a damaged middle fragment redownloads only that fragment',async()=>{
 const bad=plan['metro.bin'].parts[2][1]
 let hit=false
 const {read,check,calls}=client({limit:2,damage(path,body){
  if(!path.includes(bad)||hit)return
  hit=true
  body[1000]^=7
  return new Response(body)
 }})
 const raw=await read('metro.bin')
 assert.ok(gunzipSync(originals('metro.bin')).equals(Buffer.from(raw)))
 const retries=calls.filter(r=>r.cache==='reload')
 assert.equal(retries.length,1)
 assert.ok(retries[0].url.includes(bad))
 assert.equal(calls.length,plan['metro.bin'].parts.length+1)
 check(1)
})
test('missing packs and decoder failures fall back to intact source files',async()=>{
 for(const failure of ['first','later','decode']){
  const variants={...surveys}
  if(failure==='decode')variants['asphalt.bin']={...surveys['asphalt.bin'],decode:async()=>{throw Error('unavailable')}}
  const {read,calls,check}=client({variants,damage:(url,_,calls)=>{
   if(url.startsWith('packs/')&&calls.length===({first:1,later:2})[failure])return new Response(null,{status:404})
  }})
  const body=await read('asphalt.bin')
  assert.ok(originals('asphalt.bin').equals(Buffer.from(body)))
  assert.ok(calls.at(-1).url.startsWith('asphalt.bin?v='))
  assert.equal(calls.length,failure==='first'?2:3)
  check(1)
 }
})
test('offline and unsupported readers make no pack requests',async()=>{
 for(const config of [{online:false},{variants:{}}]){
  const {read,calls,check}=client(config)
  const raw=await read('relief.bin')
  assert.ok(originals('relief.bin').equals(Buffer.from(raw)))
  assert.equal(calls.length,1)
  assert.equal(calls[0].url.split('?')[0],'relief.bin')
  check(1)
 }
})
test('non-streaming browsers can finish an active file past the idle deadline',async()=>{
 let tries=0
 const body=new ArrayBuffer(80000)
 const read=downloads({files:{test:[body.byteLength]},idle:20,online:true,
  request:async(_,options)=>{
   tries++
   return {ok:true,arrayBuffer:async()=>{
    await new Promise(resolve=>setTimeout(resolve,60))
    assert.equal(options.signal.aborted,false)
    return body
   }}
  }})
 assert.equal(await read('test'),body)
 assert.equal(tries,1)
})

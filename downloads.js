// A build-time fingerprint lets repeat visits reuse a complete file, even
// through a host that revalidates every path. The portable build supplies
// the exact same bytes from the HTML instead of making network requests.
const catalogue=typeof __BD_ASSETS__==='undefined'?{}:__BD_ASSETS__
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))

export class AssetError extends Error{
 constructor(name,cause){
  super('Unable to load '+name,{cause})
  this.file=name
 }
}

// Time out an idle connection, not an entire download. A slow but steady
// download over Wi-Fi can easily take longer than the timeout.
async function receive(request,url,cache,expected,idle,progress){
 const controller=new AbortController()
 let timer,reader
 const expire=()=>{
  controller.abort()
  reader?.cancel().catch(()=>{})
 }
 const alive=()=>{
  clearTimeout(timer)
  timer=setTimeout(expire,idle)
 }
 try{
  alive()
  const response=await request(url,{cache,signal:controller.signal})
  if(!response.ok){
   controller.abort()
   throw Object.assign(Error('HTTP '+response.status),{status:response.status})
  }
  if(!expected||!response.body?.getReader){
   // Older embedded browsers cannot expose byte progress. Give a large
   // file time to arrive instead of restarting it every 18 seconds.
   if(expected){
    clearTimeout(timer)
    timer=setTimeout(expire,idle+Math.ceil(expected/64000)*1000)
   }
   const buffer=await response.arrayBuffer()
   if(controller.signal.aborted||expected&&buffer.byteLength!==expected)throw Error('Incomplete response')
   progress(buffer.byteLength)
   return buffer
  }
  // Content-Length may refer to an HTTP-encoded body. Always measure
  // decoded data against the original file, and never double-buffer it.
  const bytes=new Uint8Array(expected)
  let n=0
  reader=response.body.getReader()
  while(true){
   alive()
   const {done,value}=await reader.read()
   if(done)break
   if(n+value.length>expected)throw Error('Unexpected response')
   bytes.set(value,n)
   n+=value.length
   progress(n)
  }
  if(controller.signal.aborted||n!==expected)throw Error('Incomplete response')
  return bytes.buffer
 }catch(e){
  controller.abort()
  throw e
 }finally{
  clearTimeout(timer)
  reader?.releaseLock()
 }
}

export function downloads({files=catalogue,surveys={},limit=6,update,request=fetch,idle=18000,
 sleep=pause,online=typeof location!=='undefined'&&/^https?:$/.test(location.protocol)}={}){
 let active=0,total=0,loaded=0,done=0,count=0,last=-Infinity,failed=false
 const queue=[]
 const report=(file,retry=0,force=false)=>{
  if(!update||failed)return
  const now=performance.now()
  if(force||now-last>=70){
   last=now
   update({file,loaded,total,count,done,retry})
  }
 }
 async function transfer({file,entry,part}){
  const [size,stamp]=entry||[]
  const url=part?'packs/'+file.split('.')[0]+'-'+stamp+'.bin':online&&stamp?file+'?v='+stamp:file
  let previous=0
  const progress=n=>{
   if(n<=previous)return
   loaded+=n-previous
   if(part)part.received+=n-previous
   previous=n
   report(file)
  }
  for(let attempt=0;;attempt++){
   try{
    const cache=attempt?'reload':stamp?'force-cache':'default'
    const bytes=await receive(request,url,cache,size,idle,progress)
    if(online&&stamp&&globalThis.crypto?.subtle){
     const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
     const id=Array.from(hash.subarray(0,8),v=>v.toString(16).padStart(2,'0')).join('')
     if(id!==stamp)throw Error('Different file version')
    }
    return bytes
   }catch(e){
    if(!online||attempt>=2||failed||part&&[404,410].includes(e.status))throw new AssetError(file,e)
    report(file,attempt+1,true)
    await sleep(attempt?1300:420)
   }
  }
 }
 function pump(){
  while(queue.length&&active<limit){
   const job=queue.shift()
   active++
   transfer(job).then(job.resolve,e=>{
    job.reject(e)
    // A failed required asset ends boot. Optional sound and vehicle
    // downloads use independent queues and can retry on the next request.
    if(update&&!job.part){
     failed=e
     for(const waiting of queue.splice(0))waiting.reject(e)
    }
   }).finally(()=>{active--;pump()})
  }
 }
 function enqueue(file,entry,part=false){
  return new Promise((resolve,reject)=>{
   if(failed){reject(failed);return}
   queue.push({file,entry,part,resolve,reject})
   pump()
  })
 }
 async function read(file){
  const entry=files[file],survey=online&&surveys[file]
  const size=survey?survey.parts.reduce((n,[length])=>n+length,0):entry?.[0]||0
  total+=size
  count++
  let bytes
  if(survey){
   const group={received:0}
   try{
    // Confirm this host has the compact edition before queuing the rest.
    // Every piece uses the same cache, hash checks and six-request pool.
    const [first,...rest]=survey.parts
    const start=await enqueue(file,first,group)
    const parts=await Promise.allSettled(rest.map(p=>enqueue(file,p,group)))
    for(const p of parts)if(p.status==='rejected')throw p.reason
    bytes=await survey.decode([start,...parts.map(p=>p.value)])
   }catch(e){
    if(failed)throw failed
    // An older host, a damaged piece or a decoder failure must never
    // leave a gap in the city. Keep work already reported in the meter.
    total+=entry[0]+group.received-size
    report(file,1,true)
   }
  }
  bytes??=await enqueue(file,entry)
  done++
  report(file,0,true)
  return bytes
 }
 read.json=async file=>JSON.parse(new TextDecoder().decode(await read(file)))
 return read
}

// Unbundled tests and local tooling can replace fetch after module import.
export const asset=downloads({request:(...args)=>fetch(...args)})

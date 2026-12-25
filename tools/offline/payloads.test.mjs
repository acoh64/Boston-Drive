// Exercise the actual in-page reader with no build, server or browser.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {setImmediate as settle} from 'node:timers/promises'
import {runInNewContext} from 'node:vm'
import {gzipSync} from 'node:zlib'

const pack=readFileSync(new URL('./pack.py',import.meta.url),'utf8')
const [,script]=pack.match(/ASSETS = r"""([\s\S]*?)"""/)
const city=Buffer.from(JSON.stringify({places:['Boston','Cambridge','Café'].join(' ').repeat(1024)}))
// Already compressed game files must stay byte-for-byte intact. Force three
// legacy decoder blocks and Base64 padding without large project fixtures.
const terrain=gzipSync(Buffer.from(Uint8Array.from({length:220000},(_,i)=>i%251)),{level:0})
const makeTag=(bytes,mime,transport)=>({
 dataset:{mime,transport},textContent:bytes.toString('base64'),reads:0,
 remove(){this.reads++}
})

function source(key){
 const listeners={}
 return {
  dataset:{assetDownload:key},href:'#data',textContent:key,saves:0,
  addEventListener(type,listener){listeners[type]=listener},
  removeAttribute(name){delete this[name]},
  fire(type){listeners[type]()},
  click(){
   let prevented=false
   listeners.click({preventDefault(){prevented=true}})
   if(!prevented){
    assert.match(this.href,/^blob:/,'must never open a placeholder fragment')
    this.saves++
   }
  }
 }
}

function page(native){
 const decoded=[],urls=new Map()
 const tags={
  'payload-city.json':makeTag(gzipSync(city),'application/json','gzip'),
  'payload-metro.bin':makeTag(terrain,'application/octet-stream','raw')
 }
 const links=['city.json','metro.bin','missing.bin'].map(source)
 class Bytes extends Uint8Array {
  static fromBase64=native?text=>{
   decoded.push(['native',text.length])
   return new Bytes(Buffer.from(text,'base64'))
  }:undefined
 }
 const read=runInNewContext('(()=>{'+script+';return fetch})()',{
  document:{getElementById:id=>tags[id],querySelectorAll:selector=>{
   assert.equal(selector,'[data-asset-download]')
   return links
  }},
  Blob,Response,DecompressionStream,Uint8Array:Bytes,
  atob(text){decoded.push(['legacy',text.length]);return atob(text)},
  URL:{createObjectURL(blob){
   const name='blob:local/'+urls.size
   urls.set(name,blob)
   return name
  }},
  fetch(){assert.fail('unexpected network request')}
 })
 return {tags,links,decoded,urls,read}
}

for(const native of [true,false]){
 test((native?'fromBase64':'chunked atob')+' shares local files and defers Credits downloads',async()=>{
  const {tags,links:[map,model],decoded,urls,read}=page(native)
  await settle()
  assert.deepEqual(decoded,[])
  assert.equal(urls.size,0)
  const load=read('./city.json?v=local')
  map.click()
  map.click()
  assert.equal(map.saves,0)
  const response=await load
  await settle()
  assert.equal(response.headers.get('Content-Type'),'application/json')
  assert.equal(+response.headers.get('Content-Length'),city.length)
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),city)
  assert.deepEqual(Buffer.from(await urls.get(map.href).arrayBuffer()),city)
  assert.equal(map.saves,1,'in-flight clicks should resolve to one download')
  map.click()
  assert.equal(map.saves,2)
  assert.equal(tags['payload-city.json'].reads,1)
  assert.equal(tags['payload-metro.bin'].reads,0)
  assert.equal(urls.size,1)

  model.fire('focus')
  model.fire('pointerenter')
  await settle()
  assert.equal(model.saves,0)
  assert.equal(urls.size,2)
  assert.deepEqual(Buffer.from(await urls.get(model.href).arrayBuffer()),terrain)
  model.click()
  assert.equal(model.saves,1)
  const cached=await read({url:'metro.bin'})
  assert.deepEqual(Buffer.from(await cached.arrayBuffer()),terrain)
  assert.equal(tags['payload-metro.bin'].reads,1)
  assert.equal(decoded.length,native?2:4)
  assert(decoded.every(([path,n])=>native?path==='native':path==='legacy'&&n<=131072&&n%4===0))
 })
}

test('game reads never create URLs and a missing local source fails without navigating',async()=>{
 const {links:[map,,missing],urls,read}=page(true)
 await read('city.json')
 assert.equal(urls.size,0)
 map.fire('pointerenter')
 await settle()
 assert.equal(urls.size,1)
 assert.equal(map.saves,0)
 missing.click()
 await settle()
 assert.equal(missing.saves,0)
 assert.equal(missing.href,undefined)
 assert.match(missing.textContent,/unavailable/)
 await assert.rejects(read('missing.bin'),/Missing embedded resource/)
 assert.equal(urls.size,1)
})

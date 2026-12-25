import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {encodeTerrain,encodeMetro,encodeAsphalt,encodeCity} from './pack.js'
import {restoreTerrain,restoreMetro,restoreAsphalt,restoreCity} from '../../transfer.js'

// Split a single gzip stream. This retains cross-part compression and
// limits what a connection interruption forces the browser to redownload.
const chunk=2*1024*1024
const codecs={
 metro:[encodeMetro,restoreMetro],asphalt:[encodeAsphalt,restoreAsphalt],
 relief:[encodeTerrain,restoreTerrain],city:[encodeCity,restoreCity]
}
export function packSurveys(dist=new URL('../../dist/',import.meta.url)){
 const folder=new URL('packs/',dist)
 mkdirSync(folder,{recursive:true})
 const plans={}
 for(const [name,[encode,restore]] of Object.entries(codecs)){
  const file=name+(name==='city'?'.json':'.bin')
  const source=readFileSync(new URL(file,dist))
  const plain=name==='metro'||name==='asphalt'?gunzipSync(source):source
  const coded=encode(plain)
  const payload=gzipSync(coded,{level:8})
  // A future survey that breaks an encoding assumption must never ship
  // with a silently changed corner, elevation or material.
  if(!plain.equals(restore(gunzipSync(payload),plain.length)))throw Error('Survey mismatch: '+file)
  const parts=[]
  for(let i=0;i<payload.length;i+=chunk){
   const part=payload.subarray(i,i+chunk)
   const hash=createHash('sha256').update(part).digest('hex').slice(0,16)
   writeFileSync(new URL(name+'-'+hash+'.bin',folder),part)
   parts.push([part.byteLength,hash])
  }
  plans[file]={length:plain.length,encoded:coded.length,parts}
 }
 return plans
}

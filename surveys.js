import {restoreAsphalt,restoreMetro,restoreTerrain,restoreCity} from './transfer.js'

// The offline copy and local production tools read the original survey.
// Published builds can request smaller pieces and reassemble the same bytes.
const plans=typeof __BD_SURVEYS__==='undefined'?{}:__BD_SURVEYS__
const restore={'metro.bin':restoreMetro,'asphalt.bin':restoreAsphalt,'relief.bin':restoreTerrain,'city.json':restoreCity}
export function webSurveys(sources=plans){
 if(!globalThis.crypto?.subtle||typeof DecompressionStream!=='function')return {}
 return Object.fromEntries(Object.entries(sources).map(([file,{length,encoded,parts}])=>[
  file,{parts,async decode(buffers){
   const stream=new Blob(buffers).stream().pipeThrough(new DecompressionStream('gzip'))
   const raw=await new Response(stream).arrayBuffer()
   if(raw.byteLength!==encoded)throw Error('Truncated survey')
   const bytes=restore[file](new Uint8Array(raw),length)
   if(bytes.byteLength!==length)throw Error('Invalid survey size')
   return bytes.buffer
  }}
 ]))
}

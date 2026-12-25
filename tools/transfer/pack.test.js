import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {gzipSync,gunzipSync} from 'node:zlib'
import {encodeAsphalt,encodeCity,encodeMetro,encodeTerrain} from './pack.js'
import {restoreAsphalt,restoreCity,restoreMetro,restoreTerrain} from '../../transfer.js'

const dist=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
const gzip=data=>gzipSync(data,{level:8})

test('real Metro survey survives gzip and in-place restoration with a material saving',t=>{
 const original=dist('metro.bin'),raw=gunzipSync(original)
 const encoded=encodeMetro(raw)
 assert.notEqual(encoded.buffer,raw.buffer)
 assert.ok(raw.equals(gunzipSync(original)),'the input survey must remain unchanged')
 const packed=gzip(encoded)
 t.diagnostic('Metro bytes '+original.length+' → '+packed.length)
 assert.ok(packed.length<original.length*.86)
 const received=gunzipSync(packed)
 assert.equal(restoreMetro(received),received)
 assert.ok(raw.equals(received),'all model, face, wall and metadata bytes must match')
})

test('real terrain survives gzip and restores the original little-endian samples',t=>{
 const raw=dist('relief.bin'),encoded=encodeTerrain(raw)
 assert.notEqual(encoded.buffer,raw.buffer)
 assert.ok(raw.equals(dist('relief.bin')))
 const packed=gzip(encoded),original=gzip(raw)
 t.diagnostic('Terrain bytes '+original.length+' → '+packed.length+' (uncompressed '+raw.length+')')
 assert.ok(packed.length<original.length*.4)
 assert.ok(raw.equals(restoreTerrain(gunzipSync(packed))))
})

test('terrain prediction wraps at 16 bits and respects row and byte boundaries',()=>{
 const storage=Buffer.alloc(1200*1024*2+2,0x5a)
 const samples=storage.subarray(1,-1)
 for(const [i,v] of [[0,65535],[1,0],[2,32768],[1199,65535],[1200,0],[1201,65535],[1228799,1]])
  samples.writeUInt16LE(v,2*i)
 const encoded=encodeTerrain(samples)
 assert.ok(samples.equals(restoreTerrain(encoded)))
 assert.equal(storage[0],0x5a)
 assert.equal(storage.at(-1),0x5a)
 for(const f of [encodeTerrain,restoreTerrain]){
  assert.throws(()=>f(samples.subarray(1)),/terrain/)
  assert.throws(()=>f(storage),/terrain/)
  assert.throws(()=>f(samples.buffer),/terrain/)
 }
})

// Independent fixture writer. Vertex IDs restart in the second building,
// even though its first X/Z pair matches a point in the first building.
function small({encoded=false,vertex=[],wall=[],header=[],version=5}={}){
 const rows=[
  [[0,0,0,0,0,0,0,3,1,1,0,0],[0,0,0,0,0,0,0,1,1,1,0,0]],
  encoded?[[-51,-8,22],[-32768,100,1],[-32768,101,1],[-51,90,22]]:
   [[-51,-8,22],[-51,100,22],[-51,101,22],[-51,90,22]],
  null,[[1],[1]],
  encoded?[[-32768,0,36,11,0,2,-15,4],[7,2,-32768,0,0,0,41,0]]:
   [[-51,22,36,11,-8,101,-15,4],[7,2,-51,22,90,90,41,0]],
  []
 ]
 for(const [slot,edits] of [[0,header],[1,vertex],[4,wall]])
  for(const [i,k,value] of edits)rows[slot][i][k]=value
 const sections=rows.map(r=>{
  if(!r)return Buffer.from([9,6,3])
  const n=r.length,bytes=Buffer.alloc(2*n*(r[0]?.length||0))
  r.forEach((row,i)=>row.forEach((v,k)=>{
   bytes[2*n*k+i]=v
   bytes[2*n*k+i+n]=v>>8
  }))
  return bytes
 })
 const meta=Buffer.from(JSON.stringify({v:version,count:2,bytes:sections.map(b=>b.length)}))
 const headerSize=Buffer.alloc(4)
 headerSize.writeUInt32LE(meta.length)
 return Buffer.concat([headerSize,meta,...sections])
}

test('literal wall points, negative coordinates, chained references and local heights round-trip',()=>{
 const raw=small(),packed=small({encoded:true})
 assert.ok(packed.equals(encodeMetro(raw)))
 const framed=Buffer.concat([Buffer.from([255]),packed,Buffer.from([77])])
 const restored=restoreMetro(framed.subarray(1,-1))
 assert.ok(raw.equals(restored))
 assert.equal(framed[0],255)
 assert.equal(framed.at(-1),77)
})

test('invalid sections and new survey versions are rejected before touching coordinates',()=>{
 const bad=small()
 bad.writeUInt32LE(0xffffffff)
 for(const f of [encodeMetro,restoreMetro]){
  for(const value of [null,[],new Uint8Array(3),bad,small({version:6}),small().subarray(0,-1),
   Buffer.concat([small(),Buffer.alloc(1)]),small({header:[[0,7,2]]}),small({header:[[0,9,0]]}),
   small({header:[[0,8,7]]}),small({header:[[1,7,-1]]})])
   assert.throws(()=>f(value),/metro/)
 }
})

test('ambiguous literals, absent heights and references outside their own building are rejected',()=>{
 assert.throws(()=>encodeMetro(small({vertex:[[1,0,-32768]]})),/Reserved metro vertex/)
 assert.throws(()=>encodeMetro(small({wall:[[0,2,-32768]]})),/Reserved metro wall/)
 assert.throws(()=>encodeMetro(small({wall:[[1,5,100]]})),/Unmatched metro wall height/)
 const corrupt=edits=>restoreMetro(small({encoded:true,...edits}))
 assert.throws(()=>corrupt({vertex:[[1,2,0]]}),/vertex reference/)
 assert.throws(()=>corrupt({vertex:[[3,0,-32768],[3,2,1]]}),/vertex reference/)
 assert.throws(()=>corrupt({wall:[[0,1,3]]}),/wall reference/)
 assert.throws(()=>corrupt({wall:[[1,5,1]]}),/height reference/)
})

test('real asphalt mesh survives gzip and in-place restoration with a material saving',t=>{
 const original=dist('asphalt.bin'),raw=gunzipSync(original)
 const encoded=encodeAsphalt(raw)
 assert.notEqual(encoded.buffer,raw.buffer)
 assert.ok(raw.equals(gunzipSync(original)))
 const packed=gzip(encoded)
 t.diagnostic('Asphalt bytes '+original.length+' → '+packed.length)
 assert.ok(packed.length<original.length*.8)
 const received=gunzipSync(packed)
 assert.equal(restoreAsphalt(received),received)
 assert.ok(raw.equals(received),'all pavement coordinates and materials must match')
})

function pavement(){
 const tiles=[
  [[-32768,32767,1],[32767,-32768,1],[12,-45,1],
   [-32768,32767,7],[-32768,32767,7],[42,-91,7]],
  [[42,-91,2],[32767,32767,2],[0,0,2]]
 ]
 const count=Buffer.alloc(4)
 count.writeUInt32LE(tiles.length)
 return Buffer.concat([count,...tiles.map((rows,i)=>{
  const b=Buffer.alloc(8+6*rows.length)
  b.writeInt16LE(-22+i)
  b.writeInt16LE(44-i,2)
  b.writeUInt32LE(rows.length/3,4)
  rows.flat().forEach((v,k)=>b.writeInt16LE(v,8+2*k))
  return b
 })])
}

test('asphalt references preserve mixed materials and reset at tile boundaries',()=>{
 const raw=pavement()
 const input=Buffer.concat([Buffer.from([9]),raw]).subarray(1)
 const packed=encodeAsphalt(input)
 const first=12,second=first+6*6+8
 assert.equal(packed[first+3],3)
 assert.equal(packed[first+4],1,'a repeated reference can point to the previous repeat')
 assert.equal(packed[first+5*6+3],128)
 assert.equal(packed[first+4*6+3],7)
 assert.equal(packed[second+5*3],0,'a new tile must start with a literal')
 const framed=Buffer.concat([Buffer.from([27]),packed,Buffer.from([81])])
 assert.ok(raw.equals(restoreAsphalt(framed.subarray(1,-1))))
 assert.equal(framed[0],27)
 assert.equal(framed.at(-1),81)
})

test('asphalt rejects truncated, oversized or ambiguous tiles and invalid references',()=>{
 const raw=pavement(),huge=Buffer.from(raw)
 huge.writeUInt32LE(0xffffffff,8)
 for(const f of [encodeAsphalt,restoreAsphalt]){
  for(const bad of [null,[],Buffer.alloc(3),Buffer.alloc(4),raw.subarray(0,-1),huge,
   Buffer.concat([raw,Buffer.alloc(1)])])assert.throws(()=>f(bad),/asphalt/)
  assert.ok(raw.equals(pavement()),'must validate tile sizes before decoding')
 }
 const reserved=Buffer.from(raw)
 reserved.writeUInt16LE(0x8000,12+4)
 assert.throws(()=>encodeAsphalt(reserved),/Reserved asphalt material/)
 for(const [index,value] of [[12+3,0],[12+3,4],[12+2*6+3,1],[12+6*6+8+5*3,128]]){
  const bad=encodeAsphalt(raw)
  bad[index]=value
  assert.throws(()=>restoreAsphalt(bad),/asphalt point reference/)
 }
})

test('real city JSON restores byte-for-byte and saves over a megabyte on the wire',t=>{
 const raw=dist('city.json'),original=gzipSync(raw)
 const encoded=encodeCity(raw),packed=gzip(encoded)
 assert.notEqual(encoded.buffer,raw.buffer)
 assert.ok(raw.equals(dist('city.json')))
 t.diagnostic('City JSON bytes '+original.length+' → '+packed.length)
 assert.ok(original.length-packed.length>1000000)
 const received=gunzipSync(packed)
 assert.ok(raw.equals(restoreCity(received,raw.length)))
 assert.ok(raw.equals(restoreCity(received)))
})

test('city coordinates preserve decimal spelling, signed zeros, Unicode and unaligned input',()=>{
 const pairs=[
  '[0.0,0.0]','[-0.1,0.1]','[-99999.9,99999.9]','[99999.9,-99999.9]',
  '[-11.9,248.2]','[-5011.2,14.0]','[-5011.2,14.0]'
 ]
 const literals=['[-0.0,4.1]','[-1.2,-0.0]','[0.0, 0.0]','[12,4]','[1.00,3.0]',
  '[1.0e1,4.0]','[100000.0,4.0]']
 const label=JSON.stringify('Café · 雪 🚃\u0000')
 const raw=Buffer.from('{"name":'+label+', "p":['+[...pairs,...literals].join(',')+']}\r\n')
 const offset=Buffer.concat([Buffer.from([0]),raw]).subarray(1)
 const packed=encodeCity(offset)
 assert.equal(new DataView(packed.buffer,packed.byteOffset).getUint32(4,true),pairs.length)
 const framed=Buffer.concat([Buffer.from([9]),packed,Buffer.from([19])])
 assert.ok(raw.equals(restoreCity(framed.subarray(1,-1))))
 const plain=Buffer.from('{"街":"路", "a": [-0.0,0.1]}')
 assert.ok(plain.equals(restoreCity(encodeCity(plain))))
})

test('city rejects invalid sizes, ambiguous NULs, out-of-range deltas and marker mismatches',()=>{
 for(const value of [null,[],Buffer.alloc(0),Buffer.from([91,0,93])])
  assert.throws(()=>encodeCity(value),/city/)
 for(const value of [null,[],Buffer.alloc(7),Buffer.alloc(8)])
  assert.throws(()=>restoreCity(value),/city/)
 const pair=()=>Buffer.from(encodeCity(Buffer.from('[0.0,0.0]')))
 assert.throws(()=>restoreCity(pair(),10),/city length/)
 for(const pos of [0,4]){
  const huge=pair()
  huge.writeUInt32LE(0xffffffff,pos)
  assert.throws(()=>restoreCity(huge),/city length/)
 }
 const missing=pair()
 missing[8]=91
 assert.throws(()=>restoreCity(missing),/Incomplete city/)
 const extra=encodeCity(Buffer.from('[[0.0,0.0]]'))
 extra[8]=0
 assert.throws(()=>restoreCity(extra),/city marker/)
 const far=pair()
 far.fill(255,9)
 assert.throws(()=>restoreCity(far),/city coordinate/)
 assert.throws(()=>restoreCity(pair().subarray(0,-1)),/city length/)
})

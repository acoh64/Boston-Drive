import assert from 'node:assert/strict'
import {Scene} from 'three'
import {approach,flightSound,turbine} from '../../sound/flights.js'
import {level} from '../../sound/kernels.js'
import {thunder,shower,showers} from '../../sound/showers.js'
import {airportFlights} from '../../aircraft.js'
import {climatePanel} from '../../cockpit/climate.js'
import {Worker} from 'node:worker_threads'
import {workerProgram} from '../build.js'
const program=await workerProgram()
const head=`import {parentPort} from 'node:worker_threads'\nglobalThis.postMessage=(x,t)=>parentPort.postMessage(x,t);\n`
const worker=new Worker(new URL('data:text/javascript;charset=utf-8,'+encodeURIComponent(head+program)))
const bank=new Map()
await new Promise((ok,bad)=>{
 worker.on('message',m=>m===null?ok():bank.set(...m))
 worker.on('error',bad)
 worker.on('exit',n=>bad(Error('Worker exited before completing the bank ('+n+')')))
})
await worker.terminate()

assert.equal(bank.size,17)
let total=0
for(const [name,w] of bank){
 const rms=level(w)
 assert(rms>.085&&rms<.177,name+' '+rms)
 for(const n of w)assert(Math.abs(n)<=1)
 total+=w.byteLength
}
assert(total<6400000)
for(const [id,w]of [['left roof',shower(true,-1)],['right rain',shower(false,1)],
 ['jet fan',turbine(false)],['thunder0:-1',thunder(0,-1)]]){
 assert(w.every((s,i)=>Math.abs(s-bank.get(id)[i])<.000001))
}
const ear={x:0,y:2,z:0,vx:0,vy:0,vz:0},plane={x:-1000,y:2,z:0,vx:83,vy:0,vz:0}
const test=approach(plane,ear,0)
assert(Math.abs(test.delay-1000/260)<.001)
assert(test.pitch>1.31&&test.pan<-.9)
plane.x=0;plane.y=151
const overhead=approach(plane,ear,0)
assert(overhead.pan<0&&overhead.pitch>1)
plane.x=1000
const aft=approach(plane,ear,0)
assert(aft.pan>.9&&aft.pitch<.815)
assert(approach(plane,ear,Math.PI).pan<-.9)

const panel=climatePanel()
const g={weather:{wet:1,condition:'storm',snow:0,season:1},heater:panel.p,player:{x:2679,z:386,v:0,yaw:0},height:()=>5}
const simulated=airportFlights(new Scene(),{planes:[]},g)
let frames=0,pass=0,active=0,heard=0,nearest=2,both=0,roof=0,wet=0
const env={
 player(id,name,_,gain,pan,speed){
  assert(gain>=0&&Math.abs(pan)<=1&&speed>0)
  if(gain>.01&&name==='jet fan')pass++
  if(gain>.01&&name.includes('rain'))wet++
  if(gain>.01&&name.includes('roof'))roof++
 },
 shot(name,_,gain,pan){
  if(name.startsWith('thunder')){
   assert(frames>=44&&frames<48&&gain>.2&&Math.abs(pan)<.85)
   both++
  }
  if(name.startsWith('arm'))heard++
 }
}
const jets=flightSound(g,env),rain=showers(g,env,()=>.134)
const cam={position:{y:7}}
const step=.02
rain.strike(0)
for(frames=0;frames<71/step;frames++){
 const t=frames*step
 simulated(step,g.player.x,g.player.z)
 assert.equal(g.flights.length,4)
 jets(g.player,cam,0,true,false)
 if(g.jetNoise>.16)active++
 if(frames===103){rain.strike(t);rain.idle()}
 const sheltered=t>62
 panel.step(step,g.weather,sheltered)
 rain.update(t,true,sheltered)
 if(sheltered)nearest=Math.min(nearest,panel.p.film)
}
assert(wet>3000&&wet<6300)
assert(roof>6000&&heard>134&&heard<147)
assert.equal(both,2)
assert(nearest<.01&&pass>120&&active>150)
console.log('Weather audio ·',bank.size,'offline stems,',total,'bytes, synchronized wipe, cover, delayed thunder and Logan pass')

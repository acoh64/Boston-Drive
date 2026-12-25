import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {graph} from '../roads.js'
import {arcade,clockText} from '../arcade.js'
import {streetLife} from '../streetLife.js'

// Exercise scene changes, feedback and retry state independently of WebGL.
const markup=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
const ui=()=>({dataset:{},style:{},classList:{toggle(){}},setAttribute(){},append(){}})
const elements=new Map([...markup.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],ui()]))
const $=id=>elements.get(id)
globalThis.document={getElementById:$,createElement:ui,body:ui()}
globalThis.matchMedia=()=>({matches:false})
const saved=new Map()
globalThis.localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}
$('sharelink').lastChild={}
for(const id of ['red','park','move','slide'])elements.set('record-'+id,ui())

const g=graph(JSON.parse(readFileSync(new URL('../dist/city.json',import.meta.url))))
g.height=()=>0
const p=g.player={x:-164,z:424,yaw:0,v:0,slip:0}
let target,dialog,location,record,slideOpen
const scene=new T.Scene()
const sounds=[],audio={cue:s=>sounds.push(s),rage:(...a)=>sounds.push(a),crash:v=>sounds.push(v)}
const game=arcade(scene,g,{guide:t=>target=t},audio,at=>{
 location=at
 if(at)Object.assign(p,at)
},d=>dialog=d,{
 open(best,save){slideOpen=true;record=save},
 close(){slideOpen=false}
})
assert(!$('playTennis')&&!$('visitTrains'))
assert.ok($('rideT')&&$('visitRapid')&&$('rGreen'))
assert(!game.key('Digit5'))
$('arcade').open=true
assert(!game.key('Digit5')&&!game.key('Numpad5'))
$('arcade').open=false
assert.equal(clockText(60.1,true),'1:00')
assert.equal(clockText(59.4,false),'1:00')
game.start('red')
assert.equal(target.name,'Porter Square')
assert.equal(game.tick(1),0)
game.update(0)
assert.equal($('clock').textContent,'2:40')
game.tick(2)
game.update(201)
assert.equal(dialog,'result')
assert.equal(game.finished,true)
assert.equal(game.tick(1),0)
assert.equal(saved.size,0)
$('again').onclick()
assert.equal(game.finished,false)
game.start('park')
assert.equal(target,null)
assert.equal(scene.children.length,1)
Object.assign(p,game.bay)
game.tick(3)
game.update(1.3)
assert.equal(dialog,'result')
assert.equal(sounds.at(-1),'win')
assert.match($('record-park').textContent,/Best/)
assert.equal(saved.size,1)
game.start('move')
assert.equal(target,null)
assert(!game.bay)
$('freeDrive').onclick()
assert.equal(scene.children.length,0)
assert.equal(game.mode,null)
assert.equal(location,null)
assert.equal($('mission').hidden,true)

game.start('move')
$('arcade').open=true
assert(game.key('Digit4'))
$('arcade').open=false
assert.equal(game.mode,'slide')
assert(slideOpen)
assert.equal(scene.children.length,0)
assert(!g.reserved&&!g.noWalk)
assert.equal(game.tick(.25),0)
assert(record(802))
assert(!record(700))
assert.equal(saved.get('boston-best-slide'),802)
assert.match($('record-slide').textContent,/802/)
game.start('red')
assert(!slideOpen)
game.start('slide')
game.exit()
assert(!slideOpen&&!game.mode)
assert.equal(location,null)
const trip=target={name:'North End'}
game.start('slide')
game.exit()
assert.equal(target,trip)

p.yaw=0
const world=streetLife(scene,g,audio),cam=new T.PerspectiveCamera()
$('talk').checked=true
g.onRage({x:p.x+4,z:p.z,reason:'cutoff',voice:1})
assert.equal($('driver').textContent,'On your right')
assert.equal(sounds.at(-1)[0].text,$('yell').textContent)
assert.equal(sounds.at(-1)[2],1)
assert.equal(sounds.at(-1)[3],4)
const amount=sounds.length
g.onRage({x:p.x,z:p.z,reason:'blocked'})
assert.equal(sounds.length,amount)
world.update(5,cam,false)
assert($('bark').hidden)
$('talk').checked=false
g.onRage({x:p.x,z:p.z,reason:'horn'})
assert.equal(sounds.at(-1)[0],null)
g.onYield()
assert.equal($('crossing').hidden,false)
world.impact({x:p.x,z:p.z,speed:14})
world.update(.03,cam,false)
assert.equal(scene.children[1].count,14)
world.reset()
assert.equal(scene.children[1].count,0)
assert($('bark').hidden&&$('crossing').hidden)
console.log('Passed score, retry, countdown, driver captions, cooldown, impact effects and exit checks.')

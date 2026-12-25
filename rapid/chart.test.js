import assert from 'node:assert/strict'
import {world,canvas} from '../tools/river/map.js'
import {railway} from '../transit/network.js'
import {rapidTransit} from '../rapid/index.js'
import {stationsFor} from '../transit/chart.js'
import {combinedChart} from '../rapid/chart.js'

canvas()
const {g}=await world({bands:true,rail:true})
g.desktop=true
g.rail=railway(g);g.rapid=rapidTransit(g)
const green=stationsFor(g),net=combinedChart(g,green)

assert.equal(net.stops.length,51)
assert.equal(net.list('R').length,13)
const park=net.byId.get('pktrm')
assert.deepEqual(net.badges(park),['Green Line','Red Line'])
assert.equal(net.variant(park,'R').network,g.rapid)
assert.equal(net.variant(park,'D').network,undefined)
assert.equal(net.list('R').filter(p=>p===park).length,1)
assert.equal(net.list('D').filter(p=>p===park).length,1)
assert.equal(net.list('R').at(-1).id,'jfk')
assert.equal(net.paths.filter(p=>p.line==='R'&&!p.metro).length,2)
for(const [text,id] of [['T stop MIT','knncl'],['JFK/UMass','jfk'],['MGH','chmnl'],['MBTA DTX','dwnxg'],
 ['South Station','sstat'],['North Station','north'],['Park St','pktrm'],['Boston Common','pktrm'],['Harvard Square','harsq'],
 ['Central Sq','cntsq'],['Davis Station','davis'],['Green Line Ball Sq','balsq'],['Red Line Park Street','pktrm']]){
 assert.equal(net.suggest(text)[0].pin.id,id,text)
}
assert.equal(net.suggest('Red Line Park St','B')[0].line,'R')
for(const pin of net.stops){
 assert.equal(net.nearest(pin,1),pin)
 for(const letter of pin.badges){
  const stop=net.variant(pin,letter)
  assert(stop.street?.s,stop.name+' · '+letter)
  assert.equal(net.list(letter).includes(pin),true)
 }
}
console.log('City map ·',net.stops.length,'stations, 4 Green branches, Red Line, road destinations and a shared Park Street pin')

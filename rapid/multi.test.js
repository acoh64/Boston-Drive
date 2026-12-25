import assert from 'node:assert/strict'
import {world,canvas} from '../tools/river/map.js'
import {railway} from '../transit/network.js'
import {stationsFor} from '../transit/chart.js'
import {platformView} from '../transit/tour.js'
import {rapidTransit,rapidTour,tripLink} from './index.js'
import {soundCues} from './sound.js'
import {clips} from './clips.js'
import {combinedChart} from './chart.js'
import {extensions} from './lines/routes.js'
import {reserveLines} from './lines/borders.js'
import {northernExpressway} from './lines/express.js'
import {landscapeCuts} from './lines/earth.js'
import {prepareUnderground,reserveUnderground} from './headhouses/index.js'
import {reserveStations} from './sunlit/index.js'
import {spawn} from '../sim.js'
import {menu} from './planner/controls.test.js'

canvas()
const {g}=await world({bands:true,rail:true,express:northernExpressway,prepare(data,blocks,stores){
 reserveLines(data,blocks)
 prepareUnderground(data,blocks,stores)
}})
g.desktop=true
g.rail=railway(g)
const net=g.rapid=rapidTransit(g,extensions)
landscapeCuts(g)
reserveUnderground(g,[])
reserveStations(g,[])
const chart=combinedChart(g,stationsFor(g))
assert.equal(chart.stops.length,64)
assert.deepEqual(chart.keys,['R','O','U'])
for(const [words,id,key]of [['Old State House','state'],['Logan','aport'],['Blue Line State','state','U'],
 ['Orange Line Downtown Crossing','dwnxg','O'],['Blue Line Government Center','gover','U'],
 ['TD Garden','north'],['Copley','coecl'],['Back Bay','bbsta'],['Green Line Park Street','pktrm']]){
 const r=chart.suggest(words)[0]
 assert.equal(r?.pin.id,id,words)
 if(key)assert.equal(r.line,key)
}
for(const pin of chart.stops)for(const mark of pin.badges){
 const service=chart.variant(pin,mark)
 assert(chart.list(mark).includes(pin))
 assert(service.street?.s,pin.name+' '+mark)
 if(chart.label(mark))assert.equal(service.network,net.resolve(mark))
}
const $=menu(true)
let v,foot,car,dialog
const noop=()=>{}
const tour=rapidTour(g,{getView:()=>v,setView:q=>v=q,toast:text=>assert.fail(text),reset:noop,green:noop,
 show:id=>dialog=id,walk:q=>foot=q,land:h=>{dialog=v=foot=null;g.player=car={};spawn(car,h)},
 transfer(id,d=1,ride=false,line){v=platformView(g.rail,id,d,line);return !!v}})
let doors=0,links=0,changes=0,announcements=0
assert.equal(tour.begin('#orange=knncl'),false)
assert(!tour.begin('#blue=astao'))
for(const {path,gates} of net.all){
 const {key}=path
 assert.equal(chart.list(net.resolve(key).letter).length,path.stops.length)
 tour.open(path.stops[0].id,1,key)
 assert.equal(dialog,'rapidMap')
 assert.equal($('#rapidMap').dataset.route,key)
 assert.equal($('#rMap').children.length,path.stops.length)
 for(const st of path.stops){
  const target=net.change(st.id,key)
  const el=$('#rMap').children[st.index]
  assert.equal(el.dataset.stop,st.id)
  el.click()
  assert.equal($('#rName').textContent,st.name)
  assert(!$('#rDesc').textContent.includes('undefined'))
  $('#rPlatform').click()
  assert.equal(v.rapid.stop,st)
  assert.equal(v.rapid.path,path)
  assert.equal($('#rTransfer').hidden,!target)
  if(target){
   assert.equal($('#rTransfer').textContent,target.name)
   tour.command('transfer')
   assert.equal(v.rapid?.path.key||'green',target.key)
   assert.equal(v.rapid?.stop.id||v.rail?.id,st.id)
   assert(net.switchLine(st.id,target.key))
   assert.equal(v.rapid.path,path)
   assert.equal(v.rapid.stop,st)
   changes+=target.key==='green'?2:1
  }
  for(const dir of [-1,1]){
   assert(tour.launch(key,st.id,dir,'street'))
   assert.equal(foot.rapidLine,key)
   assert.equal(foot.rapidGate,st)
   assert(net.entrances(foot).includes(gates.door(foot)))
   assert(!g.collides(car.x,car.z,1.01),key+' '+st.name)
   assert(net.enter({id:st.id,line:foot.rapidLine,dir:foot.dir}))
   assert.equal(v.rapid.stop,st)
   doors++
   if(!path.stops[st.index+dir])continue
   for(const cam of ['cab','platform','aisle','window','seat','follow','drive']){
    assert(tour.launch(key,st.id,dir,cam,-1))
    assert(tour.begin('#'+tripLink(v.rapid)))
    assert.equal(v.rapid.path,path)
    assert.equal(v.rapid.stop,st)
    assert.equal(v.rapid.dir,dir)
    assert.equal(v.rapid.game?'drive':v.rapid.cam,cam)
    const panel=$(v.rapid.game?'#shiftPanel':'#rapidBar')
    assert.equal(panel.dataset.camera,v.rapid.cam)
    assert.equal(panel.dataset.route,key)
    if(key==='red'&&cam==='cab'&&dir>0)assert.match($('#rService').textContent,/Ride to JFK\/UMass/)
    links++
   }
   const clock=net.resolve(key).clock,table=clock.schedule(dir)
   const arrival=table.byId.get(path.stops[st.index+dir].id).arrive
   clock.focus(st,dir,1.517)
   const departure=clock.fixed(dir)
   for(let i=0;i<3;i++)clock.skip(departure)
   const approach=clock.fixed(dir)
   assert.equal(approach.next,departure.next)
   assert(!approach.at&&Math.abs(approach.eta-8.94)<1e-4)
   for(let i=0;i<3;i++)clock.skip(approach)
   assert.equal(clock.fixed(dir).at,departure.next)
   clock.skip(departure)
   assert.equal(clock.fixed(dir).at,departure.next)
   const played=[],state={}
   for(let dt=-15;dt<16;dt+=.14){
    const t=table.frame(arrival+dt)
    const events=soundCues({path,cam:'cab',train:{...t,id:1}},state)
    for(const {key:name}of events){
     assert(clips[name],name)
     if(key!=='red')assert(!net.path.lookup.has(name)&&name!=='north'&&name!=='south')
     played.push(name);announcements++
    }
   }
   const next=path.stops[st.index+dir]
   const side=next.id==='sull'&&dir<0?0:next.side(dir)
   assert(played.includes(side===0?'both':side===1?'right':'left'),key+' '+next.name+' '+played)
  }
 }
}
assert.equal(changes,12)
assert.equal(doors,62)
assert.equal(links,392)
assert(tour.begin('#play=operator'))
assert(v.rapid.game&&v.rapid.origin.id==='knncl')
assert.equal($('#shiftPanel').dataset.camera,'cab')
// The Green Line borrows this panel for a shift. Do not retain the
// rapid cab layout in the absence of a selected rapid camera.
net.drawOperator({...v.rapid,cam:undefined,path:{key:'green',name:'Green Line'}})
assert.equal($('#shiftPanel').dataset.camera,'')
tour.step()
assert.equal($('#shiftPanel').dataset.camera,'cab')
tour.command('KeyR')
assert(!v&&car)
console.log('Ride the T · 64 map pins, '+doors+' street starts, '+changes+' changes, '+links+' links, '+announcements+' PA and door cues')

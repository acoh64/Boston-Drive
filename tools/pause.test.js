import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pauseMenu} from '../pause.js'
import {viewpoints} from '../common/walks.js'

const markup=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
let focus
function node(id){
 const contents=new Map(),attrs=new Map()
 return {id,hidden:false,children:[],lastChild:{},firstChild:{},previousElementSibling:{},
  append(b){this.children.push(b)},focus(){focus=id},
  setAttribute(k,v){attrs.set(k,String(v))},getAttribute(k){return attrs.get(k)},
  toggleAttribute(k,value){if(value)attrs.set(k,'');else attrs.delete(k)},
  querySelector(key){if(!contents.has(key))contents.set(key,node(key));return contents.get(key)},
  classList:{toggle(){}}}
}
const items=new Map([...markup.matchAll(/ id="([^"]+)"/g)].map(([,id])=>[id,node(id)]))
function $(id){assert(items.has(id),'Missing '+id);return items.get(id)}
const tabs=[...markup.matchAll(/<button id="(\w+)" role="tab" aria-controls="(\w+)"/g)].map(([,id,target])=>{
 $(id).setAttribute('aria-controls',target)
 return $(id)
})
assert.equal(tabs.length,5)
$('paused').querySelectorAll=()=>tabs
globalThis.document={getElementById:$,createElement:node}
const called=[]
const actions=Object.fromEntries(['quit','stand','sound','pictures','restart','street','visit'].map(id=>[id,arg=>called.push(arg?.id||id)]))
const g={desktop:true,common:true,bikeStations:true,rapid:{},transit:{}}
const panel=pauseMenu(g,actions)
const base={walk:{},games:{},view:null,rooms:{list:[{id:'santarpios'}]},tag:'Highlander',place:'Charles Street',on:false,photo:true,link:'#'}
const open=state=>panel.open({...base,...state})
const visible=(...names)=>names.forEach(n=>assert(!$(n).hidden,n+' should be visible'))
const hidden=(...names)=>names.forEach(n=>assert($(n).hidden,n+' should be hidden'))
const action=()=>$('quitTrip').querySelector('span').textContent
const shortcuts=['openmap','findRooms','pauseGames','visitRapid','localsTab','visitBus']
open()
visible(...shortcuts,'standUp','openSky')
hidden('activeTrip','parkedCar','leaveRoom','radioNotice')
for(const walk of [{active:true},{active:true,inside:true},{active:true,riding:true}]){
 open({walk,photo:false})
 visible(...shortcuts,'parkedCar','radioNotice')
 hidden('standUp')
 assert.equal(!$('leaveRoom').hidden,!!walk.inside)
 assert.equal(!$('visitBike').hidden,!walk.riding)
}
open({screen:'locals'})
assert.equal($('localsTab').getAttribute('aria-selected'),'true')
assert.equal($('commonWalks').children.length,viewpoints.length)
for(const [i,b] of $('commonWalks').children.entries()){
 b.onclick()
 assert.equal(called.at(-1),viewpoints[i].id)
}
for(const name of ['red','park','slide','mit','swan','cbi','storrow']){
 open({games:{mode:name,title:name,description:'Test rules'}})
 visible('activeTrip','restartTrip','pauseGames','quitTrip')
 hidden('visitRapid','localsTab','openmap','parkedCar')
 assert.equal(action(),'Quit challenge')
 assert.equal(!$('slideKeys').hidden,name==='slide')
}
for(const line of ['rapid','rail']){
 open({view:{[line]:{ride:true}}})
 assert.equal(action(),'Return to car')
 hidden('restartTrip')
 open({view:{[line]:{game:{}}}})
 assert.equal(action(),'End shift')
 visible('restartTrip','quitTrip')
}
open({rooms:{...base.rooms,focus:{},activityName:'Singles',room:{name:'MIT Club Tennis'}},walk:{active:true,inside:true}})
assert.equal(action(),'Leave activity')
hidden('visitRapid','pauseGames','localsTab','leaveRoom','standUp','restartTrip')
visible('quitTrip','tipsTab','tuningTab')
$('journeyTab').onkeydown({code:'ArrowRight',preventDefault(){}})
assert.equal(focus,'tuningTab')
assert.equal(tabs.filter(b=>b.tabIndex===0).length,1)
panel.sound(true)
for(const id of ['soundCity','soundSetup'])assert.equal($(id).getAttribute('aria-pressed'),'true')
$('quitTrip').onclick()
assert.equal(called.at(-1),'quit')
open({view:{free:true}})
assert.equal(action(),'Exit photo mode')
open()
hidden('activeTrip','leaveRoom','slideKeys')
visible(...shortcuts)
assert(!items.has('playTennis')&&!items.has('visitTrains'))
console.log('Pause · consistent shortcuts, activity exits, both operator shifts, landmark links, tab navigation and audio states')

// Reuse the capture URLs so a pause always points into the same neighborhood.
// The historical opening leads to Midnight Ride. The driver is a trailer actor.
import {cuts,shortCuts,fps} from '../cut.js'
import {takes} from '../takes.js'

const plays=[
 ['beacon','Play Midnight Ride','harbor party chests warning crossing lexington concord declaration lamp'],
 ['signal','Drive Charles Street','signal reaction blink'],
 ['magazine','Drive Cambridge','magazine'],
 ['dome','Visit MIT','dome'],
 ['regatta','Sail from MIT','regatta'],
 ['green','Ride the Green Line','green'],
 ['commute','Race the Red Line','commute'],
 ['cab','Ride the Red Line','cab'],
 ['rising','See the State House','rising'],
 ['oldstate','Visit State Street','oldstate'],
 ['trinity','See Trinity Church','trinity'],
 ['bates','Enter Bates Hall','bates'],
 ['dash','Take the wheel','dash'],
 ['prospect','Order at Tasty','prospect basket'],
 ['billiard','Play pool','billiard'],
 ['pie','Order at Regina','thacher'],
 ['hanover','Visit Hanover St','hanover'],
 ['monster','See the Monster','monster'],
 ['fenway','Drive by Fenway','fenway'],
 ['bat','Bat at Fenway','bat'],
 ['dance','Dance at ManRay','dance'],
 ['snow','Drive in the snow','snow'],
 ['sting','Order dry pot','sting'],
 ['slide','Ride the slide','slide'],
 ['rain','Drive in the rain','rain'],
 ['storrow','Play Storrowed','storrow crunch'],
 ['zakim','Cross the Zakim','cable'],
 ['chase','Race the Red Line','chase river']
]

// The portrait cut omits a few setups. Switch to the corresponding action,
// or the next retained shot, when that setup has no portrait frames.
const alternative={
 party:'chests',crossing:'warning',declaration:'concord',dash:'magazine',
 cab:'commute',oldstate:'rising',bates:'trinity',fenway:'monster',
 snow:'slide',sting:'slide',rain:'crunch',storrow:'crunch'
}
function route(cut,other) {
 const choices = plays.filter(([, ,ids]) => ids.split(' ').includes(cut.id))
 if (choices.length !== 1) throw new Error('Check entry cue for '+cut.id)
 const [take,link]=choices[0]
 const target=takes[take][0]
 if(!/^[?#]/.test(target)) throw new Error('Expected a local scene')
 const match=other.find(c=>c.id===cut.id)
 const peer=match||other.find(c=>c.id===alternative[cut.id])
 if(!peer)throw new Error('Missing pair for '+cut.id)
 const ratio=match?(peer.end-peer.start)/(cut.end-cut.start):0
 return [cut.start/fps,link,target,peer.start/fps,ratio]
}
export const routes=[cuts.map(c=>route(c,shortCuts)),shortCuts.map(c=>route(c,cuts))]

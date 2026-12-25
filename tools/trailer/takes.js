// Start link, shot length, lead time after the slate, optional activity to wait for.
import {skylineTakes} from './skyline.js'
import {cambridgeTakes} from './cambridge.js'
import {commonTakes} from './common.js'
import {eatsTakes} from './eats.js'
const long='?season=fall&time=17.4#-124.031,-838.449,-1.6732'
const span='?season=fall&time=18.58#941.6216,-1654.7953,-2.4437'
export const takes={
 ...skylineTakes,
 ...cambridgeTakes,
 ...commonTakes,
 ...eatsTakes,
 beacon:['#play=lantern',3],lamp:['#play=lantern',3.2],lights:['#play=lantern',3.2],
 signal:['?time=19.25&season=fall#charles',3.4],
 reaction:['?time=19.25&season=fall#charles',4.2,.8],
 balcony:['?season=summer&time=9.2#1483.7068,-528.2131,1.6338,1.6338,.1086,40,7.7028',3],
 commute:[long,3.8],chase:[long,3.5],cover:[long,1.9],
 cab:['?season=fall&time=17.4#red=knncl/cab',3.4],
 passenger:['?season=fall&time=17.4#red=knncl/window-right',3],
 green:['?season=fall&time=16.9#green=amory',3],
 viaduct:['?season=fall&time=16.9#green=spmnl/e/follow',3.5],
 zakim:[span,4.8],aerial:['?season=fall&time=18.58#sky=6',5.8],
 river:['?season=fall&time=17.62#sky=4',4.8],
 snow:['?season=winter&time=17.05&weather=snow&camera=driver#charles',3.7,1.4],
 rain:['?night=1&weather=rain&camera=driver#charles',4,1.3],
 north:['#enter=north',4.5,.1],
 fenway:['?season=summer&time=17.6#event=baseball',3],
 bat:['?season=summer&time=17.6#enter=fenway/bat',4.8,.35,'bat'],
 storrow:['?season=fall&time=16.8#play=storrow',3.5],
 crunch:['?season=fall&time=16.8#play=storrow',3.5],
 swan:['?season=summer&time=18.6#play=swan',4.4,5.5],
 sail:['?season=summer&time=17.8#play=mit',4.6,9],
 cbi:['?season=fall&time=17.45#play=cbi',4.6,10],
 dash:['?camera=driver&season=fall&time=17.43#-124.031,-838.449,-1.6732',3.65],
 sprint:['?season=summer&time=19.8#941.6216,-1654.7953,-2.4437',4.7],
 hatch:['?season=fall&time=16.7#sky=2',4.5],
 market:['?season=summer&time=17.6#sky=15',4.1],
 slide:['#play=slide',4.9,4.45],
 dance:['?night=1#enter=manray/dance',3.2,0,'dance'],
 sting:['?time=18#enter=spice/drypot',4.4,12,'drypot'],
 shootout:['?night=1#enter=phoenix/penalties',3.5,0,'penalties'],
 tennis:['?season=summer&time=16#play=tennis',4.75,0,'tiebreak'],
 reef:['#enter=aquarium/photo',3.9,.3,'photo']
}

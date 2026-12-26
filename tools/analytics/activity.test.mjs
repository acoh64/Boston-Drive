import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {activity} from './activity.mjs'
import {levels,places} from './catalogue.mjs'
import {rooms} from './rooms.mjs'
import {labels} from './publish.mjs'
function make(){
  const log=[]
  const s=activity({levels,places,rooms,send:code=>log.push(code)})
  return {s,log}
}
test('20 challenges, 29 venues, 10 Common stops and indoor activities including underplayed ones',()=>{
  assert.equal(Object.keys(levels).length,20)
  assert.equal(new Set(Object.values(places)).size,39)
  assert.equal(places.brothers,'Brothers Marketplace')
  assert.equal(places.spice,'5 Spices House')
  assert.equal(places.tasty,'Tasty Burger · Central Square')
  assert.equal(places['common-carousel'],'Boston Common · Carousel')
  assert.equal(labels['start.slide'],'Boston Cop Slide')
  assert.equal(labels['win.slide'],labels['start.slide'])
  assert.match(labels['open.tasty-pool'],/Pool/)
})
test('direct links, readiness and changing a choice cannot create duplicate starts',()=>{
  const {s,log}=make()
  s.setEnabled(true);s.begin('swan');s.visit('pub')
  assert.deepEqual(log,['load'])
  s.ready();s.ready();s.outcome('swan','win');s.outcome('swan','win');s.leave()
  s.setEnabled(false);s.setEnabled(true);s.ready()
  assert.deepEqual(log,['load','ready','place.pub','start.swan','win.swan'])
})
test('direct activity links count after the first playable frame, and never after failure or opt-out',()=>{
  const {s,log}=make()
  s.setEnabled(true);s.visit('tasty');s.open('tasty-pool')
  s.warning('retry');s.warning('retry')
  assert.deepEqual(log,['load','fault.retry'])
  s.ready();s.ready()
  assert.deepEqual(log,['load','fault.retry','ready','place.tasty','open.tasty-pool'])
  for(const interrupted of [true,false]){
    const next=make()
    next.s.setEnabled(true);next.s.visit('spice');next.s.open('spice-drypot')
    if(interrupted)next.s.failure('startup')
    else {next.s.setEnabled(false);next.s.setEnabled(true)}
    next.s.ready()
    assert.equal(next.log.some(code=>/^(open|place)\./.test(code)),false)
  }
})
test('zero retrospective activity after late consent or revocation',()=>{
  const {s,log}=make()
  s.begin('red');s.ready();s.begin('park');s.visit('pub');s.open('tasty-pool');s.travel('train');s.report('stuck')
  assert.deepEqual(log,[])
  s.setEnabled(true);s.outcome('park','win');s.begin('move')
  s.setEnabled(false);s.outcome('move','win');s.begin('red');s.leave()
  assert.deepEqual(log,['load','ready','start.move'])
})
test('a real result counts once, exits and replays cannot inflate wins',()=>{
  const {s,log}=make()
  s.setEnabled(true);s.ready()
  s.begin('park');s.begin('park');s.begin('cbi');s.outcome('park');s.outcome('cbi');s.outcome('cbi')
  s.begin('slide');s.outcome('slide','loss');s.outcome('slide','win')
  s.begin('slide');s.outcome('slide','win');s.outcome('slide','win');s.leave()
  assert.deepEqual(log,['load','ready','start.park','quit.park','start.park','quit.park','start.cbi','quit.cbi','start.slide','loss.slide','start.slide','win.slide'])
})
test('operator versus passenger, recovery, restore and repeat',()=>{
  const {s,log}=make()
  s.setEnabled(true);s.ready()
  const v={dir:1,origin:{id:'knncl'},path:{key:'red'},game:{state:{phase:'station'}}}
  s.trainStep({...v,dir:-1,game:{state:{phase:'complete'}}})
  s.trainStep({...v,game:null});s.trainStep(v);s.trainStep(v)
  v.game.state.phase='recovery';s.trainStep(v)
  v.game.state.phase='complete';s.trainStep(v);s.trainStep(v)
  s.trainStep();s.trainStep(v);s.trainStep()
  s.trainStep({...v,game:{state:{phase:'approach'}}});s.trainStep()
  assert.deepEqual(log,['load','ready','start.operator','win.operator','start.operator','quit.operator'])
})
test('catalogue only, no street, free text, position, duration or clock',()=>{
  const {s,log}=make()
  s.setEnabled(true);s.ready()
  for(const invalid of ['#place=random','search word','__proto__','constructor',{},['park'],null,'script/name','yourname@example.com']){
    s.visit(invalid);s.open(invalid);s.travel(invalid);s.begin(invalid);s.failure(invalid);s.warning(invalid);s.report(invalid)
  }
  s.visit('brattle');s.visit('common-pond');s.open('spice-drypot')
  s.travel('bike');s.travel('bike');s.travel(null);s.travel('bike')
  s.travel('drive');s.leave()
  assert.deepEqual(log,['load','ready','place.brattle','place.common-pond','open.spice-drypot','mode.bike','mode.drive'])
})
test('one warning per issue and one vote per bug type per document, even after a toggle',()=>{
  const {s,log}=make()
  s.setEnabled(true);s.warning('slow');s.warning('slow');s.ready()
  assert.equal(s.report('rules'),true)
  assert.equal(s.report('rules'),false)
  s.setEnabled(false);s.setEnabled(true);s.warning('slow');s.report('rules')
  s.report('sound');s.warning('script');s.failure('graphics');s.failure('asset');s.begin('park');s.warning('promise')
  assert.deepEqual(log,['load','fault.slow','ready','report.rules','report.sound','fault.script','fault.graphics'])
})
test('one fatal startup, no subsequent play or unsafe payload and no exception on network failure',()=>{
  const {s,log}=make()
  s.setEnabled(true);s.begin('move');s.failure('asset');s.ready();s.failure('graphics');s.leave()
  assert.deepEqual(log,['load','fault.asset'])
  const faulty=activity({levels,places,send(){throw Error('blocked')}})
  faulty.setEnabled(true);faulty.ready();faulty.begin('slide');faulty.leave()
})

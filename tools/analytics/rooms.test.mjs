import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {venues} from '../../places/index.js'
import {pubEntry} from '../../places/guide.js'
import {recordOpen, rooms} from './rooms.mjs'

test('every venue and pub activity has one distinct dashboard label and a bounded public key', () => {
  const expected = []
  for (const plan of [...venues, pubEntry]) {
    for (const station of [...plan.menu, ...(plan.nearby || [])]) {
      const recorded = []
      recordOpen({open: (...args) => recorded.push(args)}, plan.id, station.id)
      if (station.id === 'door' || station.exit) {
        assert.deepEqual(recorded, [])
        continue
      }
      const key = plan.id+'-'+station.id
      assert.match(key, /^[a-z0-9-]{1,46}$/)
      assert.deepEqual(recorded, [[key]])
      assert.match(rooms[key], /^.+ · .+$/)
      expected.push(key)
    }
  }
  assert.deepEqual(Object.keys(rooms).sort(), expected.sort())
  assert.equal(new Set(Object.values(rooms)).size, expected.length)
  assert.ok(Object.isFrozen(rooms))
})

test('arbitrary inputs and missing or broken counters cannot change play', () => {
  const keys = []
  const counts = {open: key => keys.push(key)}
  for (const invalid of [null, undefined, ['pool'], {toString: () => 'pool'}, '__proto__', 'constructor',
    'door', 'pool#share', 'pool?x=3', 'Pool', 'pub-darts', 'order\n', 'arbitrary words']) {
    recordOpen(counts, 'tasty', invalid)
    recordOpen(counts, invalid, 'pool')
  }
  recordOpen(counts, 'quincy-food', 'fish')
  recordOpen(counts, 'pub', 'pool')
  assert.deepEqual(keys, [])
  for (const old of [null, {}, {visit(){}}, {open(){throw Error('offline')}}]) {
    assert.doesNotThrow(() => recordOpen(old, 'tasty', 'pool'))
  }
})

// Exercise the actual closures with simple stand-ins for the 3D world and DOM.
function hook(file, first, next, context) {
  const source = readFileSync(new URL('../../'+file, import.meta.url), 'utf8')
  const start = source.indexOf('function '+first+'(')
  const end = source.indexOf('function '+next+'(', start)
  assert.ok(start >= 0 && end > start)
  return runInNewContext(source.slice(start, end)+';'+first, {recordOpen, ...context})
}

test('count a station once after the activity opens, even on a return visit', () => {
  const log = []
  const context = {
    room:{id:'tasty'}, active:{action:id => id === 'pool' ? {} : null},
    finish(){}, clear(){}, ui:{start:() => log.push('mounted')},
    counts:{open:(...args) => log.push(args)}
  }
  const open = hook('places/index.js', 'action', 'capture', context)
  open({id:'order'})
  open({id:'pool', name:'not sent'})
  open({id:'pool', name:'also not sent'})
  assert.deepEqual(log, ['mounted', ['tasty-pool'], 'mounted', ['tasty-pool']])
  context.ui.start = () => {throw Error('failed to open')}
  assert.throws(() => open({id:'pool'}), /failed to open/)
  assert.equal(log.length, 4)
})

test('alternate entrances count as the primary venue, with distinct station opens', () => {
  const visits = [], activities = []
  const counts = {visit:key => visits.push(key), open:key => activities.push(key)}
  const enter = hook('walking.js','enterPlace','startPub',{g:{places:{enter(){}}},go(){},begin(){},flash(){},counts})
  for (const id of ['ross','jersey','tasty']) {
    const plan = venues.find(q => q.id === id)
    enter(plan)
    recordOpen(counts, id, 'order')
  }
  assert.deepEqual(visits, ['van','fenway','tasty'])
  assert.deepEqual(activities, ['ross-order','jersey-order','tasty-order'])
})

test('pub exits, arcade rounds, and karaoke use the correct opening path', () => {
  const log = []
  const play = hook('walking.js', 'play', 'go', {
    door:pubEntry.menu.at(-1), room:null, street(){}, clear(){}, release(){},
    arcade:{open: id => log.push(id)}, sing:{open: () => log.push('songbook')},
    document:{body:{classList:{add(){}}}}, counts:{open: (...args) => log.push(args)}
  })
  for (const station of pubEntry.menu) play(station)
  assert.deepEqual(log, ['darts',['pub-darts'], 'hoops',['pub-hoops'], 'golf',['pub-golf'],
    'foosball',['pub-foosball'], 'punch',['pub-punch'], 'songbook',['pub-karaoke']])
})

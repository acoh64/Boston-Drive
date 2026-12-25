import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {redPath as path} from './red.js'
import {shift,cue} from './shift.js'
import {railwayClock} from './service.js'
import {soundCues} from './sound.js'
import {clips} from './clips.js'
import {pose,viewControl,newView,readTrip,tripLink,views} from './ride.js'
const clock=railwayClock(path),stop=id=>path.lookup.get(id)

import {cutRed} from './wayside.js'
import {access} from './access.js'
import {mph} from './service.js'

const {abs,hypot}=Math
const near=(a,b,tolerance=1e-6)=>assert(abs(a-b)<tolerance,a+' ≠ '+b)
const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url))
const bank=read('rapid.bin')
let offset=0
for(const [key,c] of Object.entries(clips)){
 assert.equal(c.start,offset,key)
 assert(c.duration>0&&c.end-c.start>c.duration*6300,key)
 assert.equal(bank.toString('ascii',c.start,c.start+3),'ID3',key)
 offset=c.end
}
assert.equal(offset,bank.length)
const ids='alfcl davis portr harsq cntsq knncl chmnl pktrm dwnxg sstat brdwy andrw jfk'
assert.equal(path.stops.map(s=>s.id).join(' '),ids)
const bySide=s=>s>0?'right':s<0?'left':'both'
for(const table of [clock.south,clock.north]){
 const {dir,rows}=table
 assert(table.total>1250&&table.total<1330)
 const spoken=[],expected=[dir>0?'south':'north'],state={}
 let last=-1
 for(let i=0;i<rows.length;i++){
  const a=rows[i],s=a.stop
  assert.equal(table.frame(a.arrive+.99).at,s)
  assert.equal(table.frame(a.arrive+.1).opening,0)
  assert.equal(table.frame(a.arrive+3).opening,1)
  if(i)expected.push(s.id,bySide(s.side(dir)))
  if(!a.run)continue
  expected.push('closing')
  clock.focus(s,dir,4.8)
  const local=clock.nearest(s.d,dir)
  near(local.t,4.8)
  assert.equal(local.at,s)
  assert.equal(clock.arrival(s,dir).eta,0)
  clock.advance(a.length-4.8+1)
  near(clock.arrival(s,dir).eta,clock.cycle-a.length-1)
  near(a.run.sample(a.run.total).d,rows[i+1].stop.d)
  near(a.run.sample(a.run.total).speed,0)
  for(let j=0;j<=10;j++){
   const time=a.leave+.3+(a.run.total-.6)*j/10
   const t=table.frame(time)
   near(table.timeAt(t.d),time)
   assert(!t.at&&t.d*dir>s.d*dir&&t.opening===0)
   assert.equal(t.next,rows[i+1].stop)
   assert(t.speed>0&&t.speed*mph<=40.0001)
   assert(t.power<=1.0001&&t.power>=-1.078)
  }
 }
 expected.push('stop')
 for(let time=0;time<table.total;time+=.146){
  const t=table.frame(time)
  for(const e of soundCues({train:t,cam:'seat'},state)){
   const clip=clips[e.key]
   if(!clip.text)continue
   const start=time+e.delay
   assert(start>last,'Overlapping announcement at '+e.key)
   spoken.push(e.key)
   last=start+clip.duration
  }
 }
 assert.deepEqual(spoken,expected)
}
// The J shortcut leaves enough time to announce the Green Line transfer.
const fast=newView(path,clock,stop('chmnl'),1,'aisle'),none=new Set()
pose(fast,none,0)
viewControl(fast.rapid,'KeyJ')
const played=[],s={}
for(let i=0;i<110;i++){
 clock.advance(.092);pose(fast,none,.092)
 for(const {key} of soundCues(fast.rapid,s))if(clips[key].text)played.push(key)
}
assert.deepEqual(played,['pktrm','both'])
assert.equal(fast.rapid.train.at.id,'pktrm')
for(const station of path.stops)for(const dir of [-1,1])for(const camera of [...views,'platform']){
 const live=newView(path,clock,station,dir,camera,-1),v=live.rapid
 const [line,id,from,cam]=readTrip('#'+tripLink(v))
 assert.deepEqual([line,id,from,cam],['red',station.id,v.dir,camera])
 pose(live,none,.01)
 for(const k of ['x','z','altitude','yaw','pitch','fov'])assert(Number.isFinite(live[k]),[station.id,dir,camera,k].join(' '))
 if(camera!=='platform'){
  assert.equal(v.train.cars.length,6)
  assert.equal(v.train.at,station)
  for(let i=1;i<6;i++){
   const a=v.train.cars[i],b=v.train.cars[i-1]
   near(hypot(a.x-b.x,a.z-b.z,a.y-b.y),path.spacing,.72)
  }
 }else{
  assert(v.train)
  const x=live.x,z=live.z
  pose(live,new Set(['KeyW']),1)
  near(hypot(live.x-x,live.z-z),2.316,.31)
 }
}
for(const bad of ['#red=/drive','#red=cntsq/street-left','#red=chmnl/cab-random','#red=chmnl/north/north'])assert(!readTrip(bad))

// A three-stop shift should be playable with no knowledge of the controls
// beyond the prompts displayed on screen. Model ordinary reaction time.
for(const dir of [1,-1])for(const reaction of [.236,.763,1]){
 const game=shift(clock,path,stop('knncl'),dir),s=game.state
 const feedback={},spoken=[]
 for(let i=0;i<5000&&s.phase!=='complete';i++){
  const k=cue(game)[0]
  if(k==='E')game.action()
  const keys=new Set([k==='Space'?k:'Key'+k])
  for(let j=0;j<6;j++){
   game.step(keys,reaction/6)
   const t=game.frame()
   if(t.opening>0)assert.equal(t.speed,0)
   for(const {key} of soundCues({train:t,game,cam:'cab'},feedback))if(clips[key].text)spoken.push(key)
  }
 }
 assert.equal(s.phase,'complete')
 assert.equal(s.overruns,0)
 assert.equal(s.received.length,3)
 assert(s.score>2180&&s.score<=3000)
 assert.equal(s.received.reduce((total,m)=>total+m.points,0),s.score)
 assert.deepEqual(spoken,s.received.flatMap(row=>['closing',row.id,bySide(stop(row.id).side(dir))]))
}
const miss=shift(clock,path,stop('pktrm'))
miss.action()
miss.step(none,2.55)
assert.match(miss.action(),/Stop within/)
miss.step(new Set(['KeyW']),60)
assert.equal(miss.state.phase,'recovery')
assert.equal(miss.state.penalty,190)
assert.equal(miss.state.overruns,1)
assert(miss.limits().distance>110)
assert.equal(miss.frame().opening,0)
miss.step(none,1.6)
assert.equal(miss.state.phase,'driving')

// Street geometry is a separate data set. Check the swept right of way
// including the transition between the Kendall portal and the bridge.
const g={corners:JSON.parse(gunzipSync(read('corners.bin')))}
cutRed(g)
const posts=g.corners.nodes.flatMap(r=>r[5]).map(([x,z])=>[x*.01,z*.01]).filter(([x,z])=>x>-650&&x<360&&z>-995&&z< -665)
assert(posts.length>5)
for(let d=7880;d<8660;d+=.4)for(const dir of [-1,1]){
 const a=path.track(d,dir)
 for(const [x,z] of posts)assert(hypot(a.x-x,a.z-z)>1.77,'Street sign in Red Line clearance at '+d)
}
const {entrances,door}=access(g,path)
for(const s of path.stops)assert(entrances.some(a=>a.stop===s))
for(const a of entrances)assert.equal(door(a).stop,a.stop)
console.log('Red Line · '+entrances.length+' street gates, 13 station approaches, 5 cameras, both timetables, announcements, 6 full operator shifts and recovery')

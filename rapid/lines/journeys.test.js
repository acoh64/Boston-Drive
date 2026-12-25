import assert from 'node:assert/strict'
import {railwayClock,consist,stopMark} from '../service.js'
import {cue,shift} from '../shift.js'
import {newView,readTrip,tripLink,pose,views} from '../ride.js'
import {extensions} from './routes.js'

const empty=new Set()
assert.equal(readTrip('#orange')[1],'astao')
assert.equal(readTrip('#blue')[1],'aport')
for(const malformed of ['#orange=sull/east','#orange=sull/cab-left','#blue=bomnl/east/north'])assert(!readTrip(malformed))
let trains=0,cameras=0,shifts=0,stops=0
for(const path of extensions){
 const clock=railwayClock(path)
 for(const dir of [1,-1]){
  const table=clock.schedule(dir)
  for(const row of table.rows){
   const s=row.stop
   clock.focus(s,dir,3.87)
   const t=consist(path,clock.fixed(dir))
   assert.equal(t.at,s)
   assert.equal(t.d,stopMark(s,dir))
   assert.equal(clock.nearest(t.d,dir).at,s)
   assert.equal(t.side,s.id==='sull'&&dir<0?0:s.side(dir))
   assert.equal(t.opening,1)
   assert.equal(t.cars.length,6)
   let open=0
   const [left,right]=s.range(dir)
   for(let car=0;car<6;car++){
    const pos=t.d+(2.5-car)*dir*path.spacing
    const fits=path.layout.doorCenters.every(x=>pos+x>left&&pos+x<right)
    assert.equal(t.doorMask?.[car]??true,fits)
    if(fits)open++
   }
   assert.equal(open,s.id==='bomnl'&&dir<0?4:6)
   trains++
   if(!row.run)continue
   for(let t=.33;t<row.run.total;t+=.91){
    const target=row.leave+t
    const frame=table.frame(target)
    assert(Math.abs(table.timeAt(frame.d)-target)<1e-5)
    assert(frame.speed>0&&!frame.at&&!frame.opening)
   }
   for(const mode of ['platform',...views]){
    const view=newView(path,clock,s,dir,mode,-1),v=view.rapid
    const [line,id,q,cam]=readTrip('#'+tripLink(v))
    assert.deepEqual([line,id,q,cam],[path.key,s.id,dir,mode])
    pose(view,empty,.014)
    assert.equal(v.train.at||v.train.next,s)
    for(const x of ['x','z','altitude','yaw','pitch','fov'])assert(Number.isFinite(view[x]))
    if(mode==='platform')for(const key of ['KeyW','KeyS']){
     pose(view,new Set([key]),72)
     assert(v.d>=left+1.8&&v.d<=right-1.8)
    }
    cameras++
   }
   for(const reaction of [.424,.852]){
    const game=shift(clock,path,s,dir)
    assert.equal(game.state.d,row.d)
    for(let i=0;i<1900&&game.state.phase!=='complete';i++){
     const [key]=cue(game)
     if(key==='E')game.action()
     const keys=key?new Set([key==='Space'?key:'Key'+key]):empty
     game.step(keys,reaction)
     const f=game.frame()
     if(f.opening)assert.equal(f.speed,0)
    }
    const tag=path.name+' '+s.id+' '+dir+' '+reaction
    assert.equal(game.state.phase,'complete',tag)
    assert.equal(game.state.overruns,0,tag)
    for(const stop of game.state.received){
     assert(stop.offset<=4.8&&stop.points>0,tag)
     stops++
    }
    shifts++
   }
  }
 }
}
// The approaches to Back Bay share a short outdoor stretch between tunnels.
const path=extensions[0],clock=railwayClock(path)
const view=newView(path,clock,path.lookup.get('tumnl'),1,'cab')
clock.advance(clock.south.timeAt(6720)-clock.fixed(1).time)
pose(view,empty,.01)
assert.equal(view.rapid.tunnel,path.tunnels[1])
assert(view.rapid.indoor)
console.log('Orange and Blue · '+trains+' six-car stops, '+cameras+' camera starts, '+shifts+' shifts, '+stops+' manual stops')

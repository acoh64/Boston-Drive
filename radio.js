import {asset} from './downloads.js'
import {station} from './programs.js'
import {patriots} from './patriots.js'

// Program the broadcast locally. Two long-form sports conversations, an ad,
// and a short local break. A new game can start on a different topic.
function rotation(items,random){
 let left=[],previous
 return ()=>{
  if(!left.length)left=[...items]
  const ignore=left.length>1?left.indexOf(previous):-1
  let i=Math.floor(random()*(left.length-(ignore<0?0:1)))
  if(ignore>=0&&i>=ignore)i++
  return previous=left.splice(i,1)[0]
 }
}
export function schedule(random=Math.random){
 const promos=new Set(['Intro','Ad','ID','Weather','Roads','Report'])
 const league=rotation(station.filter(t=>!promos.has(t.type)),random)
 const football=rotation(patriots,random)
 let lastWasPats=false
 // Share the draw pile between the preset and The Rotary so switching
 // between them won't restart a set or replay the caller you just heard.
 function talks(patsOnly=false){
  lastWasPats=patsOnly||!lastWasPats
  return lastWasPats?football():league()
 }
 const bag=k=>rotation(station.filter(t=>t.type===k),random)
 const ads=bag('Ad'),ids=bag('ID')
 const breaks=station.filter(t=>t.type==='Roads'&&t.title!=='Moving day')
 const roads=rotation(breaks,random)
 const recent=[]
 const bulletin={
  full:['A hundred'],speed:['Speed'],crash:['Check the mirrors','New paint'],parked:['New paint'],wall:['Check the mirrors'],
  cutoff:['Door to door','Check the mirrors'],thread:['Door to door'],blocked:['Stopped short'],
  beep:['Horn section'],horn:['Horn section','Still red','Fender bender'],drift:['Spin class','Tire smoke'],
  spin:['Tire smoke','Spin class'],wrong:['Wrong way'],red:['Two reds'],meter:['Metal detector'],yield:['Moving over'],
  settle:['Back in the lane'],clean:['Sunday drive'],signal:['Signal caller'],
  rescue:['Blue lights'],delivery:['Doubled up'],closure:['Road crew'],baseball:['First pitch','Game traffic'],jet:['One in the air']
 }
 const job={park:'Parking',move:'Moving day',airport:'Airport',storrow:'No room',pro:'Follow the truck',
   snow:'Use the shovel',coffee:'Iced coffee',cake:'Three slices',last:'Closing time',dig:'Tunnel vision'}
 const catalog=new Map(station.filter(t=>['Weather','Report','Roads'].includes(t.type)).map(t=>[t.title,t]))
 let slot=-1,sinceNews=3
 function fresh(titles){
  for(const title of titles||[]){
   if(!title||recent.includes(title))continue
   const item=catalog.get(title)
   if(item)return item
  }
 }
 function live({incident,story}){
  return fresh(bulletin[incident])||fresh(bulletin[story])
 }
 function local(state){
  const {mode,weather,dark,road='',speed,temper,rush}=state
  const alert=speed>26?'Speed':temper>.55?'The scouting report':null
  const place=road.includes('Storrow')?'Storrow Drive':
   state.x< -1900?'Cambridge':road.includes('Bridge')?'Crossing the Charles':
    /Mount Vernon|Charles Street|Pinckney/.test(road)?'Beacon Hill':null
  const forecast=({storm:'Storm',rain:'Rain',snow:'Snow',fog:'Fog'})[weather]||(dark?'Night':'Clear')
  const item=live(state)||fresh([job[mode],alert,state.tunnel&&'Tunnel vision',rush>.76&&'Bumper to bumper',
   rush>.82&&'Green light',place,forecast])
  if(item)return item
  let fallback=roads()
  for(let i=0;i<breaks.length&&recent.includes(fallback.title);i++)fallback=roads()
  return fallback
 }
 function remember(item){
  recent.push(item.title)
  if(recent.length>7)recent.shift()
  sinceNews=0
  return item
 }
 return (state={},skip=false,patsOnly=false)=>{
  if(patsOnly){slot=0;return talks(true)}
  if(skip){slot=4;return talks()}
  // Read the current block when a segment ends. A driver can already
  // be several streets away by the time a long call finishes.
  const event=slot>=0&&sinceNews>=2&&live(state)
  if(event){
   if(slot%6===1||slot%6===5)slot++
   return remember(event)
  }
  sinceNews++
  switch(slot++%6){
   case -1:return station[0]
   case 0:case 3:return talks()
   case 1:case 5:return remember(local(state))
   case 2:return ids()
   case 4:return ads()
  }
 }
}

// Stop at the exact playhead when the player pauses, mutes or leaves the
// vehicle. Cancel pending decodes on every transition, including track skips.
export function broadcast(audio,notify,situation){
 const choose=schedule()
 const banks=new Map()
 let enabled=false,blocked=false,patsOnly=false,playing=false,cursor=0,at=0,index=0
 let program,source,output,duckUntil=0,volume=.98
 function pause(){
  index++
  playing=false
  if(!source)return
  cursor=Math.max(0,audio.context.currentTime-at)
  source.onended=null;source.stop();source.disconnect();source=null
 }
 function stop(){
  pause()
  enabled=false
  notify(null)
 }
 async function play(){
  if(playing||!enabled||blocked||!audio.ready)return
  const ctx=audio.context,id=++index
  if(!output){
   output=ctx.createGain()
   output.connect(audio.master)
   output.gain.value=volume
  }
  playing=true
  program??=choose(situation(),false,patsOnly)
  notify(program,'Tuning in…')
  const file=program.bank||'rotary.bin'
  try{
   if(!banks.has(file)){
    const size=(program.bank?patriots:station).at(-1).end
    banks.set(file,asset(file).then(bytes=>{
     if(bytes.byteLength!==size)throw Error('Incomplete broadcast')
     return bytes
    }).catch(err=>{banks.delete(file);throw err}))
   }
   const data=await banks.get(file)
   if(id!==index)return
   const decoded=await ctx.decodeAudioData(data.slice(program.start,program.end))
   if(id!==index)return
   source=ctx.createBufferSource()
   source.buffer=decoded
   source.connect(output)
   source.onended=()=>{
    if(id!==index)return
    source.disconnect();source=null;cursor=0;program=null;playing=false
    play()
   }
   at=ctx.currentTime-cursor
   source.start(ctx.currentTime,cursor)
   notify(program)
  }catch{
   if(id!==index)return
   banks.delete(file);stop();notify(null,'Radio unavailable · T to retry')
  }
 }
 return {
  get enabled(){return enabled},get now(){return program},get patsOnly(){return patsOnly},
  preset(){
   if(!enabled&&patsOnly){this.toggle();return}
   pause();cursor=0;enabled=true;patsOnly=!patsOnly
   program=choose(situation(),true,patsOnly)
   notify(program,blocked?'Paused':'Tuning in…')
   play()
  },
  toggle(){
   if(enabled)stop()
   else{enabled=true;notify(program||(patsOnly?patriots[0]:station[0]),'Tuning in…');play()}
  },
  skip(){
   if(!enabled)return
   pause();cursor=0;program=choose(situation(),true,patsOnly)
   if(blocked)notify(program,'Paused')
   play()
  },
  gain(v){volume=v},
  duck(seconds){duckUntil=(audio.context?.currentTime||0)+seconds},
  update(suspended){
   blocked=!!suspended||!audio.ready
   if(blocked){
    if(playing){pause();notify(program,'Paused')}
    return
   }
   if(!enabled)return
   if(!playing)play()
   const t=audio.context.currentTime
   const duck=t<duckUntil
   output.gain.setTargetAtTime(volume*(duck?.18:1),t,duck?.04:.27)
  }
 }
}

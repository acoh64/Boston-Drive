// The projection and the dancer use the same cue index. A repeated spin
// still gets two separate flashes, with a neutral pose between the two.
export const finale=10
// Long sets start at ten moves, with the same upper limit in encores.
const offset=long=>long?7:0
export const lengthFor=(round,long=false)=>Math.min(32,round+offset(long)+3)
export function pattern(round,rng=Math.random){
 const n=lengthFor(round),out=[]
 // Give later rounds a double step to listen for. Prevent triples and
 // long two-button alternations. Each round has a fresh choreography.
 const double=round<3?-1:1+Math.floor(rng()*(n-1))
 for(let i=0;i<n;i++){
  const last=out[i-1],prev=out[i-2]
  let x=Math.floor(rng()*3)
  if(i===double)x=last
  else if(i===double-1||round<3||last===prev){
   if(x===last)x=(x+1+Math.floor(rng()*2))%3
  }
  if(i!==double&&i>=4&&new Set([...out.slice(-4),x]).size<3){
   const missing=[0,1,2].filter(k=>!out.slice(-4).includes(k))
   x=missing[Math.floor(rng()*missing.length)]
  }
  out.push(x)
 }
 return out
}
export const roundName=round=>round<finale?'Round '+(round+1)+' / '+finale:'Encore '+(round+1-finale)
const recordKey='bd.manray.mirror.clean.1'
function read(){
 try{
  const n=Number(localStorage.getItem(recordKey))
  if(Number.isInteger(n)&&n>=0&&n<=32)return n
 }catch{}
 return 0
}
export function mirror(session,beat,redraw,gesture,complete,rng=Math.random){
 const cursor=()=>session.long?'longNext':'next'
 const state={phase:'free',long:!!session.long,round:session[cursor()]||0,sequence:[],
  index:0,cue:-1,shown:0,best:read(),clean:false}
 let start,span,cleared=false
 function begin(round){
  state.round=round
  state.sequence=pattern(round+offset(state.long),rng)
  state.clean=true;cleared=false
  watch()
 }
 function watch(){
  if(!state.sequence.length)return begin(state.round)
  state.index=state.shown=0;state.cue=-1;state.phase='watch'
  // Start on the next full beat. Never ask for input against that clock.
  start=Math.ceil(beat()+.5)
  span=!state.long&&state.round<3?2:1.5
  redraw()
 }
 function replay(){
  state.clean=false
  watch()
 }
 function turn(){
  state.phase='copy';state.cue=-1;state.index=0
  redraw()
 }
 function play(){
  switch(state.phase){
   case 'free':begin(state.round);break
   case 'ready':
   case 'done':begin(state.round+1);break
   case 'watch':state.clean=false;turn();break
   default:replay()
  }
 }
 function tap(j){
  if(state.phase==='watch'||!Number.isInteger(j)||j<0||j>2)return
  gesture(j)
  if(state.phase!=='copy')return
  if(state.sequence[state.index]!==j){state.phase='retry';state.clean=false}
  else if(++state.index===state.sequence.length){
   state.phase=state.round===finale-1?'done':'ready'
   if(!cleared){
    session[cursor()]=state.round+1;cleared=true
    if(state.clean&&state.index>state.best){
     state.best=state.index
     try{localStorage.setItem(recordKey,String(state.best))}catch{}
    }
    if(state.phase==='done')complete()
   }
  }
  redraw()
 }
 function step(){
  if(state.phase!=='watch')return
  const u=(beat()-start)/span
  if(u<0)return
  // A background tab or a slow frame must never skip a cue entirely.
  const i=Math.floor(u)
  if(i>state.shown||i===state.shown&&state.cue!==-1){
   // Keep consecutive identical moves distinguishable even if a frame
   // drops during the short rest. Resume on the next beat subdivision.
   state.cue=-1;start=beat()+.25-span*state.shown;redraw();return
  }
  if(i>=state.sequence.length)return turn()
  if(i===state.shown){
   state.shown++;state.cue=state.sequence[i];gesture(state.cue);redraw()
  }else if(u-i>.805&&state.cue!==-1){
   state.cue=-1;redraw()
  }
 }
 function reset(){
  if(!(state.phase==='free'&&state.round>0||state.phase==='done'||state.phase==='ready'))return
  session[cursor()]=0;begin(0)
 }
 function switchSet(){
  // Leave any active watch, answer or retry intact. Between rounds the
  // two sets have independent resume points and share the single best.
  if(!['free','ready','done'].includes(state.phase))return
  session.long=state.long=!state.long
  Object.assign(state,{phase:'free',round:session[cursor()]||0,sequence:[],
   index:0,cue:-1,shown:0,clean:false})
  cleared=false
  redraw()
 }
 return {state,step,tap,replay,play,reset,switchSet}
}

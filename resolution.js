// Adapt to the time between active frames. Keep the
// original 63–100% bounds, shadows, textures, traffic and city draw distances.
// A slow transfer, a tab switch or one shader compile says little about a GPU.
export function frameBudget(){
 let level=100,mode,hold=0,testing=false
 let span,frames,late,streak,cost
 function clear(){
  span=frames=late=streak=cost=0
 }
 function reset(){
  mode=undefined
  hold=0;testing=false
  clear()
 }
 function adjust(step){
  // Back off after an unsuccessful increase, instead of repeatedly
  // reallocating the drawing buffer around a borderline frame rate.
  if(step<0&&testing)hold=4
  testing=step>0&&level<100
  level=Math.max(63,Math.min(100,level+step))
  clear()
 }
 function sample(seconds,scene){
  if(scene!==mode){
   reset()
   mode=scene
  }else if(Number.isFinite(seconds)&&seconds>.0001){
   // Cap a lone hitch's weight. Three or more consecutive very slow
   // renders still get a response, even if every one is over 300 ms.
   frames++
   span+=Math.min(.10,seconds)
   if(seconds>1/28)late++
   if(seconds>=.055){
    streak++
    cost+=Math.min(.35,seconds)
   }else streak=cost=0
   if(streak>=3&&cost>=.78)adjust(-13)
   else if(span>=2){
    const fps=frames/span
    // Hold the original detail on a stable 30 Hz display. Wait for real
    // headroom before spending the saved work on extra pixels again.
    const spare=fps>36&&late*4<frames||fps>=29&&late*20<frames
    if(fps<32&&late*4>=frames)adjust(-13)
    else if(fps>52&&late*20<frames){hold=0;adjust(10)}
    else if(spare&&!hold)adjust(8)
    else{if(hold)hold--;testing=false;clear()}
   }
  }
  return level/100
 }
 reset()
 return {sample,reset}
}

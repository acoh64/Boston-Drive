// Keep the native meter truthful even if many byte reports arrive in one
// paint. Restarting a running CSS transition can rewind the composited car
// in WebKit. Finish each leg, then move straight to the newest milestone.
export function progressCar($){
 const meter=$('progress'),amount=$('arrivalAmount'),marker=$('arrivalMarker')
 const track=$('arrivalTrack')
 let endpoint=5,moving=false,shown=5
 function label(value){
  if(Math.floor(value)<=shown)return
  shown=Math.floor(value)
  amount.textContent=shown+'%'
 }
 function next(){
  moving=false
  const target=Math.floor(meter.value*100)/100
  if(!(target>endpoint))return
  const from=endpoint,distance=target-from
  endpoint=target
  const style=track.style
  if(marker.getAnimations)style.setProperty('--pace',Math.min(340,115+distance*13)+'ms')
  style.setProperty('--trip',target+'%')
  style.setProperty('--travel',target-5)
  // No transition on reduced motion, a hidden strip or the first paint.
  // Cancellation (retry, visibility or preference change) also frees the queue.
  const leg=marker.getAnimations?.().find(a=>a.transitionProperty==='transform')
  if(!leg)return label(target)
  moving=true
  // A cached download can report 40% in a few milliseconds. Keep the
  // visible number with the car, without reading layout or delaying startup.
  let frame
  function tick(){
   const fraction=leg.effect.getComputedTiming().progress
   if(fraction!=null)label(from+distance*fraction)
   if(shown<Math.floor(target))frame=requestAnimationFrame(tick)
  }
  function finish(){
   if(frame!==undefined)cancelAnimationFrame(frame)
   label(target)
   next()
  }
  if(shown<Math.floor(target))frame=requestAnimationFrame(tick)
  leg.finished.then(finish,finish)
 }
 return function traveled(percent){
  // A retry can lower one file's byte count. It cannot undo a confirmed step.
  if(!Number.isFinite(percent)||percent<=meter.value)return
  meter.value=Math.min(100,percent)
  if(!moving)next()
 }
}

// Poll only while the host is actually running. A suspended Mac can resume
// with both the timeout and a new frame queued. In that case give the camera
// its usual grace period, while still detecting a real stall on an awake Mac.
export function idleCheck(limit,now=performance.now()){
 let previous=now
 return (last,current=performance.now())=>{
  if(current-previous>10000)now=current
  previous=current
  return current-Math.max(now,last)>limit
 }
}

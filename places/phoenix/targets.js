// Numbers match the physical layout of a numeric keypad. The striker
// never aims at a stationary keeper. These IDs also drive the control pad,
// trajectory, save pose, screen labels and spoken prompts.
export const targets=[
 [7,'upper left','Q','↖','← + ↑'],[8,'high center','W','↑','↑'],[9,'upper right','E','↗','↑ + →'],
 [4,'middle left','A','←','←'],[6,'middle right','D','→','→'],
 [1,'lower left','Z','↙','← + ↓'],[2,'low center','X','↓','↓'],[3,'lower right','C','↘','↓ + →']
].map(([id,name,key,arrow,arrows])=>{
 const lane=(id-1)%3-1,rise=Math.floor((id-1)/3)-1
 return {id,name,key,arrow,arrows,lane,rise,x:576+291*lane,y:263-82*rise}
})
export const goalArea=Object.fromEntries(targets.map(zone=>[zone.id,zone]))
const moves={ArrowLeft:4,ArrowRight:6,ArrowDown:2,ArrowUp:8,KeyS:2}
for(const {id,key} of targets){
 moves['Key'+key]=moves['Digit'+id]=moves['Numpad'+id]=id
}
export const direction=code=>Object.hasOwn(moves,code)?moves[code]:null
const joinable=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','KeyX'])

// Register a cardinal dive immediately. A second axis within 110 ms
// completes a diagonal, in either order. Both keydowns must beat the
// whistle. No timeout or extra frame is charged to a one-key save.
export function controls(board){
 let first=null
 function input(code){
  const id=direction(code)
  if(!id)return false
  const {shot,phase,time}=board.state
  if(!joinable.has(code)){
   first=null
   board.choose(id)
   return true
  }
  if(first&&first.shot===shot&&phase==='flight'&&shot.choice===first.id&&
    time<=shot.window&&time-shot.reaction<=.110&&!!goalArea[id].lane!==!!goalArea[first.id].lane){
   shot.choice+=id-5
   shot.reaction=time
   first=null
  }else if(board.choose(id))first={shot,id}
  return true
 }
 return {input,reset(){first=null}}
}

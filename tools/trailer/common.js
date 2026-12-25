import {bulfinch,point} from '../../common/bulfinch.js'

export const commonTakes={
 gilded:['?time=9.6&season=fall#938,-402,0,0,.1086,42,40',4.2],
 rising:['?time=15.62&season=fall#938,-402,0,0,.1086,42,40',4.2],
 bulfinch:['?time=14.7&season=fall#938,-402,0,0,.1086,42,40',4.2]
}

export function commonCamera({name,vertical,aim,lerp,scene,g}){
 if(!Object.hasOwn(commonTakes,name))return
 let wave
 function prepare(){
  wave=g.common?.bulfinch??bulfinch(scene,g)
 }
 function view(i,u){
  wave(i/30)
  const shot=(a,b,c,d,f,t)=>aim(lerp(point(...a),point(...b),u),lerp(point(...c),point(...d),u),vertical?t:f)
  if(name==='gilded')shot([-16,48,102],[7,58,83],[0,51,0],[0,53,0],38,50)
  if(name==='rising')shot([0,29,116],[0,54,88],[0,49,0],[0,52,0],36,43)
  if(name==='bulfinch')shot([8,36.5,116],[2.5,46,105],[vertical?0:-25,vertical?39:51,0],[vertical?0:-21,vertical?40:52,0],37,50)
 }
 return {prepare,view}
}

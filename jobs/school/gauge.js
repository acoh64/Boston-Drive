import {clamp} from '../../roads.js'
import {mph,ribbon,dot} from '../common.js'
import {label,white,gray,mint,red,gold,ice} from '../status.js'
import {rect} from '../../panels.js'

const {abs,round,max}=Math
export function plotSchool(c,{path,gates},s){
 c.save()
 ribbon(c,path,0,path.length,'#738695',6)
 ribbon(c,path,s.d,s.next.d,gold,7)
 for(const [i,q] of gates.entries()){
  const past=i<s.checkpoint,now=i===s.checkpoint
  dot(c,q,past?mint:now?gold:q.box?ice:'#f3f6fb',now?9:5)
 }
 c.restore()
}
export function drawSchool(c,s,p){
 const i=s.checkpoint,box=i===1||i===8
 const stage=!i?'BUILD SPEED':box?'STOP PREDICTION':i<5?'HAIRPIN':'SLALOM'
 label(c,stage,26,31,25,white,385)
 label(c,(i===0?'01':box&&i===1?'02':i<5?'03':'04')+'  /  04',575,32,20,gray,155,'right')
 let a,b,left,right,at,caption,key
 const speed=mph(p.v)
 if(box){
  const aim=s.prev+s.prediction
  a=-(s.limitZ||s.next.box-2.31);b=-a;left=-20;right=20;at=aim;key='CENTER'
  const n=round(abs(aim)*3.28084)
  caption=s.inside?'Hold still':n<=1?'On center':n+' ft '+(aim>0?'long':'short')
 }else{
  a=i===0?27:i<5?12:9;b=i===0?33:i<5?18:15
  left=0;right=!i?47:32;at=speed;key='MPH'
  caption=a+'–'+b+' mph'
 }
 const X=v=>27+546*clamp((v-left)/(right-left),0,1)
 const good=at>=a&&at<=b
 const col=good?mint:at>b?red:gold
 const top=112
 label(c,caption,25,top-33,38,col,396)
 label(c,box?'If braking now':i?'Corner pace':'Target at line',575,top-29,21,gray,223,'right')
 rect(c,25,top,550,27,'#41526c',5)
 rect(c,X(a),top,X(b)-X(a),27,'#258274',4)
 for(let t=0;t<=16;t++)rect(c,28+33.87*t,top+11,2,5,'#ced9e86a')
 rect(c,X(at)-4,top-6,8,39,col,2)
 if(box)rect(c,X(0)-1,top+2,2,23,white)
 const tag=box?key:(i?'GATE '+(i-1)+' / 6':speed+' '+key)
 label(c,tag,25,176,21,box?ice:gray,189)
 if(box){
  const d=max(0,round((s.prediction)*3.28084))
  label(c,d+' FT TO STOP',309,176,19,ice,235,'center')
 }else label(c,s.redos?'REJOINS  '+s.redos:'',310,176,20,red,173,'center')
 label(c,'CONES  '+s.clips,575,176,21,s.clips?red:mint,168,'right')
}

import {serving} from './food.js'
import {disposeObject} from '../raceMarks.js'
import {selection,focus,actionBar} from './actions.js'
import {lens} from './space.js'
import {clamp} from '../roads.js'
import {dice} from '../architectural.js'

export const flavors=[['Original',0xfff7e6,'Tart frozen yogurt'],['Matcha',0xb4cf82,'Green tea'],['Mango',0xffaf42,'Fruit sorbet'],['Chocolate',0x95583d,'Small batch']]
export const toppings=[['Strawberries',0xf52e3e],['Mochi',0xffb3db],['Cookies',0x462a23],['Sprinkles',0xe78498]]
const {PI,cos,sin,max,min,abs}=Math
export function froyoCup(taste,garnish=-1,stage=0){
 const k=serving('Frozen yogurt · '+flavors[taste][0],619+garnish)
 const {f,oval,rand,B}=k,c=flavors[taste][1]
 const paper=0xfff9e9
 const rim=stage>=3?0:1-stage*.17
 f.lathe(0,0,[[0,1],[45,1],[53,65],[56,67],[56,72],[52,73],[49,68],[43,3],[0,3]],paper,42)
 f.lathe(0,0,[[46.18,9],[46.9,12],[47,13,0x7ca633],[47.48,16]],0xcb6483,42)
 for(let i=0;i<14;i++){
  const a=PI*i/7
  oval(49*cos(a),34,49*sin(a),7,8,7,i%2?0xca6189:0x98be62)
 }
 if(rim){
  f.lathe(0,0,[[44,12],[50.8,63],[49,68],[29,73],[0,74]],c,34)
  if(taste===0||taste===1){
   // Swept, fluted ribbon. Each layer winds down to the previous one.
   const center=t=>{
    const r=(1-t)*38.464,a=t*PI*7.155
    return [cos(a)*r,62+79*t+23*t**6,sin(a)*r]
   }
   const ring=(t,a)=>{
    const [x,y,z]=center(t)
    const r=17.431*min(1,(1-t)*8)*(1.022+.119*cos(a*7))
    return [x+r*cos(a)*cos(t*PI*7.155),y+r*sin(a),z+r*cos(a)*sin(t*PI*7.155)]
   }
   for(let j=0;j<166;j++){
    const p=(i,l)=>ring(i/166*rim,l*PI/12)
    for(let i=0;i<24;i++)B.poly([p(j,i),p(j+1,i),p(j+1,i+1),p(j,i+1)],c,0,null,.907+.092*sin(.56*i))
   }
  }else{
   for(let i=0;i<3-stage;i++){
    const x=i===2?1:(i?1:-1)*19,y=i===2?104:74,z=i===2?1:(i?1:-1)*9
    oval(x,y,z,35,36,35,c,27,16)
    for(let j=0;j<42;j++){
     const a=j*2.88,b=rand()*2-1
     oval(x+29*cos(a)*cos(b),y+29*sin(b),z+29*sin(a)*cos(b),7,8,6,c,8,5)
    }
   }
  }
  if(garnish>=0)for(let j=0;j<[15,26,39,152][garnish]*(1-stage*.2);j++){
   const color=toppings[garnish][1],a=j*2.4+rand()*.47
   const b=rand()**.6
   let x,y,z
   if(taste<2){
    const t=(.15+rand()*.67)*rim,r=(1-t)*38.464
    const angle=t*PI*7.155,reach=r+13.5+rand()*4.527
    x=reach*cos(angle);z=reach*sin(angle)
    y=64+79*t+23*t**6+rand()*7
   }else{
    const i=j%(3-stage),r=34.9*b,base=i===2?104:74
    x=(i===2?1:(i?1:-1)*19)+r*cos(a)
    z=(i===2?1:(i?1:-1)*9)+r*sin(a)
    y=base+36*Math.sqrt(1-b*b)
   }
   if(!garnish){
    oval(x,y,z,8.621,9.051,11.15,color)
    oval(x,y+6.7,z,4.2,3.67,7.96,0xffcab2,8,5)
    for(let i=-1;i<=1;i++)oval(x+8.14,y+i*3.2,z,.758,.884,1,0xeecc73,6,3)
   }else if(garnish===1)oval(x,y,z,7.52,7.3,7.7,[0xffdfd3,0xf9f3eb,0xcfe8ab,color][j%4],7,5)
   else if(garnish===2){
    const w=4+rand()*8
    f.block(x,y-1,z,w,w*.916,w*.774,j%2?0x291619:color)
    if(j%2)f.block(x,y+w*.77,z,w*.891,1.32,w*.595,0xfff5d4)
   }else f.beam([x,y,z],[x+rand()*11-5.5,y+rand()*5.01,z+rand()*12-6],1.14,
    [0xf75241,0xfeb319,0x53bfe7,0x6cb37d,0xdf7bbe,0xeff9ef][j%6],5)
  }
 }
 f.beam([-17,21,-4],[-62,168,-38],3.921,0xa9ca41,12)
 oval(-22,32,-8,14,19,6,0x93be41)
 return k.finish()
}

// The same ice cream is used as the ordering preview and on the
// windowsill. Keep only the current serving when a visitor changes flavors.
export function froyo(v,line){
 let cup,taste=0,garnish=-1,stage=0,ready=false,chosen=false,angle=0
 const sill=()=>cup?.position.set(4.699,1.018,1.376)
 const pass=()=>cup?.position.set(6.406,1.023,-1.924)
 const replace=()=>{
  if(cup)disposeObject(cup)
  cup=froyoCup(taste,garnish,stage)
  v.group.add(cup);cup.rotation.y=angle
  if(ready)sill();else pass()
 }
 function order(){
  v.say(chosen?'eli_choice':'eli_fresh',true)
  chosen=true
  const camera=focus(v,[6.107,1.294,1.548],[6.309,1.121,1.976],31)
  if(!ready){stage=0;garnish=-1;replace()}
  const lift=()=>{
   ready=true;stage=0;replace()
   v.sound.bell();v.say('eli_cup',true);v.walk('view')
  }
  const offer=()=>{
   if(ready){
    lift();return
   }
   sheet.setTitle(flavors[taste][0],garnish>=0?'Finished with '+toppings[garnish][0].toLowerCase():'Choose a topping')
   sheet.setButtons([...toppings.map(([name],i)=>[name,()=>{
    garnish=i;replace();v.sound.click();offer()
   },garnish===i?'On your cup':'']),['To the window',lift,garnish===-1?'Plain and simple':'Take a seat','primary']])
   sheet.foot('Choose 1–4 to change the topping. Press 5 to take your cup.')
  }
  const sheet=selection(v,'Build a cup',flavors.map(([name,col,desc],i)=>[name,()=>{
   v.sound.click();ready=false;taste=i;garnish=-1;stage=0
   replace();v.say('eli_treat');offer()
  },desc]),{tag:'BerryLine   /   Arrow St',blurb:'Pick a flavor first',foot:'1–4   Choose a flavor',pose:camera,
   step(dt){angle+=dt*.37;if(!ready&&cup)cup.rotation.y=angle},
   close(){if(!ready&&cup){disposeObject(cup);cup=null}}
  })
  if(ready){
   sheet.setTitle('Your cup is waiting','It’s on the windowsill.')
   sheet.setButtons([['Sit down',()=>v.walk('view')],['Start over',()=>{ready=false;v.play(v.plan.menu[0])}]])
   sheet.foot('')
  }
  return sheet
 }
 function seat(){
  let t=0,last=-1.1,look=false
  if(ready)sill()
  const info=actionBar(v,[],{
   pose(cam){
    const pan=look||!ready
    lens(cam,v.plan,[4.494,1.384,-.778],pan?[4.941,1.326,-1.426]:[4.723,1.12,-1.343],pan?61:39)
   },step(dt){
    t+=dt
    if(cup&&ready){
     const m=max(0,(t-last)/.52)
     cup.rotation.y=angle
     cup.position.y=1.018+(m<1?.076*sin(m*PI):0)
    }
   }
  })
  const show=()=>{
   info.setTitle(ready?flavors[taste][0]+(garnish>=0?' + '+toppings[garnish][0]:''):'Arrow Street',
    ready?(3-stage)+' spoonfuls left':'Grab a cup or help clear the line.','BerryLine   /   Window seat')
   info.setButtons([ready?['Taste it',()=>{
    if(t-last<.444)return
    last=t;stage++;v.sound.rush(781,1.686,.116,.375)
    if(stage===3){v.complete();v.say('eli_later',true)}
    replace()
    if(stage===3)ready=false
    show()
   }]:['Order',()=>v.walk('sundae')],
   ready?[look?'See cup':'Look outside',()=>{look=!look;show()}]:['Work the line',()=>v.walk('shift')]])
  }
  show()
  return info
 }
 return {order,seat,shift:()=>rush(v,line),get hint(){return ready?'view':'sundae'}}
}
// Ten tickets in a minute. Consecutive orders never match and are
// deterministic for a given seed, independent of animation frame rate.
export function shiftOrders(seed){
 const r=dice(seed),rows=[]
 let last=-1
 for(let i=0;i<10;i++){
  let order
  do order=Math.floor(r()*16);while(order===last)
  last=order
  rows.push([order&3,order>>2])
 }
 return rows
}
function rush(v,line){
 let active=false,finished=false,n=0,stack=[],elapsed=0,errors=0,servedAt=-4,wrong=0
 let cup,orders,second,previous=0
 const sweep=()=>{if(cup)disposeObject(cup);cup=null}
 const title=i=>flavors[orders[i][0]][0]+' + '+toppings[orders[i][1]][0]
 const ui=actionBar(v,[['Start shift',start],['Order instead',()=>v.walk('sundae')]],{
  tag:'BerryLine   /   Counter shift',label:'Beat the line',
  detail:'Serve 10 cups in 60 seconds. Choose the flavor first, then the topping. Each mistake costs three seconds.',
  pose(cam){
   if(!active)lens(cam,v.plan,[5.216,1.526,1.438],[6.941,1.079,-.661],58)
   else lens(cam,v.plan,[5.535,1.907,2.491],[5.51,1.157,1.971],49)
  },step(dt){
   if(!active)return
   elapsed+=dt
   const t=elapsed-servedAt
   if(cup&&t<.655&&stack.length===0){
    const d=clamp(t/.655,0,1)
    cup.position.set(5.513+.129*d,1.026+.12*sin(d*PI),-2.018+.522*d)
    if(t+dt>=.655)cup.visible=false
   }
   if(elapsed>=60)finish(false)
   else if(second!==Math.ceil(60-elapsed)||wrong&&elapsed>wrong){if(elapsed>wrong)wrong=0;score()}
  },close(){line.active=false;sweep()}
 })
 v.say('eli_game',true)
 function score(){
  second=Math.ceil(60-elapsed)
  const txt=wrong?'Try again. Three second penalty.':(stack.length?'Now choose the topping.':'Choose the flavor.')
  const next=n<9?'   ·   Next up, '+title(n+1):'   ·   Last cup'
  ui.setTitle(title(n),txt+next,second+'s   /   Served '+n+' of 10   /   '+errors+' missed')
 }
 function serve(i){
  if(!active)return
  const ticket=orders[n]
  if(ticket[stack.length]!==i){
   errors++;elapsed+=3;wrong=elapsed+1.2
   v.sound.tone(237,.086,.17,0,127)
   if(ticket[1]===3&&stack.length)v.say('eli_oops')
   if(elapsed>=60){finish(false);return}
  }else{
   stack.push(i);sweep()
   cup=froyoCup(ticket[0],stack[1])
   cup.position.set(5.513,1.026,-2.018)
   v.group.add(cup)
   wrong=0
   if(stack.length===2){
    v.sound.bell();servedAt=elapsed
    stack=[];line.serve()
    n++
    if(n===10){finish(true);return}
   }else v.sound.rush(836,1.3,.131,.264)
  }
  show()
 }
 function show(){
  score()
  const options=stack.length?toppings:flavors
  ui.setButtons(options.map(([s])=>[s,serve]))
 }
 function start(){
  orders=shiftOrders((Math.random()*10000000)|0)
  previous=0
  try{previous=Number(localStorage.getItem('bd.berry.1'))||0}catch{}
  n=elapsed=errors=wrong=0;servedAt=-4;stack=[];sweep()
  line.active=active=true;finished=false;show()
 }
 function finish(win){
  if(finished)return
  finished=true
  line.active=active=false
  if(win){
   v.complete();v.say(elapsed<28?'eli_shift':'eli_done',true)
   if(!previous||elapsed<previous){
    previous=elapsed
    try{localStorage.setItem('bd.berry.1',String(previous))}catch{}
   }
  }else v.say('eli_again',true)
  ui.setTitle(win?'All ten served':n+' of 10 served',
   errors+' missed   ·   '+min(60,elapsed).toFixed(1)+'s'+(previous?'   ·   Best '+previous.toFixed(1)+'s':''),'BerryLine   /   Shift over')
  ui.setButtons([['Another shift',start],['Take five',()=>v.walk('view')]])
 }
 return ui
}

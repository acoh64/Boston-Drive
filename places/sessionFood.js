import {serving,discard,moveable} from './food.js'
import {actionBar,focus,selection} from './actions.js'
import {lens} from './space.js'
import * as T from 'three'
const {sin,cos,PI,floor,min,max,sqrt}=Math
const dishes=['Fish & chips','Vegetarian shepherd’s pie','Beef stew']
const cream=0xfff2ce,green=0x51672f
function pubSupper(group,index){
 const m=serving(dishes[index],618)
 const {f,oval,rand}=m
 const base=new T.Group()
 let pieces=[]
 const portions=[]
 group.add(base)
 base.position.set(4.08,1.073,-6.303)
 base.rotation.y=-PI*.5
 const plate=0xf7eee2
 m.wrap(0,0,[[0,.1],[91,.3,plate],[144,14,plate],[147,21,plate],[144,22,0x3d613e],[139,22,plate],[108,11,plate],[0,8,plate]],48)
 if(index===0){
  // Lemon, cabbage and a porcelain ramekin.
  m.wrap(83,-41,[[23,14],[31,48,plate],[28,52,plate],[26,41,plate],[0,42,cream]])
  for(let j=0;j<18;j++)oval(83+36*(rand()-.5),42,-41+26*(rand()-.5),2,2,2,green,5,4)
  oval(26,64,22,36,16,15,0xf3c02a,15)
  oval(26,71,22,31,11,15,0xffea81,15)
  for(let i=0;i<86;i++){
   const a=rand()*2*PI,R=31*sqrt(rand()),x=82+R*cos(a),z=41+R*sin(a)
   f.beam([x-6,21+rand()*17,z],[x+9,26+rand()*18,z+7],2.3,[cream,0xf3d490,0xb3d16d,0x762a4d][i%4],4)
  }
  for(let b=0;b<6;b++){
   const q=serving('Chips',112+b)
   for(let j=0;j<6;j++){
    const x=-27+q.rand()*103,y=24+4.1*b+q.rand()*14,z=-18+q.rand()*68
    q.f.beam([x-35,y-6,z-27],[x+10,y+7,z+21+q.rand()*33],6.41,[0xd78b22,0xffca53,0xe09932,0xf4b346][j%4],4)
   }
   pieces.push(moveable(base,q.finish(),0,0,0))
  }
  for(let s=0;s<2;s++){
   const q=serving('Battered fish',793+s)
   q.loft('x',[[-103,29,0,4,6],[-86,28,0,12,21],[-48,26,0,16,29],[21,26,0,19,34],[66,25,0,17,28],[83,26,0,9,11],[86,26,0,1,3]],0xd98220,18)
   for(let i=0;i<287;i++){
    const a=q.rand()*PI*2,r=sqrt(q.rand())
    const x=86*r*cos(a)-6,z=28*r*sin(a),h=39+9*q.rand()-r*r*11
    q.oval(x,h,z,5+q.rand()*5,4+q.rand()*5,6+q.rand()*5,[0xda8021,0xc06b17,0xf69f31,0xbe6415][i%4],5,4)
   }
   pieces.push(moveable(base,q.finish(),-.026+s*.013,s*.031,-.044+s*.039,.786-s*.34))
  }
 }else{
  const pie=index===1,wall=pie?0xf9eee2:0x364f33
  m.wrap(0,0,[[67,11],[87,36,wall],[106,82,wall],[109,83,wall],[106,88,wall],[98,88,wall],[95,61,wall],[0,49,wall]],42)
  if(!pie){
   for(const k of [-1,1]){
    oval(112*k,36,0,23,20,66,0x8c4d28,12)
    oval(112*k,43,0,21,16,62,0xd49c65,14)
    for(let i=0;i<33;i++)oval(k*112+(rand()-.5)*27,59,(rand()-.5)*91,2,1,4,0xa47341,6,4)
   }
  }
  for(let k=0;k<6;k++){
   const q=serving(pie?'Mash and lentils':'Stew',812*k)
   q.wrap(0,0,[[85,55],[96,76,0x8a3919],[0,76,0x863716]],36)
   for(let i=0;i<(pie?60:16);i++){
    const a=PI/3*(k+q.rand()),r=86*sqrt(q.rand())
    const x=r*cos(a),z=r*sin(a)
    const col=(pie?[0xffdb8a,0xfff0ad,0xe9c26c,0xd19a46]:[0xbb5321,0x693115,0x70311b,0xf49d31,0xceac71,0x677537])[i%(pie?4:6)]
    q.oval(x,77+(pie?21-.002*r*r:0)+q.rand()*4,z,pie?13:11,5+q.rand()*8,pie?13:9,col,7,4)
   }
   pieces.push(moveable(base,q.finish(),0,k*.00013,0))
  }
 }
 for(let i=0;i<21;i++){
  const a=2*PI*rand()
  oval(cos(a)*116,17,sin(a)*119,2,1,2,green)
 }
 moveable(base,m.finish(),0,0,0)
 const n=pieces.length
 while(pieces.length)portions.push(pieces.splice(max(0,pieces.length-2),2))
 return {root:base,portions,n}
}
export function dinner(v){
 let meal,ui,turn=null,elapsed=0,name=''
 function menu(){
  if(meal)discard(meal.root)
  meal=null
  ui=selection(v,'From the pub kitchen',dishes.map((s,i)=>[s,()=>serve(i),['Battered fish, lemon & slaw','Vegetables & a potato crust','With brown bread'][i]]),{
   tag:'The Burren  /  Elm Street',blurb:'What’ll it be?',foot:'Press 1–3 to pick a dish.'})
 }
 function serve(i){
  name=dishes[i]
  meal=pubSupper(v.group,i)
  v.say('burr_'+['chips','pie','stew'][i],true)
  ui=actionBar(v,[]);offer()
 }
 function offer(){
  const left=meal.portions.length
  if(!left)v.complete()
  ui.setTitle(name,left?left+' servings left':'Want to catch the show?',v.plan.name)
  ui.setButtons(left?[['Try it',eat],['Order again',()=>{if(!turn)menu()}],['Trivia',()=>v.walk('trivia')]]:
   [['Backroom set',()=>v.walk('back')],['Order again',menu],['Stand up',v.done]])
 }
 function eat(){
  if(turn||!meal.portions.length)return
  elapsed=0
  turn=meal.portions.shift().map(o=>[o,o.position.clone()])
  v.sound.rush(3071,.781,.163,.311,.195)
  v.sound.tone(872,.036,.174)
 }
 function step(dt){
  if(!turn)return
  elapsed+=dt
  const t=min(1,elapsed/.683),hit=t*t*(3-2*t)
  for(const [o,p]of turn){
   o.position.copy(p)
   o.position.y+=.361*hit;o.position.z+=.44*hit
   o.scale.setScalar(.001*(1-hit*.93))
   o.visible=t<1
  }
  if(t===1){turn=null;offer()}
 }
 menu()
 return {step,key(...args){ui.key(...args)},pose(cam){
  if(meal)lens(cam,v.plan,[3.653,1.439,6.307],[4.051,1.124,6.306],39)
  else lens(cam,v.plan,[2.816,1.567,6.104],[5.019,1.52,6.511],53)
 },close(){discard(meal?.root)}}
}

export const davisTrivia=[
 ['Where’s the annual Fluff Festival?','Union Square','Davis Square','Porter Square','The Somerville festival celebrates Marshmallow Fluff.'],
 ['When did the Somerville Theatre first open?','1914','1899','1949','May 11, 1914. The bill included song, dance, comedy and film.'],
 ['Which building houses the Somerville Theatre?','Hobbs Building','Parker Building','Flatiron Building','The Hobbs Building also houses the Crystal Ballroom.'],
 ['What used to be downstairs at the Hobbs Building?','Bowling and billiards','A skating rink','A subway station','The building opened with a bowling alley and billiards hall.'],
 ['In what year did this pub open?','1996','1976','2006','It opened in January 1996.'],
 ['Where are we right now?','Elm Street','Highland Avenue','Holland Street','The red door is at 247 Elm Street.'],
 ['Which train serves Davis Square?','Red Line','Orange Line','Blue Line','Look across the square for the Red Line.'],
 ['Which street would you take for the Central Square Tasty Burger?','Prospect','Pearl','Magazine','Look for the red sign on Prospect.'],
 ['What’s the session drummer playing?','A bodhrán','A cajón','A conga','Listen for the low pulse and the lighter rim hits.'],
 ['What’s on the roof of the stranded truck in the game?','Peeled metal','Ski racks','A spare tire','Have a look under the bridge on Storrow Drive.'],
 ['Which game gives you a wedding cake?','Pothole Challenge','Last Call','Dunkin’ Run','Watch for the three tiers on the way to the Lenox.'],
 ['Where are the Swan Boats?','Public Garden','Boston Common','Esplanade','Find them by the footbridge over the lagoon.']
]
function shuffle(rows){
 const out=rows.slice()
 for(let j=out.length-1;j>0;j--){const i=floor(Math.random()*(j+1));[out[i],out[j]]=[out[j],out[i]]}
 return out
}
export function trivia(v,book=davisTrivia,{hello='burr_quiz',won='burr_win',eye=[-3.206,1.319,15.332],target=[-5.681,1.173,12.762]}={}){
 const ui=selection(v,'',[],{pose:focus(v,eye,target,63),foot:'Press 1–3 to answer. Four correct wins.'})
 let round,score,qs
 function ask(){
  const q=qs[round]
  ui.setTitle(q[0],score+' correct so far','Pub quiz  /  '+(round+1)+' of 5')
  ui.setButtons(shuffle(q.slice(1,4)).map(a=>[a,()=>answer(a===q[1])]))
 }
 function answer(ok){
  const q=qs[round++]
  if(ok){v.sound.bell();score++}else v.sound.tone(214,.098,.135,0,146)
  ui.setTitle(ok?'That’s the one!':'It’s '+q[1],q[4],score+' of '+round+' correct')
  ui.setButtons([[round===5?'See result':'Next question',()=>round===5?finish():ask()]])
 }
 function finish(){
  if(score>=4){v.complete();if(won)v.say(won)}
  ui.setTitle(score+' / 5',score>=4?'That one’s in the books.':'So close. Try for four.','Pub quiz')
  ui.setButtons([['New round',start],['Finish',v.done]])
 }
 function start(){round=score=0;qs=shuffle(book).slice(0,5);ask()}
 if(hello)v.say(hello)
 start()
 return ui
}

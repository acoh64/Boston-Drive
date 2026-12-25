// Beacon Hill Pub • All distances on the boards are in local 640×640 units.
// Input and scoring are independent of canvas resolution and render rate.
const {PI,abs,cos,sin,hypot,round,min,max,exp,atan2}=Math
const tau=2*PI,clamp=(n,a,b)=>max(a,min(b,n)),mix=(a,b,t)=>a+(b-a)*t
const ink='#171423',gold='#ffcd72',ivory='#ffefd3',red='#df3d4d',mint='#65f9c0'
const names={
 darts:['Nine darts','3 visits of 3 darts. Aim for the slim inner ring to triple your score.',
  'Aim and release to throw. Time the sway.','Arrows to aim · Space to throw'],
 hoops:['Hoop shoot','10 shots. Your last 3 baskets count for 3 points each.',
  'Hold to charge. Aim left or right, then release in green.','Left / right to aim · Hold Space'],
 golf:['Charles River Golf','3 holes. Sink each putt in 5 strokes or fewer. Fewer strokes earn more points.',
  'Touch your target, drag to aim and release. Bank off the rails.','Left / right to turn · Up / down for power · Space to putt'],
 foosball:['Foosball','First to 3 goals. You’re red. Defend the left goal and shoot right.',
  'Tap to serve. Slide up or down to move your team. The players kick on contact.','Up / down to slide · Space to serve'],
 punch:['Punch test','3 swings. Hit the center of the gold zone for maximum power.',
  'Tap to strike when the needle lines up with gold.','Space to strike']
}
function rect(c,x,y,w,h,fill,r=0){
 c.fillStyle=fill
 if(!r)c.fillRect(x,y,w,h)
 else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
}
function oval(c,x,y,r,fill,h=r){
 c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fillStyle=fill;c.fill()
}
function line(c,color,w,...pts){
 c.beginPath();c.strokeStyle=color;c.lineWidth=w
 for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 c.stroke()
}
function label(c,text,x,y,px,color=ivory,face='Digits, sans-serif',width=590){
 c.font=px+'px '+face;c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=color;c.fillText(text,x,y,width)
}
function gradient(c,x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y)
 colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g
}
function halo(c,x,y,r,light){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,light);g.addColorStop(1,'transparent');oval(c,x,y,r,g)
}
function brass(c,a,b){return gradient(c,a,0,b,0,'#76462c',gold,'#fff0bd','#b07745','#f4c679','#7f492f')}
function pin(c,x,y,w=3){
 oval(c,x,y,6,'#1b1220');oval(c,x,y,5,gold);line(c,'#856143',w,x-2,y+2,x+2,y-2)
}
function banner(c,text,y,color=ivory,w=275){
 rect(c,320-w/2,y-20,w,40,'#100d19e8',9);label(c,text,320,y,24,color,undefined,w-20)
}
function boardGlow(c){
 c.save();c.globalAlpha=.19
 for(let i=0;i<36;i++){
  const x=8+i*18
  line(c,i%3?'#080915':'#fff0bb',2,x,0,x,640)
 }
 c.restore()
}
const numbers=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
const dartScale=1.45
// Standard double, treble and bull wire radii in millimetres.
export function dartHit(x,y){
 const r=hypot(x,y)/dartScale
 if(r>170)return [0,'Miss']
 if(r<=6.35)return [50,'Bullseye']
 if(r<=15.9)return [25,'Outer bull']
 const n=numbers[Math.floor(20*atan2(x,-y)/tau+20.5)%20]
 if(r>=162)return [2*n,'Double '+n]
 if(r>=99&&r<=107)return [3*n,'Treble '+n]
 return [n,'Single '+n]
}
function dartboard(c){
 rect(c,0,0,640,640,gradient(c,0,0,0,640,'#20151b','#5b2e27','#231622'))
 boardGlow(c);halo(c,320,275,390,'#ffbe55ae')
 for(const [r,color] of [[314,'#0f0a17'],[309,'#b78952'],[304,'#693b35'],[295,ink],[291,'#0f1018']])oval(c,320,320,r,color)
 for(let i=0;i<20;i++){
  const t=i*tau/20
  const base=i%2?'#eadbb4':'#202127',ring=i%2?'#147b63':'#c92e41'
  for(const [mm,color] of [[170,ring],[162,base],[107,ring],[99,base]]){
   c.beginPath();c.moveTo(320,320)
   c.arc(320,320,mm*dartScale,t-PI*.55,t-PI*.45)
   c.closePath();c.fillStyle=color;c.fill()
   c.strokeStyle='#b3a994';c.lineWidth=1.1;c.stroke()
  }
  label(c,numbers[i],320+269*sin(t),320-269*cos(t),33)
 }
 for(const [r,col] of [[15.9,'#178161'],[6.35,'#d1243c']]){
  oval(c,320,320,r*dartScale+1,'#ceb893');oval(c,320,320,r*dartScale,col)
 }
 for(const x of [30,610])for(const y of [30,610])pin(c,x,y)
}
function dart(c,x,y,i,s){
 c.save();c.translate(x,y);c.rotate(-.83+i*.36);c.scale(s,s)
 line(c,'#07081565',8,0,3,5,-87);line(c,'#f6eacb',3,0,0,0,-84)
 rect(c,-4,-49,8,36,brass(c,-4,4),3)
 for(let j=0;j<7;j++)line(c,ink,1,-4,-18-4*j,4,-18-4*j)
 c.beginPath();c.moveTo(0,-61);c.lineTo(-13,-80);c.lineTo(-10,-100);c.lineTo(10,-100);c.lineTo(13,-80);c.closePath()
 c.fillStyle=[red,'#43b4df','#ea9623'][i];c.fill()
 line(c,'#ffe4b3',2,0,-66,0,-100);c.restore()
}
function darts(g){
 let x=320,y=316,flight=null,marks=[],delay=0
 // The visible sight is the exact point of impact. There is no hidden scatter.
 const aim=()=>[x+10*sin(4.3*g.time)+4*cos(7*g.time),y+8*sin(5.6*g.time)]
 const move=p=>{if(p){x=p.x;y=p.y}}
 return {
  move,up(p){
   if(flight||delay>0)return
   move(p)
   if(marks.length===3)marks=[]
   flight={at:aim(),t:0};g.sound(330,.07,120)
  },
  tick(dt,dx,dy){
   delay-=dt
   x=clamp(x+dx*dt*185,30,610);y=clamp(y+dy*dt*185,30,610)
   if(flight&&(flight.t+=dt)>=.24){
    const [X,Y]=flight.at,[points,what]=dartHit(X-320,Y-320)
    marks.push(flight.at);flight=null
    g.add(points,what+(points?'  +'+points:''))
    delay=.2
   }
  },
  draw(c){
   dartboard(c)
   marks.forEach(([X,Y],i)=>dart(c,X,Y,i,1))
   if(flight){
    const u=flight.t/.24
    dart(c,mix(510,flight.at[0],u),mix(670,flight.at[1],u)-146*sin(u*PI),marks.length,3-2*u)
   }else if(delay<=0&&!g.finishing){
    const [X,Y]=aim()
    for(const [color,w] of [['#161019',6],[gold,2.5]]){
     c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(X,Y,17,0,tau);c.stroke()
     for(const a of [-1,1]){
      line(c,color,w,X+10*a,Y,X+24*a,Y)
      line(c,color,w,X,Y+10*a,X,Y+24*a)
     }
    }
    oval(c,X,Y,4,ink);oval(c,X,Y,2,ivory)
   }
  }
 }
}

function basketball(c,x,y,r,spin){
 c.save();c.translate(x,y);c.rotate(spin)
 const shell=c.createRadialGradient(-r*.37,-r*.55,0,0,0,r)
 shell.addColorStop(0,'#ffd18a');shell.addColorStop(.58,'#ef752d');shell.addColorStop(1,'#9a321b')
 oval(c,0,0,r+2,'#371826');oval(c,0,0,r,shell);c.clip()
 c.strokeStyle='#4c251b';c.lineWidth=r*.065
 for(const sign of [-1,1]){
  c.beginPath();c.arc(sign*r*1.28,0,r,0,tau);c.stroke()
 }
 line(c,'#4c251b',r*.065,-r,0,r,0);line(c,'#4c251b',r*.065,0,-r,0,r)
 c.restore()
}
function hoops(g){
 let x=320,charge=null,flight=null,target=320,wait=0
 const move=p=>{if(p)x=clamp(p.x,84,556)}
 const power=()=>charge==null?0:1-abs(1-(g.time-charge)*1.23%2)
 return {
  move,
  down(p){if(!flight&&wait<=0){move(p);charge=g.time}},
  up(p){
   if(charge==null)return
   move(p);flight={x,power:power(),t:0,points:null,bounce:0};charge=null;g.sound(128,.11,267)
  },
  cancel(){charge=null},
  tick(dt,dx){
   wait-=dt
   x=clamp(x+dx*dt*265,84,556)
   if(flight?.points==null)target=320+(g.turn?min(130,g.turn*21):0)*sin(g.time*(1+g.turn*.073))
   if(!flight)return
   const shot=flight
   shot.t+=dt
   if(shot.t>=.64&&shot.points==null){
    const diff=shot.power-.66
    const hit=abs(diff)<=.105&&abs(shot.x-target)<=46
    shot.points=hit?(g.turn>=7?3:2):0
    shot.bounce=shot.x<target?-1:1
    g.add(shot.points,hit?(shot.points===3?'From deep!  +3':'Swish!  +2'):diff<-.105?'Too short':diff>.105?'Too strong':'Off the rim')
   }
   if(shot.t>.98){flight=null;wait=.085}
  },
  draw(c){
   rect(c,0,0,640,640,gradient(c,0,0,0,640,'#302242','#111428','#331f25'))
   for(let i=-16;i<=16;i++)line(c,'#bcd0e112',2,20*i+320,0,320+45*i,510)
   for(let i=0;i<23;i++)line(c,'#bcd0e112',2,0,i*19,640,i*19)
   for(const x of [19,621]){
    halo(c,x,182,176,'#ff306758');line(c,'#963354',14,x,0,x,640);line(c,'#ff8caa',5,x,0,x,640)
   }
   rect(c,29,373,582,267,gradient(c,0,373,0,623,'#3e2027','#95532f','#c98549'))
   for(let i=-7;i<=7;i++)line(c,'#4f2b29',3,320+36*i,373,320+i*79,640)
   for(const x of [114,526])line(c,ivory,4,x,374,x===114?-26:666,640)
   oval(c,320,534,208,'#fff6d8',61);oval(c,320,534,202,'#814328',56)
   if(!flight){
    c.setLineDash([8,10]);line(c,'#f9bd77',3,x,486,x,191);c.setLineDash([])
    oval(c,x,195,8,gold)
   }
   halo(c,target,102,164,'#19bfe678')
   rect(c,target-122,29,244,154,'#74ebed',9);rect(c,target-117,34,234,144,'#142339',6)
   rect(c,target-56,99,112,75,ivory,4);rect(c,target-51,104,102,65,'#243555')
   label(c,'B O S T O N',target,68,32,mint)
   const z=flight?.t||0,swish=flight?.points?max(0,sin((z-.64)*10))*32:0
   oval(c,target,194,72,'#a92c37',14);oval(c,target,194,65,'#361829',10)
   function ball(){
    if(!flight){
     oval(c,x,558,60,'#220f1d76',10)
     basketball(c,x,491,59,x/100+power())
     return
    }
    const s=min(1,z/.64),u=max(0,(z-.64)/.34)
    const Y=mix(491,194,s)-233*4*s*(1-s)+(flight.points?0:(.66-flight.power)*275*s)
    const bounce=flight.points?0:1
    basketball(c,flight.x+u*bounce*flight.bounce*100,Y+u*u*271-75*u*bounce,59-35*s+13*u,-10*z)
   }
   if(flight?.points)ball()
   for(let i=-5;i<=5;i++){
    line(c,'#ffeedaad',2.5,target+i*13,199,target+i*7-22,272+swish)
    line(c,'#ffeedaad',2.5,target+i*13,199,target+i*7+22,272+swish)
   }
   oval(c,target,272+swish,55,'#fff4d6ac',3)
   c.beginPath();c.ellipse(target,194,70,13,0,0,PI);c.lineWidth=10;c.strokeStyle='#fa583b';c.stroke()
   if(!flight?.points)ball()
   rect(c,29,567,582,52,'#201626',14);label(c,'POWER',96,593,25,gold)
   rect(c,162,586,411,14,'#624550',7)
   rect(c,162+411*.555,580,411*.21,26,'#2cd293',5)
   const cursor=162+(flight?.power??power())*411
   rect(c,cursor-4,576,8,34,ivory,3)
   if(g.turn>=7&&!flight)banner(c,'3-POINT SHOT',342,gold)
  }
 }
}

const courses=[
 {tee:[320,509],cup:[320,116],rails:[[52,262,170,35],[418,262,170,35]]},
 {tee:[126,493],cup:[465,118],rails:[[52,299,286,32],[419,416,169,38]]},
 {tee:[476,485],cup:[149,115],rails:[[316,296,272,34],[110,178,152,32],[52,297,111,35]]}
]
const teeRadius=12
function reflect(b,normal,sign,pos){
 b[normal]=pos
 const v=normal==='x'?'vx':'vy'
 b[v]=sign*abs(b[v])*.78
}
// Treat an obstacle as a box expanded by the ball radius. Test the nearest
// face each substep so a fast shot can't skip a bumper or travel through it.
export function rail(b,x,y,w,h,r){
 const l=x-r,t=y-r,R=x+w+r,B=y+h+r
 if(b.x<=l||b.x>=R||b.y<=t||b.y>=B)return false
 const d=min(b.x-l,R-b.x,b.y-t,B-b.y)
 if(d===b.x-l)reflect(b,'x',-1,l)
 else if(d===R-b.x)reflect(b,'x',1,R)
 else if(d===b.y-t)reflect(b,'y',-1,t)
 else reflect(b,'y',1,B)
 return true
}
function golf(g){
 let b,angle,length,course,sinking=0,putts,rolling=false
 function start(){
  course=courses[g.turn];putts=0
  b={x:course.tee[0],y:course.tee[1],vx:0,vy:0}
  angle=-PI/2;length=295
 }
 start()
 const move=p=>{
  if(!p||rolling||sinking)return
  angle=atan2(p.y-b.y,p.x-b.x);length=min(625,hypot(p.x-b.x,p.y-b.y))
 }
 const bumper=()=>g.sound(110,.055,55)
 return {
  move,
  up(p){
   if(rolling||sinking)return
   move(p);if(length<8)return
   putts++;b.vx=length*cos(angle)*2.75;b.vy=length*sin(angle)*2.75
   rolling=true;g.sound(270,.06,88)
  },
  info:()=>putts+' / 5',
  tick(dt,dx,dy){
   if(sinking){
    sinking-=dt
    if(sinking<=0){sinking=0;if(!g.finishing)start()}
    return
   }
   if(!rolling){
    angle+=dx*dt*1.53;length=clamp(length-dy*dt*286,12,625);return
   }
   for(let t=dt;t>0;t-=1/360){
    const decay=exp(-2.75*min(t,1/360))
    b.x+=b.vx*(1-decay)/2.75;b.y+=b.vy*(1-decay)/2.75
    b.vx*=decay;b.vy*=decay
    if(b.x<64){reflect(b,'x',1,64);bumper()}
    if(b.x>576){reflect(b,'x',-1,576);bumper()}
    if(b.y<64){reflect(b,'y',1,64);bumper()}
    if(b.y>576){reflect(b,'y',-1,576);bumper()}
    for(const wall of course.rails)if(rail(b,...wall,teeRadius))bumper()
    const speed=hypot(b.vx,b.vy)
    const gap=hypot(b.x-course.cup[0],b.y-course.cup[1])
    if(gap<=18&&speed<=410){
     const points=[0,1000,600,400,200,100][putts]
     g.add(points,(putts===1?'Hole in one!':'In the cup')+'  +'+points)
     sinking=.94;rolling=false;return
    }
    if(speed<5){
     rolling=false
     if(putts>=5){g.add(0,'Out of putts');sinking=.94}
     else g.message('Putt '+(putts+1)+' of 5')
     return
    }
   }
  },
  draw(c){
   rect(c,0,0,640,640,'#1b2833')
   rect(c,23,23,594,594,brass(c,23,617),41);rect(c,26,26,588,588,'#642f25',36)
   for(const v of [44,596])for(const u of [44,596])pin(c,v,u)
   rect(c,48,48,544,544,ink,10)
   rect(c,52,52,536,536,gradient(c,0,52,0,588,'#175343','#348a5a','#1b6e59'))
   for(let j=0;j<7;j++)rect(c,52,52+j*76,536,38,'#d2fe7c12')
   for(let i=0;i<750;i++)rect(c,54+(i*997.83)%529,54+177*(i*i%562)/188,2,2,'#d0ecad24')
   label(c,'B H P',320,423,104,'#ffffff22','bold Georgia')
   const [x,y]=course.cup
   oval(c,x,y+3,20,ivory);oval(c,x,y,19,'#081a20')
   line(c,'#efd9aa',3,x,y,x,y-78)
   rect(c,x+1,y-81,48,32,red,3);label(c,min(g.turn+1,3),x+24,y-65,24)
   if(!rolling&&!sinking){
    const px=b.x+length*cos(angle),py=b.y+length*sin(angle)
    c.save();c.setLineDash([9,12]);line(c,ivory,3,b.x,b.y,px,py);c.restore()
    oval(c,px,py,12,gold);oval(c,px,py,8,'#384632')
    if(length>8){
     const dx=cos(angle),dy=sin(angle)
     line(c,'#311f2f',11,b.x-dx*26+dy*23,b.y-dy*26-dx*23,b.x-dx*26-dy*23,b.y-dy*26+dx*23)
    }
   }
   for(const [X,Y,w,h] of course.rails){
    rect(c,X,Y+6,w,h,'#0b2829',7);rect(c,X,Y,w,h,'#b57739',6)
    rect(c,X+3,Y+2,w-6,h-8,gradient(c,X,Y,X,Y+h,'#ffc186','#8d4131'),4)
    pin(c,X+14,Y+14);pin(c,X+w-14,Y+14)
   }
   if(!sinking||putts===5&&hypot(b.x-x,b.y-y)>19){
    oval(c,b.x+2,b.y+5,13,'#09241caa')
    oval(c,b.x,b.y,teeRadius,'#e1e2e7');oval(c,b.x-3,b.y-3,8,'white')
   }
   banner(c,putts+' / 5 PUTTS',608,ivory,185)
  }
 }
}

const rods=[[88,1],[152,2],[277,4],[418,3]]
function football(g){
 let b,us=0,them=0,ai=0,slide=0,target=0,ready=true,pause=0,rally=0
 const goalHalf=()=>80+clamp(rally-8,0,14)*7
 const pos=(n,i,shift)=>320+(i-(n-1)/2)*478/n+shift*(239/n-23)
 function serve(){
  b={x:320,y:320,vx:0,vy:0}
  ready=true;rally=0
 }
 serve()
 const move=p=>{if(p)target=clamp((p.y-320)/207,-1,1)}
 function score(goal){
  if(goal)us++;else them++
  g.score=us
  g.message(goal?'Goal!':'Blue scores')
  g.sound(goal?525:181,.24,goal?780:94)
  if(us===3||them===3)g.finish(us===3?'Red wins':'Blue wins')
  else pause=.95
 }
 function bounce(){g.sound(144,.058,84)}
 return {
  move,
  down(p){
   move(p)
   if(!ready||pause)return
   b.vx=(us+them)%2?-295:295;b.vy=138*sin(g.time*3)+117*slide
   ready=false;bounce()
  },
  info:()=>us+' – '+them,
  tick(dt,dx,dy){
   if(dy)target=clamp(target+dy*dt*3.8,-1,1)
   slide+=clamp(target-slide,-5*dt,5*dt)
   if(pause){
    pause=max(0,pause-dt)
    if(!pause)serve()
    return
   }
   if(ready||g.finishing)return
   rally+=dt
   const aim=clamp((b.y-320)/210+.185*sin(4.5*g.time),-1,1)
   ai+=clamp(aim-ai,-dt*2,dt*2)
   for(let step=dt;step>0;step-=1/180){
    const u=min(step,1/180)
    b.x+=u*b.vx;b.y+=u*b.vy
    if(b.y<=92){reflect(b,'y',1,92);bounce()}
    if(b.y>=548){reflect(b,'y',-1,548);bounce()}
    if(b.x<=53||b.x>=587){
     if(abs(b.y-320)<goalHalf()){score(b.x>=587);return}
     if(b.x<=53)reflect(b,'x',1,53);else reflect(b,'x',-1,587)
     b.vy+=b.y>320?-61:61;bounce()
    }
    for(const dir of [1,-1])for(const [rod,n] of rods){
     const x=dir===1?rod:640-rod
     if(abs(b.x-x)>24||dir*b.vx>0)continue
     for(let i=0;i<n;i++){
      const y=pos(n,i,dir===1?slide:ai),offset=b.y-y
      if(abs(offset)>28)continue
      b.x=x+dir*25;b.vx=dir*min(526,abs(b.vx)*1.054)
      b.vy=clamp(offset*9+sin(g.time*4)*66+(320-b.y)*.34,-305,305)
      bounce();break
     }
    }
   }
  },
  draw(c){
   rect(c,0,0,640,640,gradient(c,0,0,0,640,'#3b2a2a','#7f4330','#271921'))
   boardGlow(c);rect(c,36,73,568,494,brass(c,36,604),18)
   rect(c,40,77,560,486,'#0b332f',14);rect(c,42,80,556,480,'#21664d',10)
   for(let i=0;i<6;i++)rect(c,42+i*92,80,46,480,'#c5ff990c')
   line(c,'#f9ebca8d',3,320,80,320,560)
   c.strokeStyle='#f9ebca8d';c.lineWidth=3;c.beginPath();c.arc(320,320,81,0,tau);c.stroke()
   for(const dir of [1,-1]){
    const x=dir===1?42:598
    line(c,'#f9ebca8d',3,x,181,x+dir*139,181,x+dir*139,459,x,459)
    const h=goalHalf()
    rect(c,dir===1?8:592,306-h,40,2*h+28,dir===1?red:'#6fbdff',6)
    rect(c,dir===1?12:592,314-h,36,2*h+12,ink,3)
    const col=dir===1?red:'#438bd9'
    for(const [rod,n] of rods){
     const x=dir===1?rod:640-rod
     rect(c,x-7,76,14,486,'#080e2755')
     rect(c,x-5,70,10,500,gradient(c,x-5,0,x+5,0,'#828995','#e9e4e1','#6e6665'))
     for(let i=0;i<n;i++){
      const y=pos(n,i,dir===1?slide:ai)
      rect(c,x-13,y-18,32,42,'#00172370',6)
      rect(c,x-17,y-21,34,42,'#11111e',5);rect(c,x-14,y-19,28,38,col,5)
      rect(c,x+dir*9-2,y-17,4,34,ivory)
      oval(c,x-3,y,10,'#f9c59c');oval(c,x-6,y,9,'#342130')
     }
    }
   }
   oval(c,b.x+3,b.y+5,14,'#0c1c2377');oval(c,b.x,b.y,12,ivory);oval(c,b.x,b.y,5,ink)
   label(c,'RED   '+us,146,38,33,'#ff9790')
   label(c,rally>8?'WIDE GOALS':'FIRST TO 3',320,38,22,gold)
   label(c,them+'   BLUE',494,38,33,'#93cbff')
   if(ready)banner(c,'TAP TO SERVE',248,gold,230)
   label(c,'YOUR GOAL                                      SHOOT  →',320,605,22)
  }
 }
}
function punch(g){
 let at=0,swing=0
 const needle=()=>-cos(g.time*(2.65+g.turn*.72))*.96
 const target=()=>[0,-.27,.35,.35][swing>0?g.turn-1:g.turn]
 return {
  down(){
   if(swing>0)return
   at=needle()
   const amount=round(999*exp(-2.42*abs(at-target())))
   swing=.74
   g.add(amount,amount>860?'Wicked!  +'+amount:'Power  +'+amount)
  },
  tick(dt){swing=max(0,swing-dt)},
  draw(c){
   const q=swing>0?at:needle(),u=target()
   rect(c,0,0,640,640,gradient(c,0,0,0,640,'#1f1623','#61273a','#2f1b2d'))
   boardGlow(c)
   halo(c,320,125,320,'#ff96357c')
   rect(c,35,29,570,246,brass(c,35,605),30);rect(c,42,36,556,232,'#1b1726',22)
   for(const x of [64,576])for(const y of [60,242])pin(c,x,y)
   const arc=(v,r)=>[320+r*sin(v),254-r*cos(v)]
   for(let i=-30;i<=30;i++){
    const t=i/30
    const on=abs(t-u)<.128
    line(c,on?gold:'#f4e7ce',on?8:2,...arc(t,i%5?163:150),...arc(t,182))
   }
   label(c,'★',...arc(u,203),23,gold,'Georgia')
   line(c,red,8,...arc(q,45),...arc(q,188))
   oval(c,320,254,10,'#e2ac5f')
   rect(c,251,201,138,51,'#28192b',11)
   label(c,String(g.score).padStart(4,'0'),320,227,38,mint)
   const t=.74-swing
   const kick=swing>0?sin(PI*t/.74)*cos(9*t)*.73:0
   c.save();c.translate(320,277);c.rotate(kick)
   rect(c,-15,0,30,69,brass(c,-15,15))
   const skin=gradient(c,-91,0,91,0,'#541423','#d52d3c','#f66854','#bd1930','#3d1021')
   oval(c,0,147,86,skin,106);oval(c,0,87,55,skin,66)
   rect(c,-80,132,160,53,'#32192c',10);label(c,'B H P',0,160,35,gold,'bold Georgia')
   for(let i=0;i<5;i++)line(c,ivory,3,-11,44+i*11,11,48+i*11)
   c.restore()
   const glove=swing>0?max(0,1-abs(t-.095)*6):0
   c.save();c.translate(452-glove*104,606-glove*160);c.rotate(-.34)
   rect(c,-48,15,96,130,'#0b1826',20);rect(c,-54,14,108,45,'#f8e4c1',12)
   rect(c,-58,-75,116,110,gradient(c,0,-74,0,43,'#61baf4','#335298','#13214d'),41)
   oval(c,-51,0,26,'#2c4483',32);c.restore()
  }
 }
}

const games={darts,hoops,golf,foosball:football,punch}
const rounds={darts:9,hoops:10,golf:3,punch:3}
const initial={darts:'Aim for the treble',hoops:'Line up the shot',golf:'First tee',foosball:'You’re red',punch:'Watch the needle'}
export function pubRound(id,sound=()=>{}){
 const g={
  time:0,score:0,turn:0,finishing:0,over:false,feedback:initial[id],sound,
  add(amount,msg){
   g.score+=amount;g.turn++
   g.message(msg);sound(amount?620:132,.14,amount?934:82)
   if(g.turn===rounds[id])g.finish('Final score')
  },
  message(msg){g.feedback=msg},
  finish(text){g.result=text;g.finishing=1.12}
 }
 const game=games[id](g)
 let held=false
 return {
  g,
  info(){return game.info?.()||min(g.turn+1,rounds[id])+' / '+rounds[id]},
  down(p){
   if(held||g.finishing||g.over)return
   held=true;game.down?.(p);game.move?.(p)
  },
  move(p){if(!g.finishing&&!g.over)game.move?.(p)},
  up(p){
   if(held&&!g.finishing&&!g.over)game.up?.(p)
   held=false
  },
  cancel(){held=false;game.cancel?.()},
  tick(elapsed,dx=0,dy=0){
   // Match the world's 100 ms stall limit without giving any pub game a
   // longer step than before. Sample controls once and draw once per frame.
   const span=clamp(elapsed,0,.1),steps=span>.05?2:1,dt=span/steps
   for(let i=0;i<steps&&!g.over;i++){
    g.time+=dt
    game.tick(dt,dx,dy)
    if(g.finishing){
     g.finishing=max(0,g.finishing-dt)
     if(!g.finishing)g.over=true
    }
   }
  },
  draw(c){c.save();c.lineCap='round';game.draw(c);c.restore()}
 }
}
const style=`
#pubPlay{
 --side:clamp(268px,28vw,344px);--board:min(760px,100vw - var(--side) - 70px,100dvh - 66px);
 --cream:#fff0d3;--brass:#efbb75;--glass:#1a131ee0;
 padding:10px;background:linear-gradient(148deg,#7e3240,#451e30 35%,#241723 67%,#4b2632);
 color:var(--cream);width:fit-content;max-width:99vw;max-height:99dvh;
 box-shadow:0 0 0 4px #24111b,0 0 0 5px #a16645,0 24px 90px #090710ab,inset 0 0 0 4px #39212b;
 border:1px solid var(--brass);border-radius:24px;user-select:none;-webkit-user-select:none
}
#pubPlay::backdrop{background:#110a15ba;backdrop-filter:blur(7px)}
#pubPlay[open]{display:grid;grid-template-columns:var(--board) var(--side);align-items:stretch}
#pubPlay .p-board{position:relative;isolation:isolate;width:var(--board);height:var(--board);grid-row:1/5;
 border-radius:15px;overflow:hidden;box-shadow:0 0 0 1px #dfb16f80;background:#1a141e}
#pubPlay canvas{display:block;width:100%;height:100%;touch-action:none;cursor:crosshair;outline:none}
#pubPlay .p-title,#pubPlay .p-scores,#pubPlay .p-guide,#pubPlay .p-actions{margin-inline:clamp(14px,2.4vw,30px);margin-right:clamp(7px,1.7vw,20px)}
#pubPlay .p-title{align-self:end}
#pubPlay .p-brand{font:700 .76rem Barlow,sans-serif;letter-spacing:.15em;text-transform:uppercase;color:var(--brass)}
#pubPlay .p-title strong{display:block;font:700 clamp(1.6rem,3.7vw,2.75rem)/1 Georgia,serif;letter-spacing:-.035em;margin-top:.35em}
#pubPlay .p-scores{align-self:center;margin-block:9px}
#pubPlay .p-digits{display:flex;justify-content:space-evenly;padding:14px 0;border-radius:11px;
 background:#190f18;box-shadow:inset 0 1px 5px #120b10;border:1px solid #d1ab7a50}
#pubPlay .p-digits div{flex:1;text-align:center}
#pubPlay .p-digits div+div{border-left:1px solid #eddbbf30}
#pubPlay .p-digits small{display:block;letter-spacing:.13em;font:700 .71rem Barlow,sans-serif;text-transform:uppercase;color:#d4b6a7}
#pubPlay .p-digits b{font:normal clamp(1.15rem,2.8vw,1.7rem) Digits,sans-serif}
#pubPlay .p-digits div:first-child b{color:#80efc7;text-shadow:0 0 15px #3adea36b}
#pubPlay .p-note{font-weight:700;font-size:1.19rem;color:#ffd695;padding-top:12px;text-align:center}
#pubPlay .p-guide{align-self:start;line-height:1.38}
#pubPlay .p-guide div{margin:0 0 .6rem;color:#e6c9b9}
#pubPlay .p-guide strong{display:block}
#pubPlay .p-guide small{display:block;color:#dcb279;margin-top:.62rem;font-size:.9rem}
#pubPlay .p-actions{display:flex;align-self:center;gap:7px}
#pubPlay button{border:1px solid #efd3a346;background:#160f1b66;border-radius:10px;min-height:43px;padding:0 12px}
#pubPlay button:is(:hover,:focus-visible){background:#fddfa624}
#pubPlay .p-actions button{white-space:nowrap;font-size:.94rem;padding:0 9px}
#pubPlay .p-back{flex:auto}
#pubPlay .p-actions .p-hold{color:var(--brass)}
#pubPlay .p-hold[aria-pressed=true]{color:#80efc7}
#pubPlay .p-rest small{color:#edcc93}
@media(max-width:820px),(max-height:540px){#pubPlay .p-actions button{font-size:.82rem;padding:0 7px}}
#pubPlay .p-finish{position:absolute;inset:0;display:grid;place-content:center;text-align:center;background:#100b18c9;backdrop-filter:blur(4px);gap:12px}
#pubPlay .p-finish strong{font:700 clamp(1.4rem,5vw,2.8rem) Georgia,serif;color:var(--brass)}
#pubPlay .p-result{font:normal clamp(3.5rem,12vmin,7.2rem)/.96 Digits,sans-serif;text-shadow:0 0 25px #ffdf764d}
#pubPlay .p-again{background:#ffc766;color:#2c1220;padding:0 25px}
#pubPlay button.p-again:is(:hover,:focus-visible){color:#2c1220;background:#ffe2a1}
@media (max-aspect-ratio:6/5){
 #pubPlay{--board:min(100vw - 34px,100dvh - 292px,680px)}
 #pubPlay[open]{grid-template-columns:minmax(min(300px,92vw),var(--board));gap:10px;padding:12px}
 #pubPlay .p-title,#pubPlay .p-scores,#pubPlay .p-guide,#pubPlay .p-actions{margin:0}
 #pubPlay .p-board{grid-row:3;justify-self:center}
 #pubPlay .p-title{text-align:center}
 #pubPlay .p-title strong{font-size:1.55rem;margin-top:3px}
 #pubPlay .p-digits{padding:5px 0}
 #pubPlay .p-digits b{font-size:1.13rem}
 #pubPlay .p-note{font-size:1rem;padding-top:6px}
 #pubPlay .p-guide{text-align:center;font-size:.95rem}
 #pubPlay .p-guide div{display:none}
 #pubPlay .p-guide small{margin-top:3px;font-size:.8rem}
 #pubPlay .p-actions{justify-self:stretch}
 #pubPlay button{min-height:38px}
}
@media (max-height:540px) and (min-aspect-ratio:6/5){
 #pubPlay{--side:min(46vw,290px);--board:min(100dvh - 40px,100vw - var(--side) - 40px)}
 #pubPlay .p-title strong{font-size:1.4rem;margin-top:4px}
 #pubPlay .p-brand,#pubPlay .p-digits small{font-size:.61rem}
 #pubPlay .p-digits{padding:6px 0}
 #pubPlay .p-digits b{font-size:1.22rem}
 #pubPlay .p-note{font-size:1rem;padding-top:6px}
 #pubPlay .p-guide{font-size:.91rem}
 #pubPlay .p-guide div{display:none}
 #pubPlay button{font-size:.86rem;min-height:36px;padding:0 8px}
}
@media (pointer:coarse),(max-height:350px){#pubPlay .p-guide small{display:none}}
@media (max-height:590px) and (max-aspect-ratio:6/5){
 #pubPlay{--board:min(100vw - 42px,100dvh - 221px)}
 #pubPlay .p-brand,#pubPlay .p-guide small{display:none}
 #pubPlay[open]{gap:6px}
 #pubPlay .p-title strong{font-size:1.2rem}
}
`

const leaders={}
export function pubGames(onResult){
 let leave=null
 function close(){leave?.()}
 function open(id,done){
  if(!Object.hasOwn(games,id))throw new Error('Unknown pub game')
  close()
  const [title,rules,pointerHelp,keysHelp]=names[id]
  const root=document.createElement('dialog')
  root.id='pubPlay';root.setAttribute('aria-label',title+' · Beacon Hill Pub')
  const turnLabel={darts:'Dart',golf:'Putts',hoops:'Shot',punch:'Swing',foosball:'Match'}[id]
  root.innerHTML=`<style>${style}</style>
   <div class="p-board">
    <canvas tabindex="0" width="960" height="960" aria-label="${title}" aria-describedby="pubInstructions"></canvas>
    <div class="p-finish" hidden>
     <strong></strong><div class="p-result"></div><div class="p-best"></div>
     <button class="p-again">Play again</button>
    </div>
    <div class="p-finish p-rest" hidden>
     <strong>Paused</strong><button class="p-again p-return">Resume game</button><small>P to resume · Esc to leave</small>
    </div>
   </div>
   <div class="p-title"><div class="p-brand">★ Beacon Hill Pub ★</div><strong>${title}</strong></div>
   <div class="p-scores">
    <div class="p-digits">
     <div><small>${id==='foosball'?'Red':'Score'}</small><b class="p-points"></b></div>
     <div><small>${turnLabel}</small><b class="p-counter"></b></div>
     <div><small>Best</small><b class="p-record"></b></div>
    </div>
    <div class="p-note" role="status"></div>
   </div>
   <div class="p-guide" id="pubInstructions"><div>${rules}</div><strong>${pointerHelp}</strong><small>${keysHelp}</small></div>
   <div class="p-actions"><button class="p-back" title="Leave game (Esc)">← Back to pub</button><button class="p-hold" aria-pressed="false" title="Pause or resume (P)">Pause</button><button class="p-sound"></button></div>`
  document.body.append(root)
  const get=sel=>root.querySelector(sel)
  const screen=get('canvas'),c=screen.getContext('2d',{alpha:false}),points=get('.p-points')
  const counter=get('.p-counter'),record=get('.p-record'),notice=get('.p-note')
  const finish=get('.p-finish'),again=get('.p-again'),audio=get('.p-sound')
  c.setTransform(1.5,0,0,1.5,0,0)
  const key='boston-drive:pub:'+id
  let best=leaders[id]||0
  try{best=max(best,Number(localStorage.getItem(key))||0)}catch{}
  let ctx,enabled=document.getElementById('audio')?.getAttribute('aria-pressed')==='true'
  const showAudio=()=>{audio.textContent=enabled?'Sound on':'Sound off';audio.setAttribute('aria-pressed',String(enabled))}
  function unlock(){
   if(!enabled)return
   try{
    ctx??=new AudioContext()
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   }catch{enabled=false;showAudio()}
  }
  function sound(from,duration,to){
   if(!enabled||!ctx||ctx.state!=='running')return
   const node=ctx.createOscillator(),volume=ctx.createGain(),now=ctx.currentTime
   node.type='triangle';node.connect(volume);volume.connect(ctx.destination)
   node.frequency.setValueAtTime(from,now);node.frequency.exponentialRampToValueAtTime(to,now+duration)
   volume.gain.setValueAtTime(.12,now);volume.gain.exponentialRampToValueAtTime(.0002,now+duration)
   node.start();node.stop(now+duration)
  }
  showAudio()
  audio.onclick=()=>{enabled=!enabled;unlock();showAudio();sound(430,.1,650);screen.focus()}
  let game,frame,last,pid=null
  const overlay=get('.p-rest'),hold=get('.p-hold'),resume=get('.p-return')
  function setPaused(on){
   if(!game||game.g.over||on===!overlay.hidden)return
   cancelAnimationFrame(frame)
   cancel()
   overlay.hidden=!on
   hold.textContent=on?'Resume':'Pause'
   hold.setAttribute('aria-pressed',String(on))
   if(on)resume.focus({preventScroll:true})
   else{screen.focus({preventScroll:true});last=performance.now();frame=requestAnimationFrame(tick)}
  }
  function lostFocus(){setPaused(true)}
  hold.onclick=()=>setPaused(overlay.hidden)
  resume.onclick=()=>setPaused(false)
  const held=new Set()
  function cancel(){
   held.clear();pid=null;game?.cancel()
  }
  const put=(node,value)=>{if(node.textContent!==String(value))node.textContent=value}
  function tick(now){
   const dt=(now-last)/1000;last=now
   const axis=(plus,minus)=>Number(held.has(plus))-Number(held.has(minus))
   game.tick(dt,axis('ArrowRight','ArrowLeft'),axis('ArrowDown','ArrowUp'))
   game.draw(c)
   const g=game.g
   put(points,g.score);put(counter,game.info());put(notice,g.feedback);put(record,max(best,g.score))
   if(g.score>best){
    leaders[id]=best=g.score
    try{localStorage.setItem(key,String(best))}catch{}
   }
   if(g.over){
    put(get('.p-finish strong'),g.result);put(get('.p-result'),id==='foosball'?game.info():g.score)
    put(get('.p-best'),'Personal best  ·  '+best)
    onResult?.(id,g.score)
    finish.hidden=false;hold.hidden=true;again.focus({preventScroll:true});cancel()
    return
   }
   frame=requestAnimationFrame(tick)
  }
  function start(){
   cancel();finish.hidden=true;hold.hidden=false;game=pubRound(id,sound)
   screen.focus({preventScroll:true});last=performance.now();tick(last)
  }
  function point(e){
   const bounds=screen.getBoundingClientRect()
   return {x:clamp((e.clientX-bounds.left)*640/bounds.width,0,640),y:clamp((e.clientY-bounds.top)*640/bounds.height,0,640)}
  }
  screen.onpointerdown=e=>{
   if(pid!=null||e.button!==0||game.g.over)return
   e.preventDefault();screen.focus({preventScroll:true});unlock()
   pid=e.pointerId;screen.setPointerCapture(pid);game.down(point(e))
  }
  screen.onpointermove=e=>{
   if(pid===e.pointerId||pid==null&&e.pointerType==='mouse'&&id!=='foosball')game.move(point(e))
  }
  screen.onpointerup=e=>{if(pid===e.pointerId){game.up(point(e));pid=null}}
  screen.onpointercancel=screen.onlostpointercapture=e=>{if(pid===e.pointerId)cancel()}
  screen.oncontextmenu=e=>e.preventDefault()
  function keyboard(e){
   if(e.altKey||e.ctrlKey||e.metaKey)return
   const down=e.type==='keydown'
   if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(down&&!e.repeat)close();return}
   if(e.code==='KeyP'){
    e.preventDefault();e.stopImmediatePropagation()
    if(down&&!e.repeat)setPaused(overlay.hidden)
    return
   }
   if(!overlay.hidden)return
   if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space'].includes(e.code))return
   if(e.target.tagName==='BUTTON'&&e.code==='Space'&&!held.has('Space'))return
   e.preventDefault();e.stopImmediatePropagation()
   if(game.g.over||e.repeat||pid!=null)return
   if(down){held.add(e.code);unlock();if(e.code==='Space')game.down()}
   else{held.delete(e.code);if(e.code==='Space')game.up()}
  }
  again.onclick=start;get('.p-back').onclick=close
  root.oncancel=e=>{e.preventDefault();close()}
  root.onclose=()=>{if(leave===exit)close()}
  function exit(){
   leave=null
   cancelAnimationFrame(frame)
   window.removeEventListener('keydown',keyboard,true)
   window.removeEventListener('keyup',keyboard,true)
   window.removeEventListener('blur',lostFocus)
   ctx?.close().catch(()=>{})
   if(root.open)root.close()
   screen.width=0;root.remove();done?.()
  }
  leave=exit
  window.addEventListener('keydown',keyboard,true)
  window.addEventListener('keyup',keyboard,true)
  window.addEventListener('blur',lostFocus)
  root.showModal();start()
 }
 return {open,close}
}

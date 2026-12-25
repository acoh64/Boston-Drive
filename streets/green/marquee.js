import {ink,rect} from '../../panels.js'
import {windowUnit} from '../../shops/elevations.js'
import {dice} from '../../architectural.js'

const oxblood=0x7b2831,cream=0xe5d3b3,slate=0x202635,blue=0x35defd,pink=0xff405a
const {cos,sin,PI}=Math

// Period chaser strips, an octagonal ticket window and a two-sided blade
// on the independent cinema. All bills, posters and lettering are drawn here.
export function marquee(kit){
 const {B,art,trim,shop,frame,light,shell,face}=kit
 const q=shop('Coolidge Corner Theatre'),f=frame(q),d=trim.frame(q.x,q.z,q.u,q.v,q.datum)
 const y=17.08
 shell(59615,y,11.18,0xb49e86,i=>i===17||i===18?null:i===15?4.39:-1.3)
 const wall=face(59615,15,16,y)
 const w=wall.w
 for(const [a,r,h,v,c] of [[4.29,.18,.29,.52,cream],[4.68,.08,.16,.33,0xb69b76],[10.62,.04,.31,.31,cream],[11,.14,.24,.55,cream]]){
  wall.f.block(0,a,r,w,h,v,c,5)
 }
 for(let i=0;i<6;i++){
  const x=-w*.5+1.75+3.25*i
  windowUnit(wall.t,x,5.63,.023,2.34,3.31,cream,{sashes:3,frame:0x3e3530,headers:true})
  wall.t.panel(x,9.35,.026,1.6,.49,0xd4c3a3,5)
 }
 wall.f.block(0,.014,-6.07,w,4.485,.162,slate)
 const W=q.width+.22
 f.block(0,3.21,-.084,W,9.81,.34,0xae6652,2)
 // Continue the theater wall beside the vestibule with two poster cases.
 const side=face(59615,17,19,y)
 side.f.block(0,4.35,-.369,side.w+.081,6.83,.738,0xb49e86,2)
 side.f.block(0,10.61,.018,side.w+.27,.295,.32,cream,5)
 side.f.block(0,11,.103,side.w+.38,.245,.47,cream,5)
 side.f.block(0,.03,.145,side.w+.12,4.391,.369,0xb28863,5)
 side.f.block(0,.173,.32,side.w-.22,3.75,.244,slate)
 side.f.block(0,4.254,.32,side.w+.26,.292,.641,cream)
 for(let i=0;i<3;i++)windowUnit(side.t,(i-1)*2.337,5.65,.046,1.631,3.266,cream,{sashes:2,frame:slate})
 for(const sign of [-1,1]){
  const x=sign*(W*.5-.27)
  f.block(x,.02,.23,.66,12.36,.53,cream,5)
  f.block(x,11.96,.44,.87,.64,.44,cream)
  d.block(x,.13,.48,.49,3.05,.16,slate)
  for(let j=0;j<4;j++)d.block(x+sign*(j*.102-.153),.26,.584,.037,2.79,.062,0xc7af83)
  for(let j=0;j<3;j++)d.block(x+sign*(j*.102-.102),6.2,.547,.045,5.48,.083,0xaa8663)
 }
 for(let j=0;j<3;j++){
  const w=W-1.3-j*1.45
  f.block(0,11.99+j*.641,.056,w,.73,.925,cream,5)
  f.block(0,12.57+j*.64,.061,w+.16,.128,1.062,0xddbd84)
 }
 for(let j=0;j<5;j++)windowUnit(d,(j-2)*1.297,6.71,.125,1.016,3.82,cream,{frame:slate,headers:false})
 // Fold the two letterboards back towards the wall so the program can
 // be read from both approaches, not just the opposite pavement.
 const program=art.plate('Letterboard',716,214,(c,w,h)=>{
  rect(c,0,0,w,h,'#fff5d2')
  for(let i=0;i<4;i++)rect(c,0,5+i*51.1,w,2,'#a78a645e')
  for(const [i,line] of ['THE LAST TRAIN TO LECHMERE','RIVER LIGHTS    IN 70MM','SAT   •   A NIGHT AT THE RAT','THE COOLIDGE   /   MIDNITE'].entries())
   ink(c,line,w/2,32+i*50,41,w-26,'#211e25','900')
 })
 const title=art.plate('Cinema',705,89,(c,w,h)=>{
  rect(c,0,0,w,h,'#4b1525')
  c.shadowColor='#ff0231';c.shadowBlur=8
  ink(c,'C O O L I D G E',w/2,h*.52,75,w-55,'#ff9b81','900')
 })
 const ends=[[-4.18,.11],[-2.92,3.545],[2.92,3.545],[4.18,.11]]
 for(let i=0;i<3;i++){
  const p=ends[i],r=ends[i+1],L=Math.hypot(r[0]-p[0],r[1]-p[1])
  const coords=(k,y)=>f.p(p[0]*(1-k)+r[0]*k,y,p[1]*(1-k)+r[1]*k)
  const strip=(base,h,tag,c)=>B.poly([coords(0,base),coords(1,base),coords(1,base+h),coords(0,base+h)],c,tag)
  const print=(label,a,b)=>label.face([coords(.024,a),coords(.976,a),coords(.976,b),coords(.024,b)])
  for(const [a,b,t,c] of [[3.15,.095,32,blue],[3.245,.157,0,oxblood],[3.402,.054,16,pink],[3.456,.058,0,slate],[5.14,.084,0,slate],[5.224,.06,16,blue],[5.284,.089,0,oxblood],[5.913,.059,16,pink],[5.972,.112,0,slate],[6.084,.057,16,blue]])strip(a,b,t,c)
  print(program,3.513,5.145)
  print(title,5.367,5.91)
  for(const [a,b] of [[3.45,5.2],[5.36,5.913]])for(const t of [0,.976]){
   B.poly([coords(t,a),coords(t+.024,a),coords(t+.024,b),coords(t,b)],0xa43036)
  }
  for(let j=.11;j<L;j+=.196){
   const k=j/L
   d.block(p[0]*(1-k)+r[0]*k,3.279,p[1]*(1-k)+r[1]*k,.086,.082,.083,0xffd887,16)
  }
  for(const h of [3.15,6.14])B.poly([coords(0,h),coords(1,h),f.p(0,h,0)],h<4?0xe6c88c:slate)
 }
 for(let x=-2.85;x<=2.9;x+=.36)for(let z=.59;z<3.32;z+=.47){
  d.block(x,3.078,z,.085,.072,.085,0xffe3a9,16)
 }
 for(const side of [-1,1]){
  light(f,side*2.18,3.06,2.4,1.78,0xffcd92)
  d.beam([3.06*side,8.29,.24],[2.83*side,6.13,3.21],.024,slate)
 }
 const sign=art.plate('Vertical neon',173,960,(c,w,h)=>{
  rect(c,0,0,w,h,'#701f30')
  for(let j=0;j<2;j++){
   const x=9+j*(w-18)
   rect(c,x-3,0,6,h,'#fe1845')
   rect(c,x-1,0,2,h,'#ffc3ca')
  }
  c.shadowColor='#ff0039';c.shadowBlur=13
  c.font='900 112px Arial';c.textBaseline='middle';c.textAlign='center';c.lineJoin='round'
  for(let i=0;i<8;i++){
   const str='COOLIDGE'[i],y=58+i*118.6
   c.lineWidth=6;c.strokeStyle='#ff093c';c.strokeText(str,w/2,y,140)
   c.lineWidth=3;c.strokeStyle='#ffced5';c.strokeText(str,w/2,y,140)
   c.fillStyle='#fff3ed';c.fillText(str,w/2,y,140)
  }
 })
 f.block(0,6.12,1.391,1.075,7.041,1.975,oxblood)
 for(const s of [-1,1]){
  const pt=(a,y)=>f.p(s*.551,y,1.391-s*a*.936)
  sign.face([pt(-1,6.19),pt(1,6.19),pt(1,13.038),pt(-1,13.038)])
  f.block(s*.525,6.144,2.414,.064,7.038,.076,pink,16)
  f.block(s*.518,13.088,1.395,.122,.137,2.13,blue,16)
  for(let j=0;j<3;j++){
   const x=(.67+j*.414)*s,z=1.231-j*.189,h=5.672-j*.959
   f.block(x,6.121,z,.393,h,.322,0xeea4b0)
   d.block(x+s*.174,6.126,z+.17,.053,h,.067,pink,16)
   d.block(x,6.11+h,z+.156,.386,.055,.083,pink,16)
  }
 }
 sign(f,0,6.171,2.399,1.034,6.917)
 // A fluted, stepped Art Deco crown with electric-blue edge tubes.
 f.block(0,13.125,1.457,1.393,.161,2.221,0x3282d2,16)
 for(let j=-2;j<=2;j++){
  const X=j*.763,Y=17.49-Math.abs(j)*.91,A=j*.187,z=2.091-Math.abs(j)*.271
  const point=(p,h)=>f.p(p,h,z)
  const edge=(p,h)=>f.p(p,h,z-.294)
  const l=X-.368,r=X+.368
  B.poly([point(A-.104,13.2),point(A+.104,13.2),point(r,Y),point(l,Y)],j%2?0x672f45:0x273958)
  B.poly([point(r,Y),edge(r,Y),edge(l,Y),point(l,Y)],0x3598ef,16)
  B.poly([point(A-.105,13.18),point(l,Y),edge(l,Y),edge(A-.105,13.18)],0x482d36)
  for(const s of [-1,1]){
   const a=A+s*.111,b=X+s*.366,neon=(x,h)=>f.p(x,h,z+.025)
   B.poly([neon(a-.033,13.19),neon(a+.033,13.19),neon(b+.033,Y),neon(b-.033,Y)],0x367aff,16)
  }
 }
 // Glazed box office, scalloped brass trim and printed features.
 const ticket=art.plate('Box office',275,61,(c,w,h)=>{
  rect(c,0,0,w,h,'#7d2134');ink(c,'T I C K E T S',w/2,h/2,38,w-23,'#fff0b6')
 })
 const booth=-2.51
 for(const [radius,y,h,col] of [[.73,.01,.79,oxblood],[.79,.8,.09,0xd4ae6d],[.69,.9,1.31,0xeceaca],[.78,2.228,.409,oxblood],[.806,2.641,.083,0xdfb177]]){
  f.lathe(booth,.475,[[radius,y],[radius,y+h],[0,y+h]],col,10,y===.9?11:0)
 }
 for(let i=-2;i<3;i++)d.block(booth+sin(i*PI/5)*.698,.881,.475+cos(i*PI/5)*.698,.053,1.36,.057,0xc3ab74)
 ticket(f,booth,2.253,1.27,1.2,.31)
 f.block(0,2.811,.31,7.62,.44,.16,slate)
 for(let i=0;i<2;i++){
  const poster=art.plate('Midnight'+i,182,282,(c,w,h)=>{
   rect(c,0,0,w,h,i?'#223e58':'#a73538')
   for(let j=0;j<11;j++){
    c.beginPath();c.arc(w/2,153,85-j*7,.82,5.47);c.strokeStyle=i?'#fcaa54':'#f2d7a0';c.lineWidth=2.8;c.stroke()
   }
   rect(c,0,h-35,w,35,'#151921')
   ink(c,i?'RIVER LIGHTS':'LAST TRAIN',w/2,35,31,w-8,'#fff9d9','900')
   ink(c,i?'ON 70 MM':'AFTER MIDNITE',w/2,h-16,15,w-20,'#fff2b2')
  })
  const a=2.29+i*.884
  f.block(a,.47,.407,.89,1.52,.147,slate)
  poster(f,a,.532,.486,.791,1.372)
  for(const X of [-2.681,.945]){
   side.f.block(X+i*1.706,.583,.465,1.661,2.616,.214,0x71523a)
   poster(side.f,X+i*1.706,.685,.577,1.493,2.382)
   side.t.block(X+i*1.706,3.091,.631,1.448,.053,.088,0xffe4b6,16)
  }
  d.block(a,1.963,.496,.801,.041,.058,0xffedbb,16)
 }
}

export function booksmith(kit){
 const {art,shop,frame,trim,light}=kit
 const q=shop('Brookline Booksmith'),f=frame(q),d=trim.frame(q.x,q.z,q.u,q.v,q.datum)
 const rand=dice(12528)
 const w=q.width
 f.block(0,4.25,.194,w,.42,.84,0xdacdb0,5)
 f.block(0,4.66,.223,w,.13,.95,0x72634e)
 for(const [i,title] of ['AUTHOR EVENTS','CARDS & GIFTS','NEW ARRIVALS','KIDS BOOKS','BARGAIN BOOKS','USED BOOKS'].entries()){
  const s=art.plate(title,273,51,(c,w,h)=>{
   rect(c,0,0,w,h,'#252b32')
   ink(c,title,w/2,h/2,32,w*.955,'#fff7d2','bold 32px Georgia')
  })
  const x=(i-2.5)*3.293
  s(f,x,2.891,.291,3.16,.389)
 }
 const sign=art.plate('Book door',376,72,(c,w,h)=>{
  rect(c,0,0,w,h,'#252628')
  ink(c,'booksmith',w/2,h/2,64,w-27,'#fff7dc','900')
 })
 sign(f,-.602,2.54,.364,2.81,.407)
 const covers=art.plate('Book covers',687,329,(c,w,h)=>{
  rect(c,0,0,w,h,'#262324')
  for(let i=0;i<3;i++)for(let j=0;j<10;j++){
   const color=['#aa4736','#3e7477','#d4b9a2','#42494f','#7395a4','#cdb247','#26756a','#a57558'][Math.floor(rand()*8)]
   const x=7+68.3*j,y=7+i*109
   rect(c,x,y,57,88,color)
   rect(c,x+8,y+11,40,8,'#faedd6')
   rect(c,x+19,y+24,18,4,'#f0e5bb')
   rect(c,x+4+rand()*22,y+43,22,31,'#22212b4d')
   rect(c,x-7,y+89,69,7,'#715434')
  }
 })
 for(const x of [-8.109,-4.157,2.86,7.222])covers(f,x,.366,-.093,3.704,1.426)
 for(const x of [-8,7.168]){
  const z=1.015
  d.block(x,.881,z,2.331,.082,.754,0x3f6483)
  for(const s of [-1,1]){
   d.beam([x+s*.986,.04,z-.229],[x-s*.986,.867,z-.229],.029,0x39393c)
   d.beam([x+s*.986,.04,z+.229],[x-s*.986,.867,z+.229],.029,0x39393c)
   d.block(x,.955,z+s*.384,2.3,.136,.062,0x354b65)
   for(let i=0;i<39;i++){
    const c=[0xeccf76,0xa5462e,0xd49c75,0x334542,0x8398a7,0xc0b098,0x663835][Math.floor(rand()*7)]
    d.block(x+(i-19)*.055,.94,z+.146*s,.05,.174+rand()*.141,.231,c)
   }
  }
 }
 for(const x of [-4.83,4.43]){
  const blue=0x315e85
  for(const X of [x-1.041,x+1.041]){
   d.block(X,.44,.956,.454,.056,.468,blue)
   d.block(X,.767,.727,.479,.169,.044,blue)
   for(const s of [-1,1]){
    d.beam([X+s*.188,.05,.754],[X+s*.188,.488,1.175],.022,blue)
    d.beam([X+s*.188,.05,1.16],[X+s*.188,.858,.725],.022,blue)
   }
  }
  d.block(x,.787,1.011,.901,.063,.63,blue)
  for(const s of [-1,1])d.beam([x+s*.377,.049,1.009],[x-s*.373,.801,1.019],.037,blue)
 }
 for(const x of [-6.1,4.72])light(f,x,3.23,.752,.68)
}

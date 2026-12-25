// Small, curved pieces in the bowl and the tips of the chopsticks share
// these shapes. Culinary dimensions below are in millimetres.
import {dice} from '../../architectural.js'
const {sin,cos,sqrt,abs,PI,pow}=Math
const TAU=2*PI

export function wok(B,seed,raw=false){
 const rand=dice(seed),pick=colors=>colors[Math.floor(rand()*colors.length)]
 let map
 function pose(x,y,z,turn,pitch,roll,scale){
  const a=cos(turn),b=sin(turn),c=cos(pitch),d=sin(pitch),e=sin(roll),f=cos(roll),s=.001*scale
  map=(X,Y,Z)=>{
   const u=X*f-Y*e,v=X*e+Y*f,k=v*d+Z*c
   return [x+s*(u*a+k*b),y+s*(v*c-Z*d),z+s*(-u*b+k*a)]
  }
 }
 function sheet(fn,n,m,c,finish=1,rough=0){
  let A
  for(let i=0;i<=n;i++){
   const q=[]
   for(let j=0;j<=m;j++)q.push(map(...fn(i/n,j/m,i,j)))
   if(A)for(let j=0;j<m;j++){
    const tone=typeof c==='function'?c(i,j):c
    B.poly([A[j],q[j],q[j+1],A[j+1]],tone,finish,null,1-rough*rand())
   }
   A=q
  }
 }
 function oval(x,y,z,a,b,k,c,m=7,l=4){
  sheet((u,v)=>[x+a*cos(v*TAU)*sin(u*PI),y-b*cos(u*PI),z+k*sin(v*TAU)*sin(u*PI)],l,m,c,1,.105)
 }
 function curve(fn,n,m,c,rough=.069){
  // Parallel cross sections around a curved centreline in the XZ plane.
  sheet((u,v)=>{
   const [x,y,z,R,H=R]=fn(u),[a,,b]=fn(u+.001),l=Math.hypot(b-z,a-x)||1
   const p=R*cos(v*TAU)/l
   return [x+(b-z)*p,y+sin(v*TAU)*H,z-(a-x)*p]
  },n,m,c,1,rough)
 }
 function pebble(x,y,z,w,h,d,c,n=8){
  const a=rand()*9
  sheet((u,v)=>{
   const q=v*TAU,k=sin(PI*u)*(1+.119*cos(q*4+a+u*9)+.126*sin(q*3+a-u*6))
   return [x+w*cos(q)*k,y-h*cos(PI*u),z+d*sin(q)*k]
  },5,n,c,1,.134)
 }
 function slice(w,h,d,c,C,e=.36){
  const sp=x=>Math.sign(x)*pow(abs(x),e)
  sheet((u,v)=>{
   const l=PI*u,k=sp(sin(l)),q=TAU*v
   return [w*sp(cos(q))*k,-h*sp(cos(l)),d*sp(sin(q))*k]
  },6,12,(i,j)=>i===6||i===1?C:i===5?0xf5b657:c,1,.156)
 }
 function root(){
  // Nine fan-shaped holes and a round core. Build the pierced flesh
  // between the two rings around each opening, then line the cut edges.
  const n=9,m=12
  const point=(t,d,y)=>map(cos(t)*d,y,sin(t)*d)
  for(let j=0;j<n;j++){
   const a=j*TAU/n,q=PI/n
   const rim=(i,h)=>{
    const t=i*TAU/m,c=cos(t),s=sin(t),l=Math.max(abs(c),abs(s))
    const outer=point(a+s*q/l,12+c*8.7/l,h)
    const hole=point(a+.183*s*(1+.27*c),11.82+5.324*c,h)
    return [outer,hole]
   }
   const cap=(j,k,y,c)=>{
    const [p,A]=rim(j,y),[r,C]=rim(k,y)
    B.poly([p,r,C,A],c,1,null,[.798,.939,.991,.931])
   }
   for(let i=0;i<m;i++){
    cap(i,i+1,2.91,raw?0xffe5af:0xf2bc6d);cap(i,i+1,-2.91,raw?0xe4cc9c:0xd48a44)
    for(const k of [0,1]){
     if(!k&&abs(cos((i+.5)*TAU/m))<.7)continue
     B.poly([rim(i,2.91)[k],rim(i+1,2.91)[k],rim(i+1,-2.91)[k],rim(i,-2.91)[k]],k?0xbf7238:0xd98b39)
    }
   }
  }
 }
 function leaf(x,y,z,size=1,green=true){
  const turn=rand()*3,a=rand()*3
  sheet((u,v)=>{
   const w=sin(u*PI)**.642*(v-.5)*(19+1.81*cos(u*PI*8))
   const k=49*(u-.45)+sin(w*.3)*u
   return [x+size*k,y+size*(abs(w)*.342+5*sin(u*3.964+turn)+1.72*sin(w*a+u*3)),z+size*w]
  },9,5,(j,i)=>green?(j<4?(raw?0xc5e691:0xbbc553):i===2?0x88a230:j===9?0x234916:(raw?0x35923a:0x3f7414)):(raw?(j<4?0xfff4bb:0xc5d879):(j<4?0xf9d696:0xdb9e54)),1,.219)
 }
 function folded(c,C,wide=false){
  const a=rand()*12,w=wide?12:7.2
  sheet((u,v)=>{
   const t=u*PI*3.817
   return [(u-.47)*48+3*cos(t+v*2.11)+2.51*sin(t*4),5*sin(t+a)+2.81*sin(t*2.2+v*4.13)+2.1*sin(v*11+a),
    w*(2*v-1)*(1+.21*cos(t*4+v))+5*sin(t*.814+v)]
  },16,5,(i,j)=>j===0||j===4&&i%4===0?C:c,1,.23)
 }
 function noodles(k){
  const broad=k==='wide',slim=k==='seaweed'
  const c=slim?0x365320:broad?(raw?0xcdb9a2:0xce8036):k==='glass'?(raw?0xe5ded0:0xdfa95d):0xf4b44c
  for(let j=0;j<(broad?2:5);j++){
   const a=rand()*8
   curve(u=>[60*(u-.5),2.46*sin(7*u+a)+j*1.12,4*sin(u*14.17+a)+j*2.16-6,
    broad?5.69:slim?2.44:1.56,broad?.89:1.41],16,broad?6:4,c)
  }
 }
 function tofu(c,C){
  slice(14,8,11,c,C,.28)
  for(let i=0;i<21;i++){
   const x=rand()*21-10,z=rand()*17-8
   B.poly([map(x,8.08,z),map(x+1.6,8.04,z-.3),map(x+1,8.08,z+1.3)],c)
  }
 }
 function round(k){
  const lobster=k==='lobster',quail=k==='quail'
  sheet((u,v)=>{
   const q=TAU*v,R=sin(u*PI)*(1+(quail?.071*cos(PI*u):.043*sin(4*q+u*3)))
   return [R*(quail?16:14)*cos(q),-12*cos(PI*u),R*(quail?10:13)*sin(q)]
  },8,12,(i,j)=>lobster&&(i+j)%7<2?0xdb591e:quail?0xf5dca7:0xe5bb85,1,.089)
 }
 function beef(k){
  const c=raw?(k==='beef'?0xa22d34:0xcf6460):k==='beef'?0x893413:0xa75124
  const a=rand()*6
  sheet((u,v)=>{
   const q=v*4+u*4.58+a,t=u*PI*2.16+a
   const x=(u-.5)*39.7
   const w=10.2*(.964+.217*cos(5*u+v)+.163*sin(q*5))
   return [x+4*cos(t-7*v)+1.434*sin(q*3),sin(q)*6+sin(3*q+3.7*u)+3.48*sin(t),
    w*cos(q)+.19*cos(14*q)+6.136*sin(u*8.94)]
  },12,9,(i,j)=>j===0||j===8&&i%4!==0?(raw?0xffdcc4:0xd98c52):j===3?(raw?0xf3a093:0xb95f2b):c,1,.321)
 }
 function chilli(red=true){
  const c=red?pick([0xbb1905,0xb31203,0xc22e05,0x891400,0xc8220a]):0x608321
  curve(u=>[35*(u-.5),2.11*sin(u*4),7*cos(u*3.1),u<=0?2.358:4.84*(1-u**2.18)+.381],8,7,(i,j)=>j===4?0x781707:c)
  curve(u=>[-17.7-u*8,u*2.84,6.68+u*3,2.11-u],3,4,0x655013)
 }
 function herb(){
  for(let i=0;i<4;i++){
   const a=i*1.43,u=sin(a),v=cos(a),x=14*u,z=14*v
   curve(t=>[t*x,t*3,t*z,.56],3,4,0x9ca32b)
   for(let j=-1;j<=1;j++){
    const U=sin(a+j*.713),V=cos(a+j*.713)
    sheet((s,t)=>[x+10*U*s+(t-.5)*V*10*sin(PI*s),
     3+3.9*sin(2.45*s+t)-.65*cos(s*14),z+10*V*s-(t-.5)*U*10*sin(PI*s)],
    5,3,(k,l)=>l===1?0xa8b526:k%2?0x549517:0x3d8813,1,.126)
   }
  }
 }
 function food(k,x,y,z,t=0,p=0,b=0,size=1){
  pose(x,y,z,t,p,b,size)
  switch(k){
   case 'lotus':root();break
   case 'bok':case 'cabbage':leaf(0,0,0,1,k==='bok');leaf(-4,4,6,.93,k==='bok');break
   case 'enoki':
    for(let i=-3;i<4;i++){
     curve(u=>[-22+u*47,2.1*sin(u*6+i),i*(1+u*2.3),1.619],6,5,0xfada97)
     oval(24,2*sin(i+6),3.27*i,3.2,3.4,3.28,0xffdfa5,6,3)
    }
    break
   case 'ear':folded(0x3b1c12,0x51200d,true);folded(0x371411,0x65280e);break
   case 'stick':folded(0xd7a057,0xf6c47d,true);break
   case 'oyster':folded(0xc89361,0x71401f,true);break
   case 'glass':case 'wide':case 'seaweed':case 'noodles':noodles(k);break
   case 'celtuce':slice(21,4,10,0x458a34,0xb1c447);break
   case 'bamboo':slice(22,4.5,10,0xe1a346,0xf9c77e);break
   case 'potato':slice(19,3.6,16,0xcb762d,0xe6a035,.84);break
   case 'frozen':tofu(0xca8934,0xf2bd60);break
   case 'cauli':
    for(let i=0;i<7;i++){
     const x=7*cos(5*i),z=8*sin(5*i),y=6+sin(i)
     curve(u=>[x*u,y*u-3,z*u,2.86],3,4,0xe1ab59)
     pebble(x,y,z,6,5,6,i%2?0xffd585:0xf5be69,6)
    }
    break
   case 'beef':case 'lamb':beef(k);break
   case 'shrimp':
    curve(u=>[cos(u*4.74)*14,3*u,sin(u*4.74)*13,7.8*(1.09-u*u)],16,9,
     (i,j)=>i%3||j===0?i>10?0xf5742d:0xf79849:0xffdebc)
    pebble(.4,4,-14,6,1.9,4,0xea4d19);break
   case 'fishcake':tofu(0xbd5a26,0xd29863);break
   case 'crab':
    curve(u=>[34*(u-.5),1,0,u===0||u>=1?.021:7],8,9,(i,j)=>j>1&&j<6&&i!==1&&i!==8?0xf23e17:0xf8ddbb)
    break
   case 'spam':slice(16,5,11,0xb35033,0xdc7a4b);break
   case 'pork':curve(u=>[cos(PI*u)*13,3*sin(6*u),sin(PI*u)*8,6.49+sin(19*u)],12,8,0xc57740);break
   case 'sausage':oval(0,0,0,17,8,8,0xac3019,11,7);break
   case 'quail':case 'fishball':case 'lobster':round(k);break
   case 'scallop':slice(11,8,11,0xd07d3b,0xf8cc85,.69);break
   case 'fish':pebble(0,0,0,21,7,12,0xeeb675);break
   case 'gizzard':pebble(0,0,0,19,7,10,0x873c21);break
   case 'tripe':
    folded(0xc68d56,0x9b532c,true)
    for(let j=-5;j<=5;j++)curve(u=>[4.12*j,3+4*cos(j+u*4),20*(u-.5),1.53],5,4,0xebbd8a)
    break
   case 'aorta':folded(0xe7be87,0xf4d6a1);break
   case 'feet':
    for(let i=-1;i<=1;i++)curve(u=>[34*u-19,2.05*sin(8*u),i*9*u,5.4-3.8*u],6,5,0xc57138)
    break
   case 'blood':slice(13,7,12,0x501215,0x741f18);break
   case 'chilli':chilli();break
   case 'cilantro':herb();break
   case 'peanut':oval(0,0,0,6.7,4.2,4.3,0xda742b,6,4);break
   case 'sesame':oval(0,0,0,2.24,.882,1.19,0xffe09c,5,3);break
   case 'rice':oval(0,0,0,3.91,1.644,1.657,0xffefc4,6,3);break
   case 'scallion':
    sheet((u,v)=>[7*cos(TAU*u),v*6,6*sin(TAU*u)],8,1,0x507719)
    sheet((u,v)=>[(7-2*v)*cos(TAU*u),6,(6-2*v)*sin(TAU*u)],8,1,0xbacf47)
    break
   default:throw Error('Unknown ingredient '+k)
  }
 }
 return food
}

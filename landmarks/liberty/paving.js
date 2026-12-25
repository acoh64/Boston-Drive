import {ink,rect} from '../../panels.js'
import {shrub} from '../../publicWorks.js'
const {PI,cos,sin,hypot,max,ceil}=Math
const kerb=0xc5bfb5,stone=0x8b8989,sod=0x7f5941,grit=0xb4b2ac,walk=0x87817f

// Keep the cobbles, expansion seams and high edges independent so the
// dropped crossings can follow the real fall of the drive to Charles St.
export function border(S,l,h=.124,r=.15,close=false){
 for(let i=1;i<(close?l.length+1:l.length);i++){
  const [x,z]=l[i-1],[a,b]=l[i%l.length]
  const n=ceil(hypot(a-x,b-z)/1.62)
  for(let j=0;j<n;j++){
   const p=j/n,q=(j+1)/n
   S.line(x+(a-x)*p,z+(b-z)*p,x+(a-x)*q,z+(b-z)*q,r,h+.061,-.045,kerb,4)
  }
 }
}
function arc(x,z,r,start,end,n){
 return Array.from({length:n+1},(_,i)=>{
  const a=(start+(end-start)*i/n)*PI/180
  return [x+r*cos(a),z+r*sin(a)]
 })
}
function forecourt({S}){
 const edge=[[13.73,1.038],[14.009,-14.94],...arc(19.8,-14.94,5.78,180,222,7),[18.167,-21.812]]
 const side=[[22.117,-25.024],...arc(27.73,-20.527,7.19,221,268,8),[32.957,-27.697],...arc(32.59,-32.87,5.187,86,33,7)]
 const begin=[[9.63,1.068],...edge,...side,[40.75,-35.992],[40.209,-44.892],[16.791,-45.28],[6.72,-24]]
 // Leave the ramp flush where bell carts cross the loop.
 S.surface(begin,walk,180,.058,1)
 border(S,edge,.07)
 border(S,side,.07)
 S.path(18.167,-21.812,14.444,-25.901,.079,kerb,4,.062)
 S.path(22.117,-25.024,18.957,-29.46,.079,kerb,4,.062)
 const drive=[[12.91,5.44],[13.624,1.049],...edge,...side,[42.65,-40.28],[48.804,-49.53],[53.864,-46.056],
  [51.089,-39.148],[47.219,-32.858],[49.821,-21.257],[43.223,-15.151],[28.386,-4.399],[24.504,.034],[24.37,5.195]]
 S.surface(drive,grit,196,.033,1)
 // Brick runners line up with the two planted docks.
 S.surface([[18.16,-21.8],[22.117,-25.024],taxi(11.375,-7.82),taxi(7.679,-7.82)],0xa39a90,180,.048,1)
 S.surface([[-10.983,-.221],[13.946,-.396],[13.928,1.144],[12.419,4.713],[10.288,5.223],[-10.929,4.51]],
  0xbcb6ad,4,.053)
 for(let i=-3;i<4;i++)S.path(i*3.091,-.086,i*3.083,4.216+i*.086,.018,stone,4,.057)
 S.path(-10.637,1.083,12.717,1.413,.019,stone,4,.057)
 S.path(-10.7,3.462,12.586,3.821,.022,stone,4,.057)
}
const center=[23.185,-17.986],U=.7441,V=-.66807
export function island(x,z){
 return [center[0]+x*U-z*V,center[1]+x*V+z*U]
}
function flowers({B,S},x,z,high,seed){
 const f=S.ground(x,z),h=high
 f.lathe(0,0,[[.285,.123],[.351,h],[.32,h+.043],[.292,h+.022],[.268,h-.04],[0,h-.019,0x513c2a]],0xd3cbc1,5)
 for(let j=0;j<11;j++){
  const t=2.396*j+seed,a=.274*(.653+.344*sin(j)),r=a*cos(t),q=a*sin(t)
  const b=h+.142+.094*cos(j*6.907+seed)
  const c=[0xead9e5,0xffeca2,0x635295,0x68428d,0x7d76b7,0xf6be49][(j+seed)%6]
  f.beam([0,h-.021,0],[r,b,q],.017,0x67814f)
  if(j%2===0)shrub(B,f,r,h-.046,q,.299,.196,0x788747,j,3)
  f.lathe(r,q,[[.039,b-.047],[.082,b],[.071,b+.038],[.004,b+.044]],c,4,79)
 }
 S.post(x,z,.307)
}
function median(V){
 const {S,art}=V
 const path=[...arc(-3.398,-.384,.961,270,180,6),...arc(-3.398,.384,.961,180,90,6),
  ...arc(3.61,.323,1.022,90,0,6),...arc(3.61,-.323,1.022,0,-90,6)].map(p=>island(...p))
 S.surface(path,stone,180,.134,1)
 border(S,path,.128,.171,true)
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   const p=island(s*2.678+.466*cos(j*2.094),.447*sin(j*2.094))
   flowers(V,...p,j?.577:.823,3*j+s+3)
  }
 }
 const a=island(3.859,.117)
 const f=S.ground(...a,-.726,-.688)
 f.block(0,.111,0,.054,1.725,.049,0x787372)
 f.block(0,1.276,0,.467,.659,.061,0xbcb8b4)
 art.plate('no-stop',138,187,(c,w,h)=>{
  rect(c,0,0,w,h,'#eeeae5',9)
  for(const [i,word]of ['NO','PARKING','FIRE','LANE'].entries())ink(c,word,w/2,27+i*42,34,w-17,'#9f1d26','900')
 })(f,0,1.286,.034,.445)
 S.post(...a,.071)
}


const t=-.5815,u=cos(t),v=sin(t)
export const taxi=(a,d)=>[23.088+a*u-d*v,.239+a*v+d*u]
function lot({S,art}){
 const place=(points,color,y=.074,mode=180)=>S.surface(points.map(p=>taxi(...p)),color,mode,y,1)
 place([[-.33,.3],[.69,1],[4.64,2.073],[33.228,.943],[36.28,-1.92],[36.04,-3.669],[6.161,-1.928],[.312,-.614]],0xa6745e,.088)
 place([[-.18,-.887],[6.659,-.972],[6.643,-7.07],[5.91,-7.79],[1.185,-7.625],[.173,-6.92]],0x91918f,.045,196)
 place([[12.2,-2.466],[30.25,-2.77],[31.215,-8.803],[11.74,-8.808]],0x969693,.044,196)
 const edge1=[[.487,-7.595],[.162,-6.546],[.232,-1.234],[6.151,-1.31],[6.297,-6.64],
  ...arc(7.323,-6.688,1.083,180,270,6),[11.782,-7.817],...arc(11.83,-6.739,1.078,270,360,6),
  [12.929,-3.465],[28.787,-3.32],[29.461,-4.281],[29.627,-8.13]]
 place([[.057,.073],[31.037,-.544],[32.44,-8.46],...edge1.slice().reverse()],sod,.112,4)
 border(S,edge1.map(p=>taxi(...p)),.113,.161)
 const path=[[7.626,-7.805],[11.374,-7.805],[11.374,-.13],[7.626,-.051]]
 place(path,stone,.13)
 for(const x of [7.621,11.403])S.path(...taxi(x,-7.8),...taxi(x,-.195),.139,kerb,4,.135)
 for(const [x,a]of [[7.168,-1],[11.832,1]]){
  const p=taxi(x,-.823),f=S.ground(...p,u,v)
  f.block(0,.083,0,.604,3.22,.783,kerb,4)
  f.block(-.134*a,.139,-.027,.176,3.087,.866,stone,116)
  f.block(0,3.296,0,.686,.121,.863,kerb,116)
  S.post(...p,.36)
 }
 S.line(...taxi(11.999,-.78),...taxi(30.933,-1.122),.636,.371,-.018,stone,4)
 S.line(...taxi(.245,-.449),...taxi(7.216,-.775),.572,.359,-.01,stone,4)
 const name=art.plate('reserved',365,58,(c,w,h)=>{
  for(let j=0;j<8;j++)ink(c,'RESERVED'[j],(j+.5)*w/8,h/2,48,33,'#edebe0')
 })
 for(const [l,d,n,width]of [[.408,-1.479,2,2.811],[13.118,-3.424,5,3.174]]){
  const length=5.417
  for(let j=0;j<=n;j++){
   const x=l+width*j
   S.path(...taxi(x,d),...taxi(x,d-length),.086,0xe0dac8,4,.061)
   if(j===n)break
   const a=x+width*.5
   const p=taxi(a,d-4.927)
   const r=S.ground(...p,u,v)
   name.face([r.p(.721,.067,-.122),r.p(-.721,.067,-.122),r.p(-.721,.067,.122),r.p(.721,.067,.122)])
   if(n===5&&j>=3)S.park(...taxi(a,d-2.777),-t+(j===4?.037:-.029),1,j===4?0x222326:0x181b22)
  }
 }
 for(const [x,d,s] of [[1.063,-.657,.881],[6.943,-4.291,.802],[12.046,-3.329,.855],[15.082,-1.938,.723],[28.592,-1.747,.766]]){
  const p=taxi(x,d)
  S.tree(...p,s,0x708652,.116)
 }
}
export function paving(V){
 forecourt(V)
 lot(V)
 median(V)
}

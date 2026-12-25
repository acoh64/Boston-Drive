import {finish as M} from './fitout.js'
import {sculpture} from '../forms.js'
import {ink,rect} from '../panels.js'

const {PI,sin,cos}=Math
const dark=0x171719,gray=0xb6b2ad,light=0xf2ead9,wood=0xbf7944
export function seat(f,x,z,{high=false,white=false,color,Y=high?.749:.45}={}){
 const c=color||(white?0xf1ede1:0x242326),l=high?.348:.17
 for(const i of [-1,1]){
  const X=x+i*.166
  for(const k of [-1,1]){
   f.beam([x+i*.193,.02,z+.192*k],[X,Y-.01,z+.163*k],.0187,c,5)
   f.block(x+i*.192,.004,z+.192*k,.035,.017,.035,dark)
  }
  f.beam([x+i*.183,l,z-.178],[x+i*.183,l,z+.178],.0129,c,5)
  f.beam([X,Y-.03,z+.16],[X,Y+.341,z+.221],.022,c,6)
 }
 f.beam([x-.18,l,z-.179],[x+.18,l,z-.179],.0135,c,6)
 f.block(x,Y-.046,z,.393,.051,.378,c,M.enamel)
 f.block(x,Y-.015,z-.174,.382,.009,.035,c,M.enamel)
 for(let i=-2;i<=2;i++)f.beam([x+i*.056,Y,z+.179],[x+i*.054,Y+.411,z+.236],.0125,c,4)
 let last
 for(let i=0;i<=10;i++){
  const a=i*PI/10,p=[x+.166*cos(a),Y+.341+.069*sin(a)**.55,z+.221+.013*sin(a)]
  if(last)f.beam(last,p,.019,c,6)
  last=p
 }
}
export function pedestal(f,x,z,w=.714,d=.68,y=.737,c=wood){
 f.block(x,.019,z,.445,.031,.446,dark)
 f.lathe(x,z,[[.099,.048],[.053,.116],[.052,y-.118],[.129,y-.059]],0x262526,9)
 f.block(x,y-.062,z,w,.056,d,dark)
 f.block(x,y-.026,z,w-.021,.027,d-.022,c,M.oak)
}
export function benchSeat(f,x,z,w,back=0x985831,seat=0xad673e){
 // Sides, base and a planked, high back, viewed from in front.
 f.block(x,.04,z+.055,w-.195,.288,.367,0x292724)
 f.block(x,.242,z,w,.142,.501,light)
 f.block(x,.373,z,w,.069,.506,seat,M.oak)
 f.block(x,.407,z+.226,w,.633,.085,light)
 for(const s of [-1,1])f.block(x+s*(w/2-.019),.222,z+.222,.045,.829,.133,light)
 for(let j=0;j<6;j++){
  f.block(x,.433+j*.1,z+.128+j*.012,w-.081,.098,.084,j%2?back:seat,M.oak)
 }
 f.block(x,1.023,z+.235,w+.012,.051,.137,0x814520,M.oak)
}
export function shakers(f,x,z,y=.746,salt=true,seed=33){
 f.lathe(x,z,[[0,y],[.151,y],[.153,y+.024],[.144,y+.032],[.139,y+.029],[.139,y+.007],[.001,y+.007]],0xb8afa4,18)
 for(const [a,b,col]of [[-.053,.029,0xc9271c],[.052,.062,0xfbc51d]]){
  f.lathe(x+a,z+b,[[.031,y+.01],[.035,y+.019],[.036,y+.128],[.031,y+.152],
    [.019,y+.163],[.027,y+.166],[.027,y+.182],[.009,y+.184],[.003,y+.218],[0,y+.22]],col,10,M.enamel)
 }
 if(salt)for(let i=0;i<2;i++){
  const X=x+.067+i*.041,Z=z-.026
  f.lathe(X,Z,[[.017,y+.01],[.018,y+.081],[.016,y+.084],[.018,y+.087,gray],[.018,y+.102,gray],[.001,y+.104,gray]],i?0xf8f4ee:0x60432b,8)
 }
 f.block(x-.031,y+.005,z-.068,.108,.067,.068,0xfff4e6)
 for(let i=0;i<6;i++){
  f.block(x-.073+i*.017,y+.068,z-.062,.014,.032+.008*sin(i*2.87),.046,[0xfdd5be,0xfff5f0,0xd6bf86][i%3])
 }
 const a=x+(seed%2?1:-1)*.233
 f.block(a,y,z+.013,.133,.11,.141,0xb6231a,M.enamel)
 f.block(a,y+.01,z+.013,.138,.086,.127,0xc9bfb2,M.chrome)
 f.block(a,y+.015,z+.013,.132,.08,.143,0xc52d21)
 f.block(a,y+.111,z+.014,.11,.007,.018,dark)
 f.block(a,y+.111,z+.02,.098,.031,.005,0xfffbf5)
 f.block(a,y+.134,z+.014,.09,.011,.015,0xfbf8f2)
}
export function pendant(f,x,z,y,ceiling=4.31,cage=false,size=1){
 const s=size
 f.beam([x,y+.29*s,z],[x,ceiling,z],.007,0x514c46,4)
 f.lathe(x,z,[[.016,y+.345*s],[.046,y+.34*s],[.047,y+.252*s],[.107,y+.213*s],[.159,y+.136*s],
  [.193,y+.029*s],[.191,y+.003*s],[.18,y],[.171,y+.033*s,0xfff8ec,M.bulb],[.01,y+.048*s,0xfffdf3,M.bulb]],0xbfbab6,18,M.chrome)
 f.lathe(x,z,[[0,y-.015*s],[.047*s,y-.01*s],[.055*s,y+.054*s],[.041*s,y+.126*s]],0xfff4d3,14,M.bulb)
 if(cage){
  for(let i=0;i<8;i++){
   const a=i*PI/4,pt=(r,h)=>[x+r*cos(a),y+h*s,z+r*sin(a)]
   f.beam(pt(.187,.003),pt(.12,-.115),.004,0x867968,4)
   f.beam(pt(.12,-.115),pt(0,-.15),.004,0x867968,4)
  }
  f.lathe(x,z,[[.18,y+.032*s],[.193,y+.045*s],[.18,y+.049*s]],0xfffef9,18,M.bulb)
  f.lathe(x,z,[[.13,y-.094*s],[.134,y-.081*s]],0xe4d8c1,18,M.chrome)
 }
}
export function canLight(f,x,y,z,r=.088){
 f.lathe(x,z,[[0,y-.009],[r*.9,y-.009,0xfff8e9,M.bulb],[r,y-.008],[r,y+.003]],0xbdb8a8,13)
}
export function rail(f,a,z,b,Z,height=.91,color=dark){
 const n=Math.ceil(Math.hypot(b-a,Z-z)/.12)
 for(let i=0;i<=n;i++){
  const x=a+(b-a)*i/n,d=z+(Z-z)*i/n
  f.block(x,0,d,.018,height,.017,color)
 }
 f.beam([a,height,z],[b,height,Z],.026,color)
 f.beam([a,.1,z],[b,.1,Z],.016,color)
}
export function redExit(f,art,x,y,z){
 f.block(x,y,z,.398,.203,.071,0xffefe1)
 f.block(x,y-.014,z,.375,.032,.079,0xef311e,M.lit)
 const exit=art.plate('Emergency exit',132,61,(c,w,h)=>{
  rect(c,0,0,w,h,'#fffde9')
  c.shadowColor='#ff301c';c.shadowBlur=6
  ink(c,'EXIT',w/2,h*.5,57,w*.97,'#ff1010','bold 54px Arial')
 })
 exit(f,x,y+.007,z+.04,.377,.188)
}
export function flatDoor(f,x,z,w=1.02,color=gray){
 f.block(x,0,z,w+.114,2.161,.097,0x726964)
 f.block(x,.008,z+.056,w,2.098,.043,color,M.paint)
 f.block(x,.022,z+.081,w,.172,.012,gray,M.steel)
 f.lathe(x+w*.4,z+.105,[[.023,.909],[.023,.988]],0x686562,8,M.steel)
 f.beam([x+w*.4,.974,z+.132],[x+w*.262,.974,z+.132],.014,0xa89d89)
}
export function pint(f,x,y,z,flavor=0x9b6028){
 f.lathe(x,z,[[.032,y],[.036,y+.009],[.044,y+.121],[.043,y+.136,0xfff8db],[.001,y+.136,0xfff7db]],flavor,14,M.enamel)
}
export function cooler(f,x,z,w,h,lit=true){
 f.block(x,.02,z,w,h,.658,0x212021)
 f.block(x,h-.184,z+.018,w,.232,.682,0x30333a,M.steel)
 for(let i=0;i<2;i++){
  const q=x+w*(i-.5)*.471
  f.block(q,.127,z+.045,w*.426,h-.34,.59,lit?0x606a73:0x2b3036)
  for(let j=0;j<4;j++){
   const y=.154+(h-.442)*j/4
   f.block(q,y,z+.376,w*.411,.024,.132,gray,M.chrome)
   for(let k=0;k<5;k++){
    const a=q+w*(k-2)*.079
    f.lathe(a,z+.37,[[.029,y+.024],[.034,y+.045],[.035,y+.175],[.014,y+.214],[.014,y+.241]],(j+k)%2?0x30432b:0x6d3822,6,M.enamel)
    f.lathe(a,z+.37,[[.036,y+.049],[.036,y+.14]],[0xffea9b,0xb12013,0x4282aa,0xe3d7b9,0x2e455d][(j+k+i)%5],6)
   }
  }
  f.block(q-w*.207,.161,z+.381,.027,h-.399,.101,0x252526)
 }
}
export function terminal(f,x,y,z){
 f.block(x,y,z,.29,.067,.214,dark)
 f.block(x,y,z-.02,.073,.237,.075,dark)
 f.block(x,y+.155,z-.028,.36,.218,.036,dark)
 f.panel(x,y+.174,z-.007,.329,.19,0xb2e0f6,M.lit)
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)f.panel(x+(i-2)*.06,y+.189+j*.043,z-.006,.052,.035,(i+j)%3?0x83abc5:0x68bfaa,M.lit)
}
export function taps(f,x,z,y=1.01,count=5){
 f.lathe(x,z,[[.093,y],[.064,y+.04],[.058,y+.337]],0xcac6be,12,M.chrome)
 f.beam([x-.066*count,y+.314,z],[x+.066*count,y+.314,z],.049,gray,12)
 for(let j=0;j<count;j++){
  const a=x+(j-(count-1)*.5)*.117
  f.beam([a,y+.313,z],[a,y+.325,z+.088],.018,gray,7)
  f.beam([a,y+.319,z+.09],[a,y+.258,z+.104],.009,gray,7)
  f.lathe(a,z+.066,[[.01,y+.324],[.014,y+.414],[.026,y+.482],[.022,y+.553],[0,y+.558]],j%2?0x855025:0xf2e3bb,9)
 }
}
export function fireBottle(B,f,x,z){
 const {oval}=sculpture(B,f)
 f.lathe(x,z,[[.062,.276],[.075,.307],[.075,.608],[.064,.626],[.026,.654],[.026,.716]],0xcd2816,11,M.enamel)
 f.panel(x,.37,z+.076,.099,.142,0xfffaf7)
 f.beam([x-.081,.706,z],[x+.11,.734,z],.013,dark)
 oval(x+.044,.679,z,.026,.026,.019,0xf8f4f2)
}

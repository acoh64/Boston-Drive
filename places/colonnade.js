import * as T from 'three'
import {center,length,top} from './marketPlan.js'
import {post,pitch} from './stalls.js'
import {redExit} from './diner.js'
import {type} from './redSign.js'
import {finish as M} from './fitout.js'

const {cos,sin,abs,PI}=Math
const green=0x254f4c,brick=0x9c573e,putty=0xf3eddf,ivory=0xfff9ec,concrete=0x968b7a
const bronze=0x3b3731,iron=0x65635f,nickel=0xa69e92,chrome=0xd9dad3,white=0xf1eee6
const paving=19
function illumination(K){
 const shader=K.opaque
 shader.fragmentShader=shader.fragmentShader.replace('if(k==1.||',`
  if(k==19.){
   vec2 paver=vec2(uv.x*.5,uv.y)*9.15;
   paver.x+=mod(floor(paver.y),2.)*.5;
   vec2 n=floor(paver)+.5;
   vec2 f=abs(fract(paver-.5)-.5);
   float edge=min(f.x*1.931,f.y);
   float bed=fleck(n);
   float grain=fleck(uv*131.);
   vec3 terra=mix(vec3(.119,.081,.063),vec3(.486,.251,.093),smoothstep(.17,.96,bed));
   terra*=.77+.24*grain+.462*fleck(n*2.94);
   terra=mix(terra,vec3(.072,.058,.049),.64*(1.-smoothstep(0.,1.67,abs(p.x))));
   float w=min(.236,fwidth(edge))+.006;
   base=mix(vec3(.043,.031,.021),terra,smoothstep(.022-w,.032+w,edge));
   base*=1.+.36*exp(-abs(edge-.048)*81.);
   rough=.325+bed*.143;shine=.084;
  }else if(k==1.||`).replace('if(glow>0.)',`
  if(abs(-p.z-82.04)<11.26){
   float tower=smoothstep(4.5,15.821,p.y);
   float well=1.-smoothstep(0.,4.,length(vec2(p.x,p.z+82.04)));
   float top=smoothstep(3.2,4.1,p.y);
   float soft=smoothstep(2.028,4.416,p.y)*.163;
   float edge=exp(-abs(abs(p.x)-7.96));
   rgb+=base*ao*(vec3(.756,.712,.636)*(.213+soft+.605*tower)+vec3(.915,.933,1.)*(.16+.435*top*edge+.411*well)*(1.-night));
  }else{
   float pos=mod(-p.z-6.312,5.22266)-2.61;
   float s=sign(p.x);
   vec3 delta=vec3(s*2.649-p.x,3.33-p.y,pos);
   vec3 dir=normalize(delta);
   float high=1./(1.+.44*dot(delta,delta));
   float diffuse=.96*max(0.,dot(dir,N));
   float spec=pow(max(0.,dot(reflection,dir)),23.);
   float band=exp(-abs(abs(p.x)-1.39)*1.6);
   float rail=smoothstep(2.88,4.153,p.y)*band;
   rgb+=base*vec3(1.,.897,.767)*(.181+.36*high+(diffuse+.247)*.761*high+rail*.616);
   rgb+=vec3(1.,.896,.749)*spec*.394;
   if(N.y>.63&&p.y<.187){
    vec2 mirror=p.xz-V.xz*(3.36/max(.011,V.y));
    float glint=exp(-abs(abs(mirror.x)-2.619)*1.523);
    float spread=exp(-abs(mod(-mirror.y-6.312,5.22266)-2.61)*.812);
    rgb+=vec3(.86,.736,.651)*(.031+spread*.36)*glint;
   }
  }
  if(glow>0.)`)
}
function bin(K,x,d){
 const {f}=K
 f.lathe(x,-d,[[.249,0],[.241,.023],[.277,.115],[.287,.814],[.293,.821],
  [.296,1.032],[.276,1.072],[.182,1.083],[.161,1.049,iron],[.167,.932,0x191a19],[0,.933,0x18181b]],0x526567,16,M.steel)
 const b=K.B.frame(x,-d,0,x>0?1:-1)
 b.block(0,.796,.257,.273,.164,.037,0x172020)
 b.block(0,.933,.286,.281,.041,.079,0x595c59,M.steel)
 K.shadow(x,d,.553,.544)
}
function pillar(K,x,d){
 const {f}=K
 f.block(x,.007,-d,.433,.059,.432,0x645f56,M.granite)
 f.lathe(x,-d,[[.203,.054],[.201,.289],[.181,3.278],[.169,3.523],[.194,3.546],[.184,3.585],
  [.217,3.63],[.245,3.647]],putty,15,M.enamel)
 f.block(x,3.643,-d,.525,.091,.512,ivory)
 K.shadow(x,d,.519,.499,.621,.218)
}
function wing(K,s){
 const {f,B,art}=K
 const at=d=>s>0?d:length-d
 const depth=at(37.673)
 f.block(0,4.251,-depth,15.082,.273,66.513,putty)
 for(const x of [-1,1]){
  f.block(x*2.084,3.697,-depth,.613,.636,66.581,0xebe3d2)
  f.block(x*1.524,3.985,-depth,.082,.188,66.583,0xeae6df)
  f.block(x*1.546,4.159,-depth,.058,.023,66.591,ivory,M.lit)
  f.block(x*3.26,4.038,-depth,.076,.112,66.44,grey)
  f.block(x*6.688,.034,-depth,.263,4.26,66.35,0xbc8055,M.brick)
  f.beam([x*4.873,4.004,-at(5.022)],[x*4.873,4.004,-at(70.808)],.203,concrete,10)
 }
 for(const d of [16.751,70.321]){
  const arch=B.frame(0,-at(d))
  for(const x of [-1,1]){
   if(d===16.751&&s<0&&x<0)continue
   arch.block(x*4.471,.005,0,5.076,4.311,.272,brick,M.brick)
   arch.block(x*1.976,0,0,.147,4.192,.315,0x743c24,M.steel)
  }
  arch.block(0,3.74,0,4.457,.562,.348,ivory)
  arch.block(0,3.613,0,4.238,.148,.315,0x753e2e,M.steel)
 }
 for(let i=0;i<8;i++){
  const d=at(9.94+i*7.848)
  f.lathe(0,-d,[[.136,4.23],[.078,4.138],[.024,4.036],[.019,3.841],[.121,3.816],[.128,3.691],[0,3.662]],white,9)
  if(i%2===0){
   f.block(.033,4.226,-d+2.479,.048,.032,.913,nickel)
   f.lathe(.033,-d+3.023,[[.019,4.261],[.093,4.187],[.067,4.133],[.009,4.127]],0xd43428,8)
  }
 }
 const arch=B.frame(0,-at(5.461),s,0)
 redExit(B.frame(0,-at(6.065),-s,0),art,0,3.147,.026)
 for(let x of [-1,1]){
  arch.block(x*4.088,.023,.411,4.933,4.322,.626,brick,M.brick)
  arch.block(x*1.672,.021,-.32,.33,3.717,1.632,green,M.oak)
  arch.block(x*1.556,1.163,-.361,.123,.127,1.433,nickel,M.steel)
 }
}
const grey=0x878077
export function foodHall(K,v){
 illumination(K)
 const {f,art,B}=K
 f.block(0,-.193,-center,15.64,.193,155.382,0xa68063,paving)
 const rotor=[]
 for(const s of [1,-1]){
  wing(K,s)
  for(let j=0;j<8;j++)rotor.push([0,3.758,s===1?-9.94-j*7.848:9.94+j*7.848-length])
  for(let i=0;i<59;i++){
   const d=post(i)
   if(i<26||i>32)pillar(K,s*2.044,d)
   if(i<25||i>33)K.shadow(s*4.181,d,3.863,pitch+.32,.484,.483)
   if([4,10,13,18,24,25,33,38,44,47,54,56].includes(i))bin(K,s*1.896,d+.595*(i%2===0?1:-1))
   if([4,15,25,33,43,54].includes(i)){
    for(const k of [-1,1])redExit(B.frame(s*1.903,-d,k,0),art,-s*k*.316,2.841,.063)
   }
  }
  const entrance=B.frame(0,s>0?-16.718:16.718-length,-s,0)
  type(art,'QUINCY   MARKET','#d2c59f','bold 41px Georgia',514,53)(entrance,.005,3.861,.059,2.436,.274)
 }
 for(let j=0;j<59;j+=2){
  const d=post(j)
  if(j>24&&j<34)continue
  for(let u=-3;u<=3;u++){
   f.block(u*.613,-.031,-d,.609,.037,.471,0xb7ac9b,M.granite)
  }
 }
 const blade=new T.BoxGeometry(.166,.013,.78)
 blade.translate(0,0,.404)
 const fans=new T.InstancedMesh(blade,new T.MeshBasicMaterial({color:0xeee8d8}),rotor.length*4)
 fans.name='Quincy Market · ceiling fans'
 fans.frustumCulled=false;v.group.add(fans)
 const mat=new T.Matrix4()
 return function turn(t){
  let k=0
  for(const p of rotor){
   for(let j=0;j<4;j++)fans.setMatrixAt(k++,mat.makeRotationY(t*1.3+j*PI*.5+p[2]*.465).setPosition(...p))
  }
  fans.instanceMatrix.needsUpdate=true
 }
}

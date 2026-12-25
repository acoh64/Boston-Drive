import * as T from 'three'
import {nightMix} from '../nightState.js'
import {air} from '../atmosphere.js'
import {film} from '../glazing/film.js'
import {rect,ink} from '../panels.js'
import {booths,barTop,hospitality,atTable} from './guests.js'
import {dice} from '../architectural.js'
const {PI,sin,cos,min,max,round,abs,floor}=Math
const steel=0x2c302e,dark=0x201d19,cream=0xffebc5,shelf=0x8a5831,oak=0xb6814a
const goods=[0x996557,0xd2a869,0x8e8c63,0x46616d,0xe38c48,0xcdd2c1,0x8b3538,0xc48754,0xc0c1b7,0x424336,0x3d5b6e,0x717b65]

// The little rooms sit behind the survey facade. Warm, localized lighting
// is baked into the geometry, so a block of restaurants costs no shadow maps.
export function roomFinish(){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
 m.customProgramCacheKey=()=> 'Display interior | indirect light'
 m.onBeforeCompile=s=>{
  s.uniforms.afterHours=nightMix
  s.vertexShader='attribute float finishId;varying vec3 cabinet;varying float accent;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n cabinet=position;accent=finishId;')
  s.fragmentShader='uniform float afterHours;varying vec3 cabinet;varying float accent;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float bucket=step(15.,accent);
   vec3 localNormal=normalize(normal*mat3(viewMatrix));
   float key=.57+.42*max(dot(localNormal,vec3(-.39,.75,.53)),0.);
   vec2 tile=sin(cabinet.xz*3.2+cabinet.zx*1.333);
   float pool=.67+.063*(tile.x+tile.y);
   float bounce=key*pool*(.387+.66*afterHours);
   vec3 lamp=mix(vec3(1.,.813,.596),vec3(1.,.998,.955),step(30.,accent));
   totalEmissiveRadiance+=diffuseColor.rgb*lamp*(bounce+bucket*1.99);
  `)
 }
 return m
}
export function glazing(){
 // Clear across the normal, shinier at grazing angles. The reflected
 // window grid moves continuously over all the separate panes of a store.
 const glass=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{...air,afterHours:nightMix},vertexShader:`
    varying vec3 at,n;
    void main(){
     at=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }
  `,fragmentShader:`
   uniform sampler2D bdNoise;
   uniform float afterHours,bdOvercast,bdRain,bdTwilight;
   uniform vec3 bdSun;
   varying vec3 at,n;
   void main(){
    vec3 eye=normalize(at-cameraPosition),surface=normalize(n);
    vec3 ray=reflect(eye,surface);
    float fres=1.-abs(dot(eye,surface));
    vec2 v=vec2(dot(ray.xz,surface.zx*vec2(1.,-1.)),ray.y);
    vec2 q=vec2(at.x*surface.z-at.z*surface.x,at.y)+v*26.;
    float front=texture2D(bdNoise,floor(q*vec2(.075,.0))*.00391).z;
    float sky=smoothstep(8.+20.*front,10.+20.*front,q.y);
    vec2 window=fract(q*vec2(.42,.29));
    float room=step(window.x,.61)*step(window.y,.69);
    float lights=step(.662,texture2D(bdNoise,floor(q*vec2(.42,.29))*.00391).x);
    float sun=pow(max(0.,dot(bdSun,ray)),1106.)*(1.-bdOvercast);
    vec3 haze=mix(vec3(.431,.61,.784),vec3(.59,.61,.634),bdOvercast);
    haze=mix(haze,vec3(.857,.406,.137),.497*bdTwilight);
    vec3 reflected=mix(vec3(.164,.137,.127)*(.94-room*.675)+.046,haze,sky);
    reflected+=(1.-smoothstep(-.28,.07,v.y))*.041;
    reflected=mix(reflected+.013+sun*4.,vec3(.027,.043,.057)+vec3(.524,.312,.111)*room*lights*(1.-sky),afterHours);
    float fog=texture2D(bdNoise,q*.02).x*bdRain;
    reflected=bwReflect(at,surface,ray,reflected);
    gl_FragColor=vec4(reflected,.215+pow(fres,2.)*.533+fog*.066);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `})
 glass.onBeforeCompile=s=>{s.fragmentShader=film(s)+s.fragmentShader}
 glass.forceSinglePass=true
 return glass
}

export function bistroSeat(x,z,side){return [x+side*.569,z+sin(x+side)*.072]}
export function bistro(f,x,z,seat=0xb07847,tone=0xd1ad73,y=.074,index=0){
 f.lathe(x,z,[[.289,y],[.251,y+.034],[.045,y+.093],[.041,y+.677],[.401,y+.69],
  [.404,y+.733,tone],[.008,y+.733,tone]],steel,10)
 for(const s of [-1,1]){
  const [a,b]=bistroSeat(x,z,s)
  for(const u of [-1,1]){
   f.beam([a-.152,y,b+u*.147],[a+.113,y+.447,b+u*.145],.023,steel,4)
   f.beam([a+.158,y,b+u*.148],[a-.114,y+.449,b+u*.143],.023,steel,4)
   f.beam([a+s*.133,y+.384,b+u*.14],[a+s*.201,y+.845,b+u*.14],.019,steel,4)
  }
  f.block(a,y+.418,b,.374,.048,.36,seat)
  for(let j=0;j<2;j++)f.block(a+s*(.165+j*.02),y+.682+j*.093,b,.04,.068,.37,seat)
 }
 if(index%2===0){
  f.block(x,y+.738,z,.12,.099,.072,0x4b4238)
  f.block(x,y+.829,z,.089,.022,.049,cream)
  f.lathe(x-.105,z+.012,[[.044,y+.741],[.048,y+.883],[.01,y+.884]],0xd2d4bf,6)
 }
}
export function mannequin(f,x,z,y,h,top,bottom,yaw=0){
 const u=cos(yaw),v=sin(yaw),p=(a,b,d=0)=>[x+h*(a*u-d*v),y+h*b,z+h*(a*v+d*u)]
 const porcelain=0xe9e6da
 const limb=(a,b,r,c)=>f.beam(p(...a),p(...b),h*r,c,7)
 for(const i of [-1,1]){
  const step=i*.046
  limb([i*.068,.5,0],[i*.073,.283,step],.054,bottom)
  limb([i*.073,.29,step],[i*.079,.059,step*.58],.036,bottom)
  limb([i*.079,.044,step*.58-.024],[i*.079,.038,step*.58+.059],.033,cream)
  limb([i*.091,.767],[i*.146,.614,step+.039],.038,top)
  limb([i*.146,.614,step+.039],[i*.103,.513,.077],.031,top)
  limb([i*.103,.529,.077],[i*.099,.479,.081],.025,porcelain)
 }
 f.lathe(x,z,[[.109,y+h*.465],[.093,y+h*.58],[.139,y+h*.738],[.126,y+h*.794],[.051,y+h*.829]].map(([r,b])=>[r*h,b]),top,9)
 f.lathe(x,z,[[h*.044,y+h*.802],[h*.035,y+h*.848],[h*.062,y+h*.889],[h*.066,y+h*.957],[h*.045,y+h*.985],[.009,y+h]],porcelain,10)
}
export function shoe(f,x,z,y,color=0x637540,size=1){
 f.block(x,y,z,.282*size,.025*size,.11*size,0xeee4d8)
 f.block(x,y+.027*size,z,.26*size,.039*size,.099*size,color)
 f.block(x-.047*size,y+.059*size,z,.158*size,.043*size,.091*size,color)
 f.beam([x-.091*size,y+.045*size,z+.051*size],[x-.008*size,y+.079*size,z+.051*size],.013*size,cream,4)
}
const paper='#e7d9bd'
function shelves(bank,q,full){
 const {kind}=q
 const liquor=kind==='wine'||kind==='pub'||kind==='bar',books=kind==='books'||kind==='gift',pastry=['bakery','cafe'].includes(kind)
 const sports=kind==='sports',menu=!liquor&&!books&&!pastry&&!sports&&full
 const tag=liquor?'wine':books?'books':pastry?'bakery':sports?'shoes':menu?'menu':'essential'
 return bank.plate('stock-'+tag,492,273,(c,w,h)=>{
  const rand=dice(34284)
  rect(c,0,0,w,h,menu?'#2c2a25':liquor?'#3a281c':'#423428')
  if(menu){
   for(let k=0;k<3;k++){
    rect(c,8+k*162,7,151,h-14,'#161c19')
    ink(c,['TO START','HOUSE SPECIALS','DRINKS'][k],84+162*k,29,14,133,paper,'bold')
    for(let j=0;j<12;j++){
     const x=18+k*162,y=56+17*j
     rect(c,x,y,30+48*rand(),4.5,'#ffffdac1')
     rect(c,x+115,y,14,4.5,'#f0d397c1')
     rect(c,x,y+7,52+55*rand(),1.7,'#ededca88')
    }
   }
   return
  }
  const rows=books?5:pastry?4:6,step=h/rows
  for(let j=0;j<rows;j++){
   const y=(j+1)*step
   const g=c.createLinearGradient(0,y-step,0,y)
   g.addColorStop(0,liquor?'#925521':'#d1bf97');g.addColorStop(.29,liquor?'#764521':'#ad8d62');g.addColorStop(1,'#302821')
   rect(c,0,y-step,w,step-3,g)
   let left=2
   while(left<w-4){
    const color='#'+goods[Math.floor(rand()*goods.length)].toString(16)
    if(sports){
     rect(c,left,y-19,31,11,color,5);rect(c,left,y-26,18,16,color,4)
     rect(c,left,y-12,30,3,'#e7e0cb',2);rect(c,left+6,y-6,15,3,paper)
     left+=45
    }else if(pastry){
     const br=10+rand()*11
     c.beginPath();c.ellipse(left+br+1,y-15,br,7+br*.32,rand()*.52,0,2*PI);c.fillStyle=rand()>.5?'#dca045':'#cd7735';c.fill()
     for(let t=0;t<3;t++)rect(c,left+br*.5+t*br*.412,y-25,2,10,'#ffdf98bd')
     left+=br*2+5
    }else if(liquor){
     rect(c,left+5,y-38,4,14,'#522e1d')
     rect(c,left+1,y-30,12,26,rand()>.32?'#42281b':'#323719',3)
     rect(c,left+1,y-22,12,12,color)
     rect(c,left+3,y-25,2,9,'#fff8d34a');rect(c,left+5,y-39,4,4,'#bb9b5c')
     left+=15.4
    }else{
     const size=books?5+rand()*9:17+rand()*3,high=(.53+rand()*.349)*step
     rect(c,left,y-high,size,high-1,color,1.8)
     rect(c,left+1,y-high+2,1.4,high-5,'#ffffff35')
     rect(c,left+1,y-high+2,size-2,5,paper)
     rect(c,left+1,y-high+12,size-2,high*.23,'#ffffff95')
     rect(c,left+1,y-11,size-2,2,'#ffe3a5')
     left+=size+1
    }
   }
   rect(c,0,y-5,w,4,liquor?'#8d6232':'#d5b36e')
   rect(c,0,y-6,w,1.5,'#fff0b8')
  }
  for(let x=121;x<w;x+=125)rect(c,x,0,6,h,liquor?'#503c21':'#3c332e')
 })
}

const dine=/^(restaurant|bakery|cafe|pub|fast_food|ice_cream|deli|pizza|bar)$/
const fashion=/^(sports|clothes|shoes|leather|boutique)$/
export function fitout(ctx,q,entry,door){
 const {r,print,detail}=ctx
 const {width:w,kind,frame,opt,cut,ink:letter,depth:d}=q
 const {block,panel,beam,lathe}=r
 const dining=dine.test(kind),garments=fashion.test(kind),finance=kind==='bank'||kind==='phone'
 const vacant=kind==='vacant',reception=kind==='lobby'||kind==='hotel'||kind==='clinic'||kind==='office'||opt.lobby
 const seed=abs(round(q.z*9+q.x*54))
 const drinks=kind==='pub'||kind==='bar'
 const brasserie=kind==='restaurant'||drinks
 const wall=finance?0xd9dbd5:dining?hospitality(seed,kind,q.name):garments?0xa79475:vacant?0xe4e2dc:0xb69974
 const ceil=cut+.032,y=.062,D=-d+.025,L=-w*.5+.142,R=-L
 if(!cut)return
 // A full floor, ceiling, returns and rear wall, even if looking along the
 // sidewalk through a side pane near the end of a block.
 block(0,-.32,D*.5,w,y+.32,d+.136,dining?0x765036:0x9f9681)
 block(0,ceil-.04,D*.5,w,.138,d+.526,finance?0xe1dcd4:dining?0x5f4031:0xbead8d)
 for(const s of [-1,1])block(s*(R+.067),.048,D*.5,.144,ceil+.03,d+.364,wall)
 block(0,0,D,w,ceil+.015,.135,wall)
 block(0,.164,D+.142,w-.304,.502,.24,dark)
 for(let k=.055;k<d;k+=.294)block(0,y,D+k,w-.28,.008,.016,0x4c4035)
 const rnd=dice(33811+round(61*q.x+23*q.z))
 const light=max(1,round(w/1.67))
 for(let i=0;i<light;i++){
  const x=w*((i+.5)/light-.5)
  if(finance||!dining&&i%3===0){
   block(x,ceil-.098,-d*.525,.129,.063,min(2.84,d-.347),0xf7f9ef,32)
  }else{
   const Y=min(ceil-.38,2.38+.35*rnd())
   beam([x,ceil,-1.16],[x,Y+.05,-1.16],.014,dark)
   lathe(x,-1.16,[[.017,Y+.179],[.18,Y],[.162,Y-.044],[.094,Y-.05,0xffd163,16],[.062,Y-.12,0xffe3a9,16],[.013,Y-.136,0xffdf8e,16]],frame,8)
  }
 }
 if(kind==='cinema'&&q.opt.railStreet)return cinemaLobby(ctx,q)
 if(kind==='hairdresser'||kind==='beauty'||kind==='fitness_centre')return specialist(ctx,q,entry,door)
 if(opt.design==='carshop')return showroom(ctx,q)
 if(kind==='kitchens'){
  for(let j=0;j<4;j++){
   const x=w*(j/4-.374),oak=j%2?0xa87d57:0x5a5249
   block(x,.086,D+.419,w*.244,2.587,.567,oak)
   block(x,1.143,D+.718,w*.23,.694,.04,0xeadfc6)
   for(let i=0;i<6;i++){
    const a=x+w*.039*(i-2.5)
    block(a,.134,D+.839,w*.038,.88,.283,oak)
    block(a,1.837,D+.653,w*.038,.862,.242,oak)
    block(a,.868,D+.989,.198,.034,.024,steel)
    block(a,1.82,D+.745,.531,.021,.058,0xfff0db,16)
   }
   block(x,1,D+.877,w*.238,.127,.443,cream)
   block(x,.087,-1.461,2.793,.909,.892,oak)
   block(x,.987,-1.413,2.915,.093,.995,cream)
   block(x+.643,1.084,-1.413,.848,.029,.638,dark)
   beam([x-.684,1.071,-1.552],[x-.684,1.423,-1.552],.032,steel)
   beam([x-.684,1.423,-1.552],[x-.684,1.422,-1.329],.027,steel)
  }
  return
 }
 if(kind==='furniture')return beds(ctx,q)
 if(vacant){
  for(let x=L+.412;x<R;x+=1.49){
   block(x,.194,-.175,1.47,ceil-.61,.09,0x887961)
   for(let j=0;j<5;j++)block(x-.53+j*.219,.222,-.12,.05,ceil-.677,.042,0x807468)
  }
  return
 }
 const back=D+.165
 const screens=max(1,round((w-.39)/3.65)),span=(w-.38)/screens
 for(let j=0;j<screens;j++){
  const a=(j-(screens-1)*.5)*span
  if(garments&&kind!=='sports'&&kind!=='shoes'&&kind!=='leather'){
   tailoring(ctx,a,back+.27,span,seed+j)
  }else if(dining&&(kind==='restaurant'&&(j%3!==1||q.name.includes('Avra'))||drinks&&screens>1&&(j+seed)%3===1||!brasserie&&screens>1&&(j+seed)%3===0)){
   booths(ctx,q,seed,a,back,span,j)
  }else if(finance||reception||kind==='electronics'){
   r.block(a,.599,back,span-.081,1.767,.153,j%2?0x693f2a:frame)
   r.panel(a,1.101,back+.084,span*.698,1.012,0x1b232a)
   r.panel(a,1.139,back+.095,span*.667,.943,kind==='electronics'?[0x778bc6,0x6e9e8e,0xbb776c][j%3]:0x577b84)
   for(let i=0;i<4;i++)r.panel(a-span*.16,1.378+i*.117,back+.098,span*(.183+.151*rnd()),.023,0xdee6db)
  }else{
   const stock=shelves(print,q,dining)
   if(drinks)barTop(ctx,a,back,span,j)
   const high=min(ceil-1.02,2.077)
   const bot=dining&&kind!=='bakery'?.946:.636
   const shelfHeight=min(high,span*.81)
   block(a,bot-.085,back,span-.09,shelfHeight+.153,.217,0x3c3126)
   stock(r,a,bot,back+.137,span-.19,shelfHeight,0xf7ead6)
   if(dining&&!brasserie)block(a,.157,back+.689,span-.03,.929,.593,oak)
   else for(let k=0;k<=3;k++){
    block(a,bot+shelfHeight*(k/3)-.046,back+.172,span-.123,.044,.151,0x6a432e)
   }
  }
 }
 if(reception||finance){
  r.block(-w*.093,.032,-d*.678,w*.606,1.023,.791,oak)
  r.block(-w*.095,1.05,-d*.678,w*.629,.074,.818,0xd4c6af)
  for(let i=0;i<w*.47;i+=1.373){
   const x=L+w*.171+i
   r.block(x,1.1,-d*.641,.063,.223,.131,dark)
   r.block(x,1.265,-d*.641,.462,.31,.069,steel)
   r.block(x,1.301,-d*.61,.124,.075,.033,0xc2bc9d)
  }
  if(kind==='bank'){
   const k=entry>0?L+.661:R-.661
   block(k,y,-.541,1.074,2.054,.768,0x606466)
   panel(k,.884,-.148,.881,.72,steel)
   panel(k,1.077,-.131,.526,.369,0x87aece,32)
   block(k,.821,-.095,.739,.047,.299,0x8d9291)
   panel(k,1.755,-.145,.741,.121,letter)
  }
 }else if(garments){
  const marathon=opt.display==='marathon'
  const n=marathon?3:min(4,max(1,floor((w-door)*.72)))
  for(let j=0;j<n;j++){
   const a=marathon?(j-(n-1)*.5)*.771+.713:L+(R-L)*(j+.5)/n
   if(!marathon&&abs(a-entry)<door*.5+.237)continue
   const color=marathon?[0x145694,0xcbe442,0x1963a5][j]:goods[floor(rnd()*goods.length)]
   mannequin(r,a,-.779,.386,j%2?1.76:1.673,color,j%2?0x393937:0x212328,sin(a)*.233)
   block(a,.205,-.779,.705,.176,.209,cream)
  }
  if(kind==='sports'||kind==='shoes'){
   const count=round(w*1.96)
   for(let i=0;i<count;i++){
    const x=w*((i+.5)/count-.5)
    if(abs(x-entry)<door*.5+.156||opt.sideDoor&&x<L+1.5)continue
    const z=-.211
    const y=.564+.136*sin(i*1.227)
    detail.block(x,.16,z,.06,y-.16,.045,steel)
    detail.block(x,y,z,.344,.023,.148,0xaaa48f)
    shoe(detail,x,z,y+.027,goods[i%goods.length])
    detail.block(x+.122,y+.127,z,.067,.096,.026,0xf7edd4)
   }
  }
 }else if(kind==='electronics'){
  for(let x=L+.914;x<R;x+=2.535){
   block(x,.125,-2,.829,.752,2.8,0xcda26d)
   for(let j=0;j<4;j++){
    block(x,.877,-.919-j*.563,.443,.017,.271,0xbab8b1)
    block(x,.887,-.927-j*.563,.409,.014,.241,0x272b2c)
   }
  }
 }else if(dining){
  if(kind==='bakery'||kind==='cafe'||kind==='ice_cream'){
   const dx=entry<0?R-1.237:L+1.237
   block(dx,y,-1.949,2.257,.783,.761,oak)
   block(dx,.867,-1.949,2.281,.142,.783,cream)
   for(const i of [-1,1]){
    r.block(dx+i*1.09,1.01,-1.976,.041,.608,.693,steel)
    r.panel(dx,1.243+i*.26,-1.578,2.171,.051,0xc2a678)
   }
   for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    detail.lathe(dx+i*.252-.865,-1.769,[[.079,1.027+j*.166],[.091,1.086+j*.166],[.059,1.155+j*.166],[.009,1.173+j*.166]],goods[(i+j)%goods.length],6)
   }
  }
  const n=max(1,round(w/1.979))
  for(let i=0;i<n;i++){
   const x=((i+.5)/n-.5)*w
   if(abs(x-entry)<.87)continue
   bistro(detail,x,-.766,brasserie?0x59322a:goods[2],brasserie?0xf5e7d2:oak,.068,i)
   if((seed+i)%5<3&&w>4.2){
    const s=(i+seed)%2?1:-1
    atTable(detail,x,-.766,.068,seed,i,s)
    if((seed+i)%3===1)atTable(detail,x,-.766,.068,seed,i+7,-s)
   }
   if(brasserie&&d>4.2)bistro(detail,x,-2.574,0x473331,0xceac84,.068,i+1)
  }
 }else{
  const n=max(1,round(w/1.34))
  for(let i=0;i<n;i++){
   const x=((i+.5)/n-.5)*w
   if(abs(x-entry)<.871)continue
   block(x,.076,-.62,.961,.723,.728,shelf)
   block(x,.791,-.62,.966,.041,.737,cream)
   for(let k=0;k<5;k++){
    const dx=x+(k-2)*.151
    detail.block(dx,.83,-.578,.141,.083+rnd()*.41,.15,goods[floor(rnd()*goods.length)])
    detail.block(dx,.863,-.43,.092,.056,.015,cream)
   }
  }
 }
}

function showroom({rooms:B,r,detail},q){
 // Pearl finish on the open floor. Section profiles describe the curved
 // rear deck, windshield, roof arc and low nose of the electric sedan.
 const a=-.54,c=cos(a),s=sin(a)
 const {block}=r
 block(0,.083,-3.283,8.624,.089,6.446,0xe4ddcc)
 block(0,1.083,-6.39,4.462,1.997,.152,0x8cb2c5)
 const sections=[[-2.345,.738,.748,.731],[-2.173,.892,.817,.794],[-1.678,.941,.942,.917],[-1.147,.969,1.127,.936],[-.536,.951,1.367,.933],[.094,.928,1.462,.929],[.495,.931,1.377,.917],[1.218,.944,.931,.844],[1.921,.899,.831,.777],[2.289,.716,.644,.609]]
 const at=(x,y,z)=>r.p(-.871+x*c-z*s,y+.118,-2.951+x*s+z*c)
 const P=([x,w,h,b],j)=>{
  const a=Math.abs(j),width=[0,.69,.967,1,.963][a]
  return at(x,[h,h-.026,b,.397,.17][a],j>0?width*w:-width*w)
 }
 for(let i=0;i<sections.length-1;i++)for(let j=-4;j<4;j++){
  const color=i===0||i>6?0xe5e0da:i>=2&&i<=6&&Math.abs(j+.5)<2?0x253036:0xf2efe6
  const a=sections[i],b=sections[i+1]
  B.poly([P(a,j),P(a,j+1),P(b,j+1),P(b,j)],color)
 }
 for(const k of [0,sections.length-1])for(let j=0;j<4;j++){
  const row=sections[k]
  B.poly([P(row,-j),P(row,j),P(row,j+1),P(row,-j-1)],j===3?0x303334:0xe4e2dc)
 }
 for(const x of [-1.461,1.452])for(const side of [-1,1]){
  const V=(i,R,z)=>at(x+cos(i*PI/9)*R,.347+sin(i*PI/9)*R,z*side)
  for(let j=0;j<18;j++){
   for(const [A,Z,C,D,k]of [[.018,.99,.225,.989,j%3===1?0x181b1f:0x9fa2a6],[.225,.989,.351,.961,0x262428],[.351,.961,.351,.722,0x222326]]){
    B.poly([V(j,A,Z),V(j+1,A,Z),V(j+1,C,D),V(j,C,D)],k)
   }
  }
 }
 detail.block(2.178,.15,-1.526,.187,.819,.233,0xc2b8ab)
 detail.block(2.178,.925,-1.526,.486,.374,.113,0x242629)
 detail.panel(2.178,.958,-1.461,.429,.296,0x849dbc,32)
}
function beds({r},q){
 const {block}=r
 for(let i=-1;i<=1;i++){
  const x=i*2.77
  block(x,.113,-2.286,1.884,.306,2.223,0x71523a)
  block(x,.415,-2.273,1.917,.297,2.251,0xeae4d4)
  block(x,.717,-1.906,1.951,.087,1.522,[0x748ba2,0x9b9d9b,0xc1a58b][i+1])
  block(x,.198,-3.359,1.928,1.073,.099,0x8e7664)
  for(let a of [-.449,.449])block(x+a,.706,-3.004,.776,.161,.436,0xebe7da)
  block(x,.762,-1.292,.412,.323,.085,0xb82623)
  block(x,.913,-1.24,.333,.096,.048,0xf7f7ed)
 }
}

function specialist({r,detail},q,entry,door){
 const {width:w,kind,frame,depth:d}=q
 const n=max(2,round(w/2.375)),p=w/n
 const stone=0xd1bfa0,mirror=0x869b9e
 const yoga=q.name.includes('Yoga')
 const beauty=kind==='hairdresser'||kind==='beauty'
 for(let j=0;j<n;j++){
  const x=p*(j-(n-1)/2),z=.64-d
  r.block(x,1.008,z,p-.34,1.681,.122,dark)
  r.panel(x,1.041,z+.085,p-.431,1.615,mirror)
  r.panel(x-.096,1.239,z+.098,p*.563,.882,0xa8b5b2)
  if(beauty){
   r.block(x,.098,z,p-.217,.872,.833,oak)
   r.block(x,.946,z,p-.107,.079,1.029,stone)
   for(let k=-1;k<=1;k+=2)r.block(x+p*.385*k,1.083,z+.096,.058,1.521,.07,cream,16)
   for(let i=0;i<6;i++)detail.lathe(x-.414+i*.127,z+.37,[[.044,1.027],[.038,1.19],[.024,1.279]],goods[(i+j)%10],5)
   r.lathe(x,z+1.147,[[.315,.085],[.244,.133],[.066,.17],[.062,.436],[.349,.48],[.318,.571],[.013,.59]],steel,10)
   r.block(x,.567,z+1.402,.55,.523,.096,frame)
   for(let s of [-1,1])r.block(x+s*.318,.57,z+1.2,.074,.156,.418,frame)
  }else if(yoga){
   for(let s of [-1,1]){
    r.block(x+s*p*.234,.071,-1.638,.743,.048,1.945,goods[(j+(s>0?3:0))%8])
    r.beam([x+s*p*.233-.352,.174,-2.534],[x+s*p*.233+.352,.174,-2.534],.103,0x667863,8)
   }
  }else{
   r.block(x,.119,-1.477,.855,.166,2.091,steel)
   r.block(x,.285,-1.483,.748,.031,2.021,dark)
   r.block(x,.296,-1.957,.104,.987,.13,frame)
   r.block(x,1.074,-1.823,.665,.483,.153,0x24272a)
   r.panel(x,1.128,-1.718,.597,.383,0x639caa,32)
   for(let s of [-1,1])r.beam([x+.364*s,1.102,-1.872],[x+.365*s,.977,-1.192],.051,steel,6)
  }
 }
}
function tailoring(ctx,x,z,w,seed){
 const {r,detail}=ctx
 r.block(x,2.396,z,w-.117,.096,.618,oak)
 r.block(x,.234,z,w-.115,.168,.62,oak)
 for(const s of [-1,1])r.block(x+s*(w/2-.14),.066,z,.058,2.346,.583,dark)
 r.block(x,2.179,z,w-.18,.035,.028,0xddc7a4)
 const count=round((w-.268)/.129)
 for(let i=0;i<count;i++){
  const a=x+(w-.434)*((i+.5)/count-.5),c=goods[(floor(i/5)+seed)%goods.length]
  const h=.862+.059*(i%3)+.193*(i%4===0)
  r.block(a,1.915-h,z,.088,h,.431,c)
  r.beam([a,1.884,z-.178],[a,2.043,z],.064,c,4)
  r.beam([a,1.884,z+.178],[a,2.043,z],.064,c,4)
  detail.block(a,1.993,z,.012,.182,.024,cream)
  if(i%4===1)detail.block(a,1.699,z+.226,.086,.119,.009,cream)
 }
}

function cinemaLobby({r,detail,print},q){
 const z=-q.depth+.174,red=0x882239,brass=0xd19f52,inkBlue=0x202533
 r.block(0,.07,z,q.width-.22,3.75,.184,red)
 r.block(0,.074,z+.249,q.width-.29,.681,.131,inkBlue)
 r.block(0,2.99,z+.239,q.width-.23,.058,.169,brass)
 for(let i=-3;i<=3;i++)r.block(i*1.112,.253,z+.127,.062,3.316,.146,brass)
 const label=print.plate('Screen doors',252,46,(c,w,h)=>{
  rect(c,0,0,w,h,'#191f2e')
  ink(c,'M O V I E H O U S E    1',w/2,h/2,20,w-14,'#ffdda6')
 })
 for(const a of [-2.67,.036,2.736]){
  r.block(a,.086,z+.336,1.986,2.5,.29,inkBlue)
  for(const s of [-1,1]){
   r.block(a+s*.468,.139,z+.494,.887,2.267,.132,red)
   r.block(a+s*.413,1.044,z+.582,.722,.064,.079,brass)
   r.panel(a+s*.492,1.426,z+.566,.36,.607,inkBlue)
  }
  if(a===.036)label(r,a,2.574,z+.509,2.12,.347)
  else r.block(a,2.573,z+.446,1.545,.084,.13,0xffdb73,16)
 }
 r.block(.083,.079,-2.417,2.088,.018,4.756,0x802731)
 for(const s of [-1,1])for(let j=0;j<3;j++){
  const x=s*1.267,z=-.887-j*1.153
  r.lathe(x,z,[[.196,.077],[.186,.111],[.038,.175],[.029,.997],[.083,1.052],[.04,1.106],[0,1.108]],brass,8)
  if(j===2)continue
  for(let k=0;k<6;k++){
   const p=i=>[x,.974-.194*Math.sin(Math.PI*i/6),z-i*1.153/6]
   detail.beam(p(k),p(k+1),.027,red)
  }
 }
}

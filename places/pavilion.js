import {nightMix} from '../nightState.js'
import {glassEntry} from '../shops/flagships.js'
import {type} from './redSign.js'
import {ink,rect} from '../panels.js'
import {dice} from '../architectural.js'
import {quincy} from './marketPlan.js'
import {frontage} from './frontage.js'

const {round}=Math
const iron=0x19181d,pewter=0x555761,ivory=0xf8f2e9,black=0x151219
const milk=0xeee8de,light=0xffecd6
const outline=[[-28.32,53.55],[-25.89,54.25],[-19.61,54.84],[-19.91,52.38],[-19.21,27.48],
 [-18.73,21.99],[-18.76,20.68],[-20.18,17.48],[-22.92,15.22],[-24.37,14.74],[-25.35,14.51],
 [-28.46,14.43],[-31.37,15.07],[-33.71,16.09],[-39.03,19.15],[-43.22,20.44],[-39.32,28.69],
 [-35.26,38.97],[-33.19,46.59],[-32.39,49.01],[-30.37,52.18]]
const roof=(x,z)=>5.834-.062*(z-14.5)+.011*(x+23)
const base=2.795

// Side lobes of the curtain wall look onto brick arches and rows of
// dark sashes. Intersect the reflected view with the other two elevations
// in the square. Reflecting just the sky flattens the rounded end.
function mirror(film){
 film.customProgramCacheKey=()=> 'Market pavilion · arched reflections'
 film.onBeforeCompile=s=>{
  s.uniforms.night=nightMix
  const header='varying vec3 pane,perp;\n'
  s.vertexShader=header+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    pane=position;
    perp=normal;
  `)
  s.fragmentShader=header+`
   uniform float night;
   vec3 intoCourt(vec3 w){return vec3(w.x*.124228+w.z*.992254,w.y,w.z*.124228-w.x*.992254);}
   vec3 hall(vec2 q,vec3 tint,float spacing,float rise){
    vec2 b=fract(q/vec2(spacing,rise))-.5;
    float top=max(length(vec2(b.x*1.5,max(0.,b.y-.118))),max(abs(b.x)*1.36,-b.y));
    b=abs(b);
    float frame=smoothstep(.317,.347,top);
    float edge=smoothstep(.362,.397,top);
    vec2 g=abs(fract(q/vec2(spacing,rise)*vec2(6.,7.))-.5);
    float bar=1.-smoothstep(.448,.497,max(g.x,g.y));
    vec3 glass=mix(vec3(.214,.22,.225),vec3(.051,.069,.077),bar);
    vec3 wall=mix(mix(glass,vec3(.672,.592,.482),frame),tint,edge);
    return mix(wall,vec3(.561,.501,.406),smoothstep(.464,.479,b.y));
   }
   vec3 viewOfSquare(vec3 p,vec3 r){
    vec3 sky=mix(vec3(.406,.498,.572),vec3(.174,.298,.543),clamp(r.y/.91,0.,1.));
    if(r.y<0.)sky=vec3(.187,.178,.161);
    vec3 a=p+r*((-8.-p.x)/max(.005,r.x));
    if(r.x>.005&&a.z>22.&&a.z<54.&&a.y>0.&&a.y<17.6)
     return hall(a.zy-vec2(22.,.17),vec3(.227,.081,.053),3.55,5.64);
    vec3 b=p+r*((7.-p.z)/min(-.005,r.z));
    if(r.z<-.005&&b.x< -27.&&b.x> -45.&&b.y>0.&&b.y<16.1)
     return hall(b.xy,vec3(.312,.106,.066),3.45,3.97);
    return sky;
   }
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 n=normalize(perp);
    vec3 e=normalize(cameraPosition-pane);
    vec3 p=intoCourt(pane-vec3(1580.65,2.795,-680.75));
    vec3 dir=intoCourt(reflect(-e,n));
    float fresnel=pow(max(0.,1.-abs(dot(n,e))),2.);
    outgoingLight=viewOfSquare(p,dir)*(.77-.676*night);
    diffuseColor.a=(.42+.404*fresnel)*(1.-.566*night);
    #include <opaque_fragment>
  `)
 }
 film.forceSinglePass=true
}


function makeup(art,i){
 return art.plate('summer '+i,214,344,(c,w,h)=>{
  const color=['#e83e56','#f5d0c8','#fa7043'][i]
  const svg=c.createLinearGradient(0,0,0,h)
  svg.addColorStop(0,color);svg.addColorStop(1,['#722339','#d77e7f','#e6b437'][i])
  c.fillStyle=svg;c.fillRect(0,0,w,h)
  const row=(x,y,a,b,f)=>{
   c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=f;c.fill()
  }
  if(i===0){
   row(119,242,109,103,'#bc3139')
   for(let j=0;j<3;j++){
    c.save()
    c.translate(52+j*51,225+(j%2)*24);c.rotate(j*.296-.267)
    rect(c,-14,-46,28,113,'#181621',4)
    rect(c,-12,-76,24,58,'#d7ae78',3)
    rect(c,-12,-115,24,49,['#b21138','#f5504e','#a71c42'][j],9)
    rect(c,-11,-24,3,81,'#77696a')
    c.restore()
   }
  }else if(i===1){
   row(146,194,116,91,'#f8cfb3')
   row(93,214,64,64,'#151315');row(93,211,58,58,'#fcdccc');row(93,212,52,52,'#ec8d79')
   row(159,264,51,46,'#292426');row(159,263,42,37,'#f2aa91')
   row(154,253,14,8,'#fbd0ac')
  }else{
   for(let j=0;j<3;j++){
    const x=27+j*54,y=128+68*Math.abs(j-1)
    rect(c,x,y,62,113,['#fff2d4','#f8bc6d','#ffa631'][j],17)
    rect(c,x+8,y-24,46,32,'#b3723c',7)
    rect(c,x+5,y+41,52,29,'#fff')
    rect(c,x+6,y+5,6,80,'#ffffff96',5)
    rect(c,x+7,y+54,42,3,color)
   }
  }
  ink(c,['LIP COLOR','BLUSH','SUMMER'][i],w/2,38,35,w-12,i===1?'#311624':'#fff','900')
  ink(c,['THE EDIT','IN BLOOM','GLOW'][i],w/2,77,33,w-19,'#fff','bold 34px Georgia')
 })
}
function gondola(f,art,x,z,name,colors,rand){
 f.block(x,.022,z,3.315,1.052,.958,black)
 f.block(x,1.052,z,3.205,.054,.944,ivory,32)
 f.block(x,1.054,z-.378,3.286,.657,.075,black)
 type(art,name,'#fff','bold',282,37)(f,x,1.345,z-.335,2.638,.325)
 for(const s of [-1,1]){
  f.block(x+s*1.547,.236,z+.46,.021,.734,.062,light,16)
  f.block(x+s*1.431,1.101,z-.006,.115,.611,.341,black)
 }
 for(let j=0;j<10;j++){
  const a=x-1.296+j*.283,y=1.107
  f.block(a,y,z-.166,.252,.163,.224,colors[1])
  for(let i=-1;i<=1;i++){
   const high=.09+.16*rand(),b=a+i*.074
   f.block(b,y,z+.214,.057,high,.07,colors[Math.floor(rand()*colors.length)])
   f.block(b,y+high,z+.217,.056,.046,.055,j%2?iron:milk)
  }
 }
 f.block(x,.329,z+.486,2.784,.378,.044,ivory,32,.718)
 type(art,'S E P H O R A','#19181c','bold',302,49)(f,x,.37,z+.519,2.24,.316)
}
function makeupRoom(V){
 const {f,art}=V,rnd=dice(1371)
 // Obscured service end, illuminated stripes and a row of freestanding
 // tester counters visible all the way round the glazed end.
 for(let k=0;k<12;k++){
  const x=-23.372
  f.block(x,k*.313,46.908,7.544,.316,.217,k%2?black:ivory,32)
 }
 f.block(-23.543,.051,47.21,7.13,3.29,6.134,iron)
 for(let k=0;k<11;k++){
  const a=-20.872,z=33.206
  f.block(a,k*.354,z,.197,.355,19.585,k%2?milk:black,k%2?32:0,.61)
 }
 const side=V.frame(-20.73,43,0,-1)
 for(let j=0;j<3;j++){
  const a=2.643+j*5.411
  side.f.block(a,.448,-.077,2.22,2.825,.105,iron)
  makeup(art,j)(side.f,a,.514,.011,2.106,2.681)
 }
 side.f.block(17.722,.344,-.082,4.114,3.018,.113,milk,32,.75)
 type(art,'S E P H O R A','#191519','500',436,57)(side.f,17.722,1.966,-.006,3.732,.513)
 for(let j=0;j<11;j++){
  const a=-19.895-.021*j,z=27.021+j*1.528
  f.block(a,3.087,z,.055,.048,1.412,light,16)
 }
 const h=V.frame(-33.015,27.143,-1,0)
 for(let j=0;j<12;j++)h.f.block(-1.206,j*.383,-.075,10.752,.384,.241,j%2===0?iron:ivory,j%2===0?0:32,.53)
 const blush=[0xd2575e,0xec918e,0xa82336,0xe5ab9c,0xf6d6ce]
 const skin=[0xb07551,0xe5b597,0x8c543b,0xf9d9bc,0xf3ad6a]
 const perfume=[0x9c718a,0xa7644c,0xf6acc5,0xe5bd39,0xe7dff4]
 gondola(h.f,art,1.545,3.471,'L I P S',blush,rnd)
 gondola(h.f,art,-2.361,3.712,'F R A G R A N C E',perfume,rnd)
 gondola(h.f,art,-.15,7.675,'F A C E',skin,rnd)
 gondola(h.f,art,-6.324,4.621,'S K I N',skin,rnd)
 const back=V.frame(-30.44,33.655,-.36,.93295)
 for(let k=-1;k<=1;k++){
  gondola(back.f,art,k*4.186,0,['H A I R','E Y E S','B O D Y'][k+1],[perfume,blush,skin][k+1],rnd)
 }
 for(let i=0;i<3;i++){
  const x=-36+i*5.416
  for(let j=0;j<5;j++){
   const z=22.1+2.261*j
   if(x< -35&&z>27.4)continue
   f.block(x+1.843,roof(x,z)-.393,z,3.573,.052,.088,light,32)
   f.block(x+1.843,roof(x,z)-.327,z,3.677,.079,.14,iron)
  }
 }
}

export function glassHouse(scene,g,mat){
 const V=frontage(scene,g,mat,quincy,1024,base),{B,G,art,f}=V
 mirror(V.film)
 const letters=type(art,'S E P H O R A','#151319','500',498,71)
 const lit=type(art,'S E P H O R A','#fffcf8','500',498,71)
 const span=([a,z],dy)=>f.p(a,roof(a,z)+dy,z)
 const mid=[-26.24,32.873]
 for(const [i,A]of outline.entries()){
  const C=outline[(i+1)%outline.length]
  const M=V.along(...A,...C),{w,f:r}=M
  const h=roof(...A),H=roof(...C),y=3.01
  const skin=d=>[r.p(0,y,d),r.p(w,y,d),r.p(w,H,d),r.p(0,h,d)]
  const cap=(a,b,d,shade)=>B.poly([r.p(0,h+a,d),r.p(w,H+a,d),r.p(w,H+b,d),r.p(0,h+b,d)],shade)
  B.poly([span(mid,.091),span(A,.091),span(C,.091)],pewter,4)
  B.poly([span(mid,-.102),span(A,-.102),span(C,-.102)],0x756d65,32)
  B.poly([f.p(mid[0],0,mid[1]),r.p(0,0,0),r.p(w,0,0)],0xb1a498,4)
  r.block(w*.5,-.206,0,w,.218,.219,iron)
  const bands=Math.max(1,round(w/1.637))
  G.poly(skin(.012),milk)
  r.block(w*.5,y-.023,0,w,.054,.092,iron)
  r.block(0,0,0,.062,h,.116,iron)
  if(i>2&&i<15)r.block(0,2.961,-.355,.095,h-3.13,.112,pewter)
  for(let j=0;j<bands;j++){
   const x=w*j/bands,midH=h+(H-h)*j/bands
   if(i!==7&&j>0)r.block(x,.073,0,.037,midH-.089,.098,iron)
   if(j%3===0&&i!==7){
    r.block(x,.037,-.072,.081,midH-.183,.141,iron)
    r.block(x,y-.016,-.261,.071,.088,.341,pewter)
    r.beam([x,y,-.379],[x,midH-.181,-.269],.028,pewter,4)
   }
   if(i>2&&i<=16){
    r.beam([x,midH-.101,-.303],[x,midH-.163,-.31],.098,iron,7)
    r.block(x,midH-.19,-.303,.116,.045,.114,light,16)
   }
  }
  if(i===7){
   const n=w*.5
   glassEntry(M,n,.019,.015,4,w,2.616,black)
   r.block(n,2.685,.142,w+.236,.327,.473,iron)
   r.block(n,2.647,.27,w+.472,.052,.723,pewter)
   r.block(n,2.656,.565,w+.238,.019,.025,milk,16)
   letters(r,n,2.889,.259,4.068,.647)
   lit(r,n,2.91,.246,4.077,.648)
   for(let j=0;j<4;j++)r.block(w*(.13+.247*j),2.82,0,.038,.444,.058,iron)
   M.glass.panel(n,2.668,0,w,.332,milk)
  }else{
   M.glass.panel(w/2,.136,0,w,y-.132,milk)
   r.block(w*.5,-.034,0,w+.024,.188,.146,black)
  }
  cap(-.187,.109,.034,iron)
  cap(.105,.144,.038,pewter)
  B.poly([r.p(0,h-.187,.034),r.p(w,H-.187,.034),r.p(w,H-.187,-.349),r.p(0,h-.187,-.349)],iron)
  if(i<=2||i>=18){
   for(let j=0;j<13;j++){
    const a=j*.239
    r.panel(w/2,a,-.128,w,.243,j%2===1?milk:iron)
   }
  }
 }
 const n=V.along(...outline[5],...outline[6]).f
 n.block(.638,2.682,0,1.36,.288,.239,iron)
 const west=V.along(...outline[14],...outline[15])
 west.f.block(west.w/2,2.681,.122,4.433,.805,.317,iron)
 lit(west.f,west.w/2,2.781,.292,4.191,.657)
 const side=V.along(...outline[15],...outline[16])
 side.f.block(3.732,2.675,.131,5.297,.804,.289,black)
 lit(side.f,3.732,2.754,.302,5.012,.648)
 makeupRoom(V)
 for(let j=0;j<5;j++){
  const x=-19.133-j*.137,z=22.71+j*6.213
  V.S.light(scene,x+.966,z,2.819,0xffddcb,.332)
 }
 return V.finish('North Pavilion · Sephora',301,-27.62,31.691)
}

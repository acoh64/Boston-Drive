import * as T from 'three'
import {batch} from './architectural.js'
import {panelAtlas,ink,rect} from './panels.js'
import {areaDetail} from './publicWorks.js'
import {nightMix} from './nightState.js'
import {recordPavement} from './ride/pavement.js'

const {ceil,min}=Math
const rail=0x245346,stone=0xb4b0a5,cap=0xc9c6bb,steel=0x767773
// The rib pitch doubles as the photometric spacing. Use a wall wash over
// stained, board-formed concrete and give the lamps a long, broken highlight.
function material(){
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 m.customProgramCacheKey=()=>'storrow-2'
 m.onBeforeCompile=s=>{
  s.uniforms.cutDusk=nightMix
  s.vertexShader='attribute float finishId; varying vec4 lining;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   lining=vec4(uv,finishId,position.y);
   #include <begin_vertex>
  `)
  s.fragmentShader=`
   varying vec4 lining;
   uniform float cutDusk;
   float grain(vec2 v){
    return fract(52.982*fract(dot(floor(v),vec2(.06711,.0058388))))-.5;
   }
   float groove(float d,float w){
    float aa=clamp(fwidth(d)*.442,.0001,.483);
    return 1.-smoothstep(w-aa,w+aa,abs(fract(d+.5)-.5));
   }
  `+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   vec2 q=lining.xy;
   float x=q.x,y=q.y;
   float id=floor(lining.z+.25);
   float roof=step(3.5,id);
   float noise=grain(q*72.);
   float pool=pow(.5+.5*cos(x*1.04719755),2.);
   vec3 tone=diffuseColor.rgb;
   vec3 warm=vec3(1.,.786,.459);
   if(id==1.||id==4.){
    float wheel=abs(y)-1.84;
    float polish=1.-smoothstep(.15,.317,abs(abs(wheel)-.826+noise*.054));
    tone*=1.+noise*.32-.185*polish+.146*grain(q*vec2(2.,22.))-.265*groove(x/13.675,.0025);
    tone*=1.-.175*groove((y+.184)/3.84,.017);
    float splash=pow(max(0.,1.-.37*abs(abs(y)-3.66)),3.);
    totalEmissiveRadiance+=warm*roof*(.018+.031*pool+splash*pool*.081+polish*.018);
   }else if(id==2.||id==5.){
    float ripple=grain(q*vec2(6.,.7))+.366*grain(q*vec2(35.,.54));
    float leak=groove(x/5.6,.139)*(.73+.364*sin(17.*x)+.15*noise);
    tone*=1.+.108*noise+.155*ripple-.245*leak-.17*groove(x/5.6,.0024)-.11*groove(y/.817,.009);
    tone*=.426+.574*smoothstep(.04,1.74,y+.36*ripple);
    float beam=pool*(.6+.8*smoothstep(.01,3.15,y));
    totalEmissiveRadiance+=roof*tone*warm*(.204+beam*.899);
   }else if(id==6.){
    tone*=.94+.22*noise-.39*groove(x/.554,.038);
    totalEmissiveRadiance+=tone*warm*.141*pool;
   }else if(id==7.){
    totalEmissiveRadiance+=vec3(3.6,3.16,1.98);
   }else if(id==8.)totalEmissiveRadiance+=tone*.176;
   if(id>3.5)tone*=.34+.23*cutDusk;
   diffuseColor.rgb=tone;
  `)
 }
 return m
}
function portalSigns(art){
 const id=(top,row,lower,right)=>art.plate(top,308,130,(c,w,h)=>{
  rect(c,0,0,w,h,'#d3dbc2',9)
  rect(c,4,4,w-8,h-8,'#337052',6)
  const x=right?124:185
  ink(c,top,x,25,37,216,'#fffde1')
  ink(c,row,x,63,28,203,'#fffde1')
  ink(c,lower,x,101,32,208,'#fffde1')
  c.save();c.translate(right?264:42,62);c.scale(right?1:-1,1)
  c.beginPath();c.moveTo(-12,43);c.quadraticCurveTo(-12,1,17,-24);c.strokeStyle='#faf4de';c.lineWidth=11;c.stroke()
  c.beginPath();c.moveTo(29,-41);c.lineTo(-14,-29);c.lineTo(18,-4);c.closePath();c.fillStyle='#faf4de';c.fill()
  c.restore()
 })
 const low=art.plate('clearance',336,68,(c,w,h)=>{
  rect(c,0,0,w,h,'#24252a',7);rect(c,4,4,w-8,h-8,'#edb340',6);ink(c,'CLEARANCE  10′–0″',166,34,36,319,'#242421')
 })
 const left=id('Expressways','NORTH & SOUTH','Gov’t Center',false)
 const right=id('Downtown','Boston','EXIT   RIGHT',true)
 const no=art.plate('wrongway',215,80,c=>{
  rect(c,0,0,215,80,'#f6f9ec',7);rect(c,5,5,205,70,'#a9262b',6)
  ink(c,'WRONG WAY',107,40,32,186)
 })
 return {left,right,low,no}
}
function gate(g,A,s,art,goingIn){
 const d=goingIn?s.entrance:s.exit,v=goingIn?1:-1
 const {x,z,dx,dz}=s.sample(d,0,5.6),ground=g.height(x,z),bottom=s.h(d)
 const f=A.frame(x,z,-v*dz,v*dx,bottom)
 const w=s.w,H=ground-bottom+.693,t=H-3.573
 f.block(0,3.562,-.307,w*2+.784,t,.749,stone,5)
 f.block(0,3.557,.047,w*2+.13,.363,.19,steel)
 f.block(0,3.924,.083,w*2+.123,.068,.206,cap)
 f.block(0,H-.09,-.096,w*2+.898,.111,.51,cap)
 for(const h of [H+.039,H+.942])f.block(0,h,-.141,w*2+.914,.063,.071,rail)
 const N=ceil((2*w+.852)/.144)
 for(let i=0;i<=N;i++)f.block((i/N-.5)*(w*2+.81),H,-.14,i%16?.026:.096,.988,.056,rail)
 if(goingIn&&s.id===1){
  art.left(f,-3.236,H-.947,.194,3.089,1.329)
  art.right(f,3.155,H-.947,.194,2.806,1.314)
  art.low(f,0,H-1.272,.194,3.191,.651)
 }else if(goingIn)art.low(f,0,H-.84,.194,3.467,.715)
 else for(const a of s.id===1?[-1,1]:[0])art.no(f,a*2.613,H-.953,.188,1.879,.743)
}
function sweep(ctx,s){
 const {A,B,g,art,gateArt}=ctx,{gore,junction}=g.trench
 const main=s.id===1
 const wallcolor=0xbfb9a9
 const F=d=>{
  const {x,z,dx,dz}=s.sample(d,0,5.6)
  return B.frame(x,z,-dz,dx,s.h(d))
 }
 const p=(d,u,h)=>{
  const a=s.sample(d,u,5.6)
  const end=min(s.length-d,s.entrance?d:Infinity)
  const surface=s.h(d)
  const y=h===null?g.height(a.x,a.z)+.63:surface+(end<5?(1-end/5)*(g.height(a.x,a.z)-surface):0)+.022+h
  return [a.x,y,a.z]
 }
 // At the gore use the opposite edges of one cross section, so that
 // the pavement joins the divergent exit without a gap.
 const width=(d,sign,open)=>sign===1&&main&&open?s.edge(min(d,gore-.002),sign):s.w
 const marks=[s.start,s.length,...s.points.map(p=>p.d).filter(d=>d>s.start)]
 if(main)marks.push(gore,junction-57)
 marks.sort((x,y)=>x-y)
 for(let k=0;k+1<marks.length;k++){
  const a=marks[k],b=marks[k+1],n=ceil((b-a)/2.823)
  if(b-a<.002)continue
  const covered=a>=s.entrance-.001&&b<s.exit+.01
  const wide=main&&b<=gore+.001
  const w=sign=>d=>width(d,sign,wide)
  for(let j=0;j<n;j++){
   const d=a+(b-a)*j/n,D=a+(b-a)*(j+1)/n
   const r=d=>w(1)(d)
   const strip=(l,L,u,U,y,Y,tone,t,u0=y,u1=Y)=>{
    const points=[p(d,l,y),p(D,L,y),p(D,U,Y),p(d,u,Y)]
    B.poly(points,tone,t,[d,u0,D,u0,D,u1,d,u1])
    return points
   }
   const R=r(d),RR=r(D)
   recordPavement(g.trench,strip(-s.w-.017,-s.w-.017,R+.017,RR+.017,0,0,0x646265,covered?4:1,-s.w,R))
   if(covered){
    strip(-s.w-.169,-s.w-.169,R+.165,RR+.165,4.12,4.12,0x4f4c42,6,-s.w,R)
    strip(0,0,.274,.274,3.697,3.697,steel,6,0,.27)
    strip(.13,.13,.13,.13,3.712,4.13,0x4e5146,6)
   }
   for(const e of [-1,1]){
    const z=w(e)(d)*e,Z=w(e)(D)*e
    const line=(a,b,y,Y,color,t=0,v=y,V=Y)=>strip(z+a*e,Z+a*e,z+b*e,Z+b*e,y,Y,color,t,v,V)
    line(-.873,-.735,.019,.019,e<0&&main?0xf6c550:0xfaf6e6,covered?8:0)
    line(-.447,-.421,0,.161,0x8f887d)
    line(-.421,0,.161,.161,0x9e9788)
    line(0,0,.136,covered?4.19:null,wallcolor,covered?5:2,0,4.2)
    if(!covered){
     const top=(d,u,offset=0)=>{
      const a=p(d,u,null);a[1]+=offset
      return a
     }
     const side=(l,r,h,H,tint)=>{
      const a=z+e*l,b=Z+e*l,c=Z+e*r,m=z+e*r
      A.poly([top(d,a,h),top(D,b,h),top(D,c,H),top(d,m,H)],tint)
     }
     side(-.091,.693,0,0,cap)
     side(.689,.689,0,-.861,stone)
     side(-.095,-.095,-.208,0,cap)
     for(const q of [.043,.921]){
      side(.107,.176,q,q,rail)
      side(.11,.11,q,q+.075,rail)
      side(.176,.176,q,q+.075,rail)
     }
     const count=ceil((D-d)/.151)
     for(let i=0;i<count;i++){
      const k=i/count,u=d*(1-k)+D*k,v=z*(1-k)+Z*k+.142*e
      const [x,y,z0]=top(u,v)
      const {dx,dz}=s.sample(u)
      A.frame(x,z0,dx,dz,y).block(0,.018,0,i?.029:.089,1.014,.036,rail)
     }
    }else{
     line(-.113,-.113,2.766,2.812,0x5c5a48)
     line(0,-.144,2.822,2.822,steel)
     for(let i=ceil(d/6);i*6<D;i++){
      const m=6*i,q=F(m),u=w(e)(m)*e
      q.block(u-.203*e,2.89,0,.51,.093,.714,0xbeb8a4)
      q.block(u-.213*e,2.866,0,.479,.041,.639,0xffebbf,7)
     }
    }
   }
  }
  if(covered)for(let i=ceil(a/3);i*3<b;i++){
   const d=3*i,R=w(1)(d),q=F(d),h=3.577
   q.block((R-s.w)/2,h,0,R+s.w+.172,.081,.287,0x8e876f)
   q.block((R-s.w)/2,h+.042,0,R+s.w+.172,.467,.061,steel)
   if(i%7===1)art.plate('rib'+i,85,47,c=>ink(c,'B'+i,42,23,32,78,'#191b1a'))(q,-s.w+.472,h+.284,.035,.205,.12)
  }
 }
 if(main){
  for(let d=0;d<s.length;d+=9){
   const q=F(d)
   q.block(0,.021,0,.123,.011,3.257,0xf6f1dd,8)
  }
  for(let d=junction-34;d<gore;d+=3){
   const q=F(d),n=min(1,(d-junction+34)/65)
   q.block(3.388,.022,0,.127,.015,n>.49?3.27:1.21,0xe9e7d6,8)
   if(n>.71){
    q.block(3.492+n,.022,0,.181,.016,3.27,cap,8)
    if(n>.832)q.beam([3.391,.038,.551],[3.493+n,.038,-.211],.063,cap,4)
   }
  }
  for(const d of [junction-11,junction+28]){
   const f=F(d)
   f.block(5.811,2.951,0,3.423,.603,.124,0x17231e)
   art.plate('exit-right',334,62,c=>{
    rect(c,0,0,334,62,'#11684c')
    ink(c,'ARLINGTON ST    ↗',167,32,37,307)
   })(f,5.811,3.248,.074,3.366,.574)
  }
 }else if(s.id===2){
  const f=F(s.start)
  const seam=g.trench.lines[0]
  for(const [height,shade] of [[.019,0x585756],[4.146,0x433c35]]){
   const point=(d,u,track)=>{
    const a=track.sample(d,u,5.6)
    return [a.x,track.h(d)+height,a.z]
   }
   B.poly([point(gore-1.111,4.496,seam),point(s.start+1.229,-s.w,s),
    point(s.start+1.229,s.w,s),point(gore-1.111,11.13,seam)],shade)
  }
  f.block(-2.953,.013,-.419,.684,4.122,.936,stone,5)
  f.block(-2.943,.16,.101,.672,2.241,.077,0xe9ab21)
  for(let i=0;i<5;i++)f.block(-2.943,.241+i*.453,.151,.68,.199,.043,0x202322)
 }
 if(s.entrance)gate(g,A,s,gateArt,true)
 gate(g,A,s,gateArt,false)
}
export function storrowLining(scene,g,mat){
 if(!g.trench)return
 const group=new T.Group(),art=panelAtlas(1024),A=batch(T,mat),B=batch(T,material())
 const ctx={A,B,g,art,gateArt:portalSigns(art)}
 for(const s of g.trench.lines)sweep(ctx,s)
 const top=A.mesh('Storrow · parapets and portals')
 const cut=B.mesh('Storrow · cut and cover, Otter exit and Berkeley underpass')
 group.add(top,cut)
 art.finish(group,'Storrow Tunnel · overhead signs')
 areaDetail(scene,'Storrow Drive Tunnel',-48,-173,825,group)
}

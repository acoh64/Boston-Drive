import * as T from 'three'
import {site,shrub,areaDetail} from '../publicWorks.js'
import {batch} from '../architectural.js'
import {ink,rect,panelAtlas} from '../panels.js'
import {script,mark,type,counterArt} from './redSign.js'
import {floorPlan} from './space.js'

const {PI,sin,cos}=Math
const brick=0x894537,band=0x742e26,stone=0xe3d3b9,iron=0x272329,frame=0x29282b
const chalk=0xfff9ed,red=0xb51f23,cream='#fffbed'
const u=-.073907,v=.997265
export const harBurger=floorPlan({
 id:'jfk',name:'Tasty Burger',district:'Harvard Square',address:'40 JFK St',street:'John F. Kennedy Street',
 short:'JFK St',x:-3703.04,z:-2065.91,yaw:-Math.atan2(27.3,52.09),y:6.71,color:'#e15a44',
 outside:[-.92,4.09],start:[1.56,4.122,7.81,5.372],exit:[1.51,4.108,-1,4.052],
 threshold(a,d){if(d>2.96&&d<5.24&&a>-.592&&a<1.34)return -.043},
 limits:[1.379,19.961,1.151,10.604],
 fixtures:[[0,2.1,0,3.149,1],[0,2.092,5.146,7.42,1],[0,1.91,7.39,10.74],[0,20.96,0,2.067,1],
  [5.911,21,5.718,11.408,1],[1.41,5.92,8.984,11.73],[4.961,6.417,7.461,10.971],
  [15.071,20.972,4.92,6,1],[16.232,20.982,3.019,4.946,1]],
 stations:[
  ['order','Order at the counter',8.123,5.245,8.123,6.761,'burger'],
  ['pool','Downstairs pool',3.238,8.529,3.816,9.93,'pool'],
  ['seat','Window seat',9.787,2.321,9.776,.971,'seat']
 ]
})
function upper(f,art,x1,x2,n,skirt=3.305,backup=false){
 const w=x2-x1,c=(x1+x2)/2,step=w/n,top=backup?12.76:15.94
 f.block(c,skirt,-.253,w,top-skirt,.23,brick,2)
 for(const [y,h,d,b,m]of [[skirt,.223,-.086,.34,band],[3.47,.583,-.118,.342,brick],
  [4.02,.118,-.049,.411,brick],[4.137,.066,-.051,.451,band],[4.211,.09,-.041,.332,brick],
  [top-.37,.2,-.086,.44,brick],[top-.183,.098,-.058,.407,band],[top-.088,.1,-.062,.533,iron]]){
  f.block(c,y,d,w,h,b,m,m===iron?0:2)
 }
 // Vary header lengths at every other course. The dark recessed sash
 // windows have full-height piers between two-light panes.
 for(let i=0;i<=n;i++){
  const a=x1+i*step
  const width=backup?.347:i===0||i===n?.585:.72
  const xp=a+(i===0?.5:i===n?-.5:0)*width
  f.block(xp,4.261,-.037,width,top-4.64,.255,brick,2)
  for(let j=0;j<(backup?18:27);j++)if((i+j)%3!==2||j%2===0){
   const ww=.271+.216*(j%2)
   const X=i===0?a+ww/2:i===n?a-ww/2:a
   if(i===0||i===n||i%3===1)f.block(X,4.351+.407*j,.078,ww,.371,.085,j%4?stone:0xe0c9a2,4)
  }
  if(i===n)continue
  const x=a+step/2
  for(const [l,y,h] of (backup?[[0,4.83,2.578],[1,8.857,2.451]]:[[0,4.806,2.547],[1,8.817,2.774],[2,12.953,2.206]])){
   const r=y+h
   f.block(x,y-.569,-.076,step,.57,.211,brick,2)
   f.block(x,r,-.091,step,l===2?.416:.987,.263,brick,2)
   const sizes=l===2?[[0,step-1,3]]:l===1||step<4?[[-.217,.349,2],[.217,.349,2]]:[[-.281,.281,2],[0,.173,1],[.281,.281,2]]
   for(const [k,ratio,count]of sizes){
    const j=x+step*k,span=ratio>1?ratio:step*ratio
    f.block(j,y,-.081,span,h,.141,frame)
    f.block(j,y-.073,.001,span+.15,.098,.287,stone,4)
    f.block(j,r-.029,.01,span+.135,.119,.261,l===2?band:stone,4)
    for(const s of [-1,1])f.block(j+s*span*.5,y,-.063,.122,h,.224,brick,2)
    for(let m=0;m<count;m++){
     const b=j+span*((m+.5)/count-.5)
     f.panel(b,y+.065,.001,span/count-.104,h-.138,l===0?0x687576:0xa0a5a5,l===0||(i+l*7+m*3)%6?8:11)
     if(l===0){
      f.panel(b,y+.596,.016,span/count-.108,1.373,0x2a2a2c)
      for(const j of [.53,1.971])f.panel(b,y+j,.026,span/count-.104,.044,chalk)
     }else if(l===1)f.panel(b,y+h*.68,.024,span/count-.094,.049,iron)
    }
   }
   if(l===0){
    const s=['BARRE','&','SOUL'][(i+(x1<0?1:0))%3]
    type(art,s,s==='&'?'#9ce1c9':cream,s==='&'?'italic bold 86px Georgia':'500',263,92)(f,x,5.749,.069,s==='&'?.643:step*.564,.621)
   }
  }
 }
}
function pillar(f,x,w=.431){
 f.block(x,-.679,-.267,w+.066,.988,.612,stone,4)
 f.block(x,.284,-.277,w,3.16,.587,brick,2)
 f.block(x,.268,-.262,w+.084,.125,.627,0xc4b094,4)
 f.block(x,3.211,-.25,w+.074,.09,.688,band,2)
}
// Each opening wraps behind the brick at the corner. Only the street
// mullions and decals are permanent. The near glass uses the room probe.
function screen(f,art,x1,x2,n,door=0,dummy=false,top=3.31){
 const x=(x1+x2)/2,w=x2-x1,z=-.391
 if(dummy)f.panel(x,-.26,z-.057,w,top+.24,0xc2babe,11)
 for(let m=0;m<=n;m++){
  const a=x1+w*m/n
  f.block(a,-.12,z,.054,top+.12,.078,frame)
  if(m===n)break
  const c=a+w/(2*n)
  if(door){
   f.block(c,0,z,w/n,.187,.076,frame)
   f.block(c,2.161,z,w/n,.128,.074,frame)
   const k=c+(m===0?1:-1)*(w/n/2-.111)
   for(const y of [.831,1.335])f.beam([k,y,z+.129],[k,y,z-.08],.014,0x969398)
   f.beam([k,.806,z+.129],[k,1.367,z+.129],.019,0xdbd3c3,9)
  }else f.block(c,.936,z,w/n,.041,.067,dummy?iron:chalk)
 }
 f.block(x,2.693,z,w,.051,.084,frame)
 if(!dummy)f.block(x,2.731,z+.041,w,.028,.021,0xff422a,16)
 f.block(x,-.481,z,w,.482,.136,door?iron:stone,4)
 f.block(x,top-.066,z,w,.066,.083,frame)
}
export function neonBurger(art){
 return art.plate('JFK · halo letters',786,171,(c,w,h)=>{
  for(const [col,t,y]of [['#52201a',17,21],['#b32320',16,13],['#f53025',12,11],[cream,7,11]])script(c,19,y,747,137,'both',col,t)
 })
}
function glass(f,art){
 const bow=mark(art)
 for(const x of [.249,5.229,10.478,15.69,20.845])pillar(f,x,x===.249?.542:.459)
 for(const [l,r] of [[.5,5.034],[5.436,10.262],[10.69,15.467],[15.909,20.644]]){
  screen(f,art,l,r,4)
  bow(f,(l+r)/2,1.257,-.341,.907,.316)
 }
 neonBurger(art)(f,2.758,3.186,.288,4.191,.911,0xffeddb,1.42)
}
const signBand=[-3.393,3.102,.288,4.77,1.063]
export function jfkLetters(fraction){
 const [center,y,z,w,h]=signBand,x=center+w*fraction
 const p=harBurger.world(u*x-v*z,-v*x-u*z)
 return new T.Vector3(p.x,harBurger.y+y+h/2,p.z)
}
function doors(f,art){
 for(const x of [-.29,-6.949,-11.29,-15.169])pillar(f,x)
 screen(f,art,-3.042,-.46,2)
 screen(f,art,-5.196,-3.042,2,true)
 screen(f,art,-6.827,-5.196,1)
 screen(f,art,-11.143,-7.147,4)
 neonBurger(art)(f,...signBand,0xffefda,1.38)
 type(art,'40',cream,'bold',91,65)(f,-4.106,2.283,-.332,.344,.286)
 const marquee=art.plate('Lower floor',412,164,(c,w,h)=>{
  for(const [a,y,t]of [['DOWNSTAIRS',28,48],['IS NOW OPEN',81,41],['BAR  ·  POOL  ·  EVENTS',136,30]])ink(c,a,w*.5,y,t,400,cream)
 })
 marquee(f,-1.807,1.951,-.34,2.237,.946)
 mark(art)(f,-4.601,1.395,-.319,.732)
 const clock=art.plate('JFK hours',203,203,(c,w,h)=>{
  c.beginPath();c.arc(101,101,94,0,2*PI);c.strokeStyle=cream;c.lineWidth=5;c.stroke()
  for(const [a,y]of [['HOURS',56],['EVERY DAY',99],['11 AM – LATE',138]])ink(c,a,101,y,24,159,cream)
 })
 clock(f,-3.586,1.285,-.339,.677)
 type(art,'BAR  DOWNSTAIRS',cream,'bold',368,61)(f,-9.083,1.729,-.335,3.496,.589)
 type(art,'LOOK UP',cream,'bold',261,52)(f,-9.083,2.368,-.335,2.166,.397)
 f.block(-4.109,-.401,-.172,2.168,.358,.915,0xb6ae9c,4)
 counterArt(art)(f,-6.89,.203,.181,.548,.86)
}

function wing(f,art){
 for(const x of [25.64,31.37,36.38,46.4,52.74,58.413])pillar(f,x,.591)
 screen(f,art,21.087,25.39,4,0,true)
 screen(f,art,25.92,27.066,1,1,true)
 screen(f,art,27.078,31.19,4,0,true)
 screen(f,art,31.623,36.139,4,0,true)
 f.panel(33.906,-.219,-.341,4.531,1.268,0xf4f1e6)
 for(const [x,o]of [[49.485,0],[55.647,1]]){
  screen(f,art,x-2.816,x+2.731,5,0,true)
  f.block(x,2.817,.125,5.53,.593,.29,o?0x292831:0x721e21)
 }
 for(let i=0;i<3;i++)f.block(26.118,-.326+i*.091,.144-i*.246,1.774,.114,.957-i*.304,stone,4)
 f.block(26.151,2.594,.05,10.275,.877,.308,0xfff3d9)
 f.block(26.151,3.445,.187,10.304,.045,.121,iron)
 const taco=art.plate('Tenoch · Cambridge',669,80,(c,w,h)=>{
  for(const [s,x]of [['TENOCH',144],['MEXICAN',526]])ink(c,s,x,h*.522,h*.913,259,'#cb561c','900')
  c.beginPath();c.arc(329,40,38,0,PI*2);c.fillStyle='#bd341d';c.fill()
  c.fillStyle='#f9ca55';c.beginPath();c.arc(329,52,26,-PI,0);c.fill()
  ink(c,'T',329,44,34,31,'#533029')
 })
 taco(f,26.151,2.677,.214,7.774,.715)
 for(let j=0;j<5;j++){
  const x=21.76+j*2.164
  f.beam([x,3.527,.066],[x,3.88,.612],.028,iron)
  f.beam([x,3.88,.612],[x,3.671,.716],.023,iron)
  f.lathe(x,.712,[[0,3.541],[.146,3.541,0xffedc6,16],[.174,3.551],[.042,3.689],[0,3.696]],iron,9)
 }
 f.block(23.267,.02,-.323,4.174,.513,.012,0xd76920)
 type(art,'TORTAS   ·   TACOS   ·   BURRITOS',cream,'900',436,55)(f,23.267,.094,-.303,3.916,.36)
 f.block(29.09,.176,-.328,3.934,.584,.02,0xf1dfba)
 taco(f,29.09,.311,-.298,3.529,.365)
 // Broad steps into the public arcade under the bowed marquee.
 const x=41.364
 for(let j=0;j<4;j++)f.block(x,-.495+j*.162,-.666-j*.18,9.612,.17,3.636-j*.401,0xcac3b8,4)
 f.panel(x,.084,-2.219,9.67,3.517,0x241b1c)
 for(const s of [-1,1]){
  f.block(x+s*4.798,.068,-1.126,.285,3.447,2.281,brick,2)
  f.block(x+s*3.113,.043,-2.134,2.823,3.126,.125,iron)
  f.panel(x+s*3.113,.134,-2.064,2.651,2.491,0x967351,11)
  type(art,'THE GARAGE',cream,'900',331,63)(f,x+s*3.113,1.334,-2.048,2.465,.477)
 }
 for(const q of [-.8,.8]){
  f.block(x+q,.121,-2.131,1.535,2.648,.171,iron)
  f.panel(x+q,.241,-2.032,1.415,2.406,0xa3b1b8,8)
  f.block(x+q,1.104,-1.961,1.593,.062,.077,stone)
 }
 for(const q of [-4.25,-.72,.72,4.25]){
  for(const t of [0,.93])f.beam([x+q,.062-.48*t,.913*t],[x+q,.966-.488*t,.913*t],.023,iron)
  f.beam([x+q,1.017,-.087],[x+q,.421,1.028],.023,iron)
 }
 f.block(x,2.949,-.94,9.74,.372,2.411,iron)
 const blade=type(art,'T H E    G A R A G E',cream,'900',591,92,'#ad2629')
 const at=(s,y,d=0)=>f.p(x+s*4.694,y,.364+1.168*(1-s*s)+d)
 for(let j=0;j<28;j++){
  const l=j/28,r=(j+1)/28,L=2*l-1,R=2*r-1
  blade.strip([at(L,2.836),at(R,2.836),at(R,3.856),at(L,3.856)],l,r)
  for(const y of [2.801,3.875])f.beam([(L*4.694+x),y,.364+1.168*(1-L*L)],[(R*4.694+x),y,.364+1.168*(1-R*R)],.039,iron,5)
 }
}
function sideWing(f,art){
 const x=-13.374
 screen(f,art,-14.975,-11.483,3,0,true)
 f.block(x,2.674,.146,3.786,.736,.394,red)
 type(art,'THE GARAGE',cream,'900',355,60)(f,x,2.799,.351,3.35,.509)
 const flag=art.plate('The Garage · flag',150,628,(c,w,h)=>{
  rect(c,0,0,w,h,'#af2223')
  ink(c,'THE',75,45,54,125,cream,'900')
  for(let i=0;i<6;i++)ink(c,'GARAGE'[i],75,126+89*i,96,115,cream,'900')
 })
 const a=-15.111
 for(const y of [2.983,7.863])f.beam([a,y,0],[a,y,1.546],.035,iron)
 for(const s of [-1,1]){
  const p=[s===1?1.392:.277,s===1?.277:1.392]
  const k=d=>f.p(a+s*.031,3.027,d)
  const h=d=>f.p(a+s*.031,7.811,d)
  flag.face([k(p[0]),k(p[1]),h(p[1]),h(p[0])])
 }
 for(const i of [-22.729,-27.934,-33.128])pillar(f,i,.583)
 for(const [l,r,n,text,col,paper]of [[-33.353,-22.94,8,'AT&T','#ffffff',0x2d3032],[-22.464,-15.394,6,'Kyōyo Haus','#5c4134',0xf3e8dd]]){
  const a=l+(r-l)/n
  screen(f,art,l,a,1,true,true)
  screen(f,art,a,r,n-1,false,true)
  f.block(l+.074,0,-.191,.138,3.248,.474,brick,2)
  if(n===8){
   for(const q of [-1,1]){
    const j=(l+r)*.5+2.34*q
    f.block(j,.014,-.324,1.119,1.82,.028,0x304359)
    type(art,'5G',cream,'bold',152,106)(f,j,1.166,-.303,.744,.53)
    f.panel(j,.73,-.296,.376,.354,0x148ce1)
   }
  }else{
   type(art,'MATCHA   •   GELATO','#5b4237','bold',277,55)(f,(a+r)/2,.723,-.303,3.006,.55)
   f.panel((a+r)/2,.675,-.314,r-a-.11,.622,0xece5d9)
  }
  const c=(l+r)/2
  f.block(c,2.693,-.024,r-l,.719,.526,paper)
  type(art,text,col,'bold',248,61)(f,c,2.782,.253,2.32,.498)
  if(n===8){
   f.panel(c-1.298,2.712,.264,.603,.656,0x278edf)
   for(let j=0;j<5;j++)f.panel(c-1.298,2.748+j*.128,.269,.493,.032,chalk)
  }
  f.block((a+r)/2,0,-.321,r-a,.613,.04,paper)
 }
}
// The row of café tables sits behind galvanized street-edge flower boxes.
export function cafeTable(f,color=0xb02227,umbrella=true){
 const m=0x474346
 f.lathe(0,0,[[.261,.01],[.243,.032],[.043,.057],[.034,.714],[.373,.714],[.389,.749],[0,.751]],m,14)
 for(const s of [-1,1]){
  const x=.63*s
  for(const k of [-1,1]){
   f.beam([x-.223,.031,k*.18],[x+.189,.438,k*.18],.014,m)
   f.beam([x+.223,.031,k*.18],[x-.189,.438,k*.18],.014,m)
  }
  for(let i=0;i<5;i++)f.block(x,.394,(i-2)*.083,.417,.035,.062,m)
  f.block(x+s*.218,.424,0,.037,.404,.425,m)
  f.block(x+s*.22,.81,0,.053,.039,.451,m)
 }
 if(!umbrella)return
 f.beam([0,.182,0],[0,2.754,0],.024,0x999699,8)
 f.lathe(0,0,[[1.078,2.019],[1.079,2.193],[.432,2.446],[.39,2.479],[.406,2.519],[.061,2.641],[.064,2.671,m],[0,2.681,m]],color,8)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  f.beam([0,2.571,0],[1.063*cos(a),2.188,1.063*sin(a)],.009,0xb8a397)
 }
}
function outside(S,B){
 for(const x of [10.19,12.716,15.503,19.126,22.166,24.232,28.679,31.162,34.365,37.042,39.361]){
  const r=S.ground(x,3.052)
  r.block(0,0,0,1.693,.529,.559,0x777577,4)
  r.block(0,.49,0,1.778,.087,.633,0xa6a29a)
  r.block(0,.572,0,1.692,.017,.566,0x574134)
  for(let j=0;j<6;j++)shrub(B,r,(j-2.5)*.292,.529,j%2?.066:-.066,.51,.408+.177*cos(x+j),[0x839736,0x475927,0x973555,0xbe554e,0x648632][(j+Math.floor(x))%5],x+j,4)
  S.post(x,3.055,.367)
 }
 for(const x of [11.119,13.341,15.615,19.443,22.433,24.614,28.685,31.016,33.561]){
  cafeTable(S.ground(x,1.908),x<21?0xb5272a:0xba3522,x!==13.341&&x!==24.614)
  S.post(x,1.908,.329)
 }
 for(const x of [7.911,17.37,32.7]){
  S.tree(x,3.016,.786,0x8cae55)
  S.post(x,3.016,.152)
 }
}
export function garageBlock(scene,g,mat){
 const b=harBurger,B=batch(T,mat),S=site(B,g,b.x,b.z,-b.yaw)
 const f=S.F(0,0,1,0,b.y),j=S.F(0,0,u,v,b.y)
 S.clear((x,z)=>x>-.5&&x<42&&z>.01&&z<3.61||z<0&&z> -11.46&&x<.74&&x> -3.027)
 const group=new T.Group(),art=panelAtlas(1024)
 upper(f,art,0,58.814,10)
 upper(j,art,-21.63,0,4)
 upper(j,art,-33.517,-21.63,2,3.332,true)
 glass(f,art)
 doors(j,art)
 wing(f,art)
 sideWing(j,art)
 S.light(scene,3,.744,3.492,0xff9879,.263)
 S.light(scene,-.4,-3.91,3.09,0xff895c,.316)
 S.light(scene,26.176,.712,3.112,0xffecc5,.48)
 scene.add(B.mesh('The Garage · warehouse storefronts on JFK & Mt Auburn'))
 art.finish(group,'The Garage · letters & marquee')
 const near=batch(T,mat)
 outside(site(near,g,b.x,b.z,-b.yaw),near)
 group.add(near.mesh('Mt Auburn Street · tables, parasols & coleus'))
 areaDetail(scene,'Harvard Square · JFK Street retail',b.x+12,b.z,165,group)
 const F=batch(T,mat)
 site(F,g,b.x,b.z,-b.yaw).F(0,0,1,0,b.y).panel(10.37,0,-.584,20.63,3.329,0x8a8684,11)
 site(F,g,b.x,b.z,-b.yaw).F(0,0,u,v,b.y).panel(-5.686,0,-.566,11.214,3.329,0x8a8684,11)
 const lod=new T.LOD(),far=F.mesh('The Garage · far glazing')
 lod.update=cam=>{
  const p=cam.matrixWorld.elements
  far.visible=(p[12]-b.entrance.x)**2+(p[14]-b.entrance.z)**2>56**2
 }
 lod.add(far);scene.add(lod)
}

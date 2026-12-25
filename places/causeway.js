import * as T from 'three'
import {site,areaDetail} from '../publicWorks.js'
import {batch} from '../architectural.js'
import {ink,panelAtlas,rect} from '../panels.js'
import {windowUnit} from '../shops/elevations.js'
import {host,cutFront,foundation,addStore} from './entry.js'
import {duplex} from './duplex.js'
import {type} from './redSign.js'

const {cos,sin,PI,hypot,round}=Math
const soot=0x383335,iron=0x3e3e40,cream=0xefd9bd,bronze=0x564639,brick=0xaf5f4a,lintel=0x87533c,granite=0x938378
export const harp=duplex({
 id:'harp',name:'The Harp',street:'Causeway Street',district:'North Station',address:'85 Causeway St',boston:true,
 short:'Causeway St',color:'#fcc253',x:1030.7915,z:-1182.465,yaw:-2.51474726,y:3.074,
 outside:[-5.894,-1.103],exit:[-5.908,1.087],start:[-5.926,2.185,-5.332,9.744],
 upstairs:'The Harp · Lower level',
 threshold(a,d){if(a>-7.026&&a< -4.841&&d<.778&&d>-.421)return -.057}
},{
 limits:[-15.354,5.229,.66,25.769],
 fixtures:[
  [-17.462,-9.614,-.101,7.592],
  [-9.694,-7.473,-.2,3.514],[-4.349,6.918,.2,3.36,1],[2.188,6.191,2.717,12.187,1],
  [-7.954,1.078,5.262,13.233,1],[-10.696,-9.307,8.948,16.194],
  [-17.37,-10.007,16.023,29.72],[-14.476,-12.196,12.787,14.012],
  [1.273,6.934,12.002,22.151],[-8.24,.008,14.451,18.563,1],
  [-8.24,.008,19.464,21.882,1],[-10.692,5.489,23.549,28.55,1]
 ],
 stations:[
  ['tv','Watch the game',-4.615,4.521,-3.577,8.454,'tv'],
  ['shoot','Shootout',-3.637,22.857,-3.71,25.826,'trophy'],
  ['fan','Meet Danny',1.599,7.642,-1.017,8.024,'mic'],
  ['quiz','Sports trivia',-8.786,15.756,-6.236,16.201,'star'],
  ['window','Causeway view',.728,3.809,.812,-10.872,'look']
 ],via:[[-8.554,4.624],[-8.649,13.786],[1.701,4.353],[.699,22.637]]
},{
 limits:[-11.89,4.522,5.888,25.404],
 fixtures:[[-9.308,-5.264,7.273,14.088,1],[-4.548,4.914,5.184,9.267],
  [1.798,5.468,9.142,19.899],[-12.282,-8.972,16.073,24.852],[-6.872,.584,20.947,26]],
 stations:[
  ['dj','DJ booth',-3.618,19.867,-3.417,22.273,'song'],
  ['party','Dance floor',.827,14.759,-5.432,19.738,'star']
 ],via:[[-10.978,14.853],[-4.533,13.85]]
},{x:-11.318,d:8.753,span:.594,run:6.693,rise:-3.492})

// Street-centre estimates are misleading here. The public mesh contains
// nearly the whole block. Work in a frame on the 19.9 m Causeway face.
export const corner=[-15.51,-2.843],portland=[-17.361,-38.601],edge=[-12.321,0],end=[7.603,0]
const frontSlot=3.287
export const hp=frontSlot
export function along(S,start,finish,y=harp.y){
 const [x,z]=start,[X,Z]=finish,len=hypot(X-x,Z-z)
 return {...S.F(x,z,(X-x)/len,(Z-z)/len,y),len}
}
export function causeway(data,stores,blocks,g){
 const r=host(blocks,58438)
 if(!r)return
 r.trimmed=(x,z)=>{
  const {a,d}=harp.local(x,z)
  return a<7.607&&(d<3.65||d<39.2&&a< -15.168)
 }
 addStore(stores,data,58438,harp,-9.624,7.378,'pub')
 cutFront(r,harp,-15.712,7.785,4.938,3.39,1).opt.replaceHeight=4.938
 cutFront(r,harp,-17.226,-14.584,4.938,24.855,.149,2.531)
 foundation(g,harp,-12.481,5.619,4.866,26.437)
 foundation(g,harp,-15.696,-9.961,8.111,21.855)
}
export function harpMark(art,fill='#f6f6f3',bg=null,oval=false){
 return art.plate('The Harp '+bg+' / '+fill+' / '+oval,427,166,(c,w,h)=>{
  if(oval){
   c.beginPath();c.ellipse(w/2,h/2,w/2,h/2,0,0,2*PI)
   c.fillStyle=bg;c.fill()
  }else if(bg)rect(c,0,0,w,h,bg)
  c.save()
  c.translate(oval?35:5,87)
  c.scale(oval?.83:1,oval?.676:1)
  c.save();c.rotate(-PI*.5)
  ink(c,'THE',0,38,59,127,fill,'900 61px Impact,Arial')
  c.restore()
  ink(c,'HARP',244,0,132,329,fill,'900 142px Impact,Arial')
  c.restore()
 })
}
function band(f,x,y,z,w,h,c=iron){
 f.block(x,y,z,w,h,.276,c,4)
 f.block(x,y+.011,z+.129,w,.072,.111,0x292832)
 f.block(x,y+h-.085,z+.151,w,.094,.173,0x5c5550,4)
 const n=round(w/2.729)
 for(let j=0;j<n;j++){
  const u=x+w*((j+.5)/n-.5)
  f.panel(u,y+.18,z+.151,w/n-.113,h-.307,0x655e57,4)
  f.panel(u,y+.215,z+.161,w/n-.194,h-.38,0x504e4f,4)
 }
}
function awning(f,x,z,w){
 for(const y of [2.743,2.89])f.block(x,y,z+.226,w,.124,.43,y>2.781?0x242932:0x25344b)
 f.block(x,2.788,z+.443,w,.035,.028,0x435577)
 for(const j of [-1,1]){
  const a=x+j*(w*.5-.117)
  f.beam([a,2.742,z+.414],[a,2.576,z+.05],.024,black)
 }
}
const black=0x202023
export function skeleton(f,a,b,z,n,y=.764,base=0x403c3a,high=4.15){
 const x=(a+b)/2,w=b-a
 f.block(x,-.236,z-.041,w,y+.236,.218,base)
 f.block(x,y-.137,z+.039,w,.111,.249,0x494342)
 f.block(x,2.675,z-.047,w,.155,.174,base)
 f.block(x,high-.126,z-.041,w,.187,.226,base)
 for(let i=0;i<=n;i++){
  const X=a+w*i/n
  f.block(X,y-.03,z-.025,.064,2.735-y,.148,black)
  if(i<n){
   f.block(X+w/n*.5,.069,z+.079,w/n-.096,y-.233,.011,0x575052)
   f.block(X+w/n*.5,.099,z+.089,w/n-.167,y-.294,.013,0x443f40)
  }
 }
 for(let i=0;i<=Math.max(1,round(n/2));i++)f.block(a+w*i/Math.max(1,round(n/2)),2.758,z-.044,.052,high-2.764,.108,black)
}
function blade(S,B,f,x,z,mark){
 const p=f.p(x,0,z)
 const A=f.p(x+1,0,z)
 const u=A[0]-p[0],v=A[2]-p[2]
 f.block(x,2.342,z+.438,.092,.34,.88,0x1b2947)
 f.beam([x,2.537,z],[x,2.758,z],.012,iron)
 for(const j of [-1,1]){
  const F=B.frame(p[0],p[2],-v*j,u*j,p[1])
  mark(F,.474*j,2.286,.06,.973,.421)
 }
}
function atm(f,art,x,z){
 const label=art.plate('Bank of America',464,115,(c,w,h)=>{
  rect(c,0,0,w,h,'#f1f1ee')
  ink(c,'BANK OF AMERICA',196,62,46,346,'#263881','bold')
  for(let i=0;i<4;i++){
   c.fillStyle=['#c22f33','#d03739','#253d86','#dd383a'][i]
   const X=395+6*i,Y=74-11*i
   c.beginPath();c.moveTo(X,Y);c.lineTo(X+27,Y-12);c.lineTo(X+34,Y-6);c.lineTo(X+7,Y+8);c.fill()
  }
 })
 f.block(x,0,z,2.727,2.483,.262,0xada899,4)
 f.block(x,1.893,z+.188,2.698,.455,.09,0xb72520)
 label(f,x,1.927,z+.248,2.55,.364)
 for(const k of [-1,0,1]){
  const a=x+k*.853
  f.block(a,.1,z+.316,.808,1.766,.539,granite)
  f.block(a,1.167,z+.588,.671,.444,.111,soot)
  f.panel(a,1.212,z+.652,.561,.355,0xb3c1f4,16)
  f.block(a,.914,z+.653,.601,.042,.214,0x3d3837)
  for(const s of [-1,1])f.block(a+s*.304,.964,z+.626,.118,.091,.028,0x232526)
 }
}
function frontage(S,B,art){
 const f=S.F(0,0,1,0,harp.y)
 const bevel=along(S,corner,edge)
 const blue=harpMark(art,'#fcfbf7','#233869',true)
 const a=-5.914
 const left=[-9.654,-7.009]
 for(const [l,r,n] of [[...left,4],[-4.795,-1.416,4],[-.8,5.244,8],[5.744,7.343,2]])skeleton(f,l,r,.112,n)
 for(const [x,w] of [[-9.84,.411],[-6.964,.157],[-4.831,.139],[-1.114,.639],[5.491,.486],[7.432,.371]]){
  f.block(x,-.21,.093,w,4.349,.477,0x47423f,4)
  f.block(x,.017,.162,w+.071,.155,.468,iron)
  f.block(x,3.784,.197,w+.122,.321,.342,iron)
 }
 for(const j of [-1,1]){
  const x=a+j*.985
  f.block(x,0,-.281,.144,2.781,1.195,black)
  f.block(x,.074,.128,.081,2.561,.472,0x383435)
 }
 f.block(a,2.364,-.341,2.136,.474,.937,black)
 harpMark(art)(f,a,2.412,.151,1.223,.37)
 f.block(a,-.124,-.212,2.226,.14,1.433,0x655f53,4)
 f.block(a,-.133,.371,2.354,.083,.364,0xaca18f,4)
 f.block(a,2.731,.031,2.346,1.311,.139,0x292724)
 for(const [x,w]of [[-8.398,2.593],[6.484,1.624]]){
  f.block(x,2.765,.128,w,1.305,.041,0x212222)
  for(let i=0;i<14;i++)f.block(x,2.826+.084*i,.164,w,.044,.098,0x4e4c49)
 }
 for(const [x,w]of [[-5.449,8.892],[2.388,6.744]])awning(f,x,.198,w)
 band(f,-2.36,4.018,.147,20.161,.858)
 for(const [x,y,col]of [[a-.008,4.045,'#1b1b22'],[a,4.097,'#f3f1e9']])
  harpMark(art,col)(f,x,y,y===4.045?.412:.519,3.276,.923)
 for(const x of [-8.276,-3.933,.433,4.613]){
  f.beam([x,4.761,.381],[x,4.544,.721],.033,iron)
  f.block(x,4.499,.718,.141,.063,.102,cream,16)
 }
 blade(S,B,f,-10.045,.269,blue)
 blade(S,B,f,5.512,.286,blue)
 // Separate bank vestibule in the chamfered corner. Its machines are
 // visible behind the door and the Portland Street windows.
 f.block(-11.208,-.364,.018,2.267,4.504,.113,iron)
 f.panel(-11.193,.691,.132,1.893,3.231,0xaebec3,11)
 f.block(-11.205,2.676,.157,2.059,.116,.168,black)
 f.block(-11.119,1.065,.166,1.091,1.45,.014,0xeae9de)
 for(let i=0;i<4;i++)f.beam([-11.472+i*.042,1.541+.109*i,.187],[-10.962+i*.064,1.861+.11*i,.187],.04,i===1?0x303f86:0xc33238,4)
 const w=bevel.len
 bevel.block(w*.5,-.269,0,w,4.391,.421,iron)
 band(bevel,w*.5,4.018,.135,w+.177,.858)
 for(const j of [0,1]){
  const x=w*.5+(j-.5)*1.184
  bevel.panel(x,.155,.24,1.128,2.636,0xd1e0e2,11)
  bevel.block(x-.411*(2*j-1),1.113,.301,.042,.46,.06,cream)
 }
 const name=type(art,'BANK OF AMERICA','#192d70','800',386,71,'#fafaf9')
 name(bevel,w*.5,2.869,.223,w-.472,.932)
 const side=along(S,portland,corner)
 band(side,side.len*.5,4.018,.105,side.len+.155,.858)
 for(const [l,r,city]of [[.01,7.631,false],[7.736,13.274,false],[13.396,18.592,true],[18.595,23.456,true],[23.469,28.108,true],[28.136,35.789,false]]){
  const x=(l+r)/2,s=r-l,n=city?4:7
  if(city){
   skeleton(side,l+.731,r-.774,.113,n)
   for(const a of [l,r])side.block(a,-.278,.073,1.513,4.321,.346,brick,2)
  }else{
   side.block(x,-.092,.009,s,4.138,.172,iron)
   if(l>=28)atm(side,art,31.808,-2.013)
   for(let i=0;i<n;i++){
    const a=l+s*(i+.5)/n
    side.panel(a,l>7&&l<8?.094:.786,.115,s/n-.079,l>7&&l<8?3.89:3.266,0xe6f1f1,11)
   }
   side.block(x,2.735,.122,s,.106,.144,iron)
  }
 }
 for(const x of [18.629,27.681])blade(S,B,side,x,.173,blue)
 side.block(10.081,2.743,1.213,6.164,.925,2.574,0x642e36)
 side.block(10.081,2.685,1.274,6.411,.139,2.561,0x4b2d2b)
 type(art,'wework','#eeeada','bold 79px Georgia',301,85)(side,10.082,2.997,2.544,2.683,.616)
 type(art,'200','#eeeada','bold',112,47)(side,10.082,2.781,2.547,.514,.202)
 return [f,bevel,side]
}

function arch(B,f,x,y,w,height,z,trim=lintel,frame=bronze,lights=3){
 const r=w*.5,h=height-r*.789,k=r*.789,top=y+h
 const pane=0xe2e0dc
 f.panel(x,y,z,w,h,pane,11)
 f.block(x,y-.173,z+.016,w+.239,.163,.287,trim,4)
 for(let i=0;i<=lights;i++){
  const u=i/lights*2-1,a=x+u*r
  const H=h+k*Math.sqrt(Math.max(0,1-u*u))
  f.block(a,y,z+.062,.1,H,.137,frame)
  if(i<lights){
   const n=a+r/lights
   f.block(n,y+h*.618,z+.061,w/lights,.078,.113,frame)
   f.block(n,y+h*.721,z+.062,w/lights,.067,.13,frame)
   for(let j of [-1,1])f.block(n+j*w/lights*.214,y+h*.634,z+.075,.029,h*.418,.069,frame)
  }
 }
 f.block(x,y+h-.047,z+.066,w,.118,.137,frame)
 const n=23
 const point=(b,off,D)=>f.p(x+cos(b)*(r+off),top+sin(b)*(k+off),z+D)
 for(let i=0;i<n;i++){
  const a=i*PI/n,b=(i+1)*PI/n
  B.poly([point(a,0,0),point(b,0,0),f.p(x,top,0+z)],pane,11)
  for(const [p,q,d,col]of [[-.048,.063,.111,frame],[.057,.183,.177,trim],[.171,.228,.129,0x653b2a]]){
   B.poly([point(a,p,d),point(b,p,d),point(b,q,d),point(a,q,d)],col)
   B.poly([point(a,p,d),point(a,p,-.06),point(b,p,-.06),point(b,p,d)],col)
  }
 }
}
export function romanesque(B,f,start,end,spans,settings={}){
 const {z=.279,c=brick,k=lintel,trim=bronze,ground=4.902,metal=0x4d4b48}=settings
 const w=end-start,center=(start+end)*.5
 f.block(center,ground-.119,z-.143,w,22.067-ground,.226,c,2)
 for(const [y,height,depth] of [[4.82,.137,.121],[9.051,.343,.178],[9.446,.106,.112],[15.553,.177,.193],[18.493,.242,.244],[21.543,.147,.221],[21.703,.286,.165],[21.979,.092,.251]])
  f.block(center,y,z-.024,w+.169,height,depth*2,k,4)
 const count=round(w/.226)
 for(let i=0;i<count;i++){
  const a=start+w*(i+.5)/count
  f.block(a,8.984,z+.046,.136,.126,.146,0x875642)
  f.block(a,21.409,z+.054,.137,.222,.204,0x8c4938)
 }
 const step=(x,y,s,h,n=3,color=trim,div=.618,muntins=true)=>{
  windowUnit(f,x,y,z,s,h,k,{frame:color,sashes:n,lintel:.087,divide:div,reflect:0xd8e0ec})
  if(muntins){
   f.block(x,y+h*.815,z+.071,s,.053,.081,color)
   for(let i=0;i<n;i++)for(const j of [-.208,.208]){
    f.block(x+s*((i+.5+j)/n-.5),y+h*.816,z+.088,.023,h*.177,.031,color)
   }
  }
 }
 for(const [i,[x,s,n,shop,big]]of spans.entries()){
  if(big){
   step(x,5.037,big,3.426,3,metal,.664,false)
   f.block(x,8.646,z+.037,big+.819,.414,.153,0x525355,4)
   for(let j=0;j<13;j++)for(const y of [8.72,8.978])
    f.block(x+(j-6)*(big+.698)/12,y,z+.134,.033,.032,.022,0x7d7e72)
  }else if(!shop)step(x,5.047,s,3.358,n,n===1?metal:trim,.625,n>1)
  if(!n)continue
  step(x,9.872,s,2.923,n)
  f.block(x,12.878,z+.017,s+.073,.427,.144,k,4)
  arch(B,f,x,13.325,s,4.221,z,k,trim,n)
  if(i){
   const [a,L]=spans[i-1],u=(x-s/2+a+L/2)/2,D=((x-a)-(s+L)/2)*.51
   f.block(u,9.543,z+.036,D,5.931,.146,c,2)
   for(const [y,d]of [[15.412,.199],[15.678,.109],[15.788,.064]])f.block(u,y,z+.097,D+.18,d,.247,k,4)
   for(let j=-1;j<=1;j++)f.lathe(u+j*D*.241,z+.244,[[0,15.473],[.113,15.583],[.071,15.681]],0x714330,7)
  }
  const m=n>1?2:1
  for(let j=0;j<m;j++){
   step(x+s*((j+.5)/m-.5),18.937,s/m*.746,2.061,1,trim,.595,false)
  }
 }
}
function portlandUpper(B,side){
 const w=side.len
 const items=[[2.046,2.778,3],[6.283,2.895,3],[10.717,3.381,3],[15.693,3.159,3],
 [20.591,2.996,3],[25.168,3.093,3],[29.625,3.117,3,true,5.313],[34.246,1.176,1]]
 romanesque(B,side,0,w,items)
}
export function harpFace(scene,g,mat){
 const B=batch(T,mat),street=site(B,g,harp.x,harp.z,-harp.yaw)
 const S=street
 const art=panelAtlas(1024,{lit:true})
 const [f,bevel,side]=frontage(street,B,art)
 romanesque(B,f,-12.324,7.617,[[-11.301,.972,1],[-8.143,2.964,3,true,5.907],
  [-4.013,3.026,3,true],[.129,3.103,3,true,5.917],[4.087,2.961,3,true],[6.824,.797,1]])
 romanesque(B,bevel,0,bevel.len,[[bevel.len/2,bevel.len*.745,3]])
 portlandUpper(B,side)
 // Frame the raised soffit. The ATM glass and Portland frontage sit
 // in the clip volume through the corner. Do not hide the main entrance.
 f.block(-2.259,4.084,-1.558,20.242,.24,3.589,iron,4)
 f.block(7.521,-.228,-1.816,.258,4.869,3.943,brick,2)
 S.clear((a,z)=>a>=-18.109&&a<7.628&&z>-.378&&z<4.061)
 S.tree(-3.777,3.339,.643);S.tree(7.075,3.318,.718)
 const lamp=street.ground(.531,3.477)
 lamp.lathe(0,0,[[.179,0],[.171,.836],[.079,1.228],[.056,3.779],[.09,3.939]],0xaaa597,10)
 for(const a of [0,2.094,4.189])lamp.beam([0,3.84,0],[cos(a)*.338,4.263,sin(a)*.338],.031,0xaaaba4)
 lamp.lathe(0,0,[[.013,4.198],[.298,4.232,0xffeca9,16],[.342,4.271],[.298,4.341],[0,4.401]],0xbdb9ae,14)
 S.light(scene,.531,3.477,4.189,0xffd899,.929)
 S.post(.531,3.477,.135)
 S.light(scene,-5.975,.5,3.236,0xffdda3,.649)
 const group=new T.Group()
 group.add(B.mesh('Causeway & Portland · historic brick and terracotta'))
 art.finish(group,'The Harp and WeWork')
 areaDetail(scene,'The Harp · West End',harp.x,harp.z,275,group)
}

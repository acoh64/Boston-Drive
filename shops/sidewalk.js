import {bistro} from './showcases.js'
import {rect,ink} from '../panels.js'
import {dice} from '../architectural.js'
import {lettering} from './signs.js'
const {min,max,round,sin,cos,PI}=Math
const black=0x282825,bronze=0xad8e5c,brown=0x4e3529
export function patioLayout({width:w,opt},entry,door){
 // Leave an opening for the door and a continuous public walk on the
 // street side, including beside the short rail at the ends.
 const d=opt.terrace??3.77,l=entry>=0?.323:entry+w/2+door/2+.424,r=entry>=0?entry+w/2-door/2-.343:w-.242
 let left=l-w/2,right=r-w/2
 if(right-left<1.81||entry===0){
  left=-w*.5+.381;right=w*.5-.381
 }
 const count=max(1,round((right-left)/1.951)),pitch=(right-left)/count
 const tables=Array.from({length:count},(_,i)=>[left+(i+.5)*pitch,d*.615])
 return {d,left,right,pitch,tables}
}
export function patio(B,f,q,entry,door){
 const {opt,kind}=q
 const {d,left,right,pitch,tables}=patioLayout(q,entry,door)
 const cloth=opt.patio
 const {block,beam,lathe,p}=f
 for(const [i,[x,z]] of tables.entries()){
  bistro(f,x,z,opt.seat??0x523827,kind==='restaurant'?0xecdbc1:0xcb995d,.049,i)
  if(i%2||cloth===true)continue
  const r=min(1.411,pitch*.634,d*.326)
  const peak=2.815+sin(x)*.052
  lathe(x,z,[[.047,.821],[.027,peak],[.057,peak+.028],[.023,peak+.144]],brown,7)
  for(let j=0;j<8;j++){
   const at=(i,y)=>p(x+cos(i*PI/4)*r,y,z+sin(i*PI/4)*r)
   B.poly([at(j,2.328),at(j+1,2.328),p(x,peak,z)],cloth,0,null,[j%2?.81:.73,.93,1])
   B.poly([at(j,2.232),at(j+1,2.232),at(j+1,2.328),at(j,2.328)],cloth)
   beam([x,peak-.014,z],[x+cos(j*PI/4)*r,2.318,z+sin(j*PI/4)*r],.013,brown,4)
  }
 }
 if(!opt.openPatio){
  const fence=(a,z,X,Z)=>{
   const n=max(2,round(Math.hypot(X-a,Z-z)/1.31))
   for(let j=0;j<=n*6;j++){
    const x=a+(X-a)*j/(n*6),k=z+(Z-z)*j/(n*6)
    if(j%6)block(x,.204,k,.02,.627,.02,black)
    else block(x,.036,k,.066,.918,.066,black)
   }
   for(const y of [.179,.763,.873])beam([a,y,z],[X,y,Z],.027,black,4)
  }
  fence(left,d,right,d)
  for(const x of [left,right])fence(x,.623,x,d)
  if(opt.plants){
   for(let x=left+.845;x<right-.35;x+=1.426)boxFlowers(B,f,x,d,.661,1.204,opt.flowers??q.frame)
  }
 }
 return tables
}
export function boxFlowers(B,f,x,d,y,w,c){
 f.block(x,y,d,w,.289,.336,c)
 f.block(x,y+.259,d,w+.066,.057,.403,c)
 f.block(x,y+.314,d,w-.047,.016,.363,0x302922)
 f.block(x,y+.024,d+.171,w-.14,.177,.019,0x494847)
 const rnd=dice(1546+Math.floor(x*818))
 for(let k=0;k<w*23;k++){
  const a=x+(rnd()-.5)*w,b=d+(rnd()-.5)*.334,h=y+.338+rnd()*.143
  const leaf=[0x597537,0x99a938,0x526526,0xb9bd58][k%4]
  f.beam([a,y+.274,b],[a+.087,h,b+.126],.042,leaf,4)
  if(rnd()>.482){
   f.beam([a,h-.123,b],[a-.026,h+.15,b-.072],.018,0x5f802e,4)
   f.lathe(a-.022,b-.072,[[.05,h+.093],[.073,h+.176],[.083,h+.273],[.015,h+.316]],k%2?0xedb6ae:0xe3c9b6,4)
  }
 }
}
export function doorTree(f,x,d){
 const c=0x373938
 f.lathe(x,d,[[.178,.034],[.205,.137],[.241,.563],[.268,.574],[.269,.632],[.044,.65]],c,8)
 f.lathe(x,d,[[.027,.61],[.029,.896],[.234,.933,0x38522c],[.33,1.111,0x4a672f],
  [.233,1.573,0x4d732f],[.109,1.791,0x6a883f],[.026,1.922,0x7b914c]],0x54442f,9)
}
export function awning(B,f,q,y,art){
 const {width:w,opt:o}=q,d=o.projection||1.59
 const n=o.sections||max(1,round(w/8.6)),len=(w-.217)/n
 const top=y+.063,low=y-min(.586,(d-.25)*.371),skirt=.211,cloth=o.canopy
 for(let j=0;j<n;j++){
  const l=-w*.5+.136+j*len,r=l+len-.065
  const {p,beam}=f,count=o.stripe?round(len/.242):max(1,round(len/.981))
  for(let i=0;i<count;i++){
   const a=l+(r-l)*i/count,b=l+(r-l)*(i+1)/count,c=o.stripe&&i%2?o.stripe:cloth
   B.poly([p(a,low,d),p(b,low,d),p(b,top,.306),p(a,top,.306)],c,0,null,[.78,.978,1,.836])
   f.panel((a+b)*.5,low-skirt,d,b-a,skirt,c)
   beam([a,low-.036,d],[a,top-.174,.242],.014,black,4)
  }
  for(const x of [l,r]){
   B.poly([p(x,low,d),p(x,top,.304),p(x,low,.304)],cloth,0,null,.76)
   beam([x,low,d-.021],[x,low-.238,.219],.021,black,4)
  }
  f.block((l+r)*.5,low-skirt,d,r-l,.014,.023,q.ink)
  if(o.valance){
   const valance=lettering(art,q,(r-l)*.849,.16,{sign:o.valance,ink:0xffefd8,small:'',transparent:true})
   valance(f,(l+r)*.5,low-skirt+.028,d+.006,(r-l)*.849,.16)
  }
 }
}
export function sandwichBoard(B,f,x,z,q,art){
 const {name,kind,opt}=q
 const board=art.plate('chalk'+name,147,189,(c,w,h)=>{
  rect(c,0,0,w,h,'#252d2c')
  ink(c,opt.bladeText??name,w*.5,22,22,119,'#ffefd3','italic bold')
  rect(c,16,39,114,2,'#ccb992')
  const options=kind==='cafe'?['ESPRESSO','COLD BREW','OAT LATTE']:kind==='pub'?['DRAFTS','BURGERS','LIVE MUSIC']:['TODAY’S','SPECIALS','COME IN']
  options.forEach((v,i)=>ink(c,v,w*.5,61+32*i,16,123,i===1?'#ffb774':'#fff3de','italic bold'))
  ink(c,'→',w*.5,160,31,63,'#f0c58f')
 })
 for(const a of [x-.229,x+.229])for(const b of [-1,1])f.beam([a,.02,z+b*.189],[a,.938,z],.038,0xab7845,4)
 for(const y of [.199,.874])f.block(x,y,z,.546,.069,.195,0xb88855)
 f.block(x,.183,z,.479,.711,.085,brown)
 board.face([f.p(x-.215,.25,z+.163),f.p(x+.215,.25,z+.163),f.p(x+.215,.871,z+.034),f.p(x-.215,.871,z+.034)])
}
export function lamps(f,w,y,frame=black){
 for(let x=-w*.5+.783;x<w*.5;x+=1.811){
  f.beam([x,y-.022,.303],[x,y+.156,.786],.023,frame)
  f.beam([x,y+.156,.786],[x,y-.036,.966],.024,frame)
  f.lathe(x,.966,[[.039,y+.029],[.071,y-.069],[.197,y-.152],[.167,y-.173,bronze],[.076,y-.176,0xffdc91,16],[.021,y-.182,0xffe7aa,16]],frame,8)
 }
}

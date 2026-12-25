import {services} from './services.js'
import {specialties} from './specialties.js'

const wood='#6b4932',shelf='#d3af77',iron='#243039',cream='#ebe0bf'
function rack(p,a,b){
 const {fill,rod,pick,shape,oval,h,type,rand}=p
 const y=Math.min(h-.42,2.112)
 fill(a,y,b-a,.06,iron)
 for(const x of [a,b])fill(x-.017,.108,.037,y-.063,'#c4b299')
 const n=Math.max(1,Math.floor((b-a)/.206))
 for(let i=0;i<n;i++){
  const x=a+(b-a)*(i+.5)/n
  const color=pick(),hem=y-.93-.457*rand()
  rod(x,y+.057,x-.044,y-.121,.024,iron)
  rod(x-.066,y-.104,x+.141,y-.216,.024,shelf)
  shape(color,x-.117,hem,x+.109,hem-.042,x+.121,y-.184,x-.04,y-.096,x-.124,y-.131)
  rod(x+.064,y-.146,x+.095,hem+.018,.026,'#18162573')
  fill(x-.099,hem+.021,.027,y-hem-.222,'#ffefaf3c')
  if(type==='fashion'&&p.store.kind==='dry_cleaning')fill(x-.07,hem,.164,y-hem-.174,'#dce9df4f')
 }
 fill(a-.072,.092,b-a+.144,.091,wood)
}
function mannequin(p,x,y){
 const {fill,rod,pick,shape,oval,rand}=p
 const cloth=pick(),skirt=rand()>.431
 fill(x-.174,y,.348,.052,iron)
 fill(x-.022,y+.03,.044,1.136,iron)
 for(const s of [-1,1]){
  rod(x+s*.077,y+.859,x+s*.098,y+.079,.061,cream)
  fill(x+s*.112-.063,y+.067,.126,.057,wood)
  rod(x+s*.155,y+1.251,x+s*.274,y+.911,.056,cream)
 }
 fill(x-.064,y+1.322,.128,.16,cream)
 oval(x,y+1.541,.111,.128,cream)
 shape(cloth,x-.163,y+.711,x-.116,y+1.012,x-.201,y+1.293,x-.069,y+1.378,
  x,y+1.312,x+.069,y+1.378,x+.194,y+1.299,x+.117,y+1.015,x+.164,y+.719)
 for(const s of [-1,1]){
  shape(cloth,x+s*.146,y+1.331,x+s*.234,y+1.246,x+s*.252,y+1.103,x+s*.136,y+1.11)
  if(!skirt)rod(x+s*.076,y+.929,x+s*.116,y+.166,.117,iron)
 }
 if(skirt)shape(cloth,x-.131,y+1.021,x+.131,y+1.021,x+.237,y+.562,x-.234,y+.562)
 fill(x-.143,y+.948,.286,.034,iron)
 fill(x-.052,y+.941,.091,.047,shelf)
 rod(x+.113,y+1.222,x+.073,y+.981,.02,'#fff5de46')
}
function clothing(p,front){
 const {fill,l,r,w,h,plant}=p
 if(front){
  const n=Math.max(1,Math.floor((r-l)/.951))
  if(r-l<.542)return plant((l+r)*.5,.051,.859)
  fill(l,.04,r-l,.216,'#a69274')
  fill(l,.231,r-l,.049,cream)
  for(let i=0;i<n;i++){
   const x=l+(r-l)*(i+.5)/n
   if(i%4===2)plant(x,.262,1.053)
   else mannequin(p,x,.263)
  }
 }else{
  fill(0,.16,w,h-.397,'#524339')
  for(let x=.02;x<w-.521;x+=2.166)rack(p,x+.101,Math.min(w-.08,x+2.051))
  fill(.04,h-.393,w-.08,.039,'#fff1c4')
 }
}
function album(p,x,y,b,h){
 const {fill,oval,pick,rand,shape}=p
 const bg=pick(),c=pick()
 fill(x,y,b,h,bg)
 if(rand()<.673){
  oval(x+b*.528,y+h*.554,b*.318,h*.314,iron)
  oval(x+b*.528,y+h*.554,b*.113,h*.108,c)
 }else shape(c,x+b*.032,y+h*.068,x+b*.638,y+h*.797,x+b*.907,y+h*.223)
 fill(x+b*.069,y+h*.088,b*.62,h*.079,cream)
}
function shoes(p,a,y,span){
 const {fill,shape,pick,rod}=p
 const x=a+.028,r=x+Math.min(.389,span-.055)
 shape(pick(),x,y+.034,r,y+.034,r-.026,y+.094,x+.142,y+.134,x+.119,y+.183,x,y+.162)
 fill(x,y,r-x,.041,cream)
 for(let i=0;i<3;i++)rod(x+.114+i*.023,y+.084,x+.149+i*.023,y+.134,.012,iron)
}
function storage(p,l,r,y,h,near){
 const {type,fill,pick,rand,oval,bottles,store:{kind}}=p
 const books=type==='books',records=type==='music',shoesOnly=type==='shoes',glasses=type==='optical'
 const craft=type==='gallery'&&kind==='art'
 const liquor=type==='spirits'
 const metal=glasses||type==='market'||type==='shelves'||shoesOnly
 const edge=metal?'#d8d2c3':shelf
 const count=Math.max(1,Math.floor(h/(books?.317:glasses?.381:records||liquor?.488:.433)))
 const pitch=h/count
 fill(l,y,r-l,h,metal?'#556067':'#34231b')
 for(let i=0;i<count;i++){
  const t=y+i*pitch+.049,H=pitch-.094
  fill(l,t-.041,r-l,.047,edge)
  if(near)fill(l,t-.035,r-l,.015,metal?'#5e6662':wood)
  if(liquor){bottles(l+.031,t,r-l-.057,Math.ceil((r-l)/.175),true);continue}
  const n=Math.max(1,Math.round((r-l)/(books?.119:records||shoesOnly?.468:glasses?.339:.247)))
  const width=(r-l)/n
  for(let j=0;j<n;j++){
   const x=l+j*width+.014,b=width-.018
   const a=H*(books?.591+.39*rand():.802+.161*rand())
   if(records)album(p,x,t,b,H)
   else if(shoesOnly)shoes(p,x,t,b)
   else if(glasses){
    const u=x+b*.5
    fill(x,t,b,H,'#ddc6a3')
    for(const side of [-1,1]){
     oval(u+side*.067,t+H*.517,.063,.054,iron)
     oval(u+side*.067,t+H*.524,.048,.036,'#6e838b')
    }
    fill(u-.034,t+H*.527,.068,.016,wood)
   }else if(books){
    fill(x,t,b,a,pick())
    fill(x+.011,t+.045,b-.019,.021,cream)
    if(near||j%3===0)fill(x+.011,t+a-.069,b-.021,.031,iron)
   }else if(craft){
    fill(x,t,b,a,'#d6bc8b')
    for(let k=0;k<4;k++)fill(x+.011+b*k/4,t+.067,b*.158,a-.079,pick())
   }else{
    const color=pick(),chem=/pharmacy|chemist|cosmetics/.test(kind)
    fill(x,t,b,a,chem?cream:color)
    fill(x+.014,t+a*.34,b-.024,a*.283,chem?color:cream)
    if(near||j%3===0)fill(x+.017,t+a*.75,b*.64,.02,iron)
    if(j%4===1)fill(x+.019,t-.06,b*.568,.064,'#f9d462')
   }
  }
 }
 for(const x of [l,r])fill(x-.029,y,.058,h,metal?iron:wood)
}
function produce(p,l,r){
 const {fill,rand,oval}=p
 const cols=Math.max(1,Math.round((r-l)/.764)),w=(r-l)/cols
 fill(l,.024,r-l,.473,'#354942')
 for(let j=0;j<2;j++){
  for(let i=0;i<cols;i++){
   const x=l+i*w,y=.387+j*.363
   const [a,b]=[['#ae442f','#e37749'],['#608343','#acc988'],['#d58123','#fcd265'],['#677b37','#a3a24c']][(i+j*2+p.store.seed)%4]
   fill(x,y,w,.294,wood)
   const n=Math.max(2,Math.floor(w/.119))
   for(let k=0;k<2;k++)for(let m=0;m<n;m++){
    const z=x+(m+.51)*w/n,v=y+.207+.112*k+rand()*.064
    oval(z,v,.078,.077,a);oval(z-.018,v+.016,.044,.042,b)
   }
   fill(x+.012,y,w-.024,.172,'#9e693e')
   fill(x+.012,y+.131,w-.024,.024,shelf)
   fill(x+w*.38,y+.056,w*.262,.068,cream)
  }
 }
}
function musicBin(p,l,r){
 const {fill,oval,rod,pick,h}=p
 fill(l,.033,r-l,.761,wood)
 const n=Math.max(1,Math.floor((r-l)/.479)),b=(r-l)/n
 for(let i=0;i<n;i++)album(p,l+i*b+.014,.794,b-.022,.422)
 fill(l,.611,r-l,.211,'#97643b')
 fill(l,.757,r-l,.034,shelf)
 const m=Math.max(1,Math.round((r-l)/1.08))
 for(let i=0;i<m;i++){
  const x=l+(i+.5)*(r-l)/m,y=1.807
  rod(x,y,x,h,.018,iron)
  for(const [radius,col] of [[.272,'#d3ae62'],[.255,'#141923'],[.194,'#363638'],[.183,'#121416'],[.079,pick()],[.021,cream]])oval(x,y,radius,radius,col)
 }
}
function bookstand(p,l,r){
 const {fill,plant,pick}=p
 fill(l,.562,r-l,.139,wood)
 fill(l,.671,r-l,.033,shelf)
 for(const a of [l,r-.072])fill(a,.014,.072,.546,wood)
 const n=Math.max(1,Math.round((r-l)/.461))
 for(let i=0;i<n;i++){
  const x=l+(i+.5)*(r-l)/n
  if(i%4===1){
   for(let j=0;j<5;j++){
    fill(x-.169,.701+j*.048,.317,.047,pick())
    fill(x-.143,.714+j*.048,.283,.024,cream)
   }
  }else if(i%4===2)plant(x,.697,.564)
  else album(p,x-.138,.707,.274,.393)
 }
}
export function showroom(p,front){
 const {type,l,r,w,h,store:{kind},lamp}=p
 if(type==='fashion')return clothing(p,front)
 if(['stage','studio','bicycle','instrument','tools'].includes(type))return specialties(p,front)
 if(['bank','laundry','salon','plants','home'].includes(type)||type==='gallery'&&kind!=='art')return services(p,front)
 if(!front){
  const n=Math.max(1,Math.ceil(w/2.762))
  for(let i=0;i<n;i++){
   storage(p,i*w/n+.046,(i+1)*w/n-.044,.119,h-.461,false)
   lamp((i+.5)*w/n,h-.41,.979,'#fff6bc44')
  }
 }else if(type==='market')produce(p,l,r)
 else if(type==='music')musicBin(p,l,r)
 else if(type==='books')bookstand(p,l,r)
 else storage(p,l,r,.091,type==='spirits'?1.46:1.127,true)
}

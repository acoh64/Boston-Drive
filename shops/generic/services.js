const chrome='#b6bebd',oak='#945e3c',black='#202b30',paper='#f4e6cd',bright='#ffedbb'
function salon(p,x,b,front){
 const {h,fill,rod,oval,pick,fade,shape}=p
 if(front){
  // Hydraulic base, foot rest, leather seat and stitched headrest.
  oval(x,.071,.269,.063,black)
  fill(x-.069,.087,.138,.416,chrome)
  fill(x-.042,.091,.028,.42,paper)
  rod(x+.065,.353,x+.32,.156,.036,chrome)
  fill(x+.216,.114,.206,.066,black)
  fill(x-.321,.426,.642,.124,black)
  fill(x-.237,.546,.474,.513,'#513935')
  fill(x-.246,.551,.053,.496,black)
  fill(x-.249,1.027,.498,.057,black)
  fill(x-.083,1.051,.166,.143,chrome)
  fill(x-.151,1.149,.302,.119,black)
  for(const s of [-1,1]){
   fill(x+s*.273-.026,.521,.056,.216,chrome)
   fill(x+s*.278-.086,.709,.172,.073,black)
  }
 }else{
  const w=Math.min(b-.197,.933),l=x-w*.5,t=h-1.361
  fill(l-.067,.956,w+.134,t+.209,oak)
  fade(l,1.016,w,t+.096,'#495659','#c7cdbe')
  shape('#dde8dd63',l,1.363,l+w*.671,1+t,l+w*.93,1+t,l,1.123)
  for(const s of [-1,1]){
   const a=x+s*(w*.5+.056)
   for(let j=0;j<5;j++)oval(a,1.16+t*.202*j,.032,.042,bright)
  }
  fill(x-b*.5,.931,b,.095,black)
  for(let i=0;i<3;i++){
   const a=l+.084*i
   fill(a,1.026,.073,.183,pick())
   fill(a+.017,1.188,.037,.084,black)
  }
 }
}
function teller(p,x,b){
 const {fill,store:{kind},h,paint,fade}=p
 const bank=kind==='bank'
 fill(x-b*.461,.194,b*.922,h-.631,paint.frame)
 fill(x-b*.424,.263,b*.848,h-.749,paint.bg)
 fill(x-b*.428,h-.634,b*.856,.116,paint.ink)
 if(bank){
  const w=Math.min(b*.64,.852)
  fill(x-w*.5,.366,w,1.429,'#adb4ac')
  fill(x-w*.448,.877,w*.896,.809,black)
  fade(x-w*.392,1.063,w*.784,.524,'#3e5a72','#82c3d8')
  for(let j=0;j<3;j++)fill(x-w*.358,1.141+j*.134,w*.331,.046,chrome)
  fill(x-w*.327,.638,w*.654,.125,black)
  fill(x-w*.347,.898,w*.69,.044,'#6aaf76')
 }else{
  for(let j=0;j<3;j++){
   fill(x-b*.39,.533+j*.488,b*.78,.043,chrome)
   for(let i=0;i<3;i++){
    const a=x+b*(i-1)*.244
    fill(a-.091,.581+j*.488,.181,.246,black)
    fill(a-.077,.607+j*.488,.157,.196,p.pick())
   }
  }
 }
}
function dryers(p,x){
 const {fill,oval,shape}=p
 for(const y of [.094,1.056]){
  fill(x-.442,y,.884,.938,chrome)
  fill(x-.414,y+.747,.828,.132,'#586161')
  fill(x-.319,y+.784,.279,.069,paper)
  fill(x+.139,y+.784,.187,.073,'#345c54')
  const t=y+.389
  for(const [r,c] of [[.336,paper],[.293,'#556166'],[.239,black]])oval(x,t,r,r,c)
  oval(x,t-.067,.202,.115,'#63777b')
  shape('#b9d1cc',x-.061,t+.178,x-.211,t+.017,x-.203,t-.071,x+.031,t+.181)
  fill(x+.217,t-.077,.096,.146,paper)
 }
}
function couch(p,l,r){
 const {fill,pick,plant}=p
 const w=r-l
 if(w<1.213)return plant((l+r)/2,.113,1.762)
 const col=pick()
 fill(l+.077,.193,w-.154,.747,col)
 for(const s of [l+.121,r-.213])fill(s,.079,.088,.203,oak)
 fill(l,.192,w,.279,col)
 fill(l+.084,.347,w-.168,.043,'#3726265e')
 fill(l+.082,.604,.253,.314,paper)
 fill(r-.36,.611,.283,.313,pick())
 for(const x of [l,r-.189])fill(x,.238,.189,.407,col)
}
function garden(p,front){
 const {fill,pick,plant,l,r,w,oval,rand}=p
 const a=front?l:0,b=front?r:w,n=Math.max(1,Math.round((b-a)/.498))
 if(!front){
  for(const y of [.281,1.311]){
   fill(0,y,w,.113,oak)
   for(let i=0;i<n;i++)plant((i+.5)*w/n,y+.116,.677+rand()*.548)
  }
  return
 }
 for(let i=0;i<n;i++){
  const x=a+(i+.5)*(b-a)/n,t=.309+.373*rand()
  plant(x,t,.961)
  fill(x-.156,.126,.312,t,'#805543')
  for(let j=0;j<11;j++)oval(x-.204+.408*rand(),t+.602+.254*rand(),.069,.063,pick(['#f1a192','#f0c74d','#eb6b52','#dcd6bc']))
 }
}
export function services(p,front){
 const {h,l,r,w,type,fill,plant,picture,rod,lamp}=p
 if(type==='plants')return garden(p,front)
 if(type==='home'&&front)return couch(p,l,r)
 const a=front?l:0,b=front?r:w
 if(front&&(b-a<.85||type==='bank'))return plant((a+b)/2,.11,b-a<.85?.991:1.586)
 const span=type==='laundry'?.981:type==='salon'?1.421:1.596
 const n=Math.max(1,Math.floor((b-a)/span)),cell=(b-a)/n
 for(let i=0;i<n;i++){
  const x=a+(i+.5)*cell
  if(type==='salon')salon(p,x,cell,front)
  else if(type==='bank'){
   if(p.store.kind==='bank'&&i>=Math.min(2,n-1)&&n>1){
    const span=Math.min(cell*.746,.939)
    picture(x-span*.5,1.36,span,.621)
    fill(x-cell/2,.117,cell,.886,'#655448')
    fill(x-cell/2,.976,cell,.105,paper)
    fill(x-.182,1.107,.363,.266,black)
    fill(x-.153,1.147,.307,.199,'#7e9eaf')
   }else teller(p,x,cell)
  }
  else if(type==='laundry'){
   if(front){
    fill(x-.39,.848,.782,.079,oak)
    for(const v of [-.331,.331])fill(x+v,.064,.049,.798,chrome)
    for(let i=0;i<3;i++)fill(x-.212,.917+.078*i,.424,.074,p.pick())
   }else dryers(p,x)
  }else if(front){
   const z=Math.min(.711,cell*.682)
   for(const s of [-1,1])rod(x,.12+h*.531,x+s*.447*z,.02,.061,oak)
   picture(x-z*.5,.667,z,h*.297)
  }else{
   const z=Math.min(1.154,cell*.792)
   picture(x-z/2,1.112,z,h*.312)
   lamp(x,1.588,.973,'#fff3b666')
  }
 }
}

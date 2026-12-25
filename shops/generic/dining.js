// Tables, pastry cases, menu boards and overhead lights share a
// street-level eye line, even where adjacent lintels step up or down.
const walnut='#563528',iron='#332b28',oak='#bd8853',amber='#e0b574',milk='#eee6ca'
function shade(p,x,pos){
 const {h,fill,oval,shape,rand,lamp,store:{seed}}=p
 const y=Math.min(h-.376,pos+.127*rand())
 fill(x-.016,y,.032,h-y,iron)
 lamp(x,y-.14,.532,'#ffbe5757')
 fill(x-.047,y+.036,.094,.158,oak)
 if(seed%3===0){
  oval(x,y,.126,.149,'#c7904f')
  oval(x,y-.026,.114,.135,'#fff3c3')
  oval(x,y-.042,.071,.09,'#fffde7')
 }else{
  shape(seed%2?'#824631':'#263432',x-.184,y-.03,x+.184,y-.03,x+.062,y+.138,x-.062,y+.138)
  oval(x,y-.034,.186,.047,amber)
  oval(x,y-.052,.148,.041,'#fffcd8')
 }
}
function table(p,x,span){
 const {fill,oval,rod,pick,rand,plant,type,store:{seed}}=p
 const stool=type==='pub'||type==='coffee'&&seed%3===1
 const top=stool?.951:.771,leg=top-.331
 const hue=stool?'#765431':pick([walnut,'#4f5952','#743d38','#976c42'])
 const bottom=stool?iron:'#3e3025'
 const booth=type==='restaurant'&&seed%3===0
 const linen=type==='restaurant'&&seed%3===1
 const pot=/hot pot|hotpot/i.test(p.store.name)
 for(const s of [-1,1]){
  const a=x+s*.371*span
  if(booth){
   const b=a+s*.167
   fill(a-.159,.073,.314,.291,'#3a2521')
   fill(a-.19,.342,.389,.14,hue)
   fill(b-.091,.394,.19,.748,hue)
   fill(b-.091,1.123,.19,.063,walnut)
   for(let j=0;j<3;j++)fill(b-.063+j*.059,.469,.016,.619,'#241c1b72')
   continue
  }
  for(const k of [-1,1]){
   const dx=k*.154
   rod(a+dx*1.133,0,a+dx*.823,leg,.047,bottom)
  }
  rod(a-.153,.177,a+.153,.177,.043,bottom)
  fill(a-.173,leg-.047,.346,.079,hue)
  oval(a,leg+.029,.174,.023,oak)
  if(!stool||s<0){
   const b=a+s*.151
   rod(b-s*.035,leg,b+s*.019,leg+.446,.042,hue)
   rod(a-s*.147,leg,a-s*.092,leg+.426,.034,hue)
   fill(a-.146,leg+.313,.328,.122,hue)
   fill(a-.146,leg+.412,.328,.026,oak)
   fill(a-.082,leg+.11,.034,.269,hue)
   fill(a+.051,leg+.11,.034,.269,hue)
  }
 }
 const radius=Math.min(.426,span*.381)
 fill(x-.048,0,.096,top,iron)
 fill(x-.236,.031,.472,.054,iron)
 fill(x-radius,top-.066,2*radius,.079,walnut)
 fill(x-radius,top-.029,2*radius,.053,oak)
 oval(x,top+.018,radius,.032,amber)
 if(linen){
  p.shape(milk,x-radius-.061,top-.32,x+radius+.062,top-.32,x+radius,top+.012,x-radius,top+.012)
  for(let i=-1;i<=1;i++)rod(x+i*radius*.69,top,x+i*radius*.774,top-.32,.018,'#b49068')
 }
 if(pot){
  fill(x-.206,top+.058,.413,.133,'#8b9491')
  oval(x,top+.186,.222,.048,'#c8d1c8')
  oval(x,top+.196,.196,.031,'#a4422b')
  for(let j=0;j<3;j++)oval(x+(j-1)*.079,top+.276,.037,.09+j*.014,'#ffffff82')
  return
 }
 if(rand()>.524)plant(x+.084,top+.032,.388)
 else{
  fill(x+.099,top+.031,.127,.187,milk)
  fill(x+.107,top+.063,.113,.033,hue)
  fill(x+.107,top+.161,.113,.017,walnut)
 }
 if(type==='pub'){
  fill(x-.221,top+.027,.096,.173,amber)
  fill(x-.221,top+.181,.096,.029,milk)
 }else{
  oval(x-.144,top+.038,.109,.026,milk)
  oval(x-.078,top+.089,.037,.034,milk)
  fill(x-.204,top+.048,.112,.086,milk)
  oval(x-.148,top+.139,.056,.019,walnut)
 }
}
function counter(p,l,r,cakes){
 const {fill,rod,fade,oval,pick,type}=p
 const h=cakes?1.239:1.026,w=r-l
 const wood=type==='counter'?'#985f3f':'#71432e'
 fill(l,.016,w,.792,wood)
 for(let x=l+.063;x<r-.069;x+=.112){
  fill(x,.062,.023,.716,'#43281c')
  fill(x+.023,.062,.017,.716,oak)
 }
 if(cakes){
  fade(l,.604,w,h-.604,'#46332a','#bd8553')
  for(const y of [.72,.953]){
   fill(l,y-.053,w,.062,iron)
   fill(l,y-.021,w,.031,'#f3bd7d')
   if(type==='pizza'){
    for(let x=l+.278;x<r-.163;x+=.593){
     oval(x,y+.078,.272,.071,'#d9974e')
     oval(x,y+.094,.251,.056,'#f3cc74')
     for(let j=-2;j<=2;j++)oval(x+j*.079,y+.083+.022*(j%2),.03,.018,j%2?'#a43928':'#577143')
    }
    continue
   }
   for(let x=l+.152;x<r-.072;x+=.231){
    const hue=y>.847?pick([milk,'#edc183','#8e4932']):pick([oak,'#e8c17f','#b8703d'])
    if(type==='pastry'&&y>.847){
     fill(x-.083,y,.166,.126,hue)
     fill(x-.083,y+.081,.166,.023,'#f5e8c0')
     oval(x,y+.128,.062,.023,'#cd6443')
    }else{
     oval(x,y+.056,.104,.068,hue)
     for(const a of [-.031,.031])rod(x+a-.022,y+.043,x+a+.011,y+.106,.012,milk)
    }
    if(x<l+.37)fill(x-.041,y+.036,.092,.047,milk)
   }
  }
  for(let x=l+.037;x<r;x+=.9)fill(x,.579,.03,h-.537,iron)
  fill(l,.609,w,.549,'#8bafbc24')
  fill(l,h-.069,w,.031,'#fff4cd')
 }
 fill(l,h-.018,w,.067,walnut)
 fill(l,h+.026,w,.026,amber)
 if(!cakes){
  const x=(l+r)/2
  fill(x-.084,h,.131,.193,iron)
  fill(x-.187,h+.142,.334,.223,'#323c3f')
  fill(x-.162,h+.17,.29,.169,'#8aafaf')
  for(const dx of [-.314,.219]){
   fill(x+dx,h+.051,.084,.162,milk)
   fill(x+dx,h+.174,.084,.033,'#b73f30')
  }
 }
}
function bar(p){
 const {w,h,fill,rod,oval,fade,rand,bottles,picture,lamp,type}=p
 const pub=type==='pub',coffee=type==='coffee'||type==='pastry'
 const n=Math.max(2,Math.round(w/(pub?1.611:2.133)))
 for(let i=0;i<n;i++){
  const b=w/n-.135,l=i*w/n+.068,x=l+b*.5
  const bay=(i+p.store.seed)%4
  if(type==='pizza'&&bay%2===1||type==='restaurant'&&bay===2&&p.store.seed%3!==1){
   // An open kitchen visible through a stainless steel pass shelf.
   const a=l+.044
   fill(a,1.172,b-.088,h-1.548,'#9f9a8a')
   fill(a+.051,1.212,b-.19,h-1.761,'#44362b')
   fill(a+.076,1.324,b-.239,.417,'#bc905a')
   fill(a+.076,1.368,b-.239,.061,'#fff1b6')
   fill(a+.047,h-.658,b-.189,.279,'#b1ad9c')
   for(let j=0;j<4;j++)fill(x-.194,1.134+.049*j,.399,.032,milk)
  }else if(pub&&i%3===1){
   // A small, unbranded game on the back bar screen.
   const t=Math.min(h-.51,2.293)
   fill(l+.017,t-.67,b-.033,.811,'#171b1b')
   fill(l+.057,t-.621,b-.114,.701,'#417051')
   for(let j=1;j<7;j++){
    const u=l+.071+j*(b-.143)/7
    fill(u,t-.606,.018,.643,'#9fbe8a')
    fill(u-.034,t-.531+.243*rand(),.048,.117,milk)
    fill(u+.013,t-.231+.184*rand(),.041,.119,'#c94e3c')
   }
   fill(l+.077,t-.601,b-.152,.114,'#203b51')
   fill(l+.097,t-.577,b*.377,.069,'#daae68')
  }else if(type==='restaurant'&&(bay===0||i===n-1)){
   const bw=Math.min(1.234,b*.78)
   picture(x-bw/2,1.396,bw,Math.min(.862,h-1.784))
   fill(l,.227,b,.729,'#673b30')
   fill(l,.931,b,.067,walnut)
   lamp(x,2.051,.628)
  }else if(coffee&&i%3===2){
   // Stacked paper sacks, sealed tins and a warm task strip.
   fill(l,1.143,b,h-1.413,'#4a372c')
   fill(l,h-.311,b,.033,'#ffe9af')
   for(const y of [1.22,1.694,2.168]){
    if(y+.371>h-.314)continue
    fill(l,y-.048,b,.047,oak)
    const n=Math.max(1,Math.floor(b/.227))
    for(let j=0;j<n;j++){
     const x=l+b*j/n+.038
     fill(x,y,.176,.312,j%3!==1?'#b49263':'#81684e')
     fill(x,y+.286,.177,.029,'#e5c695')
     fill(x+.019,y+.081,.129,.132,j%3!==1?'#354e44':milk)
     oval(x+.082,y+.151,.029,.035,amber)
    }
   }
  }else if(pub||type==='restaurant'&&bay===3){
   fade(l,1.113,b,h-1.432,'#573a26','#c18551')
   const top=h-.343,m=Math.max(2,Math.floor((top-1.126)/.373))
   for(let j=0;j<m;j++){
    const y=1.128+j*(top-1.128)/m
    fill(l,y-.077,b,.073,walnut)
    fill(l,y-.032,b,.03,amber)
    bottles(l,y,b,Math.max(4,Math.round(b/.145)),pub)
   }
  }else{
   const y=Math.min(1.731,h-.845),height=Math.min(.92,h-y-.271)
   fill(l,y,b,height,oak)
   fill(l+.045,y+.041,b-.09,height-.082,'#263531')
   for(let x=l+.081;x<l+b-.301;x+=b*.49){
    fill(x,y+height*.766,b*.263,.039,amber)
    for(let j=0;j<5;j++){
     const line=y+height*(.631-.099*j)
     fill(x,line,b*(.14+.178*rand()),.021,milk)
     fill(x+b*.334,line,.074,.023,milk)
    }
   }
  }
  if(pub)lamp(x,2.119,.853,'#ffb0476c')
 }
 fill(0,0,w,1.028,'#563d32')
 for(let i=.139;i<w-.24;i+=.429)fill(i,.18,.356,.714,'#251918')
 fill(0,.986,w,.107,'#352923')
 fill(0,1.061,w,.051,amber)
 if(coffee){
  const x=w*.227
  fill(x-.414,1.113,.872,.436,'#394340')
  fill(x-.395,1.26,.843,.189,'#bdb5a6')
  fill(x-.327,1.125,.673,.158,iron)
  for(let j=0;j<3;j++){
   const a=x-.256+j*.254
   fill(a,1.163,.097,.177,milk)
   fill(a-.033,1.263,.157,.036,'#786257')
   fill(a-.031,1.546,.139,.118,milk)
   fill(a-.031,1.587,.139,.022,'#af6f46')
  }
  for(let j=0;j<3;j++)fill(w*.682+j*.149,1.107,.119,.284+j*.034,milk)
 }else if(pub){
  for(let x=.37;x<w;x+=1.363){
   for(let j=0;j<3;j++){
    const a=x+.079*j
    rod(a,1.094,a+.019,1.373,.043,amber)
    oval(a+.019,1.391,.033,.068,j===0?'#86342a':milk)
   }
  }
 }else{
  const x=w*.31
  fill(x-.078,1.088,.148,.294,iron)
  fill(x-.185,1.266,.372,.204,walnut)
  fill(x-.169,1.289,.337,.161,'#aac3c6')
  p.plant(w*.794,1.106,.687)
 }
}
export function restaurant(p,front){
 if(!front){bar(p);return}
 const {l,r,type,store:{seed},plant}=p
 const narrow=r-l<.826
 const countertop=type==='counter'||type==='pastry'||type==='pizza'&&l<.18||type==='coffee'&&l>.187&&seed%3!==0
 if(narrow)plant((l+r)/2,.072,Math.min(r-l,1)*1.474)
 else if(countertop)counter(p,l,r,type!=='counter')
 else{
  const n=Math.max(1,Math.round((r-l)/1.732))
  const cell=(r-l)/n
  for(let i=0;i<n;i++)table(p,l+cell*(i+.5),cell)
 }
 const count=Math.max(1,Math.round((r-l)/(1.362+.132*(seed%4))))
 for(let i=0;i<count;i++)shade(p,l+(r-l)*(i+.5)/count,1.891+.114*(seed%3))
}

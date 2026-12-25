import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
// Custom lettering and silhouettes. Every generated asset is a standalone
// path-only SVG with no fonts, filters, external resources or linked symbols.
const navy='#081C31',cream='#FFF1D3',gold='#FFBB24',red='#EA5034'
const rr=n=>Math.round(n*100)/100
const letters={
 B:[111,'M0 0H89L108 18V50L95 62L111 76V109L91 128H0Z M35 25V51H67L73 45V31L67 25Z M35 76V103H69L75 97V82L69 76Z'],
 O:[114,'M21 0H93L114 20V108L93 128H21L0 108V20Z M42 28L36 34V94L42 100H72L78 94V34L72 28Z'],
 S:[110,'M21 0H89L109 19V41H74V32L69 27H40L35 32V42L41 47L90 55L110 72V108L89 128H21L0 109V87H35V96L40 101H70L75 96V85L69 80L20 72L0 55V20Z'],
 T:[111,'M0 0H111V29H74V128H37V29H0Z'],
 N:[121,'M0 0H35L86 70V0H121V128H87L35 58V128H0Z'],
 D:[117,'M0 0H91L117 24V104L91 128H0Z M37 28V100H71L80 92V36L71 28Z'],
 R:[117,'M0 0H92L113 20V65L92 84H91L117 128H76L53 87H37V128H0Z M37 27V60H70L77 53V34L70 27Z'],
 I:[38,'M0 0H38V128H0Z'],
 V:[124,'M0 0H40L62 86L84 0H124L84 128H40Z'],
 E:[106,'M0 0H106V28H37V50H96V77H37V100H106V128H0Z']
}
const unit=[1,0,0,1,0,0]
function matrix(A,B){
 const [a,b,c,d,e,f]=A,[u,v,w,x,y,z]=B
 return [a*u+c*v,b*u+d*v,a*w+c*x,b*w+d*x,a*y+c*z+e,b*y+d*z+f]
}
function map([a,b,c,d,e,f],x,y){return [a*x+c*y+e,b*x+d*y+f]}
const at=(x=0,y=0,s=1,t=s)=>[s,0,0,t,x,y]
const incline=(slope=-.15,skew=0)=>[1,skew,slope,1,0,0]
let output=[],M=unit
function place(t,draw){const old=M;M=matrix(M,t);draw();M=old}
function shape(color,p,even=false){
 const terms=p.match(/[MLCQHVZ]|-?\d*\.?\d+(?:e[+-]?\d+)?/g)
 let x=0,y=0,X,Y,d=''
 const emit=(u,v)=>map(M,u,v).map(rr).join(' ')
 for(let i=0;i<terms.length;){
  let cmd=terms[i++]
  if(cmd==='Z'){d+='Z';x=X;y=Y;continue}
  if(cmd==='H'){x=+terms[i++];cmd='L'}
  else if(cmd==='V'){y=+terms[i++];cmd='L'}
  else{
   if(!['M','L','C','Q'].includes(cmd))throw Error('Path clause '+cmd+' '+p)
   if(cmd==='C'||cmd==='Q'){
    d+=cmd+emit(+terms[i++],+terms[i++])+' '
    if(cmd==='C')d+=emit(+terms[i++],+terms[i++])+' '
    cmd=''
   }
   x=+terms[i++];y=+terms[i++]
  }
  if(cmd==='M'){X=x;Y=y}
  d+=cmd+emit(x,y)
 }
 if(d.includes('NaN'))throw Error(p)
 output.push({d,color,even})
}
function poly(fill,...a){shape(fill,'M'+a.reduce((s,n,i)=>s+(i%2?' ':i?'L':'')+n,'')+'Z')}
function cord(fill,x1,y1,x2,y2,width,w2=width){
 const d=Math.hypot(x2-x1,y2-y1)*2
 const a=(y2-y1)/d,b=(x1-x2)/d
 poly(fill,x1+a*width,y1+b*width,x2+a*w2,y2+b*w2,x2-a*w2,y2-b*w2,x1-a*width,y1-b*width)
}
function label(word,x,y,width,height,ink,slant=-.155,weight=0){
 const spacing={BO:10,OS:10,ST:10,TO:7,ON:10,DR:11,RI:9,IV:10,VE:10}
 let i=0,lettersAt=[]
 for(const [j,k] of [...word].entries()){
  const [w,outline]=letters[k]
  if(j)i+=(spacing[word.slice(j-1,j+1)]||9)+weight
  lettersAt.push([i,outline]);i+=w
 }
 place(at(x,y),()=>place(incline(slant),()=>place(at(0,0,width/i,height/128),()=>{
  for(const [pos,d] of lettersAt)place(at(pos,0),()=>shape(ink,d,true))
 })))
}
function svgText(w,h){
 const paths=output.map(({d,color,even})=>'  <path fill="'+color+'"'+(even?' fill-rule="evenodd"':'')+' d="'+d+'"/>').join('\n')
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">\n'+paths+'\n</svg>\n'
}
function begin(){output=[];M=unit}
function bridgeTower({x,top,y,leg,left,right,sides=[4,6],ink=cream,wire=gold,thick=1,wireScale=1,minWire=3.2}){
 const h=y(x)-top,join=top+.481*h,half=h*.0385*thick
 for(const [s,span,count] of [[-1,left,sides[0]],[1,right,sides[1]]]){
  for(let i=0;i<count;i++){
   const ratio=i/Math.max(1,count-1)
   const start=top+h*(.156+.194*ratio)
   const end=span+(x+s*leg*1.27-span)*ratio
   cord(wire,x,start,end,y(end)+3,Math.max(minWire,h*.017)*wireScale,Math.max(minWire*1.24,h*.022)*wireScale)
  }
 }
 const lo=x-leg,hi=x+leg
 poly(ink,x,top,x+half*.83,top+half*1.41,x+half,join,hi,y(hi)+3,hi-2.24*half,y(hi)+3,x,join+half*1.88,lo+2.24*half,y(lo)+3,lo,y(lo)+3,x-half,join,x-half*.83,top+half*1.41)
}
function clock(){
 shape(cream,'M455 146C455 129 479 129 479 146C479 162 455 162 455 146Z')
 shape(navy,'M465 137H469V144H475V148H465Z')
}
function sunset(){
 shape(red,'M283 258C283 154 367 71 471 71C575 71 659 154 659 258Z')
 shape(navy,'M250 291V196H331V184H372V146H381V137H389V108H393V137H401V146H408V201H433V165H445V131H451V124H455L465 93V83H469V93L479 124H483V131H489V165H501V193H513V159H527V150H541V210H560V118L603 130V193H621V176H659V208H719V293Z')
 clock()
}
function stripes(ranges,top,bottom,k){
 for(const [a,b] of ranges){
  const y=(x,d)=>top(x)+(bottom(x)-top(x))*(.523+d)
  const slant=x=>(bottom(x)-top(x))*k*.52
  poly(navy,a+slant(a),y(a,-k),b+slant(b),y(b,-k),b-slant(b),y(b,k),a-slant(a),y(a,k))
 }
}
function bridge(lanes){
 sunset()
 const y=x=>267-.061*x
 bridgeTower({x:708,top:83,y,leg:48,left:552,right:916,sides:[4,5],thick:1.13})
 bridgeTower({x:249,top:20,y,leg:76,left:80,right:530,sides:[5,6]})
 shape(gold,'M61 263L943 209L921 232Q481 252 56 300Z')
 if(lanes)stripes([[82,209],[255,357],[393,475],[502,566],[589,635]],x=>267-.061*x,x=>306.45-.115*x+.0000376*x*x,.16)
}
// Each face is an outlined path. Construct the visible walls of an optional
// shallow, left-leaning relief using the edges of the actual letter punches.
function depth(text,dx,dy,shades){
 dx*=M[0];dy*=M[3]
 const strips=['','']
 for(const {d} of text){
  for(const contour of d.split('Z')){
   if(!contour)continue
   const points=contour.slice(1).split('L').map(p=>p.split(' ').map(Number))
   for(const [j,[x,y]] of points.entries()){
    const [u,v]=points[(j+1)%points.length]
    if((v-y)*dx-(u-x)*dy<.01)continue
    strips[+(Math.abs(v-y)>Math.abs(u-x))]+='M'+x+' '+y+'L'+u+' '+v+
     'L'+rr(u+dx)+' '+rr(v+dy)+'L'+rr(x+dx)+' '+rr(y+dy)+'Z'
   }
  }
 }
 return strips.map((d,i)=>({color:shades[i],d}))
}
function hero({edge=false,block=false,lanes=false}={}){
 if(edge)shape(cream,'M23 321L30 254L223 37L249 -8L278 37L339 82C427 15 565 37 637 117L708 52L970 200L899 632L21 695L85 313Z')
 shape(navy,'M32 312L38 258L229 41L249 5L272 42L339 92C422 25 564 47 636 126L709 62L962 205L892 625L30 687L94 305Z')
 bridge(lanes)
 const k=output.length
 place(at(0,336),()=>place(incline(0,-.071),()=>{
  label('BOSTON',114,-18,810,127,cream,-.155,1)
  label('DRIVE',91,126,811,175,gold,-.155)
  shape(red,'M60 319H871L811 335H57Z')
 }))
 if(block){
  const lettering=output.splice(k)
  const c=['#A35122','#C57024']
  output.push(...depth(lettering.slice(0,6),-4.5,7.5,['#24516F','#194361']),
   ...depth(lettering.slice(6,11),-5,8,c),...lettering)
 }
}
function icon(compact=false){
 shape(navy,'M105 0H407C471 0 512 41 512 105V407C512 471 471 512 407 512H105C41 512 0 471 0 407V105C0 41 41 0 105 0Z')
 shape(red,'M96 281C96 182 174 109 260 109C350 109 421 182 421 281Z')
 shape(navy,'M77 340V232H196V210H229V180H242V159H250L264 130L278 159H286V180H299V210H315V171L350 184V212H435V301Z')
 if(!compact)shape(cream,'M255 171C255 159 273 159 273 171C273 183 255 183 255 171Z')
 const y=x=>342-x*.174
 bridgeTower({x:382,top:107,y,leg:50,left:308,right:466,sides:[1,1],minWire:compact?11:9,thick:compact?1.99:1.66})
 bridgeTower({x:156,top:36,y,leg:71,left:39,right:295,sides:[compact?1:2,compact?2:3],minWire:compact?13:8.5,thick:compact?1.58:1.25})
 shape(gold,'M29 337L487 257L477 282C229 322 98 398 29 438Z')
 if(!compact)stripes([[58,152],[195,258],[299,345]],y,x=>455-.6*x+.000507*x*x,.141)
 shape(red,'M108 459C199 377 315 326 466 306C366 336 275 389 218 459Z')
}
function hud(){
 shape(navy,'M10 169L90 29L104 9L123 35L237 55H1412L1385 213H10Z')
 shape(red,'M49 157C49 94 92 53 147 53C203 53 247 94 247 157Z')
 shape(navy,'M70 177V128H145V99H160L175 74L189 99H207V122H252V199Z')
 const y=x=>177-.152*x
 bridgeTower({x:103,top:25,y,leg:45,left:26,right:223,sides:[2,3],minWire:5.9,thick:1.79})
 shape(gold,'M20 172L240 138L233 151L20 199Z')
 label('BOSTON',275,82,590,103,cream,-.157,4)
 label('DRIVE',898,82,465,103,gold,-.157,4)
}
const marks={
 'boston-drive':[1000,725,()=>place(at(0,17),()=>hero({edge:true,lanes:true,block:true}))],
 'boston-drive-flat':[1000,725,()=>place(at(0,17),()=>hero())],
 'boston-drive-hud':[1424,224,()=>hud()],
 'boston-drive-icon':[512,512,()=>icon()],
 'boston-drive-tiny':[512,512,()=>icon(true)]
}

const production={
 'boston-drive':'boston-drive.svg',
 'boston-drive-hud':'boston-drive-hud.svg',
 'boston-drive-icon':'garage/mark.svg',
 'boston-drive-tiny':'drive.svg'
}
const [option,folder,...extra]=process.argv.slice(2)
if(option&&(option!=='--export'||!folder||extra.length))throw Error('Usage: node tools/branding.mjs [--export NEW_DIRECTORY]')
if(folder)mkdirSync(folder)
const read=path=>readFileSync(new URL('../dist/'+path,import.meta.url),'utf8')
for(const [name,[w,h,art]] of Object.entries(marks)){
 begin()
 art()
 const svg=svgText(w,h)
 assert.doesNotMatch(svg,/NaN|undefined|Infinity/)
 if(name==='boston-drive'){
  // The title animation in tools/trailer/plates.js animates these layers.
  assert.equal(output.length,50)
  assert.deepEqual(output.slice(38,49).map(p=>p.color),[...Array(6).fill(cream),...Array(5).fill(gold)])
  assert.ok(output.slice(38,49).every(p=>p.even))
 }
 if(folder)writeFileSync(join(folder,name+'.svg'),svg,{flag:'wx'})
 else if(production[name])assert.equal(read(production[name]),svg,name+' differs from the source drawing')
}
if(!folder){
 const play=read('index.html'), garage=read('garage/index.html')
 for(const asset of ['boston-drive.svg','boston-drive-hud.svg'])assert.ok(play.includes('src="'+asset+'"'))
 assert.ok(garage.includes('src="../boston-drive-hud.svg"'))
 const headline=readFileSync(new URL('../dist/pennant.woff2',import.meta.url))
 assert.equal(headline.toString('ascii',0,4),'wOF2')
 assert.equal(headline.readUInt32BE(8),headline.length)
 for(const file of ['drive.css','garage/style.css','trailer/index.html']){
  const src=read(file)
  assert.ok(src.includes('font-family:Pennant;src:url('+(file.includes('/')?'../':'')+'pennant.woff2)'),file)
  assert.match(src,/\bfont:[^{};]*\bPennant,/,file)
 }
 console.log('Boston Drive · skyline, title layers, HUD, icons and Pennant across the game, garage and player verified')
}

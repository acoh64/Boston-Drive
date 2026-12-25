// Original lettering, shop-window scenes and trim. No map service is needed
// to play. Colors read from left to right as sign, ink, joinery and canvas.
import {paintDisplay} from './shops/generic/display.js'
import {windowPaper} from './shops/generic/paper.js'
import {somervilleSigns} from './somervilleSigns.js'
import {harvardSigns} from './harvardSigns.js'
import {southieSigns} from './southieSigns.js'
const fronts={
 "Christina's Homemade Ice Cream":"eee4c9 242128 8873ac - b C H R I S T I N A ’ S",
 'Quick Food Mart':'e9dfcb 902e2f 8d2e31 - s QUICK FOOD MART',
 'Porter Square Books':'324238 f7f5ec 6e817c - s Porter Square Books',
 'Page & Leaf Cafe':'37423e f5edd9 667c72 - s Page & Leaf',
 'Beacon Hill Books & Cafe':'ebdfc8 866344 ded4c4 - s BEACON HILL BOOKS & CAFE',
 'The Paramount':'802837 f4e9d1 44242d 942837 i The Paramount',
 'The Sevens':'282528 d0ac66 2d2929 - s SEVENS',
 "Nino's Pizza & Subs":'282529 d7cab0 242426 - b NINO’S',
 'Figs':'382b28 f8efcd 2a3232 47332c s FIGS',
 'Boston Running Company':'38383b f8f7ef 4c4b46',
 'The Hummus Shop':'ffedd8 ac5343 314943 - s The Hummus Shop',
 'Blank Street Coffee':'c7d2bd 273729 789481 - l BLANK STREET',
 'Beacon Hill Wine & Spirits':'672c35 f5d9a7 2c2420 753341 s',
 'Gary Drug Co.':'efe6d1 9d2331 17392e 284635 s GARY DRUG CO.',
 'Charles Street Supply':'2b4037 f1ebd4 335744 304a39 s CHARLES STREET SUPPLY',
 'Sloane Merrill Gallery':'323532 eee9d4 e0dbce - s',
 'A Sanctuary Cafe':'ece6d9 3f4945 33413e - s A Sanctuary Cafe',
 'Kured':'c79257 273e37 183b30 - s KURED',
 ...harvardSigns,...southieSigns,...somervilleSigns,
 'Mariposa Bakery':'eee2c7 553328 53332c 854539 s',
 'City Express Cleaners':'217583 fffbef 47515a',
 'MoreFun':'ffe290 175785 3f6578',
 'Central Square Theater':'29192c f3e1c1 302133 86264c s',
 'La Fábrica Central':'252731 ffe4ab 232020 322e2c i',
 'Veggie Galaxy':'bcc7c4 136426 495453 - i',
 'Darling':'56232a f5e2bd 421c26 56232a i',
 'Central Convenience Store':'e5d9c2 992619 372c2e',
 'The Middle East Upstairs':'4f2843 fdeecd 673151 cc8e22 s',
 'ZuZu':'124856 fbe8cc 5e2852 e6ac28 i',
 'The Middle East':'164756 ffe175 522143 e4af33 i',
 'Clover':'f4f2e8 202121 252f2e - l clover',
 'Vialé':'ac9378 fff9ed 28262a - i vialé',
 'The Phoenix Landing':'f6e3b7 9c291a 101b32 - s',
 'The Goodwill Store':'1153a1 ffffff 333234 - b The Goodwill Store',
 'The Mad Monkfish':'19191a f8eacf 1d1919 - s',
 'The Dance Complex':'692a32 f8e7c4 605c51 792933 s DANCE COMPLEX',
 'Cheapo Records':'111111 fbd259 25211f e6a332 s',
 '5 Spices House':'201e21 ffce78 1e1a19 - s',
 'Teddy Shoes':'522127 f5e4b5 443232 - s',
 'Gabary House of Alterations':'f4efe3 203a39 215659 - b ALTERATIONS',
 'Good Nature':'103f37 e4f5c5 283b35 - s Good Nature',
 'Chipotle':'efe2c9 ffffff 332d2a',
 'Supreme Liquors':'eee1c4 1b4699 454644 - s Supreme Liquors',
 'Red Fox Escapes':'842317 fce8cb 162127 - b RED FOX',
 'City Smoke Shop':'14212a fcefd0 171d1d',
 'CVS Pharmacy':'123c3a ff2d32 153f3c',
 'Cambridge Savings Bank':'173e3a ffedba 143f3c - s Cambridge Savings Bank',
 'H&R Block':'242725 f8f5e5 323531',
 'Metro by T-Mobile':'5e208e f1e5f5 432b4f - b metro by T-Mobile',
 'Lucky’s Tattoo & Piercing':'15282a e5c785 202c2d - i Lucky’s Tattoo',
 'Citizens':'138560 ffffee 2c4341 - l Citizens',
 'Chilacates':'ede3c8 8f261b 313531',
 'Dr. Dental':'104572 f7f3e7 455c68 - b Dr. Dental',
 '730 Tavern':'151918 e4ddc5 171818 161817 s',
 'bb.q Chicken':'f5f1e2 a91f1c 312920 - b bb.q CHICKEN',
 'Cantab Lounge':'541a1c eecf89 353537 882c2e i Cantab Lounge',
 'New York Pizza':'82201d fde2a3 3a292a 8e2826 b',
 'Coolidge Cleansers':'ded4bf 224866 3f4c52',
 '7-Eleven':'f4f2db 115d46 1b4334 136343 b',
 'Si Cara':'eee3cd 893427 372e29 - s Si Cara',
 'Jaho Coffee Roaster & Wine Bar':'222029 f6ecce 1c1e20 - b JAHO',
 'McDonald’s':'302b29 fff8ea 292926 - b McDonald’s',
 'M&T Bank':'146442 fefdec 44403a - b M&T Bank',
 'Happy Lamb Hot Pot':'8c2523 fbeac8 392722 - s',
 'East Coast Optometry':'1b4762 f3efd9 394b50 - l',
 'Little Donkey':'583b29 f5e1bc 212223 - s',
 'Cà Phê Collective':'dfcbaa 36251f 4a3930 - s Cà Phê Collective',
 'Street Theory Collective':'252322 fffff2 273033 - b STREET THEORY',
 'Boomerangs':'f5f0da bc4a42 364145 - b Boomerangs',
 'Western Front':'151c20 f5f7ea 151b20 - l',
 'Dosa Factory':'75362a e9ddaf 48292b e88939 b',
 'H Mart':'bdbbb4 bb1421 303538',
 'Caffè Nero':'181c1c fff9e6 202322 182323 s',
 'Santander':'c42327 fff9eb 402929 - b Santander',
 'Mido Matcha':'527a29 f8ffe6 474940',
 'TD Bank':'e8eddc 137342 175238',
 'Blick Art Materials':'eeeade 1d1c1a 313837',
 'Planet Fitness':'49326a fce14d 292430 - b planet fitness',
 'Eastern Bank':'124e77 fef8e1 264156 - b Eastern Bank',
 'Central Square Florist':'112f2c f3d489 183d32 204138 s',
 'Dunkin’':'282827 f1c58a 292622',
 'Leader Bank':'ad2327 fffff9 293537 - b ★ Leader Bank',
 'Jersey Mike’s Subs':'17457b fff9e2 36383b 832623 i Jersey Mike’s',
 'Bank of America':'e6dfca 14468c 2b3438 - b Bank of America',
 'Seven Stars':'1c1d29 f6f5e7 172025 1b1923 s',
 'Shanghai Fresh':'384044 c4db78 343c41 - i Shanghai Fresh',
 'Asmara Restaurant':'174e9c fffff2 293847 2152a1 b',
 'Pill Hardware':'eee6d2 791925 171d20 - b PILL INC. HARDWARE',
 'Convenience Plus':'f1e9ce a92320 403835 - b Convenience Plus',
 '1369 Coffee House':'2e2a21 fff2d9 31312c 373127 s',
 'Life Alive':'305040 f0a7af 2c4237 - s Life Alive'
}
const chain=[
 [/^cvs\b/i,'CVS Pharmacy'],[/^dunkin/i,'Dunkin’'],[/^McDonald/i,'McDonald’s'],
 [/^chipotle/i,'Chipotle'],[/^td bank/i,'TD Bank'],[/^citizens bank/i,'Citizens'],
 [/^santander/i,'Santander'],[/^caff[eè] nero/i,'Caffè Nero'],
 [/^starbucks/i,'153e32 fffff3 172d25 19523b b STARBUCKS'],
 [/^walgreens/i,'f6efe0 b51620 434950 - i Walgreens'],
 [/^whole foods/i,'17513d f6f4d5 223d30 164836 s WHOLE FOODS MARKET'],
 [/^trader joe/i,'f2e3c7 a32a1d 553830 - s TRADER JOE’S'],
 [/^target$/i,'b21b26 fffdf2 312a2b bd1a28 b Target'],
 [/^subway$/i,'12613c ffdb54 284637 - b SUBWAY'],
 [/^chase( bank)?$/i,'144992 ffffff 273246 - l CHASE'],
 [/^t-mobile/i,'bd006c ffffff 271b21 - s T-Mobile'],
 [/^apple( |$)/i,'cecece 383734 3d4346 - l Apple']
]
const colors=['253831 f4dab0 243531 293d35 s','842d26 f4eace 3a2823 7f2c29 s',
 'e2d4b9 25231d 373027 33302b b','193340 f1e5c4 172e35 1a3a43 l',
 '212224 fbefd2 282722 1c1b1b b','6e4c33 f6e2bc 443228 543325 i',
 'f6efe0 284640 20403a 254d45 s','37202d f7dbb1 2e2226 482438 s',
 '323434 fffff2 343237 - l','1d4950 f4d18e 243937 2a5553 s']
export function paintFor(name,central,seed){
 const match=chain.find(([r])=>r.test(name))
 const key=Object.hasOwn(fronts,name)?name:match?.[1]
 const spec=fronts[key]||key||colors[seed%colors.length]
 const [bg,ink,frame,awning,font,...label]=spec.split(' ')
 return {bg:'#'+bg,ink:'#'+ink,frame:'#'+frame,font,
  cloth:awning&&awning!=='-'&&(central||key||seed%4!==1)?'#'+awning:null,
  title:label.join(' ')||(font==='i'?name:name.toUpperCase()),key:fronts[key]?key:name}
}

// Atlas coordinates are physical metres. The first metre is reserved for the
// fascia, the next 3 for the display, and the lower right for a projecting sign.
export function paintShop(c,w,kind,number,style,seed,central,display){
 const {bg,ink,frame,font,title,key}=style
 let n=seed
 const rnd=()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296
 const rect=(x,y,b,h,color)=>{c.fillStyle=color;c.fillRect(x,y,b,h)}
 const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
 const grad=(a,b,...stops)=>{
  const g=c.createLinearGradient(0,a,0,b)
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
  return g
 }
 function text(str,x,y,size,color,width,face='b',edge=false){
  c.save();c.translate(x,y)
  c.textAlign='center';c.textBaseline='middle'
  c.font=({s:'bold 100px Georgia,serif',i:'italic bold 100px Georgia,serif',l:'500 100px Arial,sans-serif',b:'900 100px Arial,sans-serif'})[face]||'bold 100px Arial'
  const scale=size*.01
  c.scale(Math.min(scale*1.1,width/c.measureText(str).width),scale)
  if(edge){c.fillStyle='#090b1044';c.fillText(str,1.5,4)}
  c.fillStyle=color;c.fillText(str,0,1);c.restore()
 }
 const mid=w/2,white='#fffae9'
 const colors=['#dfb653','#a54733','#d6e1de','#547c74','#7e2e2a','#aba46a','#272532','#df8264','#8eadd1','#ddceab']
 const pick=()=>colors[Math.floor(rnd()*colors.length)]
 const dining=/restaurant|bar|fast_food|cafe|pub|bakery|ice_cream|nightclub/.test(kind)
 const clothes=/clothes|tailor|shoes|dry_cleaning/.test(kind)
 const records=key==='Cheapo Records'
 const flowers=kind==='florist'
 const shelves=!dining&&!clothes&&!/bank|hairdresser|beauty|fitness|theatre/.test(kind)
 if(display)paintDisplay(c,display)
 else printed()
 function printed(){
 rect(0,0,w,5,frame)
 rect(0,1,w,3,grad(1,4,'#121a20','#665547','#393431','#241e1c'))
 // A receding ceiling, warm pools of light and street reflections.
 for(let x=-1;x<w+1;x+=.74){
  const X=mid+(x-mid)*.68
  c.beginPath();c.moveTo(x,1);c.lineTo(X,1.6);c.lineTo(X+.045,1.6);c.lineTo(x+.09,1)
  c.fillStyle='#ddd8c72c';c.fill()
  rect(x,1.26,.48,.04,'#fbeaca')
  rect(x-.06,1.21,.6,.12,'#ffd38c2a')
  rect(X,1.48,.29,.034,'#eddebb')
 }
 for(let x=.32;x<w;x+=1.12){
  rect(x,1.59,.065,2,'#181b1d')
  rect(x+.09,1.61,.99,1.9,grad(1.6,3.4,'#30241e','#a67646','#1a2526'))
  if(dining){
   rect(x+.22,1.69,.74,.48,'#171b1a')
   for(let y=1.75;y<2.13;y+=.065)rect(x+.27,y,.25+.34*rnd(),.012,'#fae5b7')
   for(let y=2.36;y<2.9;y+=.22){
    rect(x,y,1.08,.043,'#39251b')
    for(let i=0;i<10;i++)rect(x+.12+i*.095,y-.13,.059,.123,pick())
   }
  }else if(kind==='bank'){
   rect(x+.07,1.62,1,1.82,'#d4cab8')
   rect(x+.09,2.16,.94,.77,bg)
   rect(x+.21,2.3,.66,.4,'#56a4bb')
   rect(x+.18,2.95,.75,.09,'#423c39')
  }
 }
 if(shelves){
  const h=records||kind==='art'?.45:kind==='books'?.31:.26
  for(let y=3.57;y>1.9;y-=h){
   rect(0,y,w,.05,'#251b16');rect(0,y,w,.022,'#c19a72')
   for(let x=.06;x<w;){
    const width=records||kind==='art'?.39:.048+rnd()*.11
    const H=h*(.58+.36*rnd())
    rect(x,y-H,width,H,pick())
    if(kind==='art'){
     rect(x+.014,y-H+.014,width-.028,H-.028,'#fbebce')
     for(let j=0;j<6;j++)rect(x+.039+j*.053,y-H+.042,.047,H*.57,pick())
     rect(x+.045,y-.06,.212,.017,'#413938')
    }else if(records){
     dot(x+.18,y-H*.56,.117,pick());rect(x+.04,y-.09,.27,.034,pick())
     if(rnd()>.45)dot(x+.18,y-.17,.095,'#19141b')
    }else{
     rect(x,y-.084,width,.034,'#ffedd3aa')
     if(kind==='alcohol')rect(x+.021,y-H-.06,width*.42,.062,'#393727')
    }
    x+=width+.014
   }
  }
 }
 if(clothes)for(let x=.45;x<w;x+=.71){
  const color=pick()
  if(kind==='shoes'){
   for(let y=2;y<3.6;y+=.33){
    rect(x-.4,y,.68,.032,'#eee0c8')
    rect(x-.33,y-.124,.49,.12,pick());rect(x-.33,y-.18,.2,.08,'#ded0af')
   }
  }else{
   rect(x,1.7,.018,.48,'#bda881')
   dot(x,2.05,.13,'#d9c7b3')
   rect(x-.16,2.17,.32,1.14,color)
   rect(x-.25,2.22,.5,.42,color)
   rect(x-.17,2.75,.34,.04,'#493026')
  }
 }
 if(dining||kind==='hairdresser'){
  for(let x=.57;x<w;x+=1.37){
   const y=1.6+rnd()*.36
   rect(x,1,.019,y-1,'#191813')
   dot(x,y,.11,'#fca64e');dot(x,y,.077,'#fff2bb')
   rect(x-.155,y-.105,.31,.096,'#312318')
   const light=c.createRadialGradient(x,y,.01,x,y,.43)
   light.addColorStop(0,'#ffba434c');light.addColorStop(1,'#ffb34c00')
   rect(x-.43,y-.43,.86,.86,light)
   rect(x-.54,3.09,1.05,.064,'#caa37a');rect(x-.05,3.14,.094,.64,'#19191d')
   for(const t of [-.4,.4]){rect(x+t-.12,2.89,.24,.45,'#4a3026');rect(x+t-.1,3.34,.026,.39,'#232627')}
  }
 }
 rect(0,1,w,3,grad(1,4,'#091015bd','#293c47ae','#344f5e73','#0d1b2061'))
 for(let x=0;x<w;x+=1.51){
  rect(x,1.6,.064,2.13,'#0d161aa3')
  rect(x,1.34,1.51,.51+rnd()*.32,'#9bbdc81d')
  c.fillStyle='#c3e0e719';c.beginPath()
  c.moveTo(x+.48,1);c.lineTo(x+.84,1);c.lineTo(x-.18,4);c.lineTo(x-.5,4);c.fill()
 }
 if(records){
  for(let x=.52;x<w;x+=1.42){
   dot(x,1.92,.285,'#f8be45');dot(x,1.92,.263,'#181c24')
   dot(x,1.92,.23,'#313035');dot(x,1.92,.223,'#15161c');dot(x,1.92,.083,pick())
  }
 }
 if(key==='The Phoenix Landing'){
  for(let x=.78;x<w;x+=1.43){c.strokeStyle='#e9c570';c.lineWidth=.042;c.beginPath();c.arc(x,2.35,.64,Math.PI,2*Math.PI);c.stroke()}
 }
 if(kind==='art'){
  for(const x of [.185*w,.787*w]){
   for(let j=0;j<6;j++){
    c.fillStyle=['#ea4732','#f9a533','#f0cf46','#50904b','#2a7aa0','#674d8e'][j]
    c.beginPath();c.arc(x,2.68,.64-.077*j,Math.PI,Math.PI*2);c.fill()
   }
   rect(x-.177,2.66,.354,.03,'#e2caac')
  }
 }
 if(key==='H Mart'){
  for(const x of [mid-3,mid-2.17,mid+3.27]){
   dot(x,1.88,.34,'#f8f4dd');dot(x,1.88,.29,x>mid-2.18?'#143531':'#cd3b22')
   text('♨',x,1.9,.35,'#f8f4dd',.46)
  }
 }
 if(key==='Vialé')text('vialé',w*.29,2.48,.66,white,w*.45,'i')
 if(kind==='bank')text('ATM',w*.8,2.05,.215,white,w*.24)
 // Street reflected across the pane. Vary the rhythm with the store seed.
 for(let x=-.31;x<w;){
  const iw=.73+1.76*rnd(),y=1.1+.83*rnd()
  rect(x,y,iw,3.81-y,'#749ca525')
  for(let j=.11;j<iw-.25;j+=.379){
   for(let k=y+.15;k<3.31;k+=.458)rect(x+j,k,.162,.31,'#16262f40')
  }
  rect(x-.025,y,iw+.05,.028,'#d6dfd83a')
  x+=iw+.045
 }
 if(central||rnd()>.5){
  const x=w*.82
  rect(x-.22,2.23,.44,.58,'#e8dcbc')
  rect(x-.2,2.25,.4,.289,bg)
  dot(x,2.395,.106,ink)
  for(let i=0;i<4;i++)rect(x-.16,2.59+i*.047,.32,.016,'#725544')
 }
 if(flowers)for(let x=.26;x<w;x+=.25){
  rect(x,2.88,.16,.54,'#3e6146')
  for(let j=0;j<17;j++)dot(x+rnd()*.2,2.9-rnd()*.42,.054,pick())
 }
 }
 // Raised shop letters. Individual treatments for the shared Central Square bays.
 rect(0,0,w,1,bg)
 rect(0,0,w,.08,'#00000038');rect(0,.92,w,.06,'#00000032')
 rect(0,.085,w,.012,'#ffffff50')
 if(key==="Christina's Homemade Ice Cream"){
  text(title,mid,.358,.459,ink,w*.927,'b',true)
  text('★  Homemade Ice Cream  ★',mid,.764,.221,ink,w*.85,'s')
 }else if(key==='Porter Square Books'){
  for(const t of [.232,.768])text(title,w*t,.525,.289,ink,w*.427,'s')
 }else if(key==='The Sevens'){
  c.strokeStyle=ink;c.lineWidth=.034;c.beginPath();c.ellipse(mid,.528,1.16,.406,0,0,Math.PI*2);c.stroke()
  text('SEVENS',mid,.387,.453,ink,w*.63,'s',true)
  text('A L E   H O U S E',mid,.708,.156,ink,w*.52,'s')
 }else if(key==='CVS Pharmacy'){
  const l=Math.min(w*.85,7.6),x=(w-l)/2
  c.save();c.translate(x+l*.087,.52);c.scale(Math.min(1,l/7),1)
  c.beginPath();c.moveTo(-.38,-.12);c.lineTo(-.19,-.32);c.lineTo(0,-.22);c.lineTo(.19,-.32);c.lineTo(.38,-.12);c.lineTo(0,.31);c.fillStyle=ink;c.fill();c.restore()
  text('CVS',x+l*.308,.52,.82,ink,l*.26,'b',true)
  text('pharmacy',x+l*.715,.55,.68,ink,l*.53,'b',true)
 }else if(key==='TD Bank'){
  rect(0,.828,w,.158,'#67b742')
  const x=mid-Math.min(1.56,w*.28)
  rect(x-.4,.064,.8,.745,'#35a946');text('TD',x,.46,.56,white,.74)
  text('Bank',mid+.46,.48,.62,ink,w*.49,'b',true)
 }else if(key==='Blick Art Materials'){
  const l=Math.min(w*.78,7.1),x=(w-l)*.5
  for(let i=0;i<6;i++)dot(x+.33+.24*Math.cos(i*1.047),.5+.24*Math.sin(i*1.047),.136,['#ce3151','#436789','#d7a52f','#277153','#a03542','#593866'][i])
  text('BLICK',x+l*.255,.51,.725,ink,l*.33,'b',true)
  text('art materials',x+l*.714,.55,.548,'#bd222c',l*.55,'b',true)
 }else if(key==='Chipotle'){
  const l=Math.min(w*.82,5.9)
  c.beginPath();c.roundRect(mid-l/2,.104,l,.79,.27);c.fillStyle='#962b1a';c.fill()
  dot(mid-l*.39,.5,.32,'#692515');text('◉',mid-l*.39,.52,.48,white,.53)
  text('CHIPOTLE',mid+l*.07,.52,.54,white,.77*l)
 }else if(key==='5 Spices House'){
  text('5 SPICES HOUSE',mid,.37,.38,ink,.93*w,'s',true)
  text('四 川 菜',mid,.75,.275,ink,.84*w,'s')
 }else if(key==='7-Eleven'){
  for(const [i,col] of ['#e69328','#d63023','#168456'].entries())rect(0,.14+i*.25,w,.18,col)
  rect(mid-1.56,0,3.12,1,white);text('7-ELEVEN',mid,.5,.47,ink,2.92)
 }else if(key==='H Mart'){
  const m=Math.min(1,w/5)
  rect(mid-2.24*m,.09,.91*m,.81,'#cd2a20')
  text('H',mid-1.795*m,.538,.81,white,.74*m,'i')
  text('MART',mid+.341*m,.538,.863,'#d12920',3.12*m,'b',true)
  text('SINCE 1982',mid+2.262*m,.757,.121,'#912f24',.74*m,'i')
 }else{
  if(key==='Central Square Florist'||key==='The Phoenix Landing'||key==='ZuZu'||key==='Veggie Galaxy'){
   for(const y of [.132,.856])rect(.09,y,w-.18,.023,key==='Veggie Galaxy'?'#ec2521':ink)
  }
  if(key==='Boomerangs')for(const y of [.085,.86])rect(.1,y,w-.2,.052,'#85bcc9')
  if(records)for(let x=.15;x<w;x+=.33){dot(x,.53,.155,'#242425');dot(x,.53,.089,bg)}
  const size=key==='Central Square Florist'?.436:records?.59:font==='s'?.529:font==='i'?.635:.567
  text(title,mid,.527,size,ink,Math.min(w*(key==='The Dance Complex'?.665:records?.815:.945)-.09,12),font,true)
 }
 rect(0,4,w,1,bg)
 text(number||'',.57,4.5,.52,ink,.99)
 if(key==='Boomerangs'&&central){
  const span=(w-2.5)/13
  for(const [j,l] of [...'CENTRALSQUARE'].entries()){
   const x=1.25+span*(j+.5)
   dot(x,4.5,span*.46,'#111619')
   text(l,x,4.51,.54,white,span*.68)
  }
 }
 if(display)windowPaper(c,display,text)
 const disc=records||key==='Chipotle'||key==='Pill Hardware'
 rect(w-1.03,4,1.03,1,disc?'#f9c044':bg)
 dot(w-.51,4.5,.42,disc?'#201e1b':ink)
 if(records){dot(w-.51,4.5,.15,'#ffc447');dot(w-.51,4.5,.049,'#181414')}
 else text(key==='Pill Hardware'?'PILL':title.split(' ')[0].slice(0,5),w-.51,4.51,.38,disc?white:bg,.71,'s')
}

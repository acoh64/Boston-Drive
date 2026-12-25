// Use the space between the glass number strip and the projecting blade.
// Window marks sit at the pane, while framed art projects onto a side wall.
const {min,max,round}=Math
const paper='#e9dcbc',charcoal='#36342d'
function print(c,d){
 const {store:{w,seed}}=d
 const sunset=seed%3===1
 const sky=sunset?'#c58a6c':'#7d9ca3',far=sunset?'#9d6054':'#556d78'
 const water=sunset?'#765559':'#436670',dark='#26343c',sun='#f8cf86'
 const bar=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(x,y,w,h)}
 const line=(x,y,u,v,t,a)=>{
  c.beginPath();c.lineWidth=t;c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=a;c.stroke()
 }
 c.save()
 c.translate(2.33,4.076);c.scale(w-3.486,.852)
 c.beginPath();c.rect(0,0,1,1);c.clip()
 bar(0,0,1,1,charcoal);bar(.017,.045,.966,.91,paper);bar(.041,.101,.918,.798,sky)
 c.fillStyle=sun;c.beginPath();c.ellipse(.653,.381,.087,.169,0,0,Math.PI*2);c.fill()
 for(let i=0;i<16;i++){
  const t=.083+.011*((i*41+seed)%23)
  bar(.046+i*.057,.632-t,.051,t,far)
 }
 bar(.04,.637,.92,.263,water)
 if(seed%2){
  for(const x of [.343,.674]){
   for(const s of [-1,1]){
    for(let j=1;j<=5;j++)line(x,.296+.036*j,x+s*.031*j,.635,.006,paper)
    line(x,.376,x+s*.064,.653,.019,paper)
   }
   line(x,.217,x,.456,.019,paper)
  }
  line(.04,.678,.96,.619,.037,dark)
  for(let i=0;i<6;i++)bar(.11+i*.15,.642,.013,.118-i*.008,dark)
 }else{
  bar(.273,.207,.057,.426,dark)
  bar(.292,.153,.006,.184,dark)
  bar(.418,.328,.078,.312,dark)
  bar(.118,.449,.112,.191,dark)
  bar(.532,.463,.047,.174,dark)
  c.fillStyle=paper
  c.beginPath();c.moveTo(.697,.752);c.lineTo(.766,.467);c.lineTo(.766,.752);c.fill()
  c.beginPath();c.moveTo(.779,.568);c.lineTo(.826,.743);c.lineTo(.779,.743);c.fill()
  bar(.675,.777,.164,.027,dark)
 }
 for(let i=0;i<6;i++)bar(.12+(i*7%19)*.04,.716+.027*i,.097,.014,sky)
 c.restore()
}

export function marks({store:{name,w,kind,seed},food}){
 if(w<3.428||name==='Boomerangs')return
 if(name==='Vialé')return 'script'
 if(name==='H Mart')return 'steam'
 if(kind==='art')return 'spectrum'
 if(kind==='bank')return 'atm'
 if(food&&seed%4!==2)return 'menu'
 if(seed%5===2)return 'notice'
}

export function windowPaper(c,d,text){
 const {store:{paint:{bg,ink},seed,w}}=d
 if((d.code&1024)&&w>4.236)print(c,d)
 const mark=d.mark
 if(!mark)return
 const rect=(x,y,b,h,a)=>{c.fillStyle=a;c.fillRect(x,y,b,h)}
 const disc=(x,y,r,a)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=a;c.fill()}
 c.save()
 c.translate(1.172,4.072);c.scale(1.038,.843)
 c.clearRect?.(-.023,-.025,mark==='steam'?2.046:1.046,1.05)
 if(mark==='steam'){
  for(let j=0;j<2;j++){
   if(j)c.translate(1,0)
   disc(.5,.5,.469,'#f8f4dd');disc(.5,.5,.411,j?'#143531':'#cd3b22')
   text('♨',.5,.519,.531,'#f8f4dd',.644)
  }
 }else if(mark==='script')text('vialé',.5,.501,.733,'#fffcea',.942,'i')
 else if(mark==='spectrum'){
  const colors=['#ea4732','#f9a533','#f0cf46','#50904b','#2a7aa0','#674d8e']
  for(let j=0;j<6;j++){
   c.fillStyle=colors[j];c.beginPath();c.arc(.5,.771,.481-.0594*j,Math.PI,Math.PI*2);c.fill()
  }
  rect(.364,.756,.262,.037,'#e2caac')
 }else if(mark==='atm'){
  rect(.03,.129,.94,.742,bg);text('ATM',.5,.497,.667,ink,.812)
 }else{
  const menu=mark==='menu',base=menu?'#302c25':paper,face=menu?paper:charcoal
  rect(0,0,1,1,paper);rect(.031,.034,.938,.933,base)
  if(menu)text('MENU',.5,.238,.247,paper,.692,'s')
  else{rect(.097,.093,.806,.251,bg);disc(.5,.218,.094,ink)}
  for(let i=0;i<4;i++){
   rect(.109,.439+.122*i,.343+.083*((i+seed)%3),.039,face)
   rect(.753,.439+.122*i,.13,.039,face)
  }
 }
 c.restore()
}
export function applyMark(d,plate){
 const {store:{w,seed},mark,left,right}=d
 if(!mark)return
 // Seat the design on a pane instead of spanning any mullions or the
 // recessed entry. Retain the three original medallions at H Mart.
 const bays=[]
 for(const [l,r]of [[.06,left],[right,w-.06]]){
  const n=max(1,round((r-l)/1.42)),b=(r-l)/n
  for(let i=0;i<n;i++)if(b>.37)bays.push([l+(i+.5)*b,b-.151])
 }
 function mount(goal,y,b,h,offset=0){
  if(!bays.length)return
  bays.sort(([a],[c])=>Math.abs(a-goal)-Math.abs(c-goal))
  const [x,available]=bays.shift(),f=min(1,available/b)
  plate(x,y,b*f,h*f,offset)
 }
 if(mark==='steam'){
  const dist=min(w*.223,3)
  mount(w/2-dist,1.95,.636,.636)
  mount(w/2-dist+.807,1.95,.636,.636,1.038)
  mount(w/2+dist,1.95,.636,.636,1.038)
 }else if(mark==='spectrum'){
  for(const x of [.185*w,.787*w])mount(x,1.475,1.123,1.123)
 }else if(mark==='script')mount(w*.291,1.553,w*.392,.733)
 else{
  const aim=(seed%2?.213:.786)*w
  if(mark==='atm')mount(aim,1.614,.717,.379)
  else mount(aim,1.418,.388,.481)
 }
}

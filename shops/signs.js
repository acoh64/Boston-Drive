import {ink,rect} from '../panels.js'
const {min,max,round,PI,cos,sin}=Math
const css=n=>'#'+n.toString(16).padStart(6,'0')
const cream='#fff3da'
function drawText(c,s,x,y,h,w,kind,color,weight){
 const face=kind==='serif'?'Georgia,serif':kind==='script'?'Georgia,serif':kind==='condensed'?'Impact,Arial,sans-serif':'Arial,sans-serif'
 const font=(kind==='script'?'italic ':'')+(weight||'bold')+' '+Math.max(9,round(h))+'px '+face
 c.font=font
 const v=min(w/c.measureText(s).width,1.163)
 c.save();c.translate(x,y);c.scale(v,1)
 c.shadowColor='#120d099a';c.shadowOffsetX=1.7;c.shadowOffsetY=3;c.shadowBlur=3
 ink(c,s,0,h*.024,h,w/v,color,font)
 c.restore()
}
function gradient(c,h,base){
 const g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,'#160f0a73');g.addColorStop(.167,'#130c0c1a');g.addColorStop(.39,'#fff3d413')
 g.addColorStop(.82,'#b5afa410');g.addColorStop(1,'#1a13102e')
 return g
}
function disk(c,x,y,r,tint){
 c.fillStyle=tint;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
}
function mark(c,kind,x,y,r,tint){
 c.save();c.translate(x,y);c.scale(r,r)
 if(kind==='globe'){
  disk(c,0,0,1,'#16aeec')
  for(let j=-3;j<=3;j++){
   const h=j*.262,l=Math.sqrt(1-h*h)
   c.beginPath();c.moveTo(-l,h);c.quadraticCurveTo(.23,h+.219,l,h);c.quadraticCurveTo(-.164,h-.19,-l,h);c.fillStyle='#ffffff';c.fill()
  }
 }else if(kind==='sun'){
  c.lineWidth=.21;c.strokeStyle=tint
  for(let i=0;i<8;i++){
   c.rotate(PI/4);c.beginPath();c.moveTo(.21,.021);c.lineTo(.65,.021);c.lineTo(.931,.251);c.stroke()
  }
 }else if(kind==='target'){
  disk(c,0,0,1,tint);disk(c,0,0,.669,'white');disk(c,0,0,.338,tint)
 }else if(kind==='pepper'){
  disk(c,0,0,1,'#f4e9dc');disk(c,0,0,.932,'#812e21')
  c.beginPath();c.moveTo(-.46,-.166);c.bezierCurveTo(-.27,-.426,.6,-.48,.459,.12);c.quadraticCurveTo(.39,.56,.783,.62)
  c.quadraticCurveTo(-.42,.773,-.46,-.166);c.fillStyle=cream;c.fill()
  c.beginPath();c.moveTo(-.22,-.24);c.quadraticCurveTo(-.35,-.57,-.67,-.6);c.lineWidth=.14;c.strokeStyle=cream;c.stroke()
 }else if(kind==='apple'){
  c.fillStyle='#ffffff'
  c.beginPath();c.moveTo(0,-.588);c.bezierCurveTo(-.955,-1,-.956,.471,-.371,.804)
  c.bezierCurveTo(-.101,.95,-.094,.683,.251,.856);c.quadraticCurveTo(.498,.938,.747,.277)
  c.bezierCurveTo(.486,.162,.413,-.261,.72,-.391);c.quadraticCurveTo(.468,-.839,0,-.588);c.fill()
  c.beginPath();c.ellipse(.162,-.891,.089,.254,.66,0,2*PI);c.fill()
 }
 c.restore()
}

export function lettering(art,q,ww,hh,override={}){
 const {name,ink:color,bg}=q,o={...q.opt,...override}
 const text=o.sign??name,small=o.small,top=o.top
 const width=Math.min(letters(text)*57+255,980)
 const height=Math.min(237,Math.max(70,round(width*hh/ww)))
 const id=['letters',text,o.mark,o.font,o.small,top,width,height,o.transparent,o.ink??color,o.bg??bg].join('|')
 return art.plate(id,width,height,(c,w,h)=>{
  const base=css(o.bg??bg),fg=css(o.ink??color)
  if(!o.transparent){rect(c,0,0,w,h,base);rect(c,0,0,w,h,gradient(c,h,base))}
  if(o.border){
   for(const i of [5,9]){c.strokeStyle=fg;c.lineWidth=i===5?2:1;c.strokeRect(i,i,w-i*2,h-i*2)}
  }
  const edge=small||top?.9:.848,x=w*.5,y=h*(top?.652:small?.397:.495)
  if(o.mark){
   const r=min(h*.388,w*.136),solo=!text
   mark(c,o.mark,solo?x:r+w*.072,h*.5,r,fg)
   if(solo)return
  }
  const off=o.mark?min(w*.137,h*.422):0
  const maxWidth=w*edge-2*off
  if(text==='Dunkin\''||text==='DUNKIN’'){
   c.save()
   c.font='900 '+round(h*.776)+'px Arial,sans-serif'
   const a=c.measureText('DUNK').width,b=c.measureText('IN’').width
   c.translate(x,y);c.scale(min(1.16,w*.726/(a+b)),1)
   c.textBaseline='middle';c.textAlign='left'
   c.fillStyle='#fc721f';c.fillText('DUNK',-(a+b)*.5,0)
   c.fillStyle='#ec2080';c.fillText('IN’',(a-b)*.5,0)
   c.restore()
  }else if(text==='CAVA'){
   for(let i=0;i<4;i++)drawText(c,text[i],w*(.5+(i-1.5)*.201),h*.54,h*.918,w*.203,'condensed',i===2?'#f1a636':fg,'900')
  }else if(text==='7-ELEVEN'){
   for(const [j,b] of ['#fc8234','#277451','#d62e29'].entries())rect(c,0,h*(.245+.173*j),w,h*.166,b)
   rect(c,w*.392,0,w*.216,h,'#fff')
   drawText(c,'7',x,y,h*.953,w*.163,'sans','#f94a25','900')
   drawText(c,'ELEVEN',x,.56*h,h*.152,w*.176,'sans','#0f7548','900')
  }else drawText(c,text,x+off,y,h*(small||top?.522:o.font==='script'?.684:.627),maxWidth,o.font,fg,o.weight)
  if(small)ink(c,small,x,h*.783,round(h*.174),w*.78,fg)
  if(top)ink(c,top,x,h*.244,round(h*.172),w*.71,fg)
 })
}
function letters(s){return max(3,min(s.length,18))}

export function numberPlate(art,f,num,x,y,z,w=.55,h=.206){
 const number=String(num)
 if(!number)return
 const plate=art.plate('number:'+number,143,60,(c,w,h)=>{
  rect(c,0,0,w,h,'#202122')
  ink(c,number,w/2,32,38,117,cream)
 })
 plate(f,x,y,z,w,h)
}

export function blade(B,art,q,f,side=1){
 const {frame,ink:letter,width:w,bg,name,opt,height:h}=q
 const x=side*(w*.5-.274),y=min(h-.83,3.346),d=.472
 const round=opt.round
 const high=round?.81:.752
 f.block(x,y+high+.114,.869,.063,.071,1.537,0x282825)
 f.beam([x,y+high+.127,1.317],[x,y+high+.379,.11],.027,0x282822)
 for(const c of [.676,1.257])f.block(x,y+high-.04,c,.029,.184,.029,0x282925)
 const t=opt.bladeText??opt.sign??name
 let sign
 if(round){
  sign=art.plate(t+' disk',214,214,(c,w,h)=>{
   disk(c,107,107,106,css(frame));disk(c,107,107,96,css(letter));disk(c,107,107,92,css(bg))
   if(opt.mark)mark(c,opt.mark,107,107,75,css(letter))
   else drawText(c,t,107,108,42,168,opt.font,css(letter))
  })
 }else{
  f.block(x,y,d+.51,.105,high,1.062,frame)
  sign=lettering(art,q,1.04,high,{sign:t,small:null,mark:null})
 }
 for(const j of [-1,1]){
  const p=(a,h)=>f.p(x+j*.067,h,a)
  sign.face([p(d+.49+j*.51,y),p(d+.49-j*.51,y),p(d+.49-j*.51,y+high),p(d+.49+j*.51,y+high)])
 }
}
export function marquee(art,q,f,str,X,base,h){
 const bg=q.opt.verticalColor??q.bg,x=X,d=.537
 const label=art.plate(['vertical',str,bg].join(' '),138,Math.min(968,127*str.length),(c,w,h)=>{
  rect(c,0,0,w,h,css(bg));rect(c,4,5,3,h-10,css(q.ink));rect(c,w-7,5,3,h-10,css(q.ink))
  for(let i=0;i<str.length;i++)drawText(c,str[i],w/2,(i+.5)*h/str.length,h/str.length*.875,w*.766,q.opt.font,css(q.ink))
 })
 f.block(x,base,d+.37,.246,h,.871,bg)
 for(const y of [base+.661,base+h-.653])f.block(x,y,.326,.136,.132,.787,0x282827)
 for(const s of [-1,1]){
  const p=(a,b)=>f.p(x+s*.136,base+b,a)
  label.face([p(d+.37+s*.418,0),p(d+.37-s*.418,0),p(d+.37-s*.418,h),p(d+.37+s*.418,h)])
 }
 for(let i=0;i<h;i+=.267)f.block(x,base+i,d+.811,.071,.068,.028,0xffdf9e,16)
}

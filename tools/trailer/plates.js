import {credit,invitation} from './sources.js'
import emblem from '../../dist/boston-drive.svg'
// All type, map marks and camera paths use 1920 x 1080 design coordinates.
// We move the lens across the actual prints. Figures in the art stay still.
const lerp=(a,b,t)=>a+(b-a)*t
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const ease=t=>1-(1-clamp(t))**3
const silk='"Big Caslon", Baskerville, Georgia, serif'
const rule=(c,x,y,w,h,colour)=>{
 c.fillStyle=colour
 c.fillRect(x,y,w,h)
}
const serif=(c,size,spacing=0)=>{
 c.font=size+'px '+silk
 c.letterSpacing=spacing+'px'
 c.textBaseline='alphabetic'
 c.textAlign='center'
}
function wash(c,x1,y1,x2,y2,...stops){
 const fill=c.createLinearGradient(x1,y1,x2,y2)
 for(const stop of stops)fill.addColorStop(...stop)
 c.fillStyle=fill
 c.fillRect(0,0,1920,1080)
}
function star(c,x,y,r,colour){
 c.save()
 c.translate(x,y)
 c.fillStyle=colour
 c.beginPath()
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,s=i%2?r*.27:i%4?r*.68:r
  c.lineTo(s*Math.sin(a),s*Math.cos(a))
 }
 c.closePath()
 c.fill()
 c.restore()
}

function harbor(c,{t}){
 c.save()
 const a=smooth(t/.57),b=smooth((t-.42)/.43)
 c.translate(960,216+(1-a)*11)
 c.scale(1+t*.009,1+t*.009)
 c.globalAlpha=.99*a
 // Letterpress shadow and a separate, dark ink pass.
 serif(c,174,28+t*.85)
 c.fillStyle='rgba(255,240,191,.60)'
 c.fillText('BOSTON',14,2.7)
 c.fillStyle='#162737'
 c.fillText('BOSTON',14,0)
 c.globalAlpha=.97*b
 const colour='#712819'
 c.font='bold 37px Baskerville, Georgia, serif'
 c.letterSpacing='6px'
 c.fillStyle=colour
 c.fillText('DECEMBER 16, 1773',3,79)
 const l=c.measureText('DECEMBER 16, 1773').width/2+28
 for(const sign of [-1,1]){
  const width=b*133
  rule(c,sign*l,65,sign*width,2,colour)
  star(c,sign*(l+width+16),66,11,colour)
 }
 c.restore()
}
function location(c,name,date,age,remaining){
 c.save()
 const show=smooth(age/.38)*smooth(remaining/.25)
 c.globalAlpha=show
 const field=c.createRadialGradient(260,1000,140,260,1000,810)
 field.addColorStop(0,'rgba(7,16,25,.72)')
 field.addColorStop(.5,'rgba(7,16,25,.50)')
 field.addColorStop(1,'rgba(7,16,25,0)')
 c.fillStyle=field
 c.fillRect(0,0,1920,1920)
 c.translate(107,815+(1-show)*13)
 c.shadowColor='rgba(8,14,21,.8)'
 c.shadowBlur=7
 c.shadowOffsetY=2
 serif(c,75,0)
 c.textAlign='left'
 c.fillStyle='#fff4d7'
 c.fillText(name,0,0)
 const gold='#ffc06c'
 rule(c,4,-98,74*show,2.4,gold)
 star(c,16+show*74,-97,8.7,gold)
 if(date){
  c.fillStyle=gold
  c.font='bold 30px Baskerville, Georgia, serif'
  c.letterSpacing='4px'
  c.fillText(date,111,-87)
 }
 c.restore()
}

// The shore and first bend were charted on a 1450-pixel-wide copy of the
// original crop. This is an illustration of the crossing, not a survey track.
function crossing(c,u,lens){
 const [cx,cy,w]=lens
 c.save()
 c.translate(960,540)
 c.scale(1920/w,1920/w)
 c.translate(-cx,-cy)
 const p=smooth((u-.055)/.79)
 const line=new Path2D()
 function point(v){
  const q=1-v
  return [604*q**3+3*527*q*q*v+3*540*q*v*v+527*v**3,697*q**3+3*607*q*q*v+3*374*q*v*v+262*v**3]
 }
 line.moveTo(...point(0))
 for(let j=1;j<=p*110;j++)line.lineTo(...point(j/110))
 line.lineTo(...point(p))
 c.lineJoin='round'
 c.lineCap='round'
 const red='#981f17',cream='#ffedbc'
 for(const [weight,col] of [[6.7,'#f8dca0'],[4.1,red]]){
  c.strokeStyle=col
  c.lineWidth=weight
  c.setLineDash([9,8])
  c.stroke(line)
 }
 c.setLineDash([])
 function mark(x,y,r,col){
  c.beginPath()
  c.arc(x,y,r,0,Math.PI*2)
  c.fillStyle=col
  c.fill()
 }
 for(const f of [0,1]){
  const [x,y]=point(f),s=smooth((u-(f?.80:0))/.1)
  if(s<=0)continue
  mark(x,y,12*s,cream)
  mark(x,y,10*s,red)
  mark(x,y,7.6*s,cream)
  mark(x,y,4.8*s,red)
 }
 if(p<1&&p>0){
  mark(...point(p),6.4,cream)
  mark(...point(p),4.1,red)
 }
 c.restore()
}

// Draw the exact in-game outlines. The skyline, cream letters, gold letters
// and red road stripe land separately on the two words of the voice tag.
const badge=Array.from(new DOMParser().parseFromString(emblem,'image/svg+xml').querySelectorAll('path'),p=>({
 path:new Path2D(p.getAttribute('d')), fill:p.getAttribute('fill'), rule:p.getAttribute('fill-rule')||'nonzero'
}))
if(badge.length!==50)throw Error('Check layers of Boston Drive title')
function logo(c,time,x=960,y=490,width=930,still=false){
 const rise=ease(time/.44),scale=width/1000*(.935+.065*rise)
 c.save()
 c.translate(x,y+(1-rise)*54)
 c.scale(scale,scale)
 c.translate(-500,-362.5)
 const first=smooth(time/.26)
 const boston=ease((time-.43)/.33),drive=ease((time-1.06)/.31)
 const sheen=clamp((time-1.64)/1.2)
 for(const [i,{path,fill,rule}] of badge.entries()){
  c.save()
  c.globalAlpha=first
  if(!i){
   c.shadowColor='rgba(3,10,18,.56)'
   const k=c.getTransform().a
   c.shadowBlur=24*k
   c.shadowOffsetY=10*k
  }
  if(i===49){
   c.beginPath()
   c.rect(0,0,ease((time-1.14)/.35)*900,725)
   c.clip()
  }else if(i>=34){
   const q=i<=35||(i>=38&&i<=43)?boston:drive
   c.globalAlpha*=q
   c.translate(-51*(1-q),4*(1-q))
  }
  c.fillStyle=fill
  c.fill(path,rule)
  if(!still&&sheen>0&&sheen<1&&((i>=6&&i<=28)||(i>=38&&i<=48))){
   c.clip(path,rule)
   const sx=-240+sheen*1490
   const light=c.createLinearGradient(sx-110,0,sx+130,70)
   light.addColorStop(0,'rgba(255,246,215,0)')
   light.addColorStop(.5,'rgba(255,254,245,.38)')
   light.addColorStop(1,'rgba(255,246,215,0)')
   c.fillStyle=light
   c.fillRect(0,0,1000,725)
  }
  c.restore()
 }
 c.restore()
}

function dust(c,t){
 c.save()
 c.globalCompositeOperation='lighter'
 for(let j=0;j<80;j++){
  const rand=i=>Math.abs(Math.sin(j*41.87+67*i+31)*1473.84)%1
  const x=(rand(0)*2510+(21+rand(1)*28)*t+18*Math.sin(rand(2)*8+t*.82))%2200-140
  const y=(rand(2)*1650+2400-(rand(3)+1)*22*t+Math.sin(t*.9+rand(1)*12)*30)%1330-110
  const r=rand(5)**4*6.1+.87
  const shade=c.createRadialGradient(x,y,0,x,y,r)
  shade.addColorStop(0,'rgba(255,230,157,'+(.10+rand(6)*.22)*(.6+.37*Math.sin(t*3.2+j))+')')
  shade.addColorStop(1,'rgba(255,228,174,0)')
  c.fillStyle=shade
  c.fillRect(x-r,y-r,r*2,r*2)
 }
 c.restore()
}

// Only the archival plates get a small, stationary byline. Keep the two
// moves over the Currier print continuous, with the same baseline in each.
function imprint(c,{source,vertical}){
 const line=credit(source)
 if(!line)return
 const width=vertical?1080:1920,height=vertical?1920:1080
 const size=vertical?26:22,x=vertical?32:36,y=height-(vertical?44:30)
 c.save()
 c.textBaseline='alphabetic'
 c.textAlign='left'
 c.letterSpacing='.08px'
 c.font='500 '+size+'px "Avenir Next", Arial, sans-serif'
 const w=Math.min(width-2*x,c.measureText(line).width)
 // Fade just the corner behind the letters, keeping the print visible.
 c.translate(x,y)
 c.save()
 c.scale((w+215)/100,1)
 const shade=c.createRadialGradient(0,30,0,0,30,113)
 shade.addColorStop(0,'rgba(4,11,20,.69)')
 shade.addColorStop(.69,'rgba(4,11,20,.49)')
 shade.addColorStop(1,'rgba(4,11,20,0)')
 c.fillStyle=shade
 c.fillRect(-24,-90,148,150)
 c.restore()
 c.shadowColor='rgba(0,0,0,.98)'
 c.shadowBlur=3
 c.shadowOffsetY=1
 c.lineJoin='round'
 c.strokeStyle='rgba(0,0,0,.28)'
 c.lineWidth=1.5
 c.strokeText(line,0,0,width-2*x)
 c.fillStyle='#fffbee'
 c.fillText(line,0,0,width-2*x)
 c.restore()
}

// The three lines on a phone follow the same reading order as the two
// lines on a TV. The skyline stays clear of both the copy and the captions.
function endCard(c,age,tall){
 const width=tall?1080:1920, height=tall?1920:1080, x=width/2
 c.save()
 const shade=c.createLinearGradient(0,0,0,height)
 for(const [stop,power] of [[0,.26],[.36,.50],[.76,.84],[1,.52]]){
  shade.addColorStop(stop,'rgba(3,18,36,'+smooth(age/.42)*power+')')
 }
 c.fillStyle=shade
 c.fillRect(0,0,width,height)
 logo(c,age,x,tall?729:388,tall?918:838)
 const a=smooth((age-.45)/.46)
 c.globalAlpha=a
 c.translate(x,(tall?1188:782)+(1-a)*12)
 c.textAlign='center'
 c.textBaseline='alphabetic'
 c.shadowColor='rgba(3,15,28,.6)'
 c.shadowOffsetY=3
 c.shadowBlur=10
 const lines=tall?invitation:[invitation[0]+' '+invitation[1],invitation[2]]
 for(const [j,line] of lines.entries()){
  const last=j===lines.length-1
  c.font='700 '+(tall?(last?53:73):(last?48:59))+'px "Avenir Next", Arial, sans-serif'
  c.letterSpacing=last?'0.4px':'-1.2px'
  c.fillStyle=last?'#ffbf39':'#fff5da'
  c.fillText(line,0,tall?j*88+(last?18:0):j*69,width*.90)
 }
 c.restore()
}

function portrait(c,info){
 const {t,u,id}=info
 const move=(a,b)=>lerp(a,b,lerp(u,smooth(u),.3))
 let lens=[.5,.5,1,0],style=0
 function plate(W,H,x,y,w){
  style=1
  lens=[x/W,y/H,w/W,0]
 }
 function title(name,day,start,end){
  c.save()
  const a=smooth((t-start)/.25)*smooth((end-t)/.17)
  c.globalAlpha=a
  const wash=c.createLinearGradient(0,0,0,1920)
  for(const [s,p] of [[0,0],[.55,0],[.716,.57],[.821,.79],[1,.48]])wash.addColorStop(s,'rgba(7,16,25,'+p+')')
  c.fillStyle=wash
  c.fillRect(0,0,1080,1920)
  c.translate(540,1377+(1-a)*12)
  c.shadowColor='rgba(8,14,21,.78)'
  c.shadowBlur=6
  c.shadowOffsetY=2
  serif(c,91,0)
  c.fillStyle='#fff4d7'
  c.fillText(name,0,0,944)
  if(day){
   c.font='bold 43px Baskerville, Georgia, serif'
   c.letterSpacing='4px'
   c.fillStyle='#ffc06c'
   c.fillText(day,2,-104)
   const w=c.measureText(day).width*.5
   for(const sign of [-1,1]){
    rule(c,sign*(w+28),-121,sign*86*a,3,'#ffc06c')
    star(c,sign*(w+116),-120,11,'#ffc06c')
   }
  }
  c.restore()
 }
 if(id==='harbor'){
  plate(5902,4014,move(2570,2680),move(1892,1856),move(1810,1610))
  c.save()
  c.translate(-276,225)
  c.scale(.85,.85)
  harbor(c,info)
  c.restore()
 }else if(id==='chests'){
  plate(5416,4136,move(3725,4034),move(1940,2133),move(1570,1360))
  title('The Boston Tea Party','',2.63,6.6)
 }else if(id==='warning'){
  style=2
  title('Old North Church','APRIL 18, 1775',6.6,8.03)
 }else if(id==='lexington'||id==='concord'){
  if(id==='lexington')plate(4477,3315,move(2070,2224),move(1571,1673),move(1300,1175))
  else plate(4535,3452,move(2120,2250),move(1636,1760),move(1350,1190))
  title('Lexington & Concord','APRIL 19, 1775',8.03,10.8)
 }else if(id==='lamp'){
  style=3
 }else if(id==='reaction'&&info.i-info.start>=37){
  // Take the excess door and sky out of the phone reverse. The entire
  // hand, including the wrist on its return arc, stays inside the frame.
  lens=[.448,.498,.855,0]
 }else if(id==='bat'){
  const age=(info.i-info.start)/30
  const amount=smooth((age+.01)/.55)*(1.-smooth((age-.52)/.41))
  lens=[.5,.5+.03*amount,1-.084*amount,0]
 }else if(id==='river'){
  endCard(c,(info.i-info.start)/30,true)
 }
 if(t<10.8){
  c.save()
  c.scale(1,1.78)
  dust(c,t)
  c.restore()
 }
 imprint(c,info)
 return {lens,style}
}

export function overlay(c,info,hero=false){
 if(info.vertical)return portrait(c,info)
 const {id,t,u,start,end,i}=info
 const v=lerp(u,smooth(u),.29)
 const move=(a,b)=>lerp(a,b,v)
 let lens=[.5,.5,1,0],style=0
 function plate(W,H,x,y,w,angle=0){
  lens=[x/W,y/H,w/W,angle*Math.PI/180]
  style=1
 }
 if(id==='harbor'){
  plate(5902,4014,move(2932,2985),move(2006,1943),move(5350,4820),move(-.22,.28))
  harbor(c,info)
 }else if(id==='party'){
  plate(5416,4136,move(2665,2870),move(1946,2010),move(4580,3920),move(.43,-.64))
  location(c,'The Boston Tea Party','',(i-start)/30,(end-i)/30)
 }else if(id==='chests'){
  plate(5416,4136,move(3664,4040),move(1886,2610),move(2520,1880),move(-.76,.53))
 }else if(id==='warning'){
  lens=[.5,move(.524,.577),move(.878,.789),0]
  style=2
  location(c,'Old North Church','APRIL 18, 1775',(i-start)/30,(end-i)/30)
 }else if(id==='crossing'){
  const map=[move(642,535),move(554,397),move(1126,821)]
  plate(1450,1450*29/36,...map)
  crossing(c,u,map)
 }else if(id==='lexington'||id==='concord'){
  if(id==='lexington')plate(4477,3315,move(2210,2240),move(1703,1815),move(3572,3070),move(.37,-.28))
  else plate(4535,3452,move(2170,2265),move(1843,1898),move(3730,3070),move(-.25,.31))
  location(c,'Lexington & Concord','APRIL 19, 1775',t-15,19.03-t)
 }else if(id==='declaration'){
  plate(2969,3600,1486,move(871,828),move(2835,2540),move(-.43,.12))
 }else if(id==='lamp'){
  style=3
 }else if(id==='bat'){
  // Ease into the pitch and pull wide as the game camera follows the ball.
  const age=(i-start)/30
  const push=smooth((age+.06)/.8)*(1.-smooth((age-.69)/.7))
  lens=[.5,.5+.026*push,1-.112*push,0]
 }else if(id==='river'){
  endCard(c,(i-start)/30,false)
 }
 if(t<20.8)dust(c,t)
 if(hero&&id!=='river'){
  wash(c,0,0,0,1080,[0,'rgba(4,20,40,.27)'],[.34,'rgba(4,20,40,0)'],[.77,'rgba(4,20,40,0)'],[1,'rgba(4,20,40,.16)'])
  logo(c,3,388,280,637,true)
 }
 imprint(c,info)
 return {lens,style}
}

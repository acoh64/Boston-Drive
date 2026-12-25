import {dice} from '../../architectural.js'

// Original screen prints for the Chelsea Street frames. Coordinates are in
// points on the paper. The two formats have the same size caption strip.
export const paper='#fff2cc',ink='#15202b',gold='#ffb329',red='#ca3630'
export const pine='#006048',green='#209767',ice='#cee4e1',steel='#708795'

export function press(c,w,h,seed){
 const rand=dice(19327+seed*397),height=h-34
 c.lineJoin=c.lineCap='round'
 function path(x,y,v){
  c.beginPath();c.moveTo(x,y)
  for(let i=0;i<v.length;i++){
   const p=v[i]
   if(typeof p==='number')c.lineTo(p,v[++i])
   else if(p.length===4)c.quadraticCurveTo(...p)
   else c.bezierCurveTo(...p)
  }
 }
 function fill(color,x,y,...p){path(x,y,p);c.fillStyle=color;c.fill()}
 function line(color,width,x,y,...p){path(x,y,p);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function box(color,x,y,a,b){c.fillStyle=color;c.fillRect(x,y,a,b)}
 function ellipse(color,x,y,a,b=a,tilt=0){
  c.beginPath();c.ellipse(x,y,a,b,tilt,0,2*Math.PI);c.fillStyle=color;c.fill()
 }
 function text(color,s,x,y,size,width,align='center',style='900',font='Arial Black, Arial, sans-serif'){
  c.font=style+' '+size+'px '+font
  c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y,width)
 }
 function wash(y,bottom,top,base){
  const g=c.createLinearGradient(0,y,0,bottom)
  g.addColorStop(0,top);g.addColorStop(1,base)
  box(g,0,y,w,bottom-y)
 }
 function at(x,y,a,s,draw,flip=1){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s*flip,s);draw();c.restore()
 }
 function crowd(y,H,tone,dark=ink){
  box(dark,0,y,w,H)
  // Narrow, offset rows, the gaps between sections, faces and pennants.
  const colors=[tone,dark,'#9c8f79','#ccb18e',dark,paper]
  for(let j=0;j<H;j+=6){
   for(let i=-1;i<w;i+=6){
    if((i+.16*j+51)%102<7)continue
    const x=i+rand()*4,b=y+j+rand()*3
    box(colors[Math.floor(rand()*6)],x,b,3+rand()*2,5)
    box(rand()<.24?paper:dark,x+.5,b-2,2.6,2.3)
   }
  }
  box('#10182770',0,y,w,H)
 }
 function flurry(n,colors){
  for(let i=0;i<n;i++){
   const a=rand()*w,b=rand()*height
   line(colors[i%colors.length],rand()*2+.8,a,b,a+rand()*7-3,b-2-rand()*3)
  }
 }
 function finish(title,date,tone){
  // Small scuffs in ink, paper grain and a faint reflection under the mount.
  for(let i=0;i<Math.floor(w*height*.015);i++){
   box(i%2?'#140b0a26':'#feefbf49',w*rand(),height*rand(),rand()*2+.33,rand()*1.5+.34)
  }
  box(paper,0,height,w,34)
  box(tone,w-77,height,77,34)
  text(paper,date,w-39,height+18,22,65)
  text(ink,title,9,height+18,21,w-94,'left','900','Arial Black, Arial, sans-serif')
  fill('#fff5d013',0,0,w*.564,0,0,h*.737)
  wash(0,8,'#321e1857','#30221600')
  box('#3c261938',0,0,2,h)
 }
 return {box,line,fill,text,wash,ellipse,flurry,crowd,finish,at,rand}
}

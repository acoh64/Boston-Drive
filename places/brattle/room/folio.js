// The two prints in the flat-file room and the full-size sheet are drawn
// from the same Boston Drive map. Coordinates are game metres east/south.
// © OpenStreetMap contributors. See the in-game map credits.
import {site} from '../site.js'

const paper='#f5e7c4',sand='#ddbc8f',scarlet='#a2392d',ink='#303233',sea='#99bdc1'
export const project=(x,z)=>[230+x*.098,238+z*.098]
export function harborPrint(c,data,found=[]){
 c.save()
 function box(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h)
 }
 function rule(x,y,w,h,width,color=ink){
  c.lineWidth=width;c.strokeStyle=color;c.strokeRect(x,y,w,h)
 }
 function label(text,x,y,size,fill=ink,angle=0,font='bold',halo=0,back=paper,face='Georgia,serif'){
  c.save();c.translate(x,y);c.rotate(angle)
  c.font=font+' '+size+'px '+face
  c.textAlign='center';c.textBaseline='middle'
  if(halo){
   c.lineWidth=halo;c.strokeStyle=back;c.lineJoin='round';c.strokeText(text,0,0)
  }
  c.fillStyle=fill;c.fillText(text,0,0)
  c.restore()
 }
 function spot(x,y,r,color){
  c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function star(x,y,r,col){
  c.beginPath()
  for(let i=0;i<10;i++){
   const a=i*Math.PI*.2,b=i%2?r*.46:r
   c.lineTo(x+b*Math.sin(a),y-b*Math.cos(a))
  }
  c.closePath();c.fillStyle=col;c.fill()
 }
 box(0,0,640,416,paper)
 c.save()
 c.beginPath();c.rect(16,16,608,384);c.clip()
 box(16,16,608,384,sand)
 c.save();c.translate(230,238);c.scale(.098,.098)
 c.lineJoin='round';c.lineCap='round'
 const overlap=points=>{
  let bits=15
  for(const [x,z] of points){
   bits&=(x< -2270?1:x>4110?2:0)|(z< -2360?4:z>1750?8:0)
   if(!bits)return true
  }
  return false
 }
 function outline(line){
  c.moveTo(line[0][0],line[0][1])
  for(let i=1;i<line.length;i++)c.lineTo(line[i][0],line[i][1])
 }
 for(const value of data?.parks||[]){
  const line=value.p||value
  if(!overlap(line))continue
  c.beginPath();outline(line);c.fillStyle='#98aa73';c.fill()
 }
 for(const entry of data?.water||[]){
  const line=entry.p||entry
  if(!overlap(line))continue
  c.beginPath();outline(line);c.closePath()
  c.fillStyle=sea;c.fill()
  c.save();c.clip()
  for(const [w,color] of [[110,'#bdd1c5'],[91,sea],[55,'#d9dfc6'],[38,'#a6c0bd'],[15,'#597b7e']]){
   c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  c.restore()
 }
 const paths=[[],[],[]]
 for(const {p,w,t,u,retired,n} of data?.roads||[]){
  if(retired||u||t==='service'||n?.endsWith(' Tunnel')||!overlap(p))continue
  paths[t==='primary'||t==='motorway'||t==='trunk'?2:w>8||t==='secondary'?1:0].push(p)
 }
 for(const [i,lines] of paths.entries()){
  c.beginPath()
  for(const p of lines)outline(p)
  c.lineWidth=[12.2,17.2,22][i];c.strokeStyle=i===0?'#785338':'#73462c';c.stroke()
  c.lineWidth=[7.4,11.3,14.5][i];c.strokeStyle=i===2?'#f4cf7b':'#fff4d4';c.stroke()
 }
 c.restore()
 for(let x=34;x<630;x+=49)box(x,16,.27,384,'#47301845')
 for(let y=42;y<400;y+=49)box(16,y,608,.27,'#47301845')
 // Fine engraving, a fine-grained sheet and slightly dark folded edges.
 let seed=9306
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<7741;i++)box(16+608*rnd(),16+384*rnd(),.45+2.3*rnd(),.22+.59*rnd(),i%2?'#66301526':'#fffcdc70')
 for(const x of [168,320,472]){
  box(x-1.2,16,1.3,384,'#78492f20')
  box(x+.3,16,1.1,384,'#fffdea49')
 }
 function region(text,x,z,size=9,rot=0){
  label(text,...project(x,z),size,ink,rot,'bold',2.75)
 }
 region('C A M B R I D G E',-1264,-1310,13.6,-.105)
 region('BEACON HILL',762,-732,8.4,-.058)
 region('NORTH END',1679,-1262,8,-.2)
 region('BACK BAY',-765,589,10,-.29)
 region('FENWAY',-1908,1125,7.5,-.24)
 region('SOUTH END',353,1308,9.4,-.355)
 region('EAST BOSTON',3295,-1480,10.4,-.27)
 region('FORT POINT',2081,331,9,-.17)
 region('M.I.T.',-1440,-511,10,-.277)
 region('B O S T O N',1042,-366,18.9,-.075)
 label('Charles River',...project(-822,-134),11.6,'#254c5a',-.365,'italic',2.3,sea)
 label('Boston Harbor',...project(2941,-552),15,'#254c5a',-.36,'italic',3,sea)
 const [sx,sy]=project(site.x,site.z)
 spot(sx,sy,7.6,paper);spot(sx,sy,6.7,scarlet);star(sx,sy,5.15,paper)
 label('9 West St.',sx+38,sy+1,10,scarlet,0,'bold',3.9)
 // Keep the title clear of the Fenway bookmark.
 c.save();c.translate(37,0)
 box(27,308,151,79,ink);box(28.2,309.2,148.6,76.6,paper)
 rule(31,312,143,71,.5)
 label('A   P L A N   O F',102.5,325,8,scarlet)
 label('BOSTON',102.5,345.5,26)
 label('AND VICINITY',102.5,365,9.5,ink)
 box(59,375,87,.55,scarlet)
 for(const x of [50,155])star(x,375,3,scarlet)
 c.restore()
 box(458,354,152,34,paper);rule(458,354,152,34,.75)
 for(let i=0;i<4;++i)box(485+i*24.5,368,24.5,4,i%2?paper:ink)
 rule(485,368,98,4,.7)
 for(const [s,x] of [['0',485],['500 m',534],['1 km',583]])label(s,x,362,7,ink)
 label('BOSTON DRIVE     •     WEST STREET',534,381,6.2,scarlet)
 c.save();c.translate(458,64)
 spot(0,0,31,paper);spot(0,0,30,ink);spot(0,0,29,paper)
 for(let i=0;i<8;i++){
  const r=i%2?17:25
  c.rotate(Math.PI*.25)
  for(const side of [-1,1]){
   c.beginPath();c.moveTo(0,0);c.lineTo(3.5*side,-5);c.lineTo(0,-r);c.closePath()
   c.fillStyle=side<0?ink:'#b56041';c.fill()
  }
 }
 spot(0,0,3,scarlet)
 c.restore()
 label('N',458,26.5,11,ink,0,'bold',2)
 for(const stop of found){
  const [x,y]=project(...stop.point)
  spot(x,y,8.55,paper);spot(x,y,7.7,scarlet)
  label('0'+(stop.i+1),x,y+.23,7.75,paper)
 }
 c.restore()
 for(const [k,n] of [[8,.7],[11,2.1],[15,.82]])rule(k,k,640-2*k,416-2*k,n)
 c.restore()
}

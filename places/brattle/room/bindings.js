import * as T from 'three'
import {batch,dice} from '../../../architectural.js'
import {staticTexture,staticGeometry} from '../../../staticBuffers.js'
import {M} from './light.js'
import {racks,pitch,bay} from './plan.js'

// Forty columns, five rows of jackets and three of antiquarian bindings.
// Use original designs rather than scans of commercial dust jackets.
const titles=[
 'The Bostonians','Moby-Dick','Walden','Little Women','Treasure Island','The Scarlet Letter',
 'A Tale of Two Cities','The Old Manse','The Sea-Wolf','Winesburg, Ohio','Middlemarch','Persuasion',
 'The House of Mirth','Martin Eden','The Marble Faun','Pride and Prejudice','North of Boston',
 'The Call of the Wild','Walden Pond','The Athenaeum','Beacon Hill','Two Years Before the Mast',
 'The Odyssey','Concord','New England','Leaves of Grass','Cape Cod','Boston Harbor',
 'Mystic River','The Republic','The Iliad','Emma','The Last Tycoon','The Book of Tea','The Age of Innocence',
 'Under the Elms','In the Orchard','The American Scholar','A Room with a View','The Waves',
 'The Jungle','The Vicar of Wakefield','From the Earth to the Moon','The Turn of the Screw',
 'The Portrait of a Lady','Selected Poems','Collected Essays','Bartleby','Antiquities','A Boston Almanac',
 'Atlas of Railway Lines','Minutes & Records','Cape Ann','The Blue Atlas','Four Voyages','The North Star',
 'The World in Maps','The Little Ships','An Island Garden','The Charles','The White Mountains',
 'Stories of the Sea','New England Primer','Kings Chapel','The New England Mind','Twice-Told Tales'
]
const leather=['40221d','613120','573625','956541','402e28','6c4428','3d3128','7d5029','4e2822','482719',
 '272628','622329','254134','282f36','644033','783032','6b4c30','43362a','8e5f44','51402b']
const paper=['f4ead2','8a3537','adc6c0','d4c4a2','863429','f3e5c4','28536a','687f8f','d6a15f','c54a31',
 '492c3e','49675b','3c5544','b27646','3d5167','212838','e4caa2','de8729','dedfcc','344153',
 '7a9679','262322','9b785b','eee7d5','6a3632','a0abb1','bdb6aa','b73721','384248','2b3e4e',
 'a89372','244c42','b7a1a5','e4d6b6','253848','f6f1e8','f0c473','2e2926','e3e5e1','c75e44']
export function bindings(){
 const sheet=document.createElement('canvas'),w=40,h=208
 sheet.width=w*40;sheet.height=h*8
 const c=sheet.getContext('2d'),rand=dice(134)
 const cloth=c.createLinearGradient(0,0,w,0)
 for(const [offset,col] of [[0,'#160f0ed9'],[.049,'#2419157a'],[.151,'#fbe7c237'],[.214,'#291d1914'],
  [.66,'#25181800'],[.805,'#fff8d324'],[.936,'#1b100e38'],[1,'#141414db']])cloth.addColorStop(offset,col)
 for(let i=0;i<320;++i){
  c.save()
  c.translate(w*(i%40),h*Math.floor(i/40))
  c.beginPath();c.rect(0,0,w,h);c.clip()
  const rare=i>=200,j=Math.floor(rand()*40),tone='#'+(rare?leather[j%20]:paper[j])
  const bright=!rare&&[0,2,3,5,8,16,17,18,20,23,25,26,30,32,33,35,36,38].includes(j)
  const ink=rare?'#e6bc79':bright?'#281e1c':'#ffedd3'
  function fill(x,y,width,height,color){c.fillStyle=color;c.fillRect(x,y,width,height)}
  fill(0,0,w,h,tone)
  if(rare){
   const color=['#2d2923','#693122','#592326','#282321','#28352f','#321d1c'][i%6]
   for(const y of [6,32,82,133,175,196]){
    fill(0,y,w,7,'#110c0d75');fill(0,y,w,2,'#f8cd8f73');fill(0,y+2,w,2,ink)
   }
   fill(1,39,38,43,color)
   fill(1,42,38,1,ink);fill(1,78,38,1,ink)
   c.fillStyle=ink;c.font='bold 11px Georgia, serif';c.textAlign='center'
   const name=titles[i%titles.length].toUpperCase().replace(/^THE /,'').split(' ')
   for(let z=0;z<Math.min(name.length,3);z++)c.fillText(name[z],20,55+z*10,32)
   c.fillText(['X','XI','IV','VI','II'][i%5],20,113)
   c.fillText('◆',20,158)
   if(i%4===1)fill(0,127,w,11,'#f2e2b03a')
  }else{
   const dark=bright?'#ab3b27':'#eee8c5'
   if(i%3===0){fill(0,0,40,51,dark);fill(2,53,36,3,dark)}
   if(i%6===4){fill(0,141,40,69,dark);fill(2,135,36,3,dark)}
   c.save();c.translate(20,i%3===0?58:14);c.rotate(Math.PI/2)
   c.font=['bold 24px Georgia','italic 20px Georgia','bold 28px Arial','18px Georgia','bold 22px Arial'][i%5]
   c.textAlign='left';c.textBaseline='middle';c.fillStyle=ink
   const title=titles[(13*i+Math.floor(rand()*13))%titles.length]
   c.fillText(i%2?title.toUpperCase():title,0,0,i%3===0?113:122)
   c.restore()
   if(i%3===0){
    c.fillStyle=bright?'#f4ebcd':'#39332a';c.font='bold 13px Georgia';c.textAlign='center'
    c.fillText(['BK','III','p.','N','B','C'][j%6],20,34)
   }
   fill(11,179,18,2,ink);fill(15,184,10,6,ink)
  }
  if(rand()<.31){
   const y=rare?170:139+rand()*18
   fill(2,y,37,20,'#f0e4ce')
   fill(5,y+5,21,2,'#7c6b59');fill(9,y+10,19,3,'#716457')
  }
  for(let t=0;t<61;t++)fill(rand()*40,rand()*208,1+rand()*6,rand()*4,t%3?'#ffecbf16':'#24161026')
  fill(0,0,w,h,cloth)
  fill(0,0,w,3,'#2814105d');fill(0,h-3,w,3,'#100d0b99')
  c.restore()
 }
 const tex=new T.CanvasTexture(sheet)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 return staticTexture(tex)
}

// Fill one metal bay. Books have separate heights, widths, projecting
// shoulders, tilted spines and exposed page blocks viewed from above.
// The same page of titles is shifted per instance in the vertex shader.
function volumeRow(material,rare,k){
 const B=batch(T,material,true),rand=dice(1141+137*k+(rare?41:0))
 const span=bay-.061
 const n=(rare?19:24)+(k%3),stacked=k===1
 const widths=Array.from({length:n},()=>rand()**1.3+.42)
 const gap=stacked?.26:0
 const scale=(span-gap)/widths.reduce((a,b)=>a+b)
 let x=-span/2
 if(stacked){
  let y=.001
  for(let j=0;j<6;j++){
   const h=.027+rand()*.017,w=gap-.025-rand()*.031
   const l=x+(gap-w)*.5,r=l+w,z=.01+rand()*.02
   const u=(Math.floor(rand()*40)+.016)/40,v=(Math.floor(rand()*(rare?3:5))+(rare?0:3)+.005)/8
   const a=[l,y,z],b=[r,y,z],c=[r,y+h,z],d=[l,y+h,z]
   const dl=[l,y+h,z-.168],cr=[r,y+h,z-.168]
   B.poly([a,b,c,d],0xffffff,rare?M.spine:M.cloth,[u,v,u,v+.123,u+.024,v+.123,u+.024,v])
   B.poly([d,c,cr,dl],rare?0x443027:0x274846,M.leather)
   B.poly([b,[r,y,z-.168],cr,c],0xe3d5b2,M.paper)
   B.poly([[l,y,z-.168],a,d,dl],0xe3d5b2,M.paper)
   y+=h+.002
  }
  x+=gap
 }
 for(let i=0;i<n;i++){
  const w=widths[i]*scale,h=(rare?.222:.182)+rand()*(rare?.067:.102)
  const z=(i%3===0?.005:.019)-rand()*.035
  const r=x+w-.00055,lean=Math.sin((i+1)*.512+k)*(rare?.008:.018)
  const a=[x,0,z],b=[r,0,z],c=[r+lean,h,z],d=[x+lean,h,z]
  const u=(Math.floor(rand()*40)+.016)/40,v=(Math.floor(rand()*(rare?3:5))+(rare?0:3)+.005)/8
  const U=u+.968/40,V=v+.99/8
  B.poly([a,b,c,d],0xffffff,rare?M.spine:M.cloth,[u,v,U,v,U,V,u,V])
  const dl=[d[0],h,z-.195],cr=[c[0],h,z-.195]
  B.poly([d,c,cr,dl],i%3?0xe2d2ad:0xb09979,M.paper,null,[.82,.82,.35,.35])
  if(i===6&&k===0){
   const center=.5*(r+x)+lean
   B.poly([[center-.006,h,z-.031],[center+.006,h,z-.031],[center+.002,h+.025,z-.024],[center-.01,h+.025,z-.024]],0xeac77a,M.paper)
  }
  if(z>-.009||i===n-1)B.poly([b,[r,0,z-.177],cr,c],rare?0x623721:0x8a7765,0,null,[.48,.25,.22,.73])
  if(z>-.009||i===0)B.poly([[x,0,z-.177],a,d,dl],rare?0x633a2b:0x9e9484,0,null,[.25,.55,.68,.25])
  x+=w
 }
 return staticGeometry(B.mesh().geometry)
}
const palette=[0xfff9f1,0xe8eef4,0xffecd0,0xfffbf3,0xf3dec5,0xfffcf4]
export function stacks(group,i,material){
 const rows=Array.from({length:3},()=>[])
 const r=dice(635+i),rare=i===2
 for(const f of racks[i])for(const side of f.face?[f.face]:[-1,1]){
  for(let j=0;j<f.n;j++)for(let k=0;k<7;k++){
   const a=f.a+side*(f.w*.5-.048),y=i*pitch+.109+.309*k
   const d=f.d-bay*((f.n-1)*.5-j)
   rows[Math.floor(r()*3)].push([a,y,-d,side])
  }
 }
 const matrix=new T.Matrix4(),tint=new T.Color()
 for(const [k,centers] of rows.entries()){
  const mesh=new T.InstancedMesh(volumeRow(material,rare,k),material,centers.length)
  for(const [j,[a,y,z,side]] of centers.entries()){
   matrix.makeRotationY(side*Math.PI/2).setPosition(a,y,z)
   mesh.setMatrixAt(j,matrix)
   tint.setHex(palette[Math.floor(r()*palette.length)]).multiplyScalar(.731+r()*.31)
   mesh.setColorAt(j,tint)
  }
  mesh.castShadow=mesh.receiveShadow=false
  mesh.name='Brattle · '+(rare?'raised bands':'cloth binding')+' · '+k
  mesh.computeBoundingSphere()
  group.add(mesh)
 }
}

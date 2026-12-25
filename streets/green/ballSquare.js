import {diner} from './diner.js'
import {word} from './fixtures.js'
import {rect,ink} from '../../panels.js'

const {cos,sin,PI}=Math
const slate=0x474444,brick=0x9c5739,trim=0xcbac85,metal=0x777477
function bakery({art,shop,frame,trim:close,light}){
 const q=shop('Lyndell’s Bakery'),f=frame(q),t=close.frame(q.x,q.z,q.u,q.v,q.datum)
 f.block(0,2.853,.493,q.width,1.689,1.317,0x74727d,6)
 for(let i=0;i<97;i++)t.block((i-48)*.122,2.862,1.15,.024,1.649,.054,0x80818c)
 for(const h of [2.811,4.504])f.block(0,h,.493,q.width+.101,.076,1.445,0xccc8bf)
 const logo=word(art,'Lyndell’s',null,'#fff8ea','italic bold 120px Georgia',701,164)
 logo(f,0,2.943,1.235,6.154,1.394)
 for(const [x,text] of [[-4.416,'COFFEE & DONUTS'],[.269,'DANISH & HALFMOONS'],[3.774,'CUSTOM DECORATED CAKES']]){
  const w=2.821
  f.block(x,2.443,.41,w+.081,.343,.302,0xd1cdc4)
  word(art,text,null,'#8d2225','bold 42px Arial',411,64)(t,x,2.486,.579,w,.267)
  light(f,x,2.81,.989,.734,0xffd8a8)
 }
 const sign=art.plate('Baker sign',237,505,(c,w,h)=>{
  const disk=(x,y,r,a)=>{c.fillStyle=a;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
  disk(w/2,125,113,'#a6292b')
  rect(c,6,125,w-12,272,'#faf9ed')
  disk(w/2,124,86,'#faf9ed')
  for(let j=0;j<17;j++){
   const a=PI*j/16
   disk(w/2+99*cos(a),124-99*sin(a),4.91,'#ffe9be')
  }
  disk(w/2,137,36,'#362e26');disk(w/2,137,33,'#e7c2a1')
  for(let j=-1;j<=1;j++){
   disk(w/2+j*31,94+11*Math.abs(j),27,'#19212b')
   disk(w/2+j*31,94+11*Math.abs(j),24,'#fffefa')
   if(j)disk(w/2+j*11,142,3.6,'#514836')
  }
  rect(c,76,109,85,20,'#faf8ee');rect(c,76,127,85,3,'#302d32')
  rect(c,106,155,24,3,'#8a322e')
  ink(c,'Lyndell’s',w/2,228,49,w-19,'#a52934','bold italic 52px Georgia')
  rect(c,6,276,w-12,6,'#222842')
  ink(c,'BAKERY',w/2,334,58,w-26,'#a52934')
  rect(c,6,384,w-12,8,'#222842');rect(c,6,392,w-12,100,'#486e99')
  ink(c,'720',w/2,443,79,w-47,'#fffcf1')
 })
 const x=5.273,z=1.613
 for(const h of [3.018,4.541,5.174])t.block(x,h,.946,.065,.074,1.899,slate)
 for(const s of [-1,1]){
  const p=(a,h)=>f.p(x+.056*s,h,z-a*s*.687)
  sign.face([p(-1,2.623),p(1,2.623),p(1,5.56),p(-1,5.56)])
  t.block(x,2.696,z+s*.649,.104,2.165,.083,0x293a49)
 }
}
function breakfast({art,shop,trim:close,frame,light}){
 const q=shop('Sound Bites Café'),f=frame(q),t=close.frame(q.x,q.z,q.u,q.v,q.datum)
 f.block(0,3.063,.192,q.width+.048,1.713,.507,0xffbf4b,4)
 f.block(0,3.617,.527,7.343,.753,.257,0xe77934)
 word(art,'S O U N D   B I T E S',null,'#19212b','900 63px Georgia',813,94)(t,0,3.682,.665,7.173,.61)
 for(const s of [-1,1]){
  const a=s*(q.width*.25-.07)
  const text=s<0?'SOUND  BITES':'BREAKFAST  LUNCH  DINNER  FULL BAR'
  word(art,text,null,'#ffe259','bold 43px Arial',678,66)(t,a,2.369,1.606,s<0?3.396:6.26,.191)
  t.block(s*(q.width/2-.303),-.136,.211,.448,3.317,.486,0xfbb437)
  light(t,a,2.399,1.262,.671)
 }
 for(const x of [-2.86,0,2.86]){
  t.beam([x,4.467,.437],[x,4.722,.782],.033,metal)
  t.beam([x,4.722,.782],[x,4.629,1.013],.028,metal)
  t.lathe(x,1.009,[[.141,4.503],[.048,4.648]],metal,10)
  t.block(x,4.49,1.009,.13,.041,.13,0xffe5ae,16)
 }
 for(const x of [-5.581,-3.684,-1.414,2.835,4.854]){
  t.block(x,.102,.42,x>0?1.953:1.723,.571,.183,0xd96330)
  t.lathe(x,1.227,[[.274,.026],[.034,.162],[.032,.729],[.368,.731],[.371,.768],[0,.771]],0xa2aba8,10)
  for(const s of [-1,1]){
   const X=x+s*.546
   t.block(X,.417,1.248,.416,.068,.39,metal)
   for(let j=0;j<=2;j++)t.block(X+s*.19,.606+j*.102,1.244,.061,.058,.408,0xb2b0a7)
   for(const r of [-1,1]){
    t.beam([X+s*.21,.024,1.256+r*.169],[X+s*.187,.89,1.237+r*.169],.019,metal)
    t.beam([X-s*.187,.032,1.256+r*.169],[X-s*.162,.42,1.256+r*.169],.018,metal)
   }
  }
 }
}

export function ballSquare(kit){
 const {shell,face}=kit
 // A shallow commercial strip on each side of Broadway. Keep the service
 // alleys and existing corner cuts. Floors rise with the cross street.
 for(const [id,h,eaves,ends,color] of [
  [19280,12.129,4.826,[2],brick],[50499,12.284,4.383,[4,6],0x734230],
  [21884,12.21,4.77,[3],0xb49672],[46510,11.328,5.185,[10,11],0xab7049]
 ]){
  shell(id,h,eaves,color,i=>ends.includes(i)?i===4?null:3.743:-1.586,slate)
  for(const i of ends){
   if(i===4)continue
   const {f,w}=face(id,i,(i+1)%kit.lot(id).length,h)
   f.block(0,eaves-.14,.046,w+.248,.197,.372,slate)
   f.block(0,eaves-.258,.079,w+.171,.157,.25,trim,5)
   f.block(0,3.846,-.281,w+.01,.211,.48,brick,2)
  }
 }
 breakfast(kit)
 bakery(kit)
 diner(kit)
}

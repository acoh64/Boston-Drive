import {descent,rail,sides,quad,bright,led,black,stone,bench} from '../entrances/kit.js'
import {word} from '../entrances/wayfinding.js'
import {pylon} from './signs.js'

const {PI}=Math
const cement=0xb8ac9c,board=0xa0958a,granite=0x8a8276,stain=0x72685d,blue=0x0c488b

// Sert’s triangular concrete wedge. Deep reveals hide the lower ceiling.
// Around the landing, raised brick terraces take up the change in grade.
export function bowdoin(K,{main:p}){
 const {b,t}=K.pair(p),{w,d}=p
 const base=-d+.086,lip=.798
 const top=z=>.731+(z-base)*.381
 const left=-w/2,right=w/2
 const h=top(lip)
 const strip=(a,c,u,v,tint)=>quad(K.B,b,[[a,top(u),u],[c,top(u),u],[c,top(v),v],[a,top(v),v]],tint,4)
 strip(left,right,base,lip,board)
 quad(K.B,b,[[left,top(base)-.323,base],[left,h-.323,lip],[right,h-.323,lip],[right,top(base)-.323,base]],granite,4)
 b.block(0,h-.324,lip,w,.346,.163,cement,4)
 t.block(0,h-.066,lip+.009,w+.042,.056,.175,stain)
 t.block(0,h-.334,lip-.111,w-.447,.042,.128,stain)
 b.block(0,-.396,base,w,1.108,.179,cement,4)
 for(const s of sides){
  const edge=s*w/2,lo=edge-s*.386
  // Pour joints and bolt cones in the board-formed concrete.
  for(let j=0;j<6;j++){
   const z=base+(lip-base)*j/6,Z=base+(lip-base)*(j+1)/6
   for(const x of [edge,lo]){
    quad(K.B,b,[[x,-.382,z],[x,-.382,Z],[x,top(Z),Z],[x,top(z),z]],j%2?cement:0xb3a898,4)
    t.block(x,-.257,z,.015,top(z)+.268,.019,stain)
    for(const y of [.409,1.192,1.967,2.749]){
     if(y+.116>=top(z))continue
     t.block(x,y,z+.258,.025,.042,.041,stain)
     t.block(x,y,z+.996,.025,.042,.041,stain)
    }
   }
   t.block(edge-s*.176,-.181,z+.736,.388,.429,1.474,granite,4)
   t.beam([edge-s*.034,top(z)+.028,z],[edge-s*.034,top(Z)+.028,Z],.054,stone,4)
  }
  b.block(edge-s*.194,-.136,lip-.046,.395,h+.095,.18,cement,4)
  b.block(edge-s*.192,2.08,lip-.124,.428,.893,.295,cement,4)
  t.beam([s*1.246,3.457,.578],[s*1.246,1.788,-3.787],.046,led,6)
  t.block(s*.671,3.319,.383,.084,.29,.092,black)
 }
 for(let j=0;j<5;j++){
  const z=-j*1.596+.414
  b.block(0,top(z)-.497,z,w-.677,.181,.193,stain)
  t.block(0,top(z)-.479,z+.082,w-.869,.082,.041,0x564c43)
 }
 b.block(0,2.427,.505,w-.653,.938,.183,0x383942)
 b.block(0,2.503,.624,w-.901,.723,.122,bright)
 word(K,t,0,2.531,.692,w-.977,.663,'BOWDOIN','#003e8c')
 t.block(0,2.423,.506,w-.715,.051,.207,led,16)
 const [l,r,back,front]=p.well
 descent(K,p,{band:blue,wall:0x887e75,belt:1,sign:'To Wonderland'})
 for(const x of [l-.057,r+.057])rail(t,x,back,front)
 b.block(0,-.394,.179,w-.668,.481,1.458,0xa79481,4)
 b.block(0,-.414,-d+.231,w,.49,.465,granite,4)
 const S=K.plaza(p)
 for(const s of sides){
  const x=s*(w/2+.646)
  b.block(x,-.579,-3.373,1.271,1.054,9.471,board,4)
  b.block(x,.449,-3.373,1.309,.148,9.517,stone,4)
  b.block(x,.581,-3.373,1.212,.069,9.329,0x876151,2)
  for(let j=0;j<6;j++){
   const X=s*(w/2+.415),z=1.505+j*.342
   b.block(X,-.426,z,.863,.995-.089*j,.374,cement,4)
   t.block(X,.55-.089*j,z+.142,.916,.022,.067,0xdcc9ac)
  }
  S.path(x,1.697,x,4.933,.224,granite,4,.097)
 }
 S.surface([[-2.311,.683],[2.33,.683],[2.411,6.921],[-2.361,6.921]],0xb06049,2,.088,1.889)
 for(let i=0;i<4;i++)S.path(-2.364,2.078+i*1.226,2.364,2.078+i*1.226,.039,stone,4,.098)
 pylon(K,p,3.299,3.223,{angle:-.361,disc:true})
 bench(K,p,-4.268,2.486,2.689,-PI/2)
 K.light(p,0,2.561,.746,.731)
}

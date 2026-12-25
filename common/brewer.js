import * as T from 'three'
import {turn,oval,sweep,pavement,granite,limestone,ivory,iron} from './masonry.js'
import {circle,fountain,fountainY} from './plan.js'
import {spray} from './seasons.js'

const {sin,cos,PI}=Math
const bronze=0x574f41,green=0x526053,shade=0x37453e,edge=0x958467

function bowls(B,f){
 // Horizontal granite curb. The pool is part of the reflective water map.
 f.lathe(0,0,[[4.789,-.167],[4.794,.176],[4.877,.235],[4.874,.361],
  [4.823,.409],[4.274,.409],[4.24,.374],[4.238,-.131]],limestone,64,4)
 f.lathe(0,0,[[4.741,.001],[4.742,.265],[4.772,.291]],granite,64)
 f.lathe(0,0,[[2.733,-.101],[2.717,.214],[2.501,.248],[2.454,.512],
  [2.3,.617],[1.974,.713],[1.938,.867],[1.535,.936],[1.398,1.194]],green,32)
 f.lathe(0,0,[[1.47,.644],[1.226,1.474],[1.138,2.499],[1.501,2.798],
  [1.837,2.951],[2.186,3.039],[2.377,3.148],[2.526,3.247],[2.678,3.297],
  [2.754,3.457,edge],[2.732,3.481],[2.606,3.54],[2.316,3.437],[.118,3.432,shade]],bronze,48)
 f.lathe(0,0,[[.933,3.383],[.93,3.656],[.756,3.768],[.419,4.021],[.467,5.142],
  [.753,5.321],[1.245,5.439],[1.468,5.591],[1.539,5.708,edge],[1.429,5.766],[.041,5.735]],green,40)
 f.lathe(0,0,[[.339,5.714],[.264,5.92],[.389,6.038],[.333,6.267],
  [.127,6.463],[.148,6.576],[.042,6.69]],bronze,16)
 for(let i=0;i<24;i++){
  const a=i*PI/12
  const q=turn(B,f,0,0,-a)
  q.beam([0,2.995,1.963],[0,3.337,2.684],.074,green)
  q.lathe(0,2.652,[[.078,3.191],[.109,3.294],[.082,3.371]],edge,7)
  q.beam([0,5.337,.8],[0,5.678,1.49],.042,bronze)
  if(i%3)continue
  oval(B,q,0,.637,2.401,.229,.227,.138,shade,7,5)
  q.beam([-.188,.624,2.564],[.191,.624,2.564],.041,bronze)
 }
}

function figures(B,f){
 // Four large seated figures under the lower bowl, and four smaller
 // attendants between the two tiers. Keep the classical spiral outline.
 for(let j=0;j<4;j++){
  const q=turn(B,f,0,0,-j*PI/2-.34),s=j%2?1:-1
  oval(B,q,0,.938,1.711,.481,.416,.481,shade)
  sweep(B,q,[[0,.783,1.813,.461,.322],[.061*s,1.163,1.679,.427,.269],
   [.033*s,1.464,1.583,.272,.254],[-.083*s,1.871,1.591,.431,.241],
   [-.119*s,1.98,1.622,.329,.196],[-.127*s,2.055,1.69,.164]],green,11)
  oval(B,q,-.137*s,2.205,1.798,.183,.248,.18,bronze,9)
  oval(B,q,-.151*s,2.305,1.731,.203,.211,.204,shade,8,4)
  q.beam([-.11*s,2.223,1.967],[-.065*s,2.154,2.023],.032,edge)
  for(const t of [-1,1]){
   const knee=[t*.437,.791+.227*t*s,2.429]
   q.beam([t*.227,.973,1.741],knee,.189,green,8)
   q.beam(knee,[t*.424+s*.277,.217,2.577],.12,bronze,8)
   q.beam([t*.424+s*.277,.217,2.577],[t*.424+s*.401,.128,2.817],.089,green,7)
   const elbow=[t*.546,1.527+.257*t*s,1.93]
   q.beam([t*.323,1.878,1.629],elbow,.134,bronze,8)
   q.beam(elbow,[t*.319,1.371+.372*t*s,2.194],.103,green,7)
   q.beam([t*.243,4.548,.53],[t*.342,4.941,.697],.074,shade,7)
   q.beam([t*.342,4.941,.697],[t*.26,5.291,.617],.064,bronze,6)
  }
  oval(B,q,0,4.222,.578,.271,.462,.224,bronze)
  oval(B,q,.048,4.813,.695,.178,.235,.189,green)
  if(!j){
   q.beam([.212,.518,2.265],[.379,2.64,2.206],.032,edge)
   for(const a of [-1,0,1])q.beam([.378,2.589,2.205],[.406+.204*a,2.961,2.197],.026,edge)
  }
 }
}

function cafe(B,S,x,z,a){
 const f=S.ground(x,z,cos(a),sin(a))
 f.lathe(0,0,[[.226,-.048],[.242,.064],[.068,.146],[.048,.697],[.487,.713],[.487,.794],[.001,.798]],iron,14)
 f.beam([0,.792,0],[0,2.582,0],.028,iron)
 for(let i=0;i<8;i++){
  const q=j=>[1.59*sin(j*PI/4),2.169,1.59*cos(j*PI/4)]
  const u=q(i),v=q(i+1)
  B.poly([f.p(...u),f.p(...v),f.p(0,2.774,0)],i%2?ivory:0xfff9ef)
  f.beam(u,[0,2.768,0],.016,granite,4)
  B.poly([f.p(...u),f.p(...v),f.p(v[0],2.034,v[2]),f.p(u[0],2.034,u[2])],ivory)
 }
 for(const s of [-1,1]){
  const q=turn(B,f,0,-s*.88,s===1?0:PI)
  for(const side of [-1,1]){
   q.beam([side*.214,.003,.24],[side*.214,.484,-.216],.021,iron)
   q.beam([side*.214,.003,-.216],[side*.214,.461,.247],.021,iron)
   q.beam([side*.214,.432,-.231],[side*.214,.858,-.301],.023,iron)
  }
  q.block(0,.429,0,.506,.044,.417,0x354a40)
  for(const y of [.668,.771])q.block(0,y,-.282,.483,.077,.037,0x34453c)
  const [u,,v]=q.p(0,0,0)
  S.post(u,v,.313)
 }
 S.post(x,z,.426)
}

export function brewer({S,B,g,scene,group,animate}){
 const [x,z]=fountain,f=S.ground(x,z)
 const rim=circle(x,z,14.026,64)
 pavement(g,rim)
 // The plaza is an annulus, leaving the reflecting pool visible.
 for(let i=0;i<64;i++){
  const p=(k,r)=>[x+r*sin(k*PI/32),z+r*cos(k*PI/32)]
  for(const [a,b,c,t] of [[4.577,5.743,0xb6a898,5],[5.743,12.829,0xc9bdad,5],[12.829,14.017,0xaea293,4]]){
   S.surface([p(i,a),p(i+1,a),p(i+1,b),p(i,b)],c,t,.024,2.67)
  }
 }
 bowls(B,f)
 figures(B,f)
 for(const [X,Z] of [[-5.158,-8.634],[.08,-9.183],[5.64,-8.452],[4.172,8.713],[-1.048,9.921],[-5.581,8.197]]){
  cafe(B,S,x+X,z+Z,X*.352)
 }
 for(const s of [-1,1]){
  S.light(scene,x+s*2.673,z+1.69,.5,0xffd9a5,.441)
  S.light(scene,x+s*2.673,z-1.69,.5,0xffd9a5,.441)
 }
 const jets=new T.Group()
 jets.name='Brewer Fountain · cascades'
 group.add(jets)
 spray(jets,'Crown',x,fountainY+6.671,z,[[451,.051,.275,1.21,.056,.357,12,1.071]])
 spray(jets,'Upper bowl',x,fountainY+5.693,z,[[984,1.502,.103,.628,.047,.146,21,2.259]])
 spray(jets,'Spouts',x,fountainY+3.474,z,[[2732,2.739,.202,1.204,.054,.207,24,3.513]])
 spray(jets,'Base',x,fountainY+.614,z,[[717,2.64,.213,1.237,.044,.19,8,.669]])
 animate((X,Z,t,season)=>{jets.visible=season!==3&&(X-x)**2+(Z-z)**2<242**2})
}

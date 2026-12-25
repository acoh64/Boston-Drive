import {site,shrub} from '../publicWorks.js'
import {turn,label,brass,iron,limestone,granite,ivory,pavement} from './masonry.js'

const {PI,abs,sin,cos}=Math
const pale=0xede4d2,deep=0x847d71
// The white Vermont marble wings (1914–17) wrap back from the Bulfinch
// front. Each face starts just beyond its corresponding survey plane.
function wing(f,width,n,front=false){
 const w=width/n
 f.block(0,24.02,-.286,width,27.784,.572,limestone,5)
 f.block(0,25.461,.034,width,5.494,.339,granite,5)
 for(const [y,h,d,c] of [[30.628,.279,.353,ivory],[34.848,.493,.592,pale],[35.387,.288,.552,granite],
  [47.355,.498,.466,pale],[47.851,.211,.661,limestone],[48.115,.242,.493,deep],
  [48.316,.464,.892,pale],[48.766,.149,.964,ivory],[51.714,.176,.637,granite],[51.86,.165,.746,ivory]]){
  f.block(0,y,.028,width+.18,h,d,c)
 }
 for(let i=0;i<=n;i++){
  const middle=w*(i-n/2),x=middle+w*.5
  if(i===0||i===n||front){
   const X=middle+(!i?.408:i===n?-.408:0)
   f.block(X,35.414,.212,.812,11.967,.471,pale,5)
   f.block(X,46.914,.242,.966,.377,.554,ivory)
   f.block(X,35.576,.245,.972,.375,.602,granite)
  }
  if(i>=n)break
  for(const [y,h,W] of [[27.881,2.26,1.617],[31.376,2.87,1.689],[36.439,3.549,1.803],[41.095,4.376,1.803],[49.277,1.983,1.468]]){
   const a=W*.96,d=y<30?.227:.041
   f.panel(x,y-.096,d,a+.336,h+.188,deep,4)
   f.panel(x,y,d+.021,a,h,0xb0b8bb,8)
   f.panel(x,y+.022,d+.044,.061,h-.034,granite)
   f.block(x,y-.154,d+.067,a+.451,.155,.298,ivory)
   if(y===41.095)f.block(x,45.543,d+.027,a+.467,.244,.342,pale)
  }
 }
}

function lawns({B,S,art,g,figure,scene},C){
 const ironwork=0x2c3030
 const plaque=label(art,'MASSACHUSETTS STATE HOUSE',521,69,'#1f2625','#eddb9d','bold 31px Georgia')
 const bed=[[-6.217,16.855],[6.217,16.855],[5.456,44.654],[4.703,49.256],[-4.714,49.256],[-5.431,44.694]]
 C.surface(bed,0xcabcaa,5,.035,2.683);pavement(g,bed.map(p=>C.world(...p)))
 for(const s of [-1,1]){
  const h=C.Y(s*5.196,45)
  const gate=C.F(s*4.26,44.919,1,0,h)
  for(let i=0;i<=6;i++){
   gate.block(s*(i-3)*.223,.157,0,.041,2.197,.064,ironwork)
  }
  for(const y of [.191,1.263,2.166])gate.block(0,y,0,1.674,.086,.106,ironwork)
  C.post(4.258*s,45,.73)
  const lamp=C.F(s*5.195,45,1,0,h)
  lamp.lathe(0,0,[[.189,2.528],[.145,3.264],[.179,3.342],[.117,3.453]],ironwork,9)
  lamp.lathe(0,0,[[.143,3.446],[.277,3.614],[.221,3.837],[0,3.934]],0xffeab7,10,16)
  C.light(scene,s*5.195,45,3.622,0xffdc9e,.391)
  C.post(21.4*s,27.65,.47)
  for(const [d,x] of [[45,5.2],[45,39.14]])C.post(s*x,d,.561)
  // Keep shrubbery off the ceremonial approach and away from the flags.
  for(let j=0;j<7;j++){
   const x=s*(8.744+j*2.292)
   shrub(B,C.ground(x,19.383),0,0,0,2.347,1.077,0x49613b,j*.823,4)
  }
 }
 const q=C.ground(0,45.064)
 q.block(0,2.607,0,9.889,.141,.18,ironwork)
 q.block(0,2.675,0,6.554,.609,.154,ironwork)
 q.block(0,3.277,.02,6.612,.067,.199,brass)
 plaque(q,0,2.688,.081,6.436,.587)
 for(let i=-17;i<=17;i++){
  const x=i*.277,h=.853*(1-(i/18)**2)+.126
  q.block(x,2.664,-.023,.042,h,.076,iron)
  if(i<17){
   const H=.853*(1-((i+1)/18)**2)+.126
   q.beam([x,2.664+h,0],[x+.277,2.664+H,0],.061,iron,6)
  }
 }
 for(const [a,b,pose] of [[925.09,-435.46,1],[947.42,-439.89,4]]){
  const post=S.ground(a,b,cos(-.204),sin(-.204))
  for(const [y,h,w] of [[-.22,.552,2.387],[.312,.253,2.117],[.546,1.872,1.706],[2.416,.247,1.937]]){
   post.block(0,y,0,w,h,w,granite,5)
  }
  figure(B,post,2.663,pose,1.372)
  S.post(a,b,1.146)
 }
}

// Keep fence and new masonry solid to cars. A walker may take the
// approach, climb the central stair, and turn back at the arched doors.
function access(g,C){
 const previous=g.deckWall,floor=g.walkY
 const near=(x,z)=>x>883&&x<990&&z>-467&&z< -403
 g.deckWall=(X,Z,r,d)=>{
  if(!d&&near(X,Z)){
   const [u,z]=C.local(X,Z),x=abs(u)
   if(abs(z-45)<r+.19&&x>3.528-r&&x<39.391+r)return true
   if(x<14.107+r&&z>12.899&&z<17.168+r)return true
   if(x<26.48+r&&z>8.116&&z<9.591+r)return true
   if(z<=23.644+r&&z>16.881&&x<7.141+r&&(r>.449||x>7.004-r))return true
  }
  return previous?.(X,Z,r,d)
 }
 g.walkY=p=>{
  const base=floor(p)
  if(!p.deck&&near(p.x,p.z)){
   const [x,z]=C.local(p.x,p.z)
   if(abs(x)<7.058&&z>16.928&&z<23.715)return Math.max(base,29.679-.191*(z-17.28)/.432)
  }
  return base
 }
}

export function stateGrounds(ctx){
 const {B,g}=ctx
 const C=site(B,g,931.02,-463.18,-Math.atan2(5.66,27.36)),f=C.F(0,0)
 for(const [x,z,w,n] of [[-60.927,20.589,15.638,4],[60.958,18.861,11.058,3],[-39.599,-7.616,27.552,7],[40.791,-9.062,29.571,8]]){
  wing(turn(B,f,x,z),w,n,true)
 }
 wing(turn(B,f,-53.13,6.324,-PI/2),28.568,7)
 wing(turn(B,f,55.362,4.746,PI/2),28.336,7)
 wing(turn(B,f,-68.684,-4.839,PI/2),51.101,12)
 wing(turn(B,f,66.56,-4.141,-PI/2),46.039,11)
 lawns(ctx,C)
 access(g,C)
}

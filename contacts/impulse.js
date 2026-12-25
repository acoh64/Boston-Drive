// Planar rigid bodies, metres, tonnes and seconds. The contact tangent is
// (nz,-nx). Positive yaw about Y gives point velocity (rz,-rx)*omega.
const {abs,min,max,cos,sin,sign}=Math
const clamp=(v,lim)=>max(-lim,min(lim,v))
export const width=p=>p.halfWidth??.935,length=p=>p.halfLength??2.31
export const limitPlayerSpeed=v=>max(-9,min(38,v))
const inverseMoment=(p,a)=>a*3/(width(p)**2+length(p)**2)

// Solve both components together. Static friction cancels relative motion
// at the contact, including slip induced by the normal impulse. If that
// exceeds the friction cone, slide on its edge and re-solve the normal.
function pair(nn,tt,nt,N,T,mu){
 const jt=T*nn-N*nt,jn=N*tt-T*nt
 if(abs(jt)<=mu*jn){
  const det=nn*tt-nt*nt
  return {n:jn/det,t:jt/det}
 }
 const ratio=sign(jt)*mu,n=max(0,N/(nn+ratio*nt))
 return {n,t:ratio*n}
}

// A clipped face can carry load at both ends. Eliminate the angular
// constraint to find the centre of pressure. If it falls outside the face,
// one end has lifted and only the other end carries the impulse.
function patch(m,A,B,r,s,u,v,h,N,T,D,mu){
 // m is the sum of inverse masses. A and B are inverse yaw inertias.
 // r,s are normal impulse arms and u,v the corresponding tangent arms.
 // N,T,D request changes to normal, tangent and angular velocity.
 const nn=m+A*r*r+B*s*s,nt=A*r*u+B*s*v,tt=m+A*u*u+B*v*v
 let d=0
 if(h>.001){
  const G=A+B,C=A*r+B*s,E=A*u+B*v
  if(G){
   const j=pair(nn-C*C/G,tt-E*E/G,nt-C*E/G,N-C*D/G,T-E*D/G,mu)
   const moment=(C*j.n+E*j.t-D)/G
   if(j.n>0&&abs(moment)<=h*j.n)return {n:j.n,t:j.t,d:moment/j.n}
   d=sign(moment)*h
  }else d=-sign(D)*h
 }
 const j=pair(nn+d*((A+B)*d-2*(A*r+B*s)),tt,nt-d*(A*u+B*v),N-d*D,T,mu)
 return {n:j.n,t:j.t,d}
}

function restitution(speed,wall){
 // No hop at parking speeds. A hard hit returns a smaller fraction of
 // the closing speed. Traffic keeps a little extra rebound for clearance.
 const fade=min(1,max(0,(speed-.65)/.7))
 return fade*(wall?.12+.19/(1+(speed/8)**2):.20+.14/(1+(speed/11)**2))
}

// A controller speed limit can remove part of the separating impulse.
// If the pair would still be closing, brake only the remaining inward
// components. This correction can dissipate energy but cannot add any.
function constrained(p,o,S,C,nx,nz,r,s,span){
 const forward=(-S*nx-C*nz)*p.v,side=(C*nx-S*nz)*p.slip
 const other=o?o.vx*nx+o.vz*nz:0,w=o?.spin||0
 const yaw=p.yawSpeed*r-w*s-span*abs(p.yawSpeed-w)
 const closing=other-forward-side-yaw
 if(closing<=0)return
 const inward=max(0,other)-min(0,forward)-min(0,side)
 const fraction=min(1,closing/(inward||1))
 if(forward<0)p.v*=1-fraction
 if(side<0)p.slip*=1-fraction
 if(other>0){o.vx-=fraction*other*nx;o.vz-=fraction*other*nz}
}

// Passing no second body gives an immovable obstacle. The Highlander's
// existing extra mass keeps a heavy hit steerable without any damage.
export function resolve(p,o,h,chain,wall=false){
 const {nx,nz,x,z,span=0}=h
 const a=1/(p.mass||2.65),b=o?1/o.mass:0
 let A=inverseMoment(p,a),B=o?inverseMoment(o,b):0
 const S=sin(p.yaw),C=cos(p.yaw),slip=p.slip||0
 const X=chain?p.vx:-S*p.v+C*slip,Z=chain?p.vz:-C*p.v-S*slip
 const vx=X-(o?.vx||0),vz=Z-(o?.vz||0)
 const spin=p.spin||0,wa=chain?spin:p.yawSpeed??spin,wb=o?.spin||0
 const r=(z-p.z)*nx-(x-p.x)*nz,s=o?(z-o.z)*nx-(x-o.x)*nz:0
 const u=(z-p.z)*nz+(x-p.x)*nx,v=o?(z-o.z)*nz+(x-o.x)*nx:0
 const closing=-vx*nx-vz*nz-wa*r+wb*s,turn=wa-wb
 const peak=closing+span*abs(turn)
 h.speed=0
 if(peak<=0)return
 const e=restitution(peak,wall)
 const lo=e*max(0,closing-span*turn),hi=e*max(0,closing+span*turn)
 const N=closing+(lo+hi)*.5,T=-vx*nz+vz*nx-wa*u+wb*v
 const D=span>.001?(lo-hi)*.5/span-turn:0
 const mu=wall?.18:.21
 let da=0,db=0,j
 // Once a yaw limit binds, account for its actual change when computing
 // the impulse. Simply clipping spin afterwards leaves bodies closing.
 for(let i=0;i<3;i++){
  j=patch(a+b,A,B,r,s,u,v,span,N-r*da+s*db,T-u*da+v*db,D-da+db,mu)
  if(A){
   const dw=A*((r-j.d)*j.n+u*j.t)
   const spinDelta=clamp(spin+dw,chain?4.8:1.6)-spin
   const change=chain?spinDelta:clamp(wa+spinDelta,2.15)-wa
   if(abs(change-dw)>1e-8){da=change;A=0;continue}
  }
  if(B){
   const dw=-B*((s-j.d)*j.n+v*j.t)
   const change=clamp(wb+dw,4.8)-wb
   if(abs(change-dw)>1e-8){db=change;B=0;continue}
  }
  break
 }
 if(!j.n)return
 const jx=j.n*nx+j.t*nz,jz=j.n*nz-j.t*nx
 const Vx=X+jx*a,Vz=Z+jz*a
 da+=A*((r-j.d)*j.n+u*j.t)
 p.spin=spin+da
 if(o){
  o.vx-=jx*b;o.vz-=jz*b
  o.spin=wb+db-B*((s-j.d)*j.n+v*j.t)
 }
 if(chain){p.vx=Vx;p.vz=Vz}
 else{
  p.yawSpeed=wa+da
  const before=p.v,forward=-S*Vx-C*Vz,side=C*Vx-S*Vz
  p.v=limitPlayerSpeed(forward);p.slip=clamp(side,13)
  if(p.v!==forward||p.slip!==side)constrained(p,o,S,C,nx,nz,r,s,span)
  // Excite the existing sprung body once. Its normal dampers handle
  // recovery, with no permanent offsets or changes to the player mesh.
  const d=p.dynamics
  if(d){
   d.pitchRate=clamp((d.pitchRate||0)+.041*(p.v-before),.42)
   d.rollRate=clamp((d.rollRate||0)+.056*(p.slip-slip),.52)
  }
 }
 h.x+=j.d*nz;h.z-=j.d*nx
 h.speed=max(0,closing+turn*j.d)
 h.vx=vx;h.vz=vz
}

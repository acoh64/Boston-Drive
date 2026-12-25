// Metres above top of rail. The little end with the operating cab is +X.
// No. 3 stock has FOUR 52½-inch pairs on each side, unlike Nos. 1 & 2.
export const floorY=1.18,side=1.51,half=10.375,leafWidth=.66675
export const pitch=7.726/3
export const doorCenters=[-7.726,-pitch,pitch,7.726]
export const bays=[-2*pitch,0,2*pitch]
export const signs=[-1,1]
export const seatPitch=.5
export const glassY=2.089,glassTop=3.064,doorTop=3.18
export const red=0xd4142b,trim=0xe3e2d7,cream=0xf2f1e9,tin=0xaeb4b5,steel=0xc2c6c6
export const black=0x161b20,seal=0x282d31,dark=0x34383a,light=0xfffae5,orange=0xffb430
export const paint=1,metal=2,glow=3,rubber=4,chrome=5,coach=6,cloth=7,machinery=8
export const headlights=9,tail=10,indicator=11,label=12,lcd=13,number=14,grille=15

// Relative to the moving car, not the mirrored body of its married mate.
// Positive pitch looks up. Positive yaw looks to the right of the track.
export function stockView(cam,window=1){
 const s=window<0?-1:1
 if(cam==='cab')return {x:9.714,y:2.531,z:.864,yaw:-.038,pitch:-.178,fov:65}
 if(cam==='seat')return {x:bays[0],y:2.409,z:.964*s,yaw:-.916*s,pitch:-.072,fov:78}
 if(cam==='window')return {x:.59,y:2.488,z:.932*s,yaw:1.391*s,pitch:-.06,fov:78}
 return {x:-6.082,y:2.717,z:-.037,yaw:0,pitch:-.096,fov:74}
}

const {PI,sin,cos}=Math
// Sweep circular section rods along a polyline. The bisector of two runs
// is the common mitre, keeping bent handrails watertight at their elbows.
function cross([x,y,z],[a,b,c]){return [y*c-z*b,z*a-x*c,x*b-y*a]}
function unit(v){const k=1/Math.hypot(...v);return v.map(x=>x*k)}
export function rod(B,points,r,color=steel,finish=chrome,n=8){
 let u,last
 for(let j=0;j<points.length;j++){
  const p=points[j],a=points[Math.max(0,j-1)],b=points[Math.min(points.length-1,j+1)]
  const d=unit(b.map((x,i)=>x-a[i]))
  // For a sharp elbow choose the true angle bisector, independently
  // of the length of either adjacent run.
  if(j>0&&j<points.length-1){
   const low=unit(p.map((x,i)=>x-a[i])),high=unit(b.map((x,i)=>x-p[i]))
   const axis=unit(low.map((x,i)=>x+high[i]))
   for(let i=0;i<3;i++)d[i]=axis[i]
  }
  const v=unit(cross(d,u??(Math.abs(d[1])>.92?[1,0,0]:[0,1,0])))
  u=cross(v,d)
  const ring=[]
  for(let i=0;i<n;i++){
   const t=i*2*PI/n
   ring.push(p.map((x,k)=>x+r*(u[k]*cos(t)+v[k]*sin(t))))
  }
  if(last)for(let i=0;i<n;i++){
   const k=(i+1)%n
   B.poly([last[i],last[k],ring[k],ring[i]],color,finish)
  }
  last=ring
 }
}

// Real, recessed rounded windows. The ring extends to the precise
// rectangular edge of the opening. No opaque panel behind the pane.
export function opening(B,G,f,x,y,z,w,h,r,lip,outer,inner,frame=seal){
 const q=[]
 for(let j=0;j<4;j++){
  const a=j===0||j===3?1:-1,b=j<2?1:-1
  for(let i=0;i<4;i++){
   const t=(j+i/3)*PI/2
   q.push([x+a*(w/2-r),y+h/2+b*(h/2-r),cos(t),sin(t),a,b])
  }
 }
 const point=([u,v,a,b],R,Z)=>f.p(u+R*a,v+R*b,Z)
 const square=([u,v,a,b,A,D],Z)=>f.p(u+r*A,v+r*D,Z)
 for(let i=0;i<q.length;i++){
  const a=q[i],b=q[(i+1)%q.length]
  for(const Z of [outer,inner]){
   const A=square(a,Z),C=point(a,r-lip,Z),D=point(b,r-lip,Z)
   if(i%4===3)B.poly([A,square(b,Z),D,C],frame,paint)
   else B.poly([A,D,C],frame,paint)
  }
  B.poly([point(a,r-lip,inner),point(b,r-lip,inner),point(b,r-lip,outer),point(a,r-lip,outer)],black,paint)
 }
 // Keep the glass rectangular and overlapped by its own gasket.
 if(G)G.poly([f.p(x-w/2,y,z),f.p(x+w/2,y,z),f.p(x+w/2,y+h,z),f.p(x-w/2,y+h,z)],0xffffff)
}

import {rect,ink} from '../../panels.js'

const {cos,sin,PI,hypot,round}=Math
export function word(art,text,bg,fg,font='bold',width=690,h=66){
 const k=[text,bg,fg,font,width,h].join(':')
 return art.plate(k,width,h,(c,w,h)=>{
  if(bg)rect(c,0,0,w,h,bg)
  c.shadowColor='#14120c89';c.shadowBlur=2;c.shadowOffsetY=2
  ink(c,text,w*.5,h*.515,h*.716,w*.95,fg,font)
 })
}

export function curtain({f,t,w},low,high,d,spacing,floors,tint=0x91b0c2,alum=0x707a7c){
 const n=Math.max(1,round(w/spacing)),a=w/n,h=(high-low)/floors
 f.block(0,low-.01,d-.126,w+.074,high-low+.038,.231,0x243439)
 for(let i=0;i<n;i++){
  const x=(i+.5)*a-w*.5
  for(let j=0;j<floors;j++){
   f.panel(x,low+h*j+.018,d,a-.037,h-.034,tint,11)
   t.panel(x,low+h*j+h*.73,d+.021,a,.054,alum)
  }
 }
 for(let i=0;i<=n;i++)t.block(i*a-w*.5,low,d+.037,.075,h*floors,.126,alum)
 for(let j=0;j<=floors;j++)f.block(0,low+h*j-.048,d+.036,w+.112,.104,.179,alum)
}

export function doors(f,x,y,z,count,w,h,c=0x555654){
 for(let j=0;j<count;j++){
  const a=x+(j+.5-count/2)*w,k=a+(j%2?-.33:.33)*w
  f.block(a,y,z,w,.135,.17,c)
  f.panel(a,y+.12,z+.064,w-.06,h-.143,0xb1c1c5,11)
  f.block(a,y+h-.083,z,w,.081,.17,c)
  for(const s of [-1,1])f.block(a+s*(w*.5-.028),y,z,.062,h,.153,c)
  f.block(a,y+.909,z+.063,w,.076,.064,c)
  f.block(k,y+.808,z+.16,.043,.577,.052,0xc7c5be)
  for(const b of [.89,1.311])f.block(k,y+b,z+.123,.04,.04,.169,c)
 }
}

// Small sculptural forms are swept along their own long axes. They share
// the opaque batch rather than allocating a scene node for every limb.
export function bronze(B,f,scale=1,colors=[0x423d30,0x625843,0x536458]){
 const [dark,metal,patina]=colors
 const v=(x,y,z)=>f.p(x*scale,y*scale,z*scale)
 const len=p=>hypot(...p),norm=p=>p.map(q=>q/len(p))
 function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
 function form(p,q,r,s=r,tone=metal,sections=8,rings=6){
  const m=q.map((u,i)=>u-p[i]),d=norm(m)
  const n=norm(cross(d,Math.abs(d[2])>.961?[0,1,0]:[0,0,1])),b=cross(n,d)
  const at=(i,j)=>{
   const a=PI*(i/rings-.5),t=.5+.5*sin(a),o=2*PI*j/sections
   return v(...m.map((u,k)=>p[k]+u*t+cos(a)*(cos(o)*r*n[k]+sin(o)*s*b[k])))
  }
  for(let i=0;i<rings;i++)for(let j=0;j<sections;j++){
   const a=at(i,j),b=at(i,j+1),c=at(i+1,j+1),e=at(i+1,j)
   B.poly(i===0?[a,c,e]:i===rings-1?[a,b,c]:[a,b,c,e],tone,0,null,.84+.14*(j%3)*.5)
  }
 }
 function limb(p,q,r,s=r,tone=metal){
  const v=q.map((x,i)=>x-p[i])
  form(p.map((x,i)=>x-.116*v[i]),q.map((x,i)=>x+.115*v[i]),r,s,tone,7,5)
 }
 function head(x,y,z){
  form([x,y-.172,z],[x,y+.105,z],.111,.099)
  form([x,y-.074,z-.035],[x,y+.128,z-.021],.117,.104,dark)
  form([x,y-.073,z+.103],[x,y+.026,z+.095],.023,.035)
  form([x,y-.214,z-.044],[x,y-.05,z-.028],.075,.076,patina)
 }
 return {dark,metal,patina,form,limb,head}
}

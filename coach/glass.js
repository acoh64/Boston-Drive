import {BufferAttribute} from 'three'
import {finish} from './joint.js'

// The packed vertices include the narrow, rounded edges of each pane.
// Simplification stretches a few edge normals across large triangles in
// the driving mesh. On the tailgate these fold the skyline back on itself.
// Evaluate the smooth tangent field in unarticulated body space instead.
// These are gradients of area-weighted polynomial fits to the broad glass
// surfaces in coach.bin, in metres. Both index ranges then see exactly the
// same reflection field. Keep seals, outer bevels and light lenses intact.
export function glassNormals(g){
 const {parts,surface,position,normal}=g.attributes
 const field=new Int16Array(3*normal.count)
 for(let i=0;i<normal.count;i++){
  const tag=surface.getX(i),part=parts.getX(i)
  const x=position.getX(i),y=position.getY(i)-1.4,z=position.getZ(i)
  let a=normal.getX(i),b=normal.getY(i),c=normal.getZ(i)
  if(tag===finish.tint&&part===5&&c>.24){
   // z(x,y) of the curved liftgate. Rotate with joint H when opened.
   a=x*(.171084+.997096*x*x+.235644*y)
   b=.514411+.028158*y+.117822*x*x
   c=1
  }else if(tag===finish.roof&&b>.27){
   const u=z-.15
   a=x*(.04628+.316156*x*x-.036524*u)
   b=1
   c=-.036463+.085848*u-.018262*x*x
  }else if(tag===finish.glass&&part===0&&b-c>.41){
   const u=z+.75
   a=x*(.30028+.174112*x*x-.237404*u)
   b=1
   c=-.648522+.378658*u-.118702*x*x
  }else if((tag===finish.tint&&part!==5||tag===finish.glass&&part!==0)&&a*x>.18){
   // All six side windows and the two quarter lights share the upper profile.
   a=Math.sign(x)
   b=.422801+.608614*y-.004912*z+.452454*y*y-.001188*z*z
   c=-.004244+.018356*z-.004912*y-.001971*z*z-.002376*y*z
  }else{
   for(let j=0;j<3;j++)field[i*3+j]=Math.round(normal.array[i*3+j]*32767/127)
   continue
  }
  const f=32767/Math.hypot(a,b,c)
  field[i*3]=Math.round(a*f);field[i*3+1]=Math.round(b*f);field[i*3+2]=Math.round(c*f)
 }
 g.setAttribute('normal',new BufferAttribute(field,3,true))
}

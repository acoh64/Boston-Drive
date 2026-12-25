// Metres in the following sedan's local frame. The first camera keeps
// the Highlander's tail in view. Cut on the upward hand movement.
export function reverse(i,vertical=false){
 const move=(a,b,u)=>a.map((v,k)=>v+u*(b[k]-v))
 if(i<37){
  const z=i/37
  return [move([-4.93,1.52,-5.48],[-3.46,1.41,-3.12],z),
    move([-.56,1.08,-.54],[-.821,1.18,-.21],z),vertical?48-z*8:23.4-z*5.3]
 }
 const z=(i-37)/88
 const eye=move([-2.860,1.339,-2.528],[-2.847,1.304,-2.148],z)
 return [eye,[-.914,1.161,-.202],vertical?29.3:12.48]
}

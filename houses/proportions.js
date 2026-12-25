// The window shader uses the same dimensions for equipped front walls.
// The square single-sash cutouts on old Beacon Hill blocks are narrower
// than the grouping on a mill facade. Keep room between them for shutters.
export function aperture(a,j){
 const {min}=Math,t=a.type,r=a.rise,u=a.tile
 let w=2*min(u*.322,.65),h=2*min(r*.296,1.13)
 if(a.entry&&t<2){
  w=2*min(.553,u*.251)
  h=2*min(.963,r*.284)
 }
 if(t===6||t===7){
  w=2*min(.616,u*.30)
  h=2*min(.947,r*.254)
 }
 if(t===4||t===9){w=u*.738;h=r*.728}
 const y=(j+.513)*r-h*.5
 return {w,h,y,top:y+h}
}

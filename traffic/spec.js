// All origins sit at road level, with forward along -Z. Metres and tonnes.
// A, C are the points where the front and rear pillars meet the belt.
// F, R are the corresponding roof corners. Track follows the tire shoulders.
const profiles=[
 // width, length, mass, roof, belt, rocker, tire, front & rear axle Z, A, C, F, R, roof tucking, nose and tail heights
 [ .887,2.26,1.49,1.465,.961,.157,.314,-1.363,1.369,-1.161,1.565,-.362,.874,.197,.785,.923],
 [ .932,2.31,1.84,1.727,1.09,.218,.359,-1.35,1.351,-1.301,2.006,-.603,1.783,.164,.962,1.061],
 [ .967,2.56,2.20,2.119,1.18,.209,.357,-1.647,1.607,-1.797,2.248,-1.245,2.193,.097,.924,1.191],
 [ .832,1.973,1.21,1.534,.943,.153,.289,-1.227,1.216,-1.153,1.681,-.441,1.259,.183,.782,.961],
 [ .983,2.615,2.31,1.84,1.214,.272,.379,-1.665,1.593,-1.226,.812,-.687,.687,.132,1.096,1.216],
 [1.26,5.985,11.2,3.331,1.306,.264,.478,-3.361,3.21,-5.746,5.709,-5.559,5.633,.049,1.198,1.368]
]
export const styles=profiles.map(([halfWidth,halfLength,mass,H,belt,base,r,z0,z1,A,C,F,R,inset,nose,tail],kind)=>{
 const W=halfWidth,L=halfLength,van=kind===2,pickup=kind===4,bus=kind===5,suv=kind===1,hatch=kind===3
 const P=van?-.297:pickup?.041:.177
 // Position of the driver's hips relative to road grade.
 const seat=bus?[-.684,1.037,-4.807]:[-W*.514,H-(van?1.048:.928),P-.289]
 return {W,L,H,kind,van,suv,pickup,bus,hatch,belt,base,r,z0,z1,A,C,F,R,P,inset,nose,tail,seat,halfWidth,halfLength,mass}
})
// The patrol utility shares the cross-over stampings. The truck cabs
// have their own geometry, axle stations and driver's eye positions.
styles.push({...styles[1],kind:6,police:true})
function chassis(kind,W,L,H,mass,r,z0,z1,seat,lamps){
 styles.push({kind,W,L,H,mass,r,z0,z1,seat,lamps,halfWidth:W,halfLength:L,heavy:true})
}
chassis(7,1.219,3.987,3.081,6.712,.431,-2.815,1.671,[-.549,1.212,-1.432],
 [.773,1.047,3.924,1.034,.93,3.829])
chassis(8,1.278,4.617,3.296,15.749,.512,-2.224,2.308,[-.719,1.532,-3.293],
 [.95,1.214,4.21,1.064,.972,4.388])
chassis(9,1.155,3.665,3.096,5.17,.405,-2.802,1.734,[-.554,1.265,-1.913],
 [.826,1.019,3.623,.951,1.083,3.465])
export const size=styles.map(({halfLength,halfWidth,mass})=>({halfLength,halfWidth,mass}))

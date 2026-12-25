// The generalized row outline collapses the narrow brick footway
// into the granite curb on the south edge of this lot. Pull just
// those two corners back and retain both bearing walls at the rear.
export function revereLot(data){
 const b=data.buildings[4806]
 if(!b||b.p.length!==7||b.p[0][0]!==471.6||b.p[0][1]!==-629.3||b.retired)return
 b.p[4]=[464.39,-618.61]
 b.p[5]=[485.25,-619.91]
 b.handBuilt=true
 return b
}

// Centre of the 9 West Street storefront on its original West St frontage.
// Local a goes right toward the sale yard. Depth is positive into the shop.
export const site={
 id:'brattle',name:'Brattle Book Shop',district:'Downtown',
 street:'West Street',address:'9 West St',short:'West St',
 x:1060.34,z:-69.19,y:9.27,yaw:Math.atan2(-5.82,8.88),
 color:'#ffca6a',tag:'Outdoor sale carts, maps & rare books',
 outside:[-1.56,-1.54],range:152,radius:3.15,desktopOnly:true,
 streetViews:[[8.13,-3.38,2.05,.9,.245],[6.69,-3.26,1.05,.22,.24],[-6.76,-2.86,-.41,.39,.193]],
 streetLens:[[-9.85,5.48,-.12,.13,-.32,12.11]],
 threshold(a,d){
  if(a>5.45+.035*d&&a<12.54+.038*d&&d>=-.08&&d<19.35)return .026
  if(Math.abs(a+1.56)<.81&&d>=-.39&&d<.5)return 0
 }
}

// Boston cutaways. Each link loads the normal game world and its own
// pedestrians, lighting, crowds or sailboat before the camera takes over.
import {plate} from '../../places/diamond.js'
import {plan,axis,floorY} from '../../places/library/plan.js'

export const skylineTakes={
 oldstate:['?time=7.38&season=summer#1494,-522,1.6,1.6,.1086,40,19',4.2],
 trinity:['?time=15.48&season=fall#-147,504,1,1,.1086,44,16',4.2],
 bates:['?time=15.5&season=summer#enter=library/bates',4.2,1.5],
 monster:['?time=17.3&season=summer#enter=fenway/view',4.2,0,'view'],
 regatta:['?time=17.7&season=fall#play=mit',4.2,12],
 cable:['?time=20.97&season=summer#1053,-1630,-2,-2,.1086,44,45',4.2]
}

export function skylineCamera({name,vertical,aim,lerp,p,g,hold,scene,cam}){
 const track=(a,b,c,d,wide,tall)=>({
  view(i,u){aim(lerp(a,b,u),lerp(c,d,u),vertical?tall:wide)}
 })
 switch(name){
  case 'oldstate':
   // Clear the signal and bank canopy before rising to the balcony clock.
   return track([1484.35,6.9,-520.9],[1478.1,19.85,-522.7],
    [1454,18.84,-526.35],[1454,21.2,-526.2],57,62)
  case 'trinity':{
   const start=[-153,4.9,524],end=[-134,32,470]
   // 501 Boylston's full limestone front belongs to the shop block. It
   // enters the load radius halfway through the crane shot. Visit the end
   // once before the first frame. The entire move is inside its retain radius.
   const shops=scene.getObjectByName('Shopping streets | Boston')
   if(!shops?.isLOD)throw Error('Missing Boylston storefront layer')
   const scout=cam.clone(false)
   scout.position.fromArray(end)
   scout.updateMatrixWorld(true)
   shops.update(scout)
   return track(start,end,[-39,27,450],[-39,25,450],44,68)
  }
  case 'bates':{
   // Keep the aisle, lamp rows and oak clock exactly symmetrical.
   const hall=(a,h)=>{
    const {x,z}=plan.world(a,axis)
    return [x,plan.y+floorY+h,z]
   }
   return track(hall(-21,3.44),hall(-10,1.34),hall(13,2.6),hall(21,6.9),55,78)
  }
  case 'monster':{
   // Descend from behind home plate to the Green Monster. The phone
   // framing follows the lettering as the CITGO sign slips out of view.
   const field=(a,h,d)=>[plate[0]+a,plate[1]+h,plate[2]+d]
   return track(field(13,15,7),field(27,4,-24),
    field(vertical?27.6:30,7,-77),field(vertical?24.3:23,7,-94),29,52)
  }
  case 'regatta':{
   // Cast off once at the start of the lead time. Track the moving hull
   // at water level, keeping the entire mainsail inside the portrait crop.
   let launched=false
   const start=vertical?[-.56,2.72,.46]:[0,2.72,0]
   const end=vertical?[-.52,2.8,.14]:[0,2.8,0]
   return {
    before(){
     if(launched)return
     g.aboard.key('KeyE')
     hold('KeyW')
     launched=true
    },
    view(i,u){
     const {x,z}=p,y=g.height(x,z)
     const [a,h,d]=lerp(start,end,u)
     aim([x-10+8*u,y+1.44+.8*u,z-12-3*u],[x+a,y+h,z+d],vertical?37:30)
    }
   }
  }
  case 'cable':
   // Swing from the river to a view down the Zakim deck at blue hour.
   return track([1095,36,-1697],[945,74,-1654],
    [1042,54,-1550],[1040,49,-1551],53,61)
 }
}

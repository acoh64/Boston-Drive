// Trip cameras leave the Highlander parked. The rail simulation reads the
// original held keys, while the vehicle and its effects see idle pedals.
const onRails=view=>!!(view?.rail||view?.rapid||view?.greenShot)

export function roadControls(view,controls,held){
 const active=!onRails(view)
 controls.gas=active&&(held('KeyW')||held('ArrowUp'))
 controls.brake=active&&(held('KeyS')||held('ArrowDown'))
 controls.hand=active&&held('Space')
 controls.turn=active?+(held('KeyA')||held('ArrowLeft'))-+(held('KeyD')||held('ArrowRight')):0
}

export const engineActive=(view,aboard)=>!onRails(view)&&(!aboard||!!aboard.engine)

// Keyboard and pointer share this guard. Muting city sound must not
// prevent a driver from asking a double-parked car to pull away.
export function carHorn(view,audio,g,walkers,traffic){
 if(onRails(view))return
 g.operating=true
 g.manners.horn()
 if(audio.enabled)audio.horn()
 walkers.horn()
 traffic.honk()
}

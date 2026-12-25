// Surface numbers follow surface/bands.js, with the shoulder as a separate
// contact type. The same peak is used for stopping and cornering. A snow
// cover replaces the wet film under it, even when the sky reports both.
const dry=[1,.98,.89,.91,.71,.83,.62]
const rain=[.74,.71,.55,.58,.53,.51,.42]
const {min,max,abs}=Math
const unit=x=>max(0,min(x,1))
export function pavementGrip(wet=0,snow=0,speed=0,kind=0,wear=0){
 const s=unit(snow),water=unit(wet)
 const bare=dry[kind]??1
 const film=(rain[kind]??.74)-.16*unit((abs(speed)-6)/24)
 const surface=bare+water*(film-bare)-unit(wear)**2*(.035+.034*water)
 const packed=(.398-.078*unit((abs(speed)-3)/21))*(.72+.28*bare)
 return surface+s*(packed-surface)
}

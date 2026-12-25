import {practice} from './team.js'
import {courts} from './plan.js'
import {lens} from '../space.js'
import {actionBar} from '../actions.js'
import {saveStill} from '../../photo.js'
import {pointGame} from './play.js'

const {max,min,exp}=Math
export function tennisCamera(cam,plan,x,eye,aim,fov,near=.052){
 lens(cam,plan,[x+eye[0],eye[1],-eye[2]],[x+aim[0],aim[1],-aim[2]],fov,near)
}
function spectate(v,team,club){
 const names=['Baseline','Courtside','Near player','Far player','Net camera','All twelve','Back print']
 let snap=false,camera=club?2:0,player=0,trackX=0,trackZ=0,track=true
 const shift=i=>{team.switchTo(team.index+i);track=true;info()}
 function change(){camera=(camera+1)%names.length;track=true;info()}
 function speed(){team.slow=team.slow===1?.25:1;buttons()}
 function photo(){snap=true}
 function buttons(){
  bar.setButtons([['Next court',()=>shift(1)],['Camera',change],[team.slow===1?'Slow motion':'Normal speed',speed],['Photo',photo]])
 }
 function info(){
  const game=team.game
  bar.setTitle(camera===5?'duPont courts':'Court '+(team.index+1),names[camera]+(camera<5?'  ·  '+game.score.join(' – '):'  ·  Amherst Alley'),'MIT Club Tennis')
 }
 function key(code,repeat){
  const fn={ArrowRight:()=>shift(1),ArrowLeft:()=>shift(-1),KeyC:change,KeyJ:speed,KeyX:photo}[code]
  if(!fn)return false
  if(!repeat)fn()
  return true
 }
 function step(dt){
  const game=team.game
  const r=game.players[camera===3?1:0]
  const s=track?1:1-exp(-dt*7.841)
  trackX+=(r.x-trackX)*s;trackZ+=(r.z-trackZ)*s;track=false
  const value=game.score[0]+game.score[1]
  if(player!==value){player=value;info()}
 }
 function pose(cam){
  if(track)step(.012)
  const game=team.game,player=game.players[camera===3?1:0]
  const frame=(eye,aim,fov,near)=>tennisCamera(cam,v.plan,courts[team.index],eye,aim,fov,near)
  const w=Math.min(1.7,cam.aspect)
  switch(camera){
   case 0:frame([.21,6.057,20.448],[0,.64,4.005],max(47,52/w),3.293);break
   case 1:frame([-7.539,3.061,.139],[0,.678,0],min(103,84/w+17));break
   case 2:case 3:{
    const s=player.s
    frame([trackX+.937*s,1.314,trackZ-3.284*s],[player.x,1.204*player.scale,player.z],max(28.4,26.1/w))
    break
   }
   case 4:frame([-5.976,1.49,-.696],[-.246,1.281,4.06],64);break
   case 6:{
    const available=max(.82,17.78-trackZ)
    const zoom=min(available,3.336)
    frame([trackX-.554,1.338,trackZ+zoom],[player.x,1.175*player.scale,player.z],max(27.1,26.1/w)*3.24/zoom)
    break
   }
   case 5:{
    const h=77.46/w,scale=max(1,1.30/w)
    tennisCamera(cam,v.plan,0,[0,h+8.692,51.9*scale],[0,0,3.652],83.7,1.735)
    break
   }
  }
 }
 const bar=actionBar(v,[],{tag:'MIT Club Tennis',pose,hotkey:key,step,close:team.close})
 buttons();info()
 bar.frame=canvas=>{
  if(!snap)return
  snap=false
  saveStill(canvas,'MIT Club Tennis',v.toast)
  v.complete()
 }
 return bar
}

export function athletic(v){
 const team=practice(v)
 return {team,step:team.step,
  action(id){
   return id==='tiebreak'||id==='rally'?pointGame(v,team,id):spectate(v,team,id==='club')
  },leave(){team.close()}
 }
}

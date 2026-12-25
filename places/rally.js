// Three short, original second-line arrangements for Jersey Street. Two
// upper voices trade the melody, trombone answers, the big bell walks.
export const rallyTunes=[
 {name:'Fair past the Pesky Pole',bpm:118,pattern:'parade',bars:[
  'G:-Bdd .BG-','G:-Bd- e.dc','C:cd-e .cA-','G:BG-D -GAB',
  'G:d-d- g.fd','G:e-dB .AG-','D:A-A- A.d-','D7:-DGB Ad-f',
  'G:g-dB -dBg','G:-fd- BG--','C:ecd- e.cA','C:c-A- E-GA',
  'G:Bd-g .ed-','D7:f-dA -f.d','G:g... -d-B','G:G.-D GB-A'
 ]},
 {name:'Kenmore Shuffle',bpm:138,pattern:'parade',key:'D',bars:[
  'D:F-A. -Bdf','D:-ef- d.A-','G:B-d- B.GA','A:A..D EF-G',
  'D:Ad-f -edA','Bm:F-B- dBA-','Em:E-G. -Be-','A:cA.. -AG-',
  'D:F-A- df-f','D:e-d. -FdA','G:BG-D .GBd','G:ed-e -BAG',
  'D:F-A- F.A-','A:c-Ad c-A-','D:dd-A -FD-','D:D.D. .-F-'
 ]},
 {name:'Two outs at the bottom',bpm:108,pattern:'parade',bars:[
  'C:c-EG -Acc','C:-AG- -Ac-','C:cd-e d-c-','C:G.-A ed-c',
  'F:A-c- e-dc','F:-A-A -GE-','C:GG-E -DCE','C:G..- c-d-',
  'G:Bdg- -g-d','F:c-A. -AE-','C:c-G- EA-G','G:D--- -GAB'
 ]}
]
export function secondLine(track,bar,j,note){
 const {chord,score}=track.bars[bar]
 const root=chord[0]>47?chord[0]-12:chord[0]
 const swing=j%2?.116*track.step:0
 const lead=score[j],cadence=bar===track.bars.length-1
 const loud=(j===0||j===5)?.165:.133
 const lower=chord[3]
 if(lead){
  const [n,len]=lead,g=bar%4===2
  note('trumpet',n,loud,len-.132,-.223,swing,j%4===1?-28:7)
  if(g||j===0||j===3||j===6)note('trumpet',g?n-((n%12===0||n%12===7||n%12===2)?3:4):chord[4],loud*.554,len-.237,.061,swing+.017,-16)
  if(!j||j===6&&bar%2)note('trombone',chord[2],.144,1.152,.427,.007,bar%3===0?-60:0)
 }
 if(j===3||j===5||j===7&&bar%3===1)note('trombone',lower-(j===5?12:0),.102,j===3?1.076:.631,.331,swing,j===7?-230:14)
 if(!(j%2)){
  const next=track.bars[(bar+1)%track.bars.length].chord[0]
  const bass=j===0?root:j===4?root+7:j===6?(next>47?next-12:next)+(bar%2?-1:2):root+chord[3]-chord[2]
  note('tuba',bass,.254,j===0?1.898:1.43,-.348,.021,j===0?-48:0)
 }
 if(cadence&&j===6)note('crash',0,.058,3,.479)
 note('hat',0,j%2?.053:.029,.71,.47,swing)
 if(j===0||j===4||j===3&&bar%2===0)note('kick',0,j===0?.316:.271,1.28,.14,swing)
 if(j===2||j===6||!j&&bar%2===0)note('snare',0,j?.192:.076,1.037,.227)
 if(j===1||j===3&&bar%2||j>4&&bar%4===3)note('snare',0,.056,.68,.159,swing)
 if(cadence&&j>=5)note('snare',0,.067,.472,.162,swing+.091)
}
// Pressure-dependent harmonics with a moving spectral envelope, noisy
// attack, small pitch scoop and delayed vibrato. No recorded samples.
export function brassVoice(id,f,d,rate,rand){
 const lead=id==='trumpet',low=id==='tuba'
 const formant=lead?1590:low?476:901
 const size=Math.min(39,Math.floor(rate*.397/f)),partials=[]
 let energy=0
 for(let j=1;j<=size;j++){
  const q=(f*j-formant)/(formant*.584)
  const g=(1+.86/(1+q*q))/Math.pow(j,.743)
  partials.push([g,.077*j+rand()*.198])
  energy+=g*g
 }
 const {sqrt,sin,exp,tanh}=Math,pi=2*Math.PI
 const level=.363/sqrt(energy)
 const table=new Float32Array(4096)
 for(let j=0;j<table.length;j++)table[j]=sin(j*pi/4096)
 let phase=0,noise=0,breath=0
 for(let i=0;i<d.length;i++){
  const t=i/rate,b=sin(pi*(t*(lead?5.88:4.904)+.15))
  const attack=exp(-t*(lead?106:low?49:75))
  const rise=1-exp(-t*9)
  noise+=.302*(rand()*2-1-noise);breath+=.132*(noise-breath)
  phase+=f/rate*(1-attack*.077+.0041*breath+b*rise*.0044+exp(-t*4.12)*.005)
  let y=0,g=1
  const gain=.857+.086*(1-attack)-.083*rise+.011*b+.136*breath
  for(let j=0;j<size;j++){
   const [weight,a]=partials[j]
   y+=weight*g*table[4096*(phase*(j+1)+a)&4095];g*=gain
  }
  const lip=(1-attack)*(1+.031*rise*b)
  d[i]=tanh((y*level*lip+(noise-breath)*(.014+.22*attack))*1.426)
 }
}

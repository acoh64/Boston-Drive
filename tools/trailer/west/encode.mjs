// Encode only the two Brattle takes. Their chapter index drives the
// accessible scrubber and labels on the offline preview page.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {stops,tour} from './tour.js'

const [, ,work,output]=process.argv
if(!work||!output)throw Error('Pass the tour capture directory and a new .mp4 filename')
const inputs=[]
for(const name of ['street','windows']){
 const folder=join(work,name)
 const {count,width,height,fps,selected,records}=JSON.parse(readFileSync(join(folder,'done.json')))
 assert.equal(count,tour[name][1]*30)
 assert.deepEqual([width,height,fps],[2880,1620,30])
 assert.equal(selected.length,count)
 assert.equal(records.length,count)
 assert(records.every((s,i)=>i===s.i&&i===selected[i]&&s.eye.every(Number.isFinite)))
 inputs.push('-threads',name==='street'?'4':'3','-framerate','30','-i',join(folder,'%04d.png'))
}
const chapters=[';FFMETADATA1','title=West Street • Brattle Book Shop','artist=Boston Drive',
 'comment=In-game footage. © OpenStreetMap contributors. https://www.openstreetmap.org/copyright']
let frame=0
for(const [,n,title] of stops){
 chapters.push('[CHAPTER]','TIMEBASE=1/30','START='+frame,'END='+(frame+n),'title='+title)
 frame+=n
}
const path=join(work,'tour.ffmeta')
writeFileSync(path,chapters.join('\n')+'\n')
const filters='[0:v][1:v]concat=n=2:v=1:a=0,scale=1920:1080:out_color_matrix=bt709:flags=lanczos+accurate_rnd,setsar=1,fps=30,format=yuv420p[v]'
execFileSync('ffmpeg',['-nostdin','-loglevel','error',...inputs,'-f','ffmetadata','-i',path,
 '-filter_complex',filters,'-map','[v]','-map_metadata','2','-map_chapters','2','-c:v','libx264',
 '-pix_fmt','yuv420p','-crf','16','-preset','medium','-threads','6','-profile:v','high','-level:v','4.1',
 '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','60','-force_key_frames','chapters',
 '-an','-movflags','+faststart','-n',resolve(output)],{stdio:'inherit'})
const movie=JSON.parse(execFileSync('ffprobe',['-v','error','-show_chapters','-show_streams','-of','json',resolve(output)]))
const screen=movie.streams.find(s=>s.codec_type==='video')
assert.equal(+screen.nb_frames,frame)
assert.equal(movie.chapters.length,stops.length)
assert.equal(screen.avg_frame_rate,'30/1')
assert(movie.streams.every(s=>s.codec_type!=='audio'))
console.log('West Street ·',frame,'frames,',movie.chapters.length,'stops, 1080p30')

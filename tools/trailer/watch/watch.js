'use strict'
const byId = id => document.getElementById(id)
const videos = [byId('wide'), byId('phone')]
const cues = [...document.querySelectorAll('.cue')]
const modes = [...document.querySelectorAll('[data-mode]')]
const playButton = byId('start'), cc = byId('cc'), error = byId('error')
let current = videos[0], captions = false
const jump = byId('here'), hint = byId('tip')

function scene(film) {
  const list = routes[videos.indexOf(film)]
  return list.filter(([start]) => start <= film.currentTime + 0.000001).pop()
}

function position() {
  const at = current.currentTime
  const here = current.paused && current.controls && at > 0 && !current.ended
  hint.hidden = here
  jump.hidden = !here
  if (!here) return
  const [, label, target] = scene(current)
  jump.href = jump.dataset.file + target
  jump.firstElementChild.textContent = label
}

function update() {
  position()
  const at = current.currentTime + 0.001
  const selected = cues.filter(c => Number(c.dataset[current.id]) <= at).pop()
  for (const c of cues) {
    if (c === selected) c.setAttribute('aria-current','true')
    else c.removeAttribute('aria-current')
  }
}
function labelTimes() {
  for (const c of cues) {
    const second = Number(c.dataset[current.id])
    const time = c.querySelector('time')
    time.dateTime = 'PT' + second + 'S'
    const rounded = Math.round(second)
    time.textContent = Math.floor(rounded/60) + ':' + String(rounded%60).padStart(2,'0')
  }
  update()
}
// The opening plates put the source lines at the foot of the frame. Native
// controls also push bottom captions up into the type on the final card.
function placeCue(film, cue) {
  const wide = film === videos[0], at = cue.startTime
  if (at < (wide ? 20.5 : 10.8) || at > (wide ? 86 : 48)) {
    if (!('line' in cue)) return
    cue.line = 0
    if (wide && (at < 2.7 || at > 86)) {
      cue.align = 'start'
      cue.position = 2
    }
  }
}
const observed = new WeakSet()
function applyCaptions(film) {
  let track = Array.from(film.textTracks).find(t => /captions|subtitles/.test(t.kind))
  if (!track && window.VTTCue) {
    // Add actual timed cues in browsers that cannot read MP4 mov_text.
    // Use the embedded cue list so captions also work offline.
    track = film.addTextTrack('captions','English','en')
    track.mode = 'hidden'
    for (const [a,b,line] of subtitles[videos.indexOf(film)]) {
      const cue = new VTTCue(a,b,line)
      placeCue(film, cue)
      track.addCue(cue)
    }
    observed.add(track)
  } else if (track && !observed.has(track) && track.addEventListener) {
    // In-band MP4 subtitles can arrive one cue at a time in WebKit.
    observed.add(track)
    track.addEventListener('cuechange', () => {
      for (const cue of Array.from(track.activeCues || [])) placeCue(film, cue)
    })
  }
  if (track) track.mode = captions ? 'showing' : 'disabled'
  if (current === film) {
    cc.hidden = !track
    cc.setAttribute('aria-pressed',String(captions))
  }
}
function play(at) {
  const film = current
  if (typeof at === 'number') film.currentTime = at
  error.hidden = true
  film.controls = true
  film.play().catch(reason => {
    if (film !== current || reason.name === 'AbortError') return
    playButton.hidden = true
    error.hidden = false
  })
}
for (const film of videos) {
  film.addEventListener('loadedmetadata', () => applyCaptions(film))
  if (film.readyState) applyCaptions(film)
  film.textTracks.addEventListener('change', () => {
    if (current !== film) return
    captions = Array.from(film.textTracks).some(t => /captions|subtitles/.test(t.kind) && t.mode === 'showing')
    cc.setAttribute('aria-pressed',String(captions))
  })
  film.addEventListener('timeupdate', () => { if (current === film) update() })
  film.addEventListener('pause', () => { if (current === film) position() })
  film.addEventListener('seeked', () => { if (current === film) update() })
  film.addEventListener('play', () => {
    if (film !== current) return film.pause()
    playButton.hidden = true
    error.hidden = true
    position()
  })
  film.addEventListener('ended', () => {
    if (film === current) {
      film.controls = false
      playButton.hidden = false
      position()
    }
  })
}
playButton.addEventListener('click', () => play(current.ended ? 0 : undefined))
cc.addEventListener('click', () => {
  captions = !captions
  applyCaptions(current)
})
for (const c of cues) c.addEventListener('click', () => play(Number(c.dataset[current.id])))
for (const mode of modes) mode.addEventListener('click', () => {
  if (mode.dataset.mode === current.id) return
  const previous = current
  const resume = !previous.paused
  const started = previous.currentTime > 0 && !previous.ended
  const [from,,,to,scale] = scene(previous)
  const offset = Math.max(previous.currentTime-from,0) * scale
  previous.pause()
  previous.hidden = true
  current = byId(mode.dataset.mode)
  current.hidden = false
  current.controls = started
  error.hidden = true
  playButton.hidden = started
  if (started) {
    // A paused switch has no play() call to wake a preload="none" video.
    if (!current.readyState && !resume) current.preload = 'auto'
    current.currentTime = to + offset
  }
  else if (current.currentTime > 0) current.load()
  if (current.readyState) applyCaptions(current)
  byId('save').href = current.dataset.save || current.src
  for (const item of modes) item.setAttribute('aria-pressed', String(item === mode))
  labelTimes()
  if (resume) play()
})
window.addEventListener('pagehide', () => current.pause())
labelTimes()

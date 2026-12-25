# City sound

## Walking outdoors

Press **F** to switch on sound. Start on Charles Street, cross the Appleton Bridge or circle Frog Pond. The mix changes from sidewalk traffic to birds, wind and water. Day, night, rain, snow and the winter rink change what you hear. Steps follow the character’s gait and the surface underneath.

The first audible outdoor walk loads four original stereo soundscapes from `dist/sidewalk.bin`. Each plays on an independent loop with a short blended seam. Steps are synthesized separately so turning the sound off, pausing or entering a building can stop them immediately. The offline game embeds the same sounds. Run `node tools/sound/sidewalk.test.js` for loop seams, land cover, shoreline, footsteps, cancellation and mute.

## Weather and aircraft

Enable game audio with F. Outdoors in a storm, listen for pavement splashes and a delayed return following the flashes. Reduced motion disables the flashes while leaving the audio. Sit in the Highlander with C to hear roof impacts, relay clicks, the blower and each pass of the wiper arms. Rain recedes in the tunnels. Logan arrivals, departures and their sounds share the same four flight paths. The stereo field uses the time the sound takes to arrive and the relative velocities of the listener and plane.

All of these effects are synthesized locally. `npm run build` bundles `sound/render.js` inside the game for one-shot background rendering on desktop. It has no dependencies on external recordings, audio services or a worker URL. If workers are unavailable, each effect is generated on demand. Only the game sound switch enables playback. Pause and mute stop the active sounds and discard pending thunder.

`node tools/sound/sky.test.js` builds and exercises the embedded renderer, compares samples with the fallback, checks the propagation delay and runs the environmental mix over a real flight path. The full suite also checks timing of the actual wiper linkage, lights and instruments.

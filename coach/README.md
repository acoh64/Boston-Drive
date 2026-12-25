# The Highlander on the street

When parked, **E** gets out. Walk to a door or to the middle of the liftgate. **X** toggles the door and **U** toggles the nearest power window. Give the door a little room to swing. **C** puts the camera at eye level. The door locks, seals, struts, lining and glass follow the moving panels. The dome lights come on when a door is open. **E** near the car or **R** on foot returns to the driver's seat and closes the doors.

While driving on desktop, **[** and **]** operate the front windows. Hold Shift for the rear pair. The glass level affects rainfall viewed from the driver's seat. Road wind and the weather mix follow open windows in stereo when sound is on.

## Rendering

The compact vehicle starts immediately. The desktop body arrives separately, with two mesh draws for the shell and its glazing. Both index ranges share 20-byte source vertices. Driving normally uses 203,903 triangles, including all four tires. Stopping to look around and walking close to the car uses all 968,428 triangles. The interior uses its [separate detailed layer](../cockpit/README.md) on foot and in the driver's seat. Twenty-four mechanical groups move in a common frame. The Highlander never uses other vehicles' damage shader.

A rolling set of six overlapping views captures passing trees, traffic and buildings. Each has its own age, origin, and depth. One target and its mips feed reflective paint, badges, glass and the nearest other cars. Reflections are an approximation. A fast turn or a jump to a destination can leave a face using sky lighting for several frames. The main depth pass and wet reflections remain separate.

## Source and verification

The glass uses smooth normals fitted to the full-size rear pane, windshield, sunroof and side windows. They are computed once when loading, before any door, liftgate or window movement. This keeps the skyline continuous in the reduced driving mesh without blurring the captured environment or changing the tint.

The packer uses the same pre-cleaned Highlander master as the [garage reconstruction](../dist/garage/). Original adaptation from [Nieve5677’s XU20](https://sketchfab.com/3d-models/toyota-highlander-mk1xu20-2003-c4abf4e84ac34b29a482d0c64cd99f1c) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). New paint and patina, wheels, trim, glass, lighting, interior, articulation and fictional BCHERF registration. The game uses packed geometry and two WebP atlases. No personal decals, original plate, reference photos or scene metadata are needed.

For verification, run `node tools/coach/coach.test.js`, `node tools/coach/glass.test.js`, `node tools/cockpit/driver.test.js`, `node tools/sound/sky.test.js` and `npm test`. Repacking is optional and needs the local scene tools with the private clean source. From the game repository run `node tools/coach/pack.js /path/to/Clean.glb` and the matching cabin packer. Keep the master outside this repository.

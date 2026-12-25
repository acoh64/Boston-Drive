# Sully at the wheel

On desktop, press **C** until you reach the Highlander’s driver seat. **Shift + Z** hides the hands or brings them back. The game remembers this choice when browser storage is available. In free drive, **Z** cycles through the instruments, center controls, phone and road. Those close-ups leave the controls clear.

Try a tight turn while parked. One hand pulls while the other slides back into position. Let go of the steering keys to see the rim slide through Sully’s fingers. Move the mouse over the radio knob or wiper stalk and the right hand moves down. The left watch follows Boston Drive’s dashboard clock. The system’s reduced-motion preference keeps a short grip arc and removes the idle sway and handovers.

## How it works

The rig is local to the steering hub in [panels.js](../panels.js). It follows the same rack angle as the wheel in [state.js](../state.js). The 172.3 mm grip radius and four spoke locations come from the decoded Highlander cabin. Arm lengths and joint limits are estimates. The grip is animated and has no effect on vehicle handling.

The desktop cabin refines a fitted adult hand once while loading. A single Catmull–Clark pass smooths the 1,675 control points from [cage.json](cage.json) into 6,675 vertices per hand. The pads flatten against the 33 mm rim, and each thumb rests at a slightly different height. Both hands reuse its topology, rest positions and pigment. Each wrist gets its own moving vertices and sleeve. The fingers and opposing thumb open as the spokes approach. The sleeves use a two-link elbow pose, and the embedded watch uses seven-segment digits. The four meshes share one material and the cabin’s lighting and shadow system.

Run `node cockpit/hands/hands.test.js` from the game directory. The checks cover the actual wheel dimensions, grip clearance, sightlines, watch, display controls, reduced motion and steering reversals at 24, 60 and 144 Hz.

## Rebuilding the hand

The CC0 MakeHuman body, adult shape deltas, skeleton, weights and diffuse skin samples come from the [same source pack as the trailer driver](../../tools/trailer/reaction/README.md#asset-provenance). The fitted grip, finger positions, steering motion and lighting are specific to the Highlander. The game includes only the fitted control points, quadrilaterals, sampled colour and thumb weights. The source pack and Python are needed only to change the fitted shape.

With NumPy, SciPy and Pillow installed, set `source` to the expanded source directory described in the link above. From the game directory run

```sh
python3 tools/trailer/grip/fit.py "$source" cockpit/hands/cage.json
node cockpit/hands/hands.test.js
```

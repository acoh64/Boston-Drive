# The following car

The reverse angle in Signals VI uses a fictional driver. The game itself
loads none of the contents of this directory. The film server exposes
`driver.bd` to the local renderer only during the reaction take. It contains
the clothed character's visible head, arm, torso, jersey, teeth, eyes and brows, their
deformations and the corresponding material samples.

## Asset provenance

The base mesh, adult shape deltas, fitted accessories and skinning
weights are CC0 assets of the MakeHuman Community. See the
[asset licensing FAQ](https://static.makehumancommunity.org/mpfb/faq/build_other_chargen.html)
and [system pack inventory](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html).
The asset files credit Data Collection AB, Joel Palmius and Jonas Hauquier.
The source folder in the private production archive includes just the data
required by this bake.

- [MPFB2 data at 30c159e](https://github.com/makehumancommunity/mpfb2/tree/30c159e4632ce72a6c0c6ec9650987cf432608cc/src/mpfb/data) supplies
  `3dobjs/base.obj`, the two default rig and weights files in
  `rigs/standard`, `mesh_metadata/basemesh_vertex_groups.json`, and
  the male young and old Caucasian and universal average and maximum
  muscle and weight deltas in `targets/macrodetails`. Store by basename.
- `system.zip` contains the original paths of the system pack files
  for the high-poly eyes, grey irises, eyebrow002, teeth_base, and the
  middle-aged male diffuse material. The bake includes only UV regions on
  the visible geometry, with a small margin for bilinear filtering.
- The pose, dialogue animation, cap, shirt, watch, camera, lighting,
  processing scripts and rendering code are specific to this production.

## Rebuild or test

From the checkout root, set `work` to the expanded Signals VI production
archive. Python requires NumPy, SciPy and Pillow. The supplied surface
is ready to use without Python or the source pack.

```sh
dir=tools/trailer/reaction
python3 "$dir/bake.py" "$work/source" "$work/actor.bd"
cmp "$work/actor.bd" "$dir/driver.bd"
python3 "$dir/timing.py" "$work/score/southie.wav" > "$work/speech.js"
cmp "$work/speech.js" tools/trailer/speech.js
node "$dir/reaction.test.mjs"
node "$dir/proof.mjs"
node "$dir/proof.mjs" expression
```

To render a new pose, copy the new surface to `driver.bd` and fitted
keys to `../speech.js`. The tests inspect the actual deformed finger and
lip tracks in both camera formats. The local renderer samples a physical
pose on every frame, including all finger joints as the hand opens and
relaxes. The eye line, the independent arm roll, the turn of the head
and the jaw lead are set against the recorded driver's lines.

## Joint and camera checks

The two shirt poses in `jersey.py` carry the positions of the collar,
shoulders and elbows into the renderer. The head turns about the base
of the skull. Its lower neck follows the collar while the jaw and brows
keep their own animation. The shirt rests on the open window. The raised
forearm pivots just over the outside of the front door. The upper arm
keeps its measured length as it swings forward from the shoulder. The
sleeve drapes over the window seal and the ribbing fits the upper arm.
The hand turns at the measured wrist after the forearm lifts. The thumb
moves aside as the middle finger extends, then settles against the index.
Normals are recomputed across the joined skin before splitting the texture
seams. The inside of the elbow darkens as the two bones come together.

The test checks every frame for excessive head travel, loss of contact
at the window and obstructions between the camera and the driver's face
or cap. It tracks the same fingertip through the initial curl, lift and
release and checks the final portrait crop. It also tests the full wrist,
watch and hand against the actual door and mirror bounds. This includes
the line of sight across the mirror when the hand points toward the lens.
The lens pass in `lens.js` uses scene depth to soften the lane behind him
and is active only during this reverse shot.

With the game built, use fresh output directories for the two in-game proofs.

```sh
node tools/trailer/shoot.mjs "$work/driver-wide" proof reaction
node tools/trailer/shoot.mjs "$work/driver-phone" phoneProof reaction
```

Use `film` and `phone` in fresh output directories to capture all 126
frames per take at the production resolutions. Each creates a
`reaction/` folder containing the frame sequence and `done.json`.

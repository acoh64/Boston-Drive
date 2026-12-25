# Boston bicycle rig

The rideable blue step-through is an original procedural model. It uses the same skinned Sully as walking mode. Pedal platforms and the wrist positions inside the gloves drive two-link limb solvers. At a stop Sully comes forward off the saddle and plants his left foot. The first-person camera hides the rider’s upper body while keeping the complete shadow silhouette in the desktop daylight pass.

Call `createRig(scene)` once. The caller controls `root.visible` and advances `step(pose, dt)` with seconds. `eye` updates in world space, `localEye` in bike space. The origin is the road halfway between the wheels. The wheelbase is 1.11 m and the tyre radius is 0.343 m. Engineering dimensions and art are estimates for the game.

The front wheel steers about the raked headset. Wheel rotation follows cumulative distance in metres. Pedal rotation follows a separate cumulative crank angle, allowing freewheeling. The bar-mounted left bell and both brake levers move independently. `parked` hides the rider, extends the side stand and extinguishes the lamps. The light pool follows the grade at the bike, so a sudden grade change can interrupt its far edge.

Run `node bike/rig/rig.test.js` from Boston-Drive to check geometry, first-person framing, parked transitions, lighting and limb contacts through 720 poses.

## Public references

- [Bluebikes, Meet the Bikes](https://bluebikes.com/how-it-works/meet-the-bike) describes the adjustable seat and black lever, protected drivetrain, fenders, brake levers, rack and self-powered lights.
- [Bluebikes, Be Prepared With a Bike Fit](https://bluebikes.com/blog/be-prepared-with-a-bike-fit) describes the wide basket with elastic cord, left twist bell and continuously variable shifting.
- [City of Boston, April 2021 bike share public meeting, slides 6–10](https://www.boston.gov/sites/default/files/file/2021/04/2021-0413%20Bike%20Share%20Public%20Meeting.pdf#page=10) documents the illustrated rear covers, colors and gold-colored docking triangle.
- [Bluebikes, How It Works](https://bluebikes.com/how-it-works) shows the classic bicycle in service.

All decals, including the decorative 0617 fleet plate and glove embroidery, are drawn locally. No photo, downloaded logo or live rental code is embedded.

# Highlander handling

The Boston Drive Highlander models a five-seat 2004 V6 4WD with a five-speed automatic. The [driving trials](results.md) compare braking, acceleration, steering and recovery under the game’s four road weather presets. These are game measurements. They cannot predict real stopping distances.

## Reproducing a run

From `Boston-Drive`, with the same local map assets used by the existing city tests, run

```sh
node dynamics/handling.test.js
node dynamics/benchmark.js
node dynamics/benchmark.js --timing > dynamics/results.md
```

The last command regenerates the tables and reports timing on stderr. The timing pass measures the median of five 60,000-step runs after warmup on a flat synthetic snow surface. A local Node 22.23.2 arm64 run measured about 1.1 µs per step for handling alone. This excludes rendering, suspension, world geometry and traffic.

The city fixture loads the desktop road graph, mapped pavement and relief. A simulated driver uses lane error, yaw rate and speed to operate the same controls as a player. It starts from rest on each course, follows Storrow Drive east, climbs Mount Vernon Street on Beacon Hill, and traverses the Ted Williams Tunnel. The benchmark uses clear roads for repeatability. The existing job, pedestrian and traffic tests cover interactive scenarios.

[The Snow Emergency trial](parking.js) then activates the actual plows, parked cars and space savers. It streams the local curb geometry and snowbanks and enables potholes, utility covers and independent suspension. For every distinct open bay across 640 seeds, the test starts alongside the bay and tries up to seven reverse durations with the same steering sequence. It requires the mission’s own win condition and no recorded bumps, wall hits or space-saver penalties. It measures the largest snowbank immersion under any wheel on each winning attempt.

## Geometry and tuning

| Quantity | Value and basis |
|---|---|
| Curb mass and wheelbase | 1,760 kg and 2.715 m from [Toyota Canada’s 2004 specifications](https://toyotacanada.scene7.com/is/content/toyotacanada/Highlander_2004_Specs_epdf?%24%3Fcdh=attachment&bfc=off). The seven-seat version weighs 1,785 kg. |
| Tire and wheel geometry | A 0.36 m rolling radius approximates the P225/70R16 and P225/65R17 options in [Toyota’s US brochure](https://www.auto-brochures.com/makes/Toyota/Highlander/Toyota_US%20Highlander_2004.pdf#page=4). Front and rear tracks follow the rendered model at 1.580 and 1.565 m, slightly wider than the 4WD specification. |
| Steering | At full parking lock, the outside front tire traces a circle about 11.41 m across, using the [listed 37.4 ft turning circle](https://www.edmunds.com/toyota/highlander/2004/features-specs/) as a target. |
| Mass distribution | Game estimates put 55.8% of the weight on the front axle and the center of mass 0.625 m above the pavement. Yaw inertia uses a 1.31 m radius of gyration. The front receives 61.2% of lateral load transfer. |
| Power and brakes | The existing gear ratios, throttle response, 80 mph cruise limit and roughly 7.5-second dry sprint to 60 mph are game tuning. Shift torque drops by up to 27%. Full service braking requests 9.45 m/s² on a level dry road. |

The brake distribution, traction control and stability control reflect equipment available on the original SUV, as described in the [Toyota brochure](https://www.auto-brochures.com/makes/Toyota/Highlander/Toyota_US%20Highlander_2004.pdf). Their control laws, tire curves and pressure timing are approximations. The model has no tire temperature, wear accumulation, individual wheel inertia or rollover. Wheel rotation uses local contact velocity and an estimated slip ratio. The separate collision solver keeps the player indestructible and uses its own game mass.

## From pedals to motion

1. [The simulation](../sim.js) samples grade across the axles and crossfall across the track on the active deck. It splits long frames into steps at most 10 ms long. The [transmission](../drivetrain.js) advances on this same clock, sharing gear, engine speed and load with instruments and audio.
2. [The tire model](tires.js) transfers load with acceleration and damped pitch and roll. The suspension supplies each tire’s relative contact load, pavement flag and snowbank depth. An unloaded contact produces no traction. Steering angles differ across the front axle so the tires share a turn center at parking speed.
3. Wheel velocity includes yaw about the center of mass. A saturating lateral force curve softens past peak slip. Longitudinal and lateral forces share a friction circle of radius `µ × normal load`, following the combined-slip model in the [Chalmers vehicle motion compendium, §2.2](https://research.chalmers.se/publication/538027/file/538027_Fulltext.pdf#page=174). Excess demand drives separate brake pressure pulses and traction control. A rear slide requests stabilizing outside-front braking.
4. [The handling step](highlander.js) sums wheel forces and yaw moments, adds gravity, and rotates velocity into the new heading. At low speed it blends toward a rolling constraint, limiting the correction by the available tire force. An impact or sustained slide releases the constraint. The low-speed blend fades earlier on snow.
5. The keyboard rack winds in progressively and recenters faster on release. At highway speeds maximum lock falls. Space intentionally amplifies yaw and stopping force for the game’s handbrake slide. Holding throttle with Space at rest stages a burnout. These assists and the rental truck and Duck Boat controls remain separate from normal Highlander handling.

## Weather and surfaces

[Surface grip](surface.js) follows the [map’s road material codes](../tools/surface/bands.js) for asphalt, concrete, pavers, brick, gravel and cobbles. An off-road wheel gets a separate shoulder coefficient. Mapped wear lowers peak friction on exposed pavement. Wet grip decreases with speed. A full snow layer replaces the wet film. Tunnels and covered sections restore dry conditions.

These coefficients are playability estimates. The FHWA explains how [grade and surface conditions influence braking](https://highways.dot.gov/safety/speed-management/guidelines-use-variable-speed-limit-systems-wet-weather/chapter-2-driver) and gives [illustrative poor-pavement coefficients](https://highways.dot.gov/safety/speed-management/guidelines-use-variable-speed-limit-systems-wet-weather/chapter-3). The game uses a packed-snow asphalt coefficient of 0.398 at 3 m/s or less, falling to 0.320 at 24 m/s. This keeps starts on Beacon Hill possible and gives visibly longer stops and wider turns. Snow softens throttle response and limits drive torque. Deeper piled snow adds wheel-specific resistance above 3.5 m/s, pulling toward the immersed side.

## Integration

`physics(p, controls, g, dt)` retains the existing API. It creates `p.dynamics` on the first Highlander step. Spawning or switching vehicles clears that state. The same objects are reused between steps. No mode flag is required.

| Fields | Interpretation |
|---|---|
| `p.v`, `p.slip`, `p.yawSpeed` | Forward and rightward speed at the vehicle midpoint in m/s, total left-positive yaw rate in rad/s. `p.spin` tracks additional impact rotation. |
| `dynamics.ax`, `ay`, `grade`, `bank` | Forward and leftward specific accelerations in m/s², uphill and right-side-up road angles in radians. |
| `grip`, `available`, `abs`, `tc`, `scrub`, `stability` | Load-weighted coefficient, total traction capacity per kg, normalized ABS, traction control and tire scrub intensities, and signed stability correction. |
| `drive` | Current gear, RPM, shift progress, throttle, load, torque transfer and reverse state. |
| `wheels[i]` | Front left, front right, rear left, rear right. `load`, `fx` and `fy` are newtons. Forces use tire axes. `use` and `scrub` range from 0 to 1. `slipAngle` and `steer` use radians. `omega` is rad/s. |
| `wheels[i].extra` | Add to `p.wheel` for wheel phase. Includes differential travel, wheelspin, brake lock and burnout. Use this offset once. |

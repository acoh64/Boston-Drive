# Vehicle contact and recovery

The Highlander can skid, spin and rock on its suspension. Its mesh and lights stay intact. Other drivers keep their usual horn and voice reactions. A parked or moving car struck hard enough can lose a hubcap or take two visible dents. [Traffic](../traffic.js) owns the drivers, effects, lane logic, pedestrian checks and the pool of loose vehicles. [Impact](../impact.js) owns the response once the footprints overlap.

## How the impacts work

- The existing oriented rectangles still determine parking space, mission obstacles and vehicle overlap. The narrow test clips a section through both bodies on the axis of least penetration. Its midpoint and half-width describe the load-bearing interval. This places the contact on the actual touching parts of both cars, even for a short hatchback clipping a bus.
- [The impulse calculation](impulse.js) uses the velocity of each point, including yaw. Both ends of a shared face can carry normal force. When the required centre of pressure falls outside the interval, the nearer end alone carries the load. Tangential friction can both slow and rotate a vehicle. The solver first tries to stop relative sliding, then limits that impulse to the friction cone and recalculates the normal response.
- A yaw limit removes that degree of freedom from the next calculation. With two bodies, three passes suffice. If clipping the player's forward or lateral speed still leaves the vehicles closing, the solver reduces inward speeds without adding energy. The player's spring rates respond to the change of velocity and the existing suspension handles recovery.
- Positional correction is separate from velocity. A pinned car can give some of its share of the required movement to its neighbour. Each proposed pose must clear the world bounds, occupied-space check and obstacle probes. If no safe separation fits, positions stay put.
- [Wall contact](boundary.js) brackets the probe's path and refines both edges of a free arc to estimate the surface normal. On a continuing scrape it checks both sides of the last contact plane at two points. Each accepted slide still has to clear every probe on the active deck. Gentle tangential motion can continue within the same frame, without charging a new impact for each tick.
- [Loose traffic](loose.js) brakes at two axle patches. Lateral tire scrub takes part of each friction budget. What remains slows the car along its heading. Packed snow and rain use [the same grip curve](../dynamics/surface.js) as the Highlander. Tunnels, submerged road sections and covered departure lanes use dry grip. A walker speed limit is always a hard cap.

## Game tuning and limitations

Coordinates are in metres and time is in seconds. Positive yaw turns left. Forward is local −Z and lateral slip points to the driver's right. The controller reports total yaw rate in `yawSpeed` and the extra impact component in `spin`. They receive the same change. A detached vehicle has world velocity `vx, vz` and just one angular speed.

Collision mass uses tonnes. The Highlander retains the game's 2.65-tonne effective mass for impacts. Its handling model has separate mass and inertia. Other vehicle dimensions and masses come from [the traffic profiles](../traffic/spec.js). Each planar inertia is that of a uniform rectangle. There is no rollover, structural failure model or persistent damage to the player.

All coefficients are gameplay choices. For body contacts the friction limit is 0.21 times the normal impulse. For scenery it is 0.18. Rebound fades to zero below 0.65 m/s and ramps up to its speed-dependent curve at 1.35 m/s. Stronger hits return a smaller fraction of the closing speed. Body contacts retain extra clearance for playable pileups. Yaw and controller speed limits deliberately dissipate energy. Linear momentum is conserved for free traffic pairs. The speed governors and scenery can exchange momentum with the world.

The contact model uses substeps and discrete footprints. The normal for a mapped post or building comes from the same binary query as the driving probes. An irregular corner can therefore give an approximate direction. Loose traffic uses average paved-road grip and a simplified two-axle brake model. The game is unsuitable for reconstructing real collisions or predicting stopping distances.

## Checks

Run these from the Boston Drive root. The city check uses the existing desktop map files in `dist/`.

```sh
node contacts/test.js
node contacts/test.js --stress
node contacts/city.test.js
node tools/impact.test.js
node tools/challenges.test.js
node tools/jobs/snow.test.js
node tools/streets/fittings.test.js
```

The extended sweep uses seed 20261223 and accepts initial overlaps up to 40 cm. It checks both ends of the contact, rotational and translational energy, free-pair momentum, speed limits and separation. The independent mapped run starts at 650 road midpoints, alternates dry, snowy and wet conditions, and checks the three SUV probes after every same-level substep.

| Repeatable synthetic check | Earlier solver | Revised solver |
| --- | ---: | ---: |
| Contact point outside either vehicle in 250,000 traffic overlaps | 183,098 | 0 |
| Impact point still closing faster than 2 cm/s after a hit over 0.2 m/s | 4,055 | 0 |
| Wall contacts reported in 2,880 flat-wall trials | 2,664 | 2,880 |
| Largest normal error among reported contacts | 6.50° | 0.153° or less |

The synthetic cases deliberately vary orientation and angular rate independently. These counts apply only to the stress test. At 100 Hz a detached sedan braking straight from 20 m/s travels 27.45 m dry, 36.58 m with wetness 0.8 and 76.71 m in full snow. The test repeats the run under six rendering schedules and checks sheltered roads separately.

The live traffic test puts three parked sedans 11 m apart in an empty lot. The same straight 20 m/s Highlander impact moves two sedans in dry weather and all three in snow. It checks the dents, final separation and a single player collision event at both 10 and 60 frames per second.

## Design references

- Erin Catto's [Sequential Impulses](https://box2d.org/files/ErinCatto_SequentialImpulses_GDC2006.pdf#page=11) illustrates separating axes, clipped faces and effective mass. The game implements its own small direct solve in JavaScript.
- The [Box2D simulation guide](https://box2d.org/documentation/md_simulation.html) describes shared face normals, point velocities and Coulomb friction.
- Kenneth Monson's [study of vehicle restitution](https://vesselmechanics.mech.utah.edu/wp-content/uploads/2017/09/Monson-KL.-Mag-mech-restitution.-Thesis-1995.pdf#page=117) reports a general downward trend with impact speed and exceptions by crash geometry. It informed the shape of the game curve. The values here are tuned for play.

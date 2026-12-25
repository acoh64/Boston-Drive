# Fenway Park

The street take tracks from Van Ness toward Gate D, ahead of the parked
Highlander. The offline lens keeps the same detailed fan models along the
whole path. In the game, six lines approach from the sidewalks and turn
onto the crosswalk. The last line leaves the concourse through a recessed
bay under the team store awning. The continuity test follows those crowds
in both directions, then checks the air gap behind the scoreboard.

## Batting practice

This camera replaces the time-meter figure for the trailer only. The stadium,
Green Monster, pitching machine and sellout crowd are the game's. Neither the
new actor nor the camera is imported by the playable derby.

The right-handed hitter strides, plants, drives the back knee, turns his hips
and shoulders and releases the barrel. A 128 fps equivalent at impact eases
back to 30 fps away from home plate. The bat is 860 mm long with a 65.4 mm
barrel. The sweet spot, 566 mm beyond the centre of the hands, meets a 73.2 mm
ball at source frame 26. At the current cuts that is 66.400 s in landscape and
38.767 s in portrait. Keep the crack aligned with that frame.

The swing is authored and the elbows and knees are solved. The pitch and drive
are a model with restitution, gravity, drag and simplified backspin, sampled at
480 Hz. The exit speed and angle are calculated from the bat's velocity and
contact normal. The time scale is shared by the player, equipment, clay and
crowd. The focal move follows editorial time.

The fictional adult's vertex-coloured face and neck use the CC0 MakeHuman
sources and credits in [the actor notes](../reaction/README.md). The optional
bake uses NumPy, SciPy and Pillow. The uniform, helmet, gloves, cleats, bat,
ball, material details and clay are drawn in this directory.

From the repository root, run the following checks and provide an unused
output folder to the offline renderer.

```sh
dir=tools/trailer/fenway
node "$dir/flight.test.mjs"
node "$dir/framing.test.mjs"
node "$dir/continuity.test.mjs"
node tools/trailer/shoot.mjs "$work/rush" rush fenway monster bat
node tools/trailer/shoot.mjs "$work/phone" phone monster bat
```

To regenerate the fitted surface, run
`python3 tools/trailer/fenway/profile.py "$work/source"`.

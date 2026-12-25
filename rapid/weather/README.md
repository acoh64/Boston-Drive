# Outdoor rail weather

A rider can stand under a canopy and still see snow falling beyond the
platform edge. The particle shader discards the contribution of each flake,
raindrop or leaf beneath a roof. The same test keeps moving Red, Orange and
Blue Line car interiors dry while preserving the view through the windows.

## Integration

Call `stationWeather` immediately after `buildStations`, while the static
geometry is still resident on the CPU. It returns `null` without the outdoor
extensions. The station root list enables the complete masks. Omitting it
uses only the simple canopy spans and motorway decks.

```js
const roots=buildStations(scene,g,mat)
g.rapid.weather=stationWeather(g,roots)
```

In the precipitation sheet, spread `cover?.uniforms` into the material's
uniforms and include `cover?.glsl || ''` above the vertex shader's main
function. Call `cover?.update(camera.position)` when the sheet is visible,
after updating train poses. For a sheet with cover enabled, apply
`if(railSheltered(pos+origin))fade=0.;` to the particle's center in world
coordinates. `cover.covered(x,y,z)` mirrors the active shader state for
testing. `cover.dispose()` releases all mask textures on teardown.

## Cost and limits

Each station has a fixed single-channel texture with a 20 cm horizontal grid
and heights rounded up to 12.5 cm. The six base levels total about 2.72 MB.
Only the nearest station within the 25 m precipitation radius needs a
texture sampler. Outside station areas, the shader skips that lookup.
Structural triangles include glazed spans and the long Ruggles concourse.
Deck cover at Airport, Sullivan Square and Community College follows the
roads within the station tiles. Small fixtures and separate detail meshes
are omitted. Coverage follows vertical projection, so gusts do not blow
flakes under the eaves.

Each update reuses fixed arrays for at most 12 nearby cars. Oriented boxes
follow the actual heading and pitch of each car on grades and bends. The
CPU never visits individual particles. Changes to the precipitation radius
in `precipitation.js` should also update the station and car search margins.

Run `node rapid/weather/weather.test.js` from the game directory. This checks
the six roof surveys, fourteen street awnings, open-air sight lines, moving
trains, culled cars, fallback spans and the texture budget.

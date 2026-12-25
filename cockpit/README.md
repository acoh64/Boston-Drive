# Highlander driver view

Use C to switch cameras. On desktop a link with `?camera=driver` starts a free drive in the seat. Choose a route in the city map to put a phone in the ratcheting cradle. The blue line, local map, road name and next maneuver come from the same navigator as the driving HUD.

| Control | Action |
| --- | --- |
| Comma / period | Signal left / right. Press again to cancel. |
| Slash | Four-way flashers, including while stopped. |
| Backslash | Toggle the clear windshield view. The HUD returns on leaving the seat. |
| Z | Cycle instruments, center stack, navigation mount and road. A moving car automatically returns to the road after a glance. |
| X / Shift + X | Cycle trip A, trip B, odometer / reset the selected trip. |
| U | Take the navigator out or put it in the cradle. |
| Semicolon | Automatic, intermittent, low, high or off. Shift reverses the order. |
| Drag | Look around. Z recenters. |

The close-ups and accessory controls are for desktop free drives. Click the trip stem, LCD, hazard triangle, volume or tune knob, station seek, phone mount, wiper stalk or heater controls. Shift-click a dial to turn it back. Weather selects sensible heater settings until a control is adjusted manually. The trips measure simulated driving in this session only. The fuel and coolant displays are simulated and never immobilize the car. There is no external location or mileage reading.

## Construction

The compact car in `car.bin` provides the initial, low-memory and fallback views. The [desktop exterior](../coach/README.md) and cabin load independently. On desktop `dist/cabin.bin` supplies the detailed cabin as a deferred fetch. The two interiors never draw over one another. The packer takes an already cleaned, de-identified reconstruction as input, extracts the cabin by material and connected mesh components, saves local coordinates and baked occlusion, and re-encodes the leather, metal, cloth and plastic finishes. No photos, original metadata, window decals or raw glTF files are needed by the game. The source art is described in the in-game credits.

The 2004 cluster layout follows the [US owner's manual](https://assets.sia.toyota.com/publications/en/om-s/OM48478U/pdf/OM48478U.pdf#page=16) and a [used instrument cluster](https://i.ebayimg.com/images/g/0AAAAeSwMvhpaQbT/s-l1200.webp). The original drawings in `gauges.js` are native to the inclined dial planes. Fuel is above coolant, with a separate pointer, pivot and cap for each. Speed and RPM use the same functions for drawing ticks and rotating acrylic hands. The radio is the game's fictional Rotary FM station.

The car has its own cached sun-depth pass. Nighttime lights sample the street light field, emergency strobes and backlit controls. `mirrors.js` sets a separate position, lens and refresh queue for each mirror. `glass.js` draws the two door windows and windshield over the resolved desktop image, testing depth against the driver's view and refracting local highlights through the glass. No additional city render is needed for raindrops.

## Verification

Run `node tools/cockpit/driver.test.js`, `node tools/weather.test.js` and `node tools/vehicleLights.test.js`. The pointer tests measure actual decoded needle tips. A fresh pack requires the original private model workspace with its scene tools installed. From the game directory use `node tools/cockpit/pack.js /path/to/Clean.glb`. Check the name and bounds of each moving part before re-exporting from a changed master.

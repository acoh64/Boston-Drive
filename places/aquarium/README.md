# New England Aquarium

Choose **Waterfront → New England Aquarium** in Places or use `#enter=aquarium`.
For the street approach, drive to Old Atlantic Avenue and walk east across the
brick plaza on Central Wharf. Pass the box office and the outdoor harbor seals
on the left. Press **E** at the glass doors.

Inside, cross the bridge over the penguins and turn right at the tank.
The two turns of the ramp take you to the glass rail under the blue dome.
Pick a stop to walk there. On long walks **J** skips to the destination.
Move with **WASD** to interrupt a walk or explore at your own pace.

| Key | Stop | Direct link |
|---|---|---|
| 1 | Reef photo safari | `#enter=aquarium/photo` |
| 2 | African penguins | `#enter=aquarium/penguins` |
| 3 | Tank overlook | `#enter=aquarium/top` |
| 4 | Moon jellies | `#enter=aquarium/jellies` |

## Reef photo safari

Drag or hold the arrow keys or **WASD** to aim the virtual underwater camera.
Pan all the way around the reef to follow an animal. The direction cue points
to an animal you still need. Use the wheel or **+** and **−** to zoom. When
the center brackets turn green, press **Space**, **Enter** or **Take photo**.

Find Myrtle the green sea turtle, a nurse shark and a cownose ray. Each animal
scores once, up to 100 points for a centered shot. There is no timer or film
limit. Three different animals earn the Places completion stamp. **Save photos**
downloads a sheet with the three game frames. **R** starts a fresh collection.
This activity uses the in-game view and keeps its captures in memory until
you leave or restart. It never accesses the device camera.

At the other three stops, the arrows switch among three viewing positions.
**Esc** returns you to the same spot on the ramp or in the gallery.

## Design and references

This desktop interpretation focuses on the main atrium. Two original exterior
meshes use the existing city's Boston building survey and terrain. The landings,
wings, ramps, seals, visitor positions, animal paths and scale of the coral are
approximations for play. The lobby connects directly to the penguin gallery.
The jelly display was brought down from the second level and the distant wall
exhibits serve as scenery. The photo camera is a game feature. The original
art and procedural meshes include no photographs, recordings or logo files.

- The [visitor map](https://www.neaq.org/wp-content/uploads/2023/05/Map-web.pdf)
  and [Giant Ocean Tank guide](https://www.neaq.org/exhibit/giant-ocean-tank/)
  informed the placement of the habitats and the size of the tank. The cylinder
  is 40 feet across with about 23 feet of water.
- [CambridgeSeven's renovation photographs](https://www.cambridgeseven.com/project/new-england-aquarium-giant-ocean-tank/),
  the [Architizer project gallery](https://architizer.com/projects/new-england-aquarium-giant-ocean-tank/),
  [Available Light's lighting project](https://www.availablelight.com/work/giant-ocean-tank-new-england-aquarium)
  and [Architect's lighting study](https://www.architectmagazine.com/technology/lighting/deep-dive-at-two-aquariums-by-cambridge-seven-associates_o/)
  informed the concrete spiral, windows, top glass guard, dome and pool lighting.
- The [Aquarium plaza photograph](https://www.neaq.org/visit/tickets/),
  [Schwartz/Silver's design notes](https://www.schwartzsilver.com/projects/new-england-aquarium),
  [Zahner's steelwork](https://azahner.com/projects/new-england-aquarium/)
  and [seal habitat guide](https://www.neaq.org/exhibit/atlantic-harbor-seals/)
  informed the front plaza, tilted glass and metal canopy.
- The photo subjects draw on the Aquarium's profiles of
  [Myrtle](https://www.neaq.org/spotlight-myrtle-the-green-sea-turtle/),
  [nurse sharks](https://www.neaq.org/fun-facts-about-nurse-sharks/) and
  [cownose rays](https://www.neaq.org/animal/cownose-ray/). The Aquarium's
  [nurse shark announcement](https://www.neaq.org/about-us/press-room/press-releases/nurse-shark-joins-animal-population-at-new-england-aquarium/)
  and [fish family guide](https://dev.neaq.org/wp-content/uploads/2016/08/Learn_HomeSchool_Activities_GOT-Fishes-Guide.pdf)
  informed the species mix and silhouettes.
  [Georgia Aquarium's cownose ray profile](https://www.georgiaaquarium.org/animal/cownose-ray/)
  informed the ray's two-lobed snout and mouth.
- Exhibit facts come from the Aquarium's
  [African penguin](https://www.neaq.org/animal/african-penguin/),
  [penguin colony](https://www.neaq.org/exhibit/penguin-exhibit/) and
  [sea jelly](https://www.neaq.org/exhibit/sea-jellies-exhibit/) pages,
  [San Diego Zoo's penguin care notes](https://adminzoonooz.sandiegozoo.org/story-hub/zoonooz/penguin-care)
  and [Monterey Bay Aquarium's moon jelly profile](https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/moon-jelly).

Run `node places/aquarium/aquarium.test.js` from the project root to check
the plaza approach, atrium clearance, interrupted routes, continuous ramp, exhibit loads,
camera projection, hidden targets, keyboard shots, completion and restart.

## Window glass and rooms

Desktop uses a 43 by 4 visibility test on street walls and display fronts. Short returns can share a view. The two faces covering the most pixels share the capture budget, with at most one updated per frame. Each 704 by 408 HDR view crops to the reflected portion of the frustum. Its clip plane excludes the sash. The shader uses depth to project buildings, trees and moving vehicles into the glass between updates. It fades to the simpler reflection for other surfaces and long views. This approximates secondary reflections and works best on a flush wall.

The capture excludes recursive views, shadow refreshes and changes to streamed city cells. Switching off enhanced rendering releases its targets. Existing transparent glass still shows the actual game rooms behind it, including the interactive interiors. Clear rectangular upper windows and the street-level survey material trace a ray through fictional furnished rooms with walls, furnishings, lights, blinds, curtains and occasional plants on the sill. The 16 layouts use original procedural artwork. Arches and small irregular glazing retain their original treatment. No photographed private rooms are used.

To compare, press N at these free-look locations.

* `#429,-611,-1.2,-1.933,.32,54` for the residential street walls.
* `#-2276,-1202,-1.2,-1.073,.304,53` for the Cambridge mesh.
* `#-2365,-1278,-1.2,-.811,.057,51` for florist display reflections.
* `#380,-449,-1.2,1.89,.023,69` for the glass frontages on Charles.
* `#-617,585,-1.2,-2.855,.014,53` for Boylston.

Run `node tools/glazing/views.test.js` to check projection, clipping, update cost and the restoration of scene state. The `?stats=1` overlay includes these draws.

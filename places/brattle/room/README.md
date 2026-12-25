# Upstairs at Brattle

The shop uses the street model’s door, sill, glass and upper window spacing at 9 West Street. Step in, browse the new arrivals, follow the long aisles toward the rear, then climb the broad marble stair. At the landing, turn right for the smaller staircase by the circus books. The three indoor activities also walk to the corresponding tables automatically.

## Photo and layout references

* [Brattle Book Shop](https://www.brattlebookshop.com/) describes two general floors, the Rare Book Room above them and the separate outdoor sale lot.
* [Elizabeth Barnitt’s photo tour](https://elizabethbarnitt.blogspot.com/2016/02/chapter-one-bostons-brattle-book-shop.html) shows metal cases with projecting category cards, rectangular ceiling lights, gray checkerboard floors, prints in the stairwell, dark iron spindles, a wooden handrail and gilt bindings upstairs.
* [Emily Sullivan’s walk for The Tufts Daily](https://www.tuftsdaily.com/article/2026/04/boston-bookcrawl-brattle-book-shop) informed the vintage paperbacks left of the entrance, the piled table to the right, fiction and local history further in, and the small upper flight near the circus shelves.
* [Chickie Little’s field trip](https://chickielittle.com/2024/04/26/friday-field-trip-searching-for-treasure-at-brattle-book-shop/) helped place the long aisles, leather volumes and postcard boxes.

This is a playable interpretation. Exact stairs, case locations, lighting and the display furniture are estimates fitted to the building and the game’s walking clearance. The desk map uses the game’s streets, shoreline and parks in the style of an older print. It is a map of the playable city as it stands. Press **M** at the map table to unfold a large copy with the stories pinned where they take place. The book jackets, stair prints, bookseller and the stories open to the player were made for the game. The six indoor jackets use the same paintings as the playable books. All room art is drawn locally.

## Checks

Run `node places/brattle/room/plan.test.js` and `node places/brattle/room/room.test.js` from the Boston Drive root. One test checks 812 routes including turning around from each stair. The other tests real walk segments, apron and mesh bounds, the exterior party wall against the staircase gallery, upper-floor visibility from the yard, and disposal of the title and shadow atlases.

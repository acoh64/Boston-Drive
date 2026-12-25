# Brattle Book Shop on West Street

The front, the lot and all three rooms meet in the same local coordinate system.
In this directory positive Z points out to the curb. The doorway sits 1.56 m
to the left of the shop center. Its aluminum frame and glass rotate together
through 1.53 radians. The opening, the lamp and both displays stay put.

The two rows of four upper windows are open through the masonry. The backdrop
is one removable mesh of books, shades and ceiling lights. The visit controller
replaces it with the three occupied floors as the player approaches. The right
party wall follows the sale lot's taper, with the downpipe clear of its mural.

## Visual references

- The [shop's own street view](https://www.brattlebookshop.com/) informed the position
  of the glass door, book displays, pencil ferrule and lettering. The hours
  card is scenery. The game lets people explore at any time.
- The [shop's photo gallery](https://www.brattlebookshop.com/photos), especially
  Mark Stern's views of the projecting book, and [Elizabeth Barnitt's West
  Street photographs](https://elizabethbarnitt.blogspot.com/2016/02/chapter-one-bostons-brattle-book-shop.html)
  informed the gold-on-red boards, sash and exposed brick beside the yard.
- The [Boston Preservation Alliance](https://www.bostonpreservation.org/standard-page/bostons-legacy-businesses-shops-and-services)
  shows the paperback and photography window themes. The painted covers,
  skyline prints, period camera and shelf arrangements are original,
  illustrative displays. No photographic assets ship with the model.
- The [Boston Landmarks Commission report on 13–15 West Street](https://documents.boston.gov/images_documents/13-15_West_Street_Study_Report_tcm3-31148.pdf#page=6)
  identifies the adjoining row house and describes its three upper bays,
  shutters, brickwork, door recesses and historic marker. The model fits
  these to the remaining width of the game's shared footprint. Dimensions,
  roof equipment and finishes are approximate. The sign uses the street
  address because the tenant has changed since the survey.

## Verification

Run `node places/brattle/front/front.test.js` from the repository root. The checks
cover the window openings, sale wall, roof, door swing, clear path, hydrant,
shader uniforms, geometry and single-sheet graphics budget.

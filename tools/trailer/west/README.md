# Visit Brattle Book Shop

The player starts the local game at the outdoor carts. It also offers a ride from Harvard, a daytime car or walking start, three browsing tables and the sale lot at night. The separate 30-second tour is silent. All eleven views come from the in-game camera. See the shop’s [frontage](../../../places/brattle/front/README.md), [outdoor lot](../../../places/brattle/lot/README.md) and [interior](../../../places/brattle/room/README.md) notes.

## Rebuild locally

Start from the Boston Drive build 15.063 checkout on the production Mac. Use a fresh output folder beside the local Trailer folder. The [existing Signals VI masters and review files](../README.md) are needed for the combined page. Run the capture with Chrome and FFmpeg installed. Allow about 7 GB for temporary frames.

```sh
folder="../previews/Boston Drive/West Street"
work="$(mktemp -d ../boston_work/west-XXXXXXXX)"
npm run build
npm run offline -- "$folder"
node tools/trailer/shoot.mjs "$work" film street windows
node tools/trailer/west/encode.mjs "$work" "$folder/West Street.mp4"
python3 tools/trailer/watch/build.py "$folder"
python3 tools/trailer/watch/brattle.py "$folder"
python3 tools/trailer/watch/build.py "$folder"
node tools/trailer/west/check.mjs "$folder"
node tools/trailer/watch/check.mjs "$folder"
```

The encoder refuses to overwrite an existing MP4. For camera framing only, replace `film` with `proof` and use a fresh capture path. Proofs sample the head, middle and tail of each shot.

The first watch build gives the shop a return link. The second adds a link to the new tour from **Play and watch.html**. The tour, trailer and camera tools all live outside the game’s files. The ZIP still contains the fully playable shop, collection and city map.

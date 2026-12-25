# Full desktop copy

Run `npm run build` and `npm run offline` on a machine with the project
dependencies, Node 22 and Python 3.10 or newer. To choose the output folder,
run `npm run offline -- "/path/to/a/local/folder"`. By default the build
uses `offline/`, which Git ignores. The packer rejects paths under `dist/`.

Extract **Boston Drive - Desktop.zip**, open **Start here.html** and pick
a shortcut. The game and the garage can also open directly. Keep the two
pages in the same folder. A current browser with WebGL 2 and keyboard
controls works best. The full city uses considerable memory during startup.

The Drives and On foot tabs each embed six desktop screenshots from the routes in
`start.js`. The small JPEGs are stored in `scenes/` and used only in the
launcher. Neither the game nor the public site requests them. Select
Ride the T, then Green Line Operator to take a shift at Science Park.
The launcher also embeds the game’s illustrated cards, fonts and shortcuts.
The packer embeds local resources, inlines the same JavaScript and CSS,
and adapts the return trip between the garage and the drive for local URLs.
Disabling session storage still permits a round trip. Save records remain
subject to browser storage permissions. Share links and external credits
may require internet access. Shared links lead to the public build, which
can differ from a local preview.

`check.cjs` compares extracted assets, font, license and image data with
the distribution files, exercises the local resource reader and simulates
a drive–garage round trip. The packer reopens and compares each ZIP entry
before replacing an older archive. Only the five explicitly named files
go into the ZIP. Other files in that folder, including source backups,
are left alone. No publishing step runs here.

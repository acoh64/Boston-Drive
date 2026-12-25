# Play a saved version

The public history begins with the first community release. Run `npm run history` inside a Git clone, then open [Saved versions](http://127.0.0.1:8095/). Stop the server with Control+C. Use `npm run history -- 8096` to select another port.

The server reads the checked-in game files directly from each Git commit. The working tree stays on your current branch. Your browser may share preferences and high scores across versions on the same port.

## Add a local checkpoint

Commit a tested build, then create a local annotated tag. For example, run the following in your own clone.

```sh
git tag -a drive-16-my-block -m "First pass on my block"
npm run history
```

Refresh the index to see new tags. It accepts names like `drive-16-my-block` and also lists pull requests squash-merged into the local copy of main. Clones with a shallow history will show fewer entries.

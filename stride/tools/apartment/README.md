# Apartment 25 development

The publishable page is in `stride/apartment/`. It uses relative links to the parent Stride G1 meshes, fonts and notices. Run the static server in `stride/` and open `/apartment/`. See the [methods and license notes](../../apartment/README.md) for the scene assumptions.

## Change the page

The app has no runtime services. From `stride/tools/apartment/` with Node 24, run

    npm ci
    npm run build
    npm test

The bundle in `../../apartment/app.js` is committed with changes to the JS sources. The deploy workflow serves the checked-in page. HTML and CSS live alongside the bundle. `src/path.mjs` implements the disc clearance model, `src/room.mjs` builds the illustration, `src/view.mjs` renders both views and `src/app.mjs` handles controls. The tests sample the returned segments against the same obstacle model for 220 preset walks. The reference table `kitchen-window.csv` records the original shift sweep at 1 cm steps.

## Rebuild assets only when needed

- `node gait.mjs` samples the existing Stride walker and writes relative joint poses into `../../apartment/assets/gait.json`. No inference API is needed.
- With NumPy and plyfile available, run `python3 bake.py` here. It downloads two files from Apple's ARKitScenes dataset to the ignored cache directory, verifies SHA-256 hashes and regenerates the cropped point samples and the transformed object boxes. Keep the original Apple notice and acknowledgements with the page. Never stage the cache.

Check a 42 cm route to the window with shifts of 0, +9 and +22 cm. The expected width limits are 48, 39 and 53 cm. Check that switching to Scan restores the surveyed table, the tape works in both views, and switching back restores the chosen model layout. Test the in-page and phone navigation in both directions.

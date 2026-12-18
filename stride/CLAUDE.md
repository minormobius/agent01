# Stride · stride.mino.mobi

A phone-friendly gait lab for a simulated Unitree G1. Change the gait clock, commands and friction, push the pelvis, replay either row of the timing survey and export the trajectory. The controller and physics run in the browser. No data store, remote inference or robot link.

## Deploy

Static assets from this directory, no build. The owning branch is `claude/stride-g1` in deploy-registry.json. A push touching stride/ runs deploy-stride.yml. Keep the plain route and the route-dns step together. Never attach a custom domain. The job checks a real trial before it deploys and verifies the live host after upload.

## Maintain

- Read README.md for the provenance, assumptions and methods. Retain licenses/ with the vendor and model files.
- walker.mjs contains the G1-specific observation order, LSTM, controls, contact model and metrics. Run `node experiment.mjs` to check known outcomes. Run `node experiment.mjs --sweep > /tmp/stride-check.csv` and compare to timing.csv after changes. Keep the interactive controls, chart, baseline outcomes and README in sync.
- main.mjs owns the interactive trial and CSV export. studio.mjs renders the simulation with Three.js. Rendering and wall-clock rate must never change the physics timestep.
- The JS and WASM under vendor/ are a matched pair. The WASM must be served with application/wasm and the modules with a JavaScript MIME type. No cross-origin isolation required. Keep the site usable at a subpath with relative URLs.
- For local development, serve this directory over HTTP. Check the Ice preset, both central chart squares, pause, orbit, test reruns and CSV on a narrow viewport. Keep local build inputs under tools/source and tools/rebuilt out of git and production.

## Apartment 25

The static /apartment/ subpage shares Stride's G1 meshes and fonts. Its local planner uses a moving disc on an occupancy grid. The walk is a recorded G1 gait. Source for the bundled apartment/app.js, rebuild instructions and route tests live in tools/apartment/ and are excluded from served assets. Keep ARKitScenes attribution and license notices with the page. Only the cropped derived point samples and room annotations ship.

## Workbench

The /bench/ subpage uses a fixed-base 31-axis model. Keep its own Unitree notice and the shared vendor licenses. See bench/README.md for assumptions and tools/bench/README.md for the build. Run node tools/bench/validate.mjs when changing the physical model or controls. The two lab models use different joint order and different controllers.

# Rebuilding Workbench

The deployed files live in stride/bench. Serve stride/ over HTTP and load /bench/. The shipped sim.mjs is shared by the app and the regression tests. The UI imports that module and the same MuJoCo JS/WASM pair as the gait lab. The static deploy has no build step.

From stride/tools/bench with Node 24 run

    npm ci
    npm run build
    npm test

The suite checks the mesh buffer bounds, servo limits, centered, missed, stiffer and shallower strokes, block motion, repeatability, all joint commands and a taught sequence. After UI changes check the handheld viewport, moving both hands, a replay, CSV/JSON downloads, camera switching, and the link back to the gait lab. Commit the regenerated bench/app.js with changes to app.mjs or studio.mjs.

To regenerate the model only, in a Python 3.12 virtual environment run

    python -m pip install numpy==2.5.5 trimesh==5.2.5 scipy==1.18.1 fast-simplification==0.2.0
    python fetch.py
    python prepare.py
    npm test

fetch.py uses an immutable unitree_ros revision and writes the original BSD notice to bench/unitree.txt. Clear the ignored cache before changing revisions. The preparation script strips the example ground plane, base joint and legs, reduces meshes, inserts the fixture and servos, and orders actuators by joint. Body and joint order matters to the simulator. See the public [method notes](../../bench/README.md).

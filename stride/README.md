# Stride · a G1 gait laboratory

This is a browser simulation of Unitree's reduced G1 model. It has a floating pelvis, twelve powered leg joints and a fixed upper body. It has no connection to a real robot. A twin of one particular machine would need calibration and validation against that machine.

[Apartment 25](./apartment/) adds a floor clearance experiment in an ARKitScenes room. [Methods and licenses](./apartment/README.md)

[Workbench](./bench/) adds a fixed pelvis, two articulated arms, finger control, contact trials and pose replay. [Methods and licenses](./bench/README.md)

## Start locally

Unzip the folder. In a terminal in the Stride directory, run the following with Python 3.

    python3 launch.py

On Windows, use `py launch.py`. The launcher serves just this folder on loopback and opens your browser. Control-C stops it. A current browser with WebGL 2 and WebAssembly is required. A separate GPU, Python packages, Node and accounts are unnecessary for the interactive lab. The browser runs the physics, controller and display. It makes no calls to a model provider. All runtime assets are bundled.

For a phone, open the site in a browser from a static HTTP(S) host. Opening index.html as a file in a file viewer will fail. Serve the directory with relative paths intact, including the binary files. Use text/javascript for .mjs and application/wasm for .wasm. The Python launcher is local to the machine running it. Nothing here configures remote access.

## A first puzzle

Scroll to **When does it fall?** Tap the two squares at 2.00 s, then try the pair three columns to the left at 1.88 s. The chart records a past sweep. Tapping runs a fresh simulation from the matching initial state. Each square's color reports whether the pelvis remained above the cutoff through ten simulated seconds.

| Gait clock | Push at 1.88 s | Push at 2.00 s | Stayed up across the grid |
|---|---|---|---|
| 0.80 s | Upright | Fell at 3.284 s | 8 of 21 |
| 0.82 s | Fell at 3.854 s | Upright | 15 of 21 |

Both clock periods passed a ten-second **no-push** trial at the same low grip. At the default grip of 1.00, the 0.80 s controller passed the 2.00 s push test. The grid uses a command of 0.55 m/s, zero yaw and a sliding friction coefficient of 0.16 for the floor and foot spheres. “Ice” is a preset name. This coefficient has no calibration to real ice.

**What changed?** The policy receives a sine and cosine gait clock. Changing its period changes the whole trajectory leading up to the push, including the clock phase at impact. Actual foot contacts can also shift relative to the clock. At 1.88 s and 2.00 s, all four illustrated runs show left-only contact in the preceding 20 ms. A left/right label alone misses the difference.

**A next experiment.** Try scheduling a push a fixed time after the measured left foot touches down. Compare that with matching the input clock phase. Hold out a few friction settings before choosing a preferred period. Does the ranking persist? Score forward progress and sideways drift alongside falls.

## Interact

On a phone the viewer stays pinned. **Drive** steers horizontally (positive yaw turns left) and increases speed upwards. **Gait** increases the period to the right and friction upwards. Tap or drag to set both values. The marker stays where you leave it. Scroll beside the pad or use **Data** for measurements, CSV and precise sliders, and **Tests** for balance trials and the replay chart. Switch between pads without resetting the walk.

- Drag to orbit, pinch or scroll to zoom. Side and Top reset the camera. The floor grid has one-metre major lines.
- Presets reset the body and memory. Move the first four sliders to change commands and grip mid-walk. Side push applies a single disturbance. The quarter-speed button changes playback only. Space pauses, R resets and P pushes when keyboard focus is outside a control.
- Run test resets and locks the parameters. Push time selects the onset of the disturbance. Restore returns to the initial settings.
- The download button saves the current run, including commands and force, at 50 Hz for up to 120 seconds. Save before resetting. A terminal sample can be shorter than 20 ms. The chart's separate Trial data link includes the 42 grid cases and three controls.

## Methods and limits

MuJoCo steps at 500 Hz. A JavaScript implementation of the Unitree recurrent policy takes 47 observations at 50 Hz, updates a 64-cell LSTM and produces 12 position offsets through a 32-unit ELU layer. Joint PD feedback operates every physics step. The policy observes body angular velocity, gravity direction, commands, leg state, previous actions and gait phase. It has no camera or direct friction input. The command default here is 0.55 m/s. The upstream example uses 0.50 m/s. The upstream clock is fixed at 0.80 s. Here it is adjustable and integrates continuously when changed live.

A test starts from the supplied pose with cleared simulation state and restored controller memory. At the selected time the pelvis gets 150 N for 60 physics steps (120 ms, 18 N·s). The direction is the horizontal projection of its local positive Y axis, normalized and held at onset. A pelvis height below 0.33 m ends the trial. This is a convenient proxy for a fall. A pass need not imply a desirable walk. Real motor heating, delays, battery performance, upper-body actuation and sensor errors have no dedicated models here.

The example was selected after exploring settings for an interesting failure. The sweep samples 1.60 to 2.40 s inclusive at 40 ms intervals from a common starting pose. The 21 points include both ends of the interval. They are deterministic cases, not independent draws or a probability of physical success. The reference grid was run in Node 24.22.3. Different math libraries, compilers or solvers can change outcomes near contact transitions. No full trajectory equivalence to native PyTorch or a physical G1 is claimed.

- **Travel** sums horizontal pelvis path length including sway. The exported x and y coordinates show displacement. **Speed** smooths horizontal path speed with factor 0.01 per 2 ms step.
- **Work** estimates the time integral of absolute actuator force times joint speed, summed across joints. This is a mechanical proxy. It cannot predict battery life.
- **Contact** records whether any of a foot's four 5 mm radius spheres reached the floor in the sample interval, using a 1 micrometre tolerance. It does not measure ground reaction force. Footprint markers suppress repeated strikes within 180 ms.
- **Time** is simulation time. If rendering falls behind, playback slows. The physics timestep stays fixed.

## Run the batch experiment

With a recent Node release, from this folder run the following. No npm install is needed.

    node experiment.mjs
    node experiment.mjs --sweep > my-run.csv

The first command checks repeatability, push duration, actuator model timing and selected outcomes. The second adds the sweep. Compare my-run.csv with timing.csv. The latter is the static data source for the on-screen chart. Keep the old file to compare changes. A deliberate change to the dynamics may require updating the reference assertions.

## Sources and rebuild notes

- [Unitree RL Gym at revision 276801e](https://github.com/unitreerobotics/unitree_rl_gym/tree/276801e46c5d433564f24658bac64f254b7d2d4b), BSD 3-Clause. [G1 model, scene and mesh files](https://github.com/unitreerobotics/unitree_rl_gym/tree/276801e46c5d433564f24658bac64f254b7d2d4b/resources/robots/g1_description), [motion.pt policy](https://github.com/unitreerobotics/unitree_rl_gym/blob/276801e46c5d433564f24658bac64f254b7d2d4b/deploy/pre_train/g1/motion.pt), [controller conventions](https://github.com/unitreerobotics/unitree_rl_gym/blob/276801e46c5d433564f24658bac64f254b7d2d4b/deploy/deploy_mujoco/deploy_mujoco.py), [gains and scaling](https://github.com/unitreerobotics/unitree_rl_gym/blob/276801e46c5d433564f24658bac64f254b7d2d4b/deploy/deploy_mujoco/configs/g1.yaml).
- [MuJoCo WebAssembly package 3.6.1](https://www.npmjs.com/package/@mujoco/mujoco/v/3.6.1), Apache 2.0. The bundled engine reports 3.7.0 through mj_versionString(). vendor/ contains the single-threaded JS and WASM distribution. [Physics reference](https://mujoco.readthedocs.io/en/stable/computation/index.html).
- [Three.js 0.180.0](https://www.npmjs.com/package/three/v/0.180.0), MIT. tools/three-entry.mjs was bundled as ESM with esbuild 0.25.12 using --bundle --minify --format=esm. Space Grotesk variable 5.3.1 and IBM Plex Mono 5.3.2 are Fontsource Latin WOFF2 builds, OFL. See licenses/ for notices.

The optional toolchain below rebuilds the four files in assets/ into tools/rebuilt/ for comparison. It needs network access for packages and original sources. Use a Python 3.12 virtual environment.

    cd tools
    python3 -m pip install -r requirements.txt
    python3 download.py
    python3 prepare.py

The downloader checks Git blob IDs for the original files. The preparation script reads the ten float tensor buffers directly from the pinned policy archive. It moves visual meshes out of MJCF, decimates them for display, supplies convex hull vertices for collision meshes, adds a flat plane and turns off threaded model compilation. The display uses custom materials and tracks body transforms. The original leg joint and mass definitions are retained.

## Where to experiment next

- **walker.mjs** owns observation order, controller, contacts, forces and numerical outputs. **experiment.mjs** runs without a renderer. Use it to try timing perturbations or change the score.
- **studio.mjs** owns drawing. **main.mjs** owns the simulation clock, presets, chart and CSV export. Keep any new obstacles in the physics model as well as the renderer.
- A second robot needs an appropriate controller, action and observation mapping, inertias, joint limits, contact geometry and a model-specific failure criterion. Share the experiment definition across robots. Check that a given disturbance is comparable in relation to each robot's mass and stride.

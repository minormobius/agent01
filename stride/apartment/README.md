# Stride / Apartment 25

This interactive sketch uses ARKitScenes Validation scan 41069025 of visit 381658. The name Apartment 25 is shorthand for the scan. No street address is identified. The scene covers the kitchen and living area. The survey did not capture a complete apartment.

## Try it

Drag to orbit, pinch or scroll to zoom, and use two fingers to pan. Choose the top view for floor planning. The crosshair button resets the camera. In Ride, drag to look around. Walk animates the route and the scrubber moves to any point. Reset restores the original layout.

At 42 cm travel width and Kitchen to Window, move the coffee table from zero to 9 cm toward the chairs and then to 22 cm. The wider path changes sides. The planner tests only the final layout, never the act of moving the table.

Tap the floor to change the destination or choose two locations from the menus. Tap Measure, then select two surfaces. The pins persist in room coordinates across Model and Scan. Pinch in before marking fine features. Vertical reports the absolute difference in height. To see a scan section, choose Route and Scan, then adjust the slice height. A slice cuts the display only.

## Geometry and sources

- [Baruch et al., ARKitScenes (NeurIPS, 2021)](https://machinelearning.apple.com/research/arkitscenes). [Dataset and terms](https://github.com/apple-aiml-research/ARKitScenes). The scene is adapted from the provided colored 3D mesh and oriented boxes. [Apple license](licenses/ARKitScenes.txt) · [Acknowledgements](licenses/ACKNOWLEDGEMENTS.txt). © 2021 Apple Inc.
- The asset base is https://docs-assets.developer.apple.com/ml-research/datasets/arkitscenes/v1/raw/Validation/41069025/ . The two inputs are 41069025_3dod_mesh.ply and 41069025_3dod_annotation.json.
- The XY axes are aligned with the first cabinet annotation. A rigid transform puts the floor near zero. Coordinates are in metres. Retain samples with x between −0.08 and 6.9, y between −0.10 and 3.4, z between −0.10 and 2.205. Keep a single mesh vertex per occupied 14 mm cell. The compressed file contains 509,296 points with signed 16-bit millimetre XYZ values and 8-bit RGB. A 1 mm storage step says nothing about physical accuracy. Gaps, misregistration and rough outlines are genuine limitations.
- The detailed model is hand-authored using those measurements. The wall edges and entrance are estimates. The illustration infers furniture details, materials, lighting, and decorations. Its front wall is cut away in the default view. The two views share a coordinate frame. Switching to Scan restores the original table pose.
- [Unitree G1](https://github.com/unitreerobotics/unitree_rl_gym/tree/276801e46c5d433564f24658bac64f254b7d2d4b) adapted via [Stride](https://github.com/minormobius/agent01/tree/3808a4e7fbf23e14f5e5a6b1148b8637bdf0b5cf/stride). [BSD license](../licenses/unitree.txt). One approximately steady 0.8 s leg cycle was sampled at 50 Hz from the reduced G1 walking controller in MuJoCo and recentred around the pelvis. The viewer interpolates the poses. Ride follows the path with a simulated camera 1.215 m above floor level.
- [Three.js](../licenses/three.txt) 0.180.0, [fflate](licenses/fflate.txt) 0.8.2, [Space Grotesk](../licenses/spacegrotesk.txt), [IBM Plex Mono](../licenses/plex.txt). All app assets are local. This viewer sends no camera data or telemetry.

## What counts as clear

The planner represents the traveler as an upright cylinder with an adjustable diameter. The obstacle set contains the XY rectangles of annotated boxes that begin below 1.35 m, plus approximations for the lamp, bin and entry partitions. The main floor is bounded by a 6.76 × 3.26 m rectangle. Obstacles include the full table body footprints, so legs and overhangs are treated conservatively. There is no scan point collision detection. Unannotated props and protrusions may be missing.

For each 2 cm grid point we compute distance to the nearest oriented obstacle rectangle or room edge. A breadth-first search tests connectivity on four-neighbor cells. Binary search over integer centimetres finds the widest feasible diameter with a 10 mm radial grid reserve. We skip intermediate nodes if a straight segment passes a check at intervals no larger than 1 cm with 5 mm radial reserve. These reserves bound interpolation between samples for this idealized distance field. The width limit is conservative for this grid. It is not a physical tolerance. Distance is the length of the chosen simplified path. It need not be the shortest possible route.

We do not simulate balance, locomotion control, sensing, arm sweep, payload, doors or collision response here. An animated body can exceed the selected disc. Blocked means that the search found no path for that width under these assumptions. Orange shows the narrower path where available. All outcomes are for exploration, never clearance certification.

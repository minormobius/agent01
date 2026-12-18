# Stride / Workbench

[Open Workbench](https://stride.mino.mobi/bench/) · [Gait lab](https://stride.mino.mobi/) · [Apartment 25](https://stride.mino.mobi/apartment/)

## First experiments

- Select Right and Press plunger. Try the Hand camera at quarter speed. Look at peak travel after the cap springs back.
- In Trials, try +45 mm, then return to zero offset and raise the spring rate. Each run begins from the same pose. The five most recent completed presses appear in order with the newest first. Each row gives offset, depth, spring rate and peak travel.
- Select Left and Sweep block. The command moves the arm. MuJoCo determines whether the block moves.
- To drive manually, use the pad and Height in Reach. Keyboard arrows give 1 mm steps on the pad, or 10 mm with Shift. The small cross is the desired position and the dot is the measured position. Target height is relative to the tabletop.
- In Joints, choose an arm, wrist, fingers or waist. The angle pair gives command and measured position in degrees. Bars show absolute actuator torque divided by its configured limit.
- Tap the bookmark to store a pose. Teach replays the recorded joint targets from the reset state with smooth interpolation. Select a pose to drive toward it from the current state. The arrow moves it up one place. Up to 32 poses are stored locally per browser when storage is available. They can be exported as simulation-only JSON in radians. No account, camera, inference service, telemetry or robot connection is used.

## Method

The source is Unitree's [G1 29-DOF body with two seven-axis hands](https://github.com/unitreerobotics/unitree_ros/blob/42af0795621533717003885bdcbe1c88266a1ce4/robots/g1_description/g1_29dof_with_hand_rev_1_0.xml). We removed the legs, free base and example environment. The pelvis is fixed at the world origin. There are three waist joints, a seven-axis arm on each side, and seven finger joints per hand. We keep the supplied joint axes, inertias, ranges and torque limits. The original meshes have been simplified for display and approximated by convex hulls for mesh contacts. A decorative visor fills the open head bay. No sensor model is implied.

MuJoCo advances by 2 ms using implicitfast integration. Each robot joint has a position servo with ideal gravity compensation, added armature, damping and a 2.5 rad/s target rate limit. These gains, friction and contact settings are illustrative. Simulated time can lag wall time on slower devices. The experiment stops and pauses after a preset. Resume to continue or change a manual control to take over. A block that falls off the table ends the test.

The reach controller uses damped least-squares inverse kinematics of the seven selected arm joints on a separate kinematic copy. A reference point lies 47 mm along the distal middle finger. Position is the only task constraint. The wrist can rotate freely and other parts of the hand can make contact first. Orientation, avoidance, slip detection and active grip control are unsolved here. The two physical hands, fixture and block remain in contact dynamics throughout. The preset press and sweep specify paths in open loop with no contact feedback.

The bench top is 45 mm below the pelvis. The dry fixture has a 50 mm diameter cap, a 45 g gravity-compensated slide, 4.5 N·s/m damping and a 20 mm nominal travel limit. The modeled torso support is ideal and the decorative mounting hardware has no collision geometry. The orange top starts 127 mm above the bench. A commanded depth of 22 mm targets a point 22 mm below the unloaded cap surface. The stop is soft, so computed travel can exceed 20 mm. Spring load is displacement times stiffness, excluding velocity-dependent damping and the stop reaction. The blue block has a mass of 105 g and a side length of 60 mm. The goal circle is a visual marker.

### Reference checks

Using the bundled engine, the default center trial reaches about 20.2 mm. An otherwise identical +45 mm lateral shift gives 0.0 mm. Raising stiffness from 240 to 600 N/m gives about 19.3 mm at center. The left sweep moves the block by about 168 mm at peak. Values describe these approximate models. They are not physical tolerances, hardware instructions or measurements of pipetting performance.

### Export

CSV samples at 50 Hz over the last 20 seconds of simulated time. Time starts at reset. Travel is nonnegative compression in mm. Work integrates the sum of absolute actuator torque times joint velocity across all 31 joints. It omits ideal gravity compensation and electrical losses. Block shift is peak horizontal displacement since reset or manual takeover. Peak joint fraction is the maximum over the 31 motors at that sample. The XYZ columns report reference positions in metres in the pelvis frame with X forward, Y left and Z up. The final three settings describe the press preset. Plot lines show the last four seconds and can clip at the plot scale. Displayed peak values use the simulation timestep.

## Reading and credits

- [Fleischer et al., Energies (2018)](https://doi.org/10.3390/en11102567) compare manual pipettes operated with both arms and electronic pipettes with gripping adapters. See section 2 and the water-transfer tests.
- [Xia et al., The Cartesian Hand (2026 preprint), Figure 7](https://arxiv.org/pdf/2609.25696#page=7) demonstrate the Duke Humanoid V2 handling an adjustable micropipette and a tube with specialized hands and prescribed starting poses. Their end effector differs from the G1's three-fingered hand. The demonstration is evidence of tool use. It does not establish unattended reliability or delivered-volume accuracy.
- [Unitree Robotics](./unitree.txt) · [MuJoCo](../licenses/mujoco.txt) and [dependencies](../licenses/mujoco-dependencies.md) · [Three.js](../licenses/three.txt) · [Space Grotesk](../licenses/spacegrotesk.txt) · [IBM Plex Mono](../licenses/plex.txt).

# Traffic in FLY's 4D city: the plan

Written 2026-12-04. Built so far: deterministic traffic on the road lattice (`js/traffic.js`), the ground for step 2. The goal is to drive traffic through FLY's native 4D city with
OpenGigaflow's driving policy (https://github.com/OpenGigaflow/OpenGigaflow, Apache-2.0), in the browser.

## What the policy is (read from its repo, commit of 2026-12-03)

- One shared policy, PPO in PyTorch. It has an ego encoder, a context encoder, and slot encoders max-pooled over
  70 lane points, 50 boundary points, 20 partners and 4 traffic controls (256 or 128 wide, LayerNorm), followed
  by a 1024-wide 3-layer GELU core and a discrete actor head over (longitudinal, lateral) accelerations.
  The paper gives 3.8M parameters; the shipped checkpoint `final_model.pt` is 30 MB and includes the critic.
- Observations are 2D, in the ego frame (along, across). Vehicles are a kinematic bicycle (wheelbase from
  length, steering at most 0.55 rad). The step is 0.3 s. Maps are `.bin` files converted from OpenDRIVE.
- They state that the CARLA-trained results "don't reflect generalization to … unseen maps".

## Budget (estimated, not measured yet)

A decision is about 13M multiply-adds (26 MFLOP), and a car decides 3.3 times a second, so ~90 MFLOP/s a car.

| where | assumed usable rate | cars at full load | cars leaving room for FLY |
|---|---|---|---|
| CPU, WASM, 4 threads | ~40 GFLOP/s | ~450 | ~200 |
| laptop GPU, WebGPU, batched | ~0.5 TFLOP/s | ~5,000 | ~2,000 |
| phone GPU | 0.1–0.2 TFLOP/s | ~1,500 | ~500 |

Deterministic traffic is far cheaper. IDM on fixed lanes is ~10² operations a car a frame, so 10⁵–5·10⁵ cars in
JS. Trajectories played back in a shader reach ~10⁶. The hybrid: run the policy deterministically (argmax)
offline over the whole city, ship the trajectories, and run live inference only for the cars near you.

## Why our city suits it

In the native 4D city a street is a **sheet**: a plane 10 m thick through the 3D ground. A car on a sheet moves
within that plane, so its driving is genuinely 2D, which is the policy's training world. Paint a CARLA-like road
network onto each sheet (each is ~640 m across inside the city) and the policy drives it in distribution. The
genuinely 4D manoeuvre is only where two sheets cross, along a line: leaving one sheet for another is a fold out
of the plane, like a ramp. That junction, and traffic seen across from another sheet, is the research part.

## Steps

1. **Port** (separable; a helper can own it). OpenGigaflow's C simulator compiled to WebAssembly, the actor
   exported to ONNX for onnxruntime-web (WASM and WebGPU back ends). Deliverables:
   - a **golden test**: one scenario run in their Python and in the browser, with identical actions for N
     steps (argmax). Without it a mismatched observation fails silently, as bad driving;
   - a **benchmark page**: measured cars per frame, CPU and WebGPU, replacing the table above;
   - a small JS API: load a map given as polylines (lanes, boundaries) in a 2D frame, spawn cars, step, read poses.
   - It lives outside `ana/` on its own branch (suggested `packages/gigaflow-web/`), keeping their LICENSE and
     NOTICE. ana vendors the built files into `ana/fly/vendor/gigaflow/` byte-for-byte, with the selftest
     checking the copy, as with `vendor/morph/`.
2. **One sheet** (ana). A road network painted on one street sheet of the native city, cars on it from step 1,
   drawn in FLY's view where the slice cuts the sheet.
3. **Junctions** (ana, research). Sheet-to-sheet transfer at the crossing lines: route planning across sheets,
   the turn out of the plane, and what each car sees of traffic on the crossing sheet.
4. **Fill the city.** Recorded deterministic trajectories for the far traffic, live policy for the near.

## Not decided

- Whether to paint lanes on sheets, or let the sheet be a wide road with boundaries only (out of distribution).
- Whether a 4D-trained policy is worth the compute (their training was 10.5M agent-steps/s on 8 large GPUs).

---
category: mounts-enclosures
tags: [3d-print]
status: complete
kind: part
---

# UniFi Camera Mount

A printed bracket that puts a Ubiquiti UniFi camera where its own wall plate
won't go — vinyl siding, a soffit, or any surface that isn't flat, solid and
plumb.

## What's in this folder

- `models/unifi_camera_mount_v5.stl` — the mount, 80 × 80 × 68 mm: a Ø80 mm
  base flange with two Ø5 mm holes 72 mm apart, and a curved Ø60 mm neck that
  sets the camera face at 59° to the wall. It was converted from the STEP, so
  check it in your slicer before printing.
- `cad/` — the bracket as STEP and Fusion 360 (`.f3d`).

## Hardware

- 3D-printed mount — the camera's **own** supplied bracket screws to its plain
  Ø60 mm face (no holes in the model; drill to suit).
  Don't reproduce Ubiquiti's mounting interface in plastic; a printed copy of a
  ball joint creeps in the sun until the frame is all gutter
- PETG, not PLA. A PLA bracket on a sunlit wall droops slowly over a summer
- M3 brass heat-set inserts, so the camera can come off and go back on more
  than twice
- Stainless M3 hardware — the black grade-10.9 kits weep rust down white siding
- Outdoor-rated / direct-burial Cat cable, and a PoE injector or a PoE switch
  for a G6 Turret. A G3-Micro is WiFi and takes a USB lead instead
- Vinyl siding hooks, or a siding mounting block with a built-in box, depending
  on how permanent the install is

## Related

- [Vinyl Mounting Block](../vinyl-mounting-block/) — the printed pad that turns
  a lap-siding profile into a flat, plumb face to bolt this to
- [Pi Camera Mount](../pi-camera-mount/) — the same problem for a Raspberry Pi
  camera module

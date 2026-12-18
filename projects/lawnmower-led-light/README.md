---
category: workshop-garage
tags: [electronics, 3d-print]
status: active
---

# Lawnmower LED Light

A bare 12 V, 70 W COB LED panel on a riding mower, so the last hour of daylight
stops being the last hour of mowing.

The panel is bonded to eight aluminium heatsinks and held by one printed PETG
bracket, `models/cob_panel_mount_v7.stl`, with its Fusion 360 source and STEP in
`cad/`. No printed part touches the back of the board.

No microcontroller and nothing to flash. It is 12 V DC wiring: fused at the
battery, switched through a 30 A relay so the dash switch never carries the
light current, sealed at every joint with solder-seal butt connectors, and
routed clear of the belts, the muffler and the deck's travel.

**Build guide:** [bruhautomation.com/projects/lawnmower-led-light](https://bruhautomation.com/projects/lawnmower-led-light/)

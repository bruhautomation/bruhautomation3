---
category: home-automation
tags: [esphome, home-assistant, 3d-print]
status: complete
---

# BRUH Playhouse

A printed control panel for a backyard cedar playhouse. Three covered toggles,
a CNC handwheel, a joystick, a knurled encoder and push buttons on an ESP32 run
a pan-tilt fan, a mister, a laser, a light ring and two RGBW strips. Plus a
separate ESPHome fan node.

**Build guide:** [bruhautomation.com/projects/playhouse](https://bruhautomation.com/projects/playhouse/)

## What's in this folder

- `cad/` — Fusion 360 source (`.f3d`) and a STEP export of the panel
- `models/` — STL of the same model
- `esphome/` — two ESPHome configs (panel, fan)

## The model

`bruh_playground_mini_v3` holds two printed parts, the case and its back cover,
plus a 6 mm insert and four blocks that stand in for the switches. Export the
case and the back cover from the `.f3d` or `.step` before slicing.

| Part | Size |
|---|---|
| Case | 197 × 148 mm in plan, 134 mm tall at the switch deck |
| Back cover | 189 × 139 mm |

The case fits a 256 mm bed in one piece.

## Hardware

- ESP32 (`board: esp32dev`, Arduino framework) ×2 — panel and fan
- PCA9685 (0x40): pan servo, tilt servo, laser, fan motor
- MCP23017 (0x20): joystick, push buttons, big toggle, limit switches
- 12-pixel WS2812 ring, SK6812 RGBW strips (50 on the box, 99 on the roof)
- CNC handwheel encoder, EC11 encoder with push, four-way joystick
- Three covered toggles, a bat-handle toggle, 22 mm buttons
- MOSFET modules for the fan motor and the mister
- 5 V supply for servos and pixels — **not** the ESP32's regulator
- PETG, M3 heat-set inserts

## Firmware

`bruh-playhouse-panel.yaml` is the panel as it runs in the playhouse, with the
secrets moved to `!secret`. `bruh-playhouse-fan.yaml` is a separate, simpler
fan: LEDC output on GPIO14 at 1 kHz driving a `fan.speed` platform, plus
`status_led` on GPIO2.

---
category: home-automation
tags: [esphome, home-assistant]
status: active
---

# Sourdough Monitor

A printed lid for a sourdough starter jar with a 3.5in colour touch screen on
it. A VL53L0X laser sensor measures how far the starter has risen since
feeding, an SHT31-D reads the jar's temperature and humidity, and the screen
shows the rise, the fermentation phase (lag, rising, peak, falling) and a chart
of the rise. It runs on a LiPo, with an optional deep-sleep mode, and reports
everything to Home Assistant through ESPHome.

**Build guide:** [bruhautomation.com/projects/sourdough-monitor](https://bruhautomation.com/projects/sourdough-monitor/)

## What's in this folder

- `models/smart_jar_touch_v2.stl` — the three printed parts (lid, screen deck,
  bezel), placed together. Split into objects in the slicer.
- `cad/` — Fusion 360 sources (`.f3d`) and STEP exports. `smart_jar_touch_v2`
  is the current lid; `smart_jar_lid_v3` and `smart_jar_touch_lid_v1` are the
  earlier single-body lid.
- `esphome/bruh-sourdough-monitor.yaml` — the ESPHome config. Set `ha_host` to
  your Home Assistant's IP address. Checked with ESPHome 2026.12.

## Hardware

- ESP32-WROOM board with an integrated 3.5in 320×480 ST7796 panel and XPT2046
  touch controller
- SHT31-D temperature and humidity sensor (I²C, `0x44`) and VL53L0X
  time-of-flight sensor (I²C, `0x29`), on GPIO32 (SDA) and GPIO25 (SCL)
- 3.7 V LiPo on the board's battery socket, read on GPIO34

The rise chart needs a file that Home Assistant writes,
`/config/www/smart_jar_history.csv`. That side is not in this folder; the build
guide describes the format.

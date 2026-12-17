---
category: mounts-enclosures
tags: [3d-print]
status: complete
kind: part
---

# Vinyl Mounting Block

A printed pad that gives a light, a camera or an outlet one flat, plumb face on
vinyl siding. The back is stepped to the siding profile; the front is a plate
drilled to the fixture-screw pattern of a 4 in round box.

200 mm tall × 190 mm wide, 7.3–20 mm thick, Ø55 mm wire bore through the middle.
Drawn for **5 in exposure with a 1/2 in lap** (D5, "double 5"). It does not fit
D4, D4.5, D6 or D7 — measure the wall before printing.

## What's in this folder

- `models/` — `siding_block_v3_block.stl`, the printable block
- `cad/` — Fusion 360 source (`.f3d`), STEP export, and the whole assembly as
  `siding_block_v3_assembly.stl` (block plus the 4 in box, for reference only)
- `preview/` — preview mesh tessellated from the CAD (generated; the site's 3D viewer loads these)

## Reading the model

The Fusion design is an assembly. Besides the block it holds a 4 in round
weatherproof box (Ø101.6 mm barrel, five 3/4 in NPT hubs, two lugs), a
manufacturer's model dropped in to check the screw pattern. `models/` holds the
block alone, split out of the assembly with its bore and six holes intact.
Don't print the assembly STL: the block's clearance holes and the box's tapped
holes share six circles, so a slicer sees one body.

## The back

Three flat ramps at 1 in 10, separated by two 12.7 mm (1/2 in) steps 127.0 mm
(5 in) apart. The steps face upward and tuck under the butt edge of a siding
panel, which is the part's only alignment feature: push it up the wall until
both ledges bite.

## The hole pattern

Six Ø5.2 mm through holes, all centred on the pad:

- 88.9 mm (3-1/2 in) apart vertically
- 88.9 mm (3-1/2 in) apart horizontally
- 69.85 mm (2-3/4 in) apart horizontally

Standard 4 in round / octagon box fixture and cover spacings. The Ø55 mm bore
passes wiring only — it is smaller than the box's Ø96.5 mm mouth, so a device
cannot be fed through it.

## Print

- Front face flat on the plate, no supports, nothing overhangs
- 0.2 mm layers, 4 walls, 15% infill — about 450 cm³ of model, roughly 175 g
- ASA outdoors; PETG if the printer is open-framed. Not PLA

## Hardware

- 4 in round weatherproof box (3/4 in NPT hubs) — bought, not printed
- Machine screws long enough to add the pad's thickness to the fixture's stack
- Butyl behind the top edge and sides; nothing along the bottom edge

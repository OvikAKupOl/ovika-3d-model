# OVIKA — interactive BIM presentation

A scroll-driven Three.js presentation that reads the selected RWTH-E3D DigitalHub Version_2 IFC source models directly in the browser.

## Source BIM models
- Architecture: `DigitalHub_FM-ARC_v2.ifc`
- Ventilation: `DigitalHub_FM-LFT_v2.ifc`
- Heating: `DigitalHub_FM-HZG_v2.ifc`
- Sanitary engineering: `DigitalHub_FM-SAN_v2.ifc`

The IFC files are loaded from the public RWTH-E3D/DigitalHub repository and parsed with `web-ifc`. This is actual BIM geometry, not a set of placeholder boxes or static reference pictures.

## Viewer
- Three.js scene with a fixed curated camera (no free orbit controls).
- Six scroll stages with engineering disciplines revealed progressively.
- IFC architecture and engineering geometry are loaded as separate scene groups.
- Responsive presentation shell and Russian stage copy.

## Run locally
```bash
npm install
npm run dev
```

## Current limitations before production use
- The source model is a DigitalHub reference building, not a surveyed OVIKA customer project.
- Cooling and automation are not separate source files in the selected Version_2 package; they need their own verified BIM data or carefully authored supplemental geometry.
- The source IFCs must be visually checked in the target browser and optimized for mobile before replacing the current site model.
- The current GitHub Pages deployment workflow needs Pages enabled in repository settings.

Do not remove the existing website model until the new BIM viewer has passed visual QA and has been embedded and checked on the actual site.

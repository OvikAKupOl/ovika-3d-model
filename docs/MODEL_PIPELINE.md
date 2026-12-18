# Production model pipeline

## Selected source
The working reference is the RWTH-E3D DigitalHub IFC model, Version_2. The source discipline files identified for evaluation are:
- Architecture: `DigitalHub_FM-ARC_v2.ifc`
- Heating: `DigitalHub_FM-HZG_v2.ifc`
- Ventilation: `DigitalHub_FM-LFT_v2.ifc`
- Sanitary: `DigitalHub_FM-SAN_v2.ifc`

These files are source BIM data, not finished web assets. They must be inspected, coordinated and converted before publication.

## Required deliverables
Six optimized GLB assets matching the viewer stage paths:
1. Architecture / spatial cutaway.
2. Architecture + ventilation.
3. Architecture + heating.
4. Architecture + cooling.
5. Architecture + automation.
6. Complete building / final architectural presentation.

## Visual QA gates
- Real building geometry and recognizable interior spaces; no primitive-box placeholder presentation.
- Floors and selected zones separated enough to read the engineering systems.
- Furniture, fixtures and equipment retained where present in source data or added as authored architectural content.
- Engineering networks use consistent material hierarchy and remain legible at the presentation camera angle.
- Camera is fixed to a curated perspective; no free user orbit.
- Check every stage at desktop and mobile aspect ratios.
- Optimize geometry, textures and draw calls; use mesh compression where supported.
- Validate all GLB files in the browser viewer before replacing the current website model.

## Important
The viewer scaffold intentionally does not fabricate a finished building. Missing GLB files are reported as pending assets. Do not deploy this scaffold as the finished replacement until the six production assets pass visual QA.

# OVIKA — interactive engineering model

Web-based, scroll-driven 3D presentation for the OVIKA engineering company website.

## Experience goals
- A premium architectural cutaway / exploded building presentation.
- Interior spaces remain readable: restaurant, family entertainment, bowling, billiards, arcade and computer club, plus supporting commercial spaces.
- Engineering systems are revealed in sequence: ventilation, heating, air conditioning and automation.
- A final assembled building view closes the sequence.
- No free orbit controls. Camera movement is authored and controlled by the scroll sequence.

## Project structure
- `src/main.js` — scene bootstrap and scroll-stage controller.
- `src/style.css` — presentation layout and responsive styling.
- `public/models/stages/` — optimized GLB stage assets (to be added after model conversion and visual QA).
- `docs/MODEL_PIPELINE.md` — asset and quality requirements.

## Current status
This repository is the new project workspace. The viewer scaffold is being established first. Production model assets must be converted from the selected DigitalHub IFC source, checked visually, optimized, and then added here. The old website model must not be replaced until the new build has been verified.

## Development
```bash
npm install
npm run dev
```

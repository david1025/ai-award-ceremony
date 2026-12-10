# AI Award Ceremony

A browser-based 3D production workspace for the **2026 AI Model Awards**.

The first milestone uses Three.js to build a cinematic awards stage and a procedural AI trophy, with a browser preview and WebM recording.

## Stack

- Vite
- Three.js
- WebGL
- MediaRecorder API

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Current milestone

- Procedural 3D awards stage
- Procedural AI trophy
- Opening / trophy reveal / award announcement / closing chapters
- Camera and lighting controls
- 1920×1080 canvas capture to WebM

Audio narration, music tracks, uploaded brand assets, editable award data, multi-track timeline editing, and MP4 rendering are planned for later milestones.

## Project principles

1. The scene is rendered in Three.js; no paid video-generation API is required for the base visuals.
2. Text, logos, and award data should remain editable assets rather than being baked into the 3D model.
3. Scene timing and camera moves should be reusable so the same stage can produce multiple award segments.

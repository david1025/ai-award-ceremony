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
- 30-second opening draft and interactive trophy/stage views
- Camera and lighting controls
- 1920×1080 canvas capture to WebM

Audio narration, music tracks, persistent brand asset library, editable award data, multi-track timeline editing, and MP4 rendering are planned for later milestones.

## Project principles

1. The scene is rendered in Three.js; no paid video-generation API is required for the base visuals.
2. Text, logos, and award data should remain editable assets rather than being baked into the 3D model.
3. Scene timing and camera moves should be reusable so the same stage can produce multiple award segments.

## Online review (P1.1)

In repository Settings → Pages, select **GitHub Actions** as the source. The Build and preview workflow builds, runs a Chromium WebGL smoke test, uploads review screenshots, and deploys the site. The expected project URL is https://david1025.github.io/ai-award-ceremony/ after successful deployment. Review screenshots can be downloaded from the workflow's visual-review artifact. Select a trophy, inspect it from multiple angles, and save a 1080p PNG. Approval is local to the browser, and is versioned for the revised design.

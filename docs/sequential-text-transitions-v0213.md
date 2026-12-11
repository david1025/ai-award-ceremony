# V0.2.13 · Sequential text transitions

- Removed the two-card cross-fade compositor. Only one title texture can be visible at a time.
- Award cards fade out before their phase boundary, remain fully absent for about 1.1 seconds, then the next card fades in. Reason pages use an adaptive gap for unusually long pagination.
- Opening expanded from 30 to 37 seconds to preserve reading time while adding one-second blank gaps between title cards. Closing expanded from 35 to 38 seconds with the same sequential behavior.
- Recap topic cards also have a one-second gap. Full-program segment hand-offs fade out, leave a clean gap, then fade the next segment in.
- Subtitles no longer cross-fade or render two cues together; each line fades out, leaves a short gap, then the next line appears.
- Award sound effects and generated narration cue sections are shifted to the new visual reveal timings.
- Version label is injected from package.json at build time, preventing the UI from showing an older hard-coded version.
- 1080p / 60 FPS export remains unchanged; complete program is now 8:10.

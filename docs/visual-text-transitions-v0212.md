# V0.2.12 · Visual text transitions

- Award title, winner, long-reason pages, opening chapters, recap topics and closing chapters use two cached GPU overlay textures to cross-fade outgoing and incoming cards. No blank/black interstitial between text cards.
- The incoming card rises a few pixels and scales from 99.2% to 100%; the outgoing card moves subtly upward. Motion remains restrained and preserves sharp type.
- Subtitle cues fade in/out and cross-fade adjacent lines, with a small vertical movement; the subtitle layer remains independent from the full-frame card.
- Full-program segment boundaries also cross-fade the previous segment card into the next.
- Added pure unit tests and browser assertions for no-gap cross-fades and caption opacity envelopes.
- No change to award data, duration, camera paths, trophy model, logo assets, audio timing, 1080p or 60 FPS export.

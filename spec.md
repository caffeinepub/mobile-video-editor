# Mobile Video Editor

## Current State
New project. Empty Motoko backend scaffold. No existing frontend.

## Requested Changes (Diff)

### Add
- Full mobile video editing web app in the browser
- Import video clips from device via file input
- Timeline editor: drag-and-drop clips in sequence, visual clip strips with thumbnails
- Transition picker panel with 12+ transitions: Fade, Zoom In/Out, Slide Left/Right/Up/Down, Blur, Glitch, Spin, Cinematic, 3D Flip, Cross Dissolve, Wipe
- Transition settings: duration, speed, intensity sliders; real-time transition preview
- Canvas-based video preview with transitions applied (HTML5 Canvas + Web APIs)
- Export options: HD 720p and Full HD 1080p (simulated export flow using MediaRecorder API)
- Trim tool: drag handles on clip to adjust start/end
- Cut tool: split clip at playhead
- Merge tool: combine two adjacent clips
- Background music import, attach to project, volume controls (music vs video audio)
- Multi-language support: English, Hindi, Spanish, Arabic, French, Portuguese, German, Japanese
- i18n context system for dynamic label/button/tooltip switching
- RTL layout for Arabic
- Subtitle track per clip with text input
- Subtitle language selector
- TTS preview using Web Speech API
- Lazy loading for heavy components (Three.js)
- React Three Fiber/Three.js for 3D Flip transition rendering
- State management for clips, transitions, music, subtitles, settings

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Minimal Motoko backend (project persistence stub, no complex logic needed - app is primarily frontend)
2. i18n context with all 8 languages and RTL support
3. Global state: useVideoEditor hook managing clips, timeline, transitions, music, subtitles
4. Header: app title, language selector, settings
5. Import panel: file input for video clips and background music
6. Timeline component: horizontal scrollable clip strips, drag-to-reorder, playhead
7. Toolbar: Trim, Cut, Merge, Add Transition, Preview, Export buttons
8. Video Preview: canvas-based renderer with transition animations between clips
9. Transition Picker panel: grid of transition options, settings sliders, mini-preview
10. Clip Editor: trim handles overlay
11. Music controls: import, volume sliders
12. Subtitle editor: text input per clip, language picker, TTS button
13. Export modal: quality selector, progress bar, download
14. 3D Flip via React Three Fiber lazy-loaded
15. Dark theme, vibrant accents (purple/cyan), smooth animations throughout

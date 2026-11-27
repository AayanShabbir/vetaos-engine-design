# liquid-glass-react

Ported from [rdev/liquid-glass-react](https://github.com/rdev/liquid-glass-react) (MIT).

- `displacement-map.js` is the unmodified `displacementMap` data URL from `src/utils.ts`.
- The SVG filter in `js/liquid-glass.js` follows `GlassFilter` in `src/index.tsx`: edge mask, per-channel `feDisplacementMap`, screen blend, then a clean center.
- Chromium gets the displacement filter. Other engines keep blur and saturate only.

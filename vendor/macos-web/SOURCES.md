# macos-web

Ported from [PuruVJ/macos-web](https://github.com/PuruVJ/macos-web) (MIT).

- `Dock.svelte` and `DockItem.svelte` are the unmodified sources for dock geometry, magnification math, glass, and indicator dots.
- `TopBar.svelte` is the unmodified menu-bar source (1.8rem bar, backdrop blur).
- The running code is `js/dock-magnify.js` and `styles/shell-v2.css`. No build step. No CDN.

The magnification curve is the DockItem `distanceInput` / `widthOutput` table (`baseWidth`, `baseWidth * 1.1`, `* 1.414`, `* 2`).

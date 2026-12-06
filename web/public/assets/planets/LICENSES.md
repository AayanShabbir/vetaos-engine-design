# Planetary Texture & Fallback Licenses

All planetary textures under `web/public/assets/planets/` are local files shipped with VetaOS.

## Solar System Scope (CC BY 4.0)

- **Source:** https://www.solarsystemscope.com/textures/
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Attribution:** Solar System Scope (`https://www.solarsystemscope.com/textures/`)
- **Modifications:** 8K/4K masters downscaled via Lanczos to `4096x2048` (`4096x256` RGBA for Saturn ring alpha) and encoded to WebP (`q=90` color, `q=84` sky dome, `q=92` normals and ring alpha). `4k_mercury_normal.webp` and `4k_mars_normal.webp` are Sobel-derived tangent-space normal maps (OpenGL +Y) generated from the respective 4K luminance maps. `2k_uranus.jpg` and `2k_neptune.jpg` are unmodified 2K downloads (4K/8K unavailable upstream).

### Planetary Assets & SHA-256 Digests

| File | Role | Dimensions | Bytes | Source / Derivation | SHA-256 |
| :--- | :--- | :--- | ---: | :--- | :--- |
| `4k_sun.webp` | `texture` | 4096x2048 | 1162644 | https://www.solarsystemscope.com/textures/download/8k_sun.jpg | `a1dd64e36b24f6e2482431c80ffd9b005489796c74ba92cc74cc0d59dc736c9a` |
| `4k_mercury.webp` | `texture` | 4096x2048 | 2895356 | https://www.solarsystemscope.com/textures/download/8k_mercury.jpg | `bbed537f394d499b18894571f8978c53857ec3e9c0b12671dd3dc2be33c720c4` |
| `4k_mercury_normal.webp` | `normal` | 4096x2048 | 2978270 | Derived from `8k_mercury.jpg` (CC BY 4.0) | `0cb96afce735f7b839a7a4a581b61667a8b6e27c198493ba02cbdc0675fc91ad` |
| `4k_venus_surface.webp` | `texture` | 4096x2048 | 2294988 | https://www.solarsystemscope.com/textures/download/8k_venus_surface.jpg | `3f73af36510ea5eeef8f4acabba0f1b66bee01aa102146d3de66cc50870abe50` |
| `4k_venus_atmosphere.webp` | `texture` | 4096x2048 | 251988 | https://www.solarsystemscope.com/textures/download/4k_venus_atmosphere.jpg | `cbab2ca2f435ecfa9f80f4ca71760123d404f9b564e2f0cb930228a016a64ba2` |
| `4k_earth_day.webp` | `texture` | 4096x2048 | 768678 | https://www.solarsystemscope.com/textures/download/8k_earth_daymap.jpg | `a97b4a7c7f6ff94c81308c3806d08308f73a283d8a4f4e6bccc75c5d84a02653` |
| `4k_earth_night.webp` | `texture` | 4096x2048 | 414022 | https://www.solarsystemscope.com/textures/download/8k_earth_nightmap.jpg | `8aaf9218ae7c56ac3fd11b894733b69cfecaec6a83aeba1abcc4ea5a0b4ad871` |
| `4k_earth_clouds.webp` | `texture` | 4096x2048 | 2748446 | https://www.solarsystemscope.com/textures/download/8k_earth_clouds.jpg | `c482fee8e2c132e276d593503d52a00f26fe6229005818a627a2120965357637` |
| `4k_earth_normal.webp` | `normal` | 4096x2048 | 244610 | https://www.solarsystemscope.com/textures/download/8k_earth_normal_map.tif | `d7343e1a4f813269f8d29474da8b4dc6c0ff47d659578cc55163a3c39e0c1d86` |
| `4k_earth_specular.webp` | `texture` | 4096x2048 | 292122 | https://www.solarsystemscope.com/textures/download/8k_earth_specular_map.tif | `11506941c7ad447bd36565c0cc83798ba639fc39b4b924d0ee95261e63a8c7ce` |
| `4k_mars.webp` | `texture` | 4096x2048 | 1367620 | https://www.solarsystemscope.com/textures/download/8k_mars.jpg | `e6c9bc72b19e1a0a11d4dac2de45b4f8231f152fed395c0d589d4ac78f53ab8b` |
| `4k_mars_normal.webp` | `normal` | 4096x2048 | 1244364 | Derived from `8k_mars.jpg` (CC BY 4.0) | `2cac4afc5a0ec4c7599c7ca19b2eae4fd7fa3d5f6eb397da23b0286e2a6d1b2d` |
| `4k_jupiter.webp` | `texture` | 4096x2048 | 736998 | https://www.solarsystemscope.com/textures/download/8k_jupiter.jpg | `34ccfca63cd06df001336e862445ba0a5feb890c06a9de8757f824c8d820434e` |
| `4k_saturn.webp` | `texture` | 4096x2048 | 186510 | https://www.solarsystemscope.com/textures/download/8k_saturn.jpg | `ef3e04cf7137beefdd710c24767aae50556d9d011f7fea00831844fe9622653d` |
| `4k_saturn_ring_alpha.webp` | `alpha` | 4096x256 | 19412 | https://www.solarsystemscope.com/textures/download/8k_saturn_ring_alpha.png | `038ca9421c1b2e71ae53b0154d851c5bb7bed310138129285d09421479a88105` |
| `4k_stars_milky_way.webp` | `sky` | 4096x2048 | 120478 | https://www.solarsystemscope.com/textures/download/8k_stars_milky_way.jpg | `8ae1b030a840877efadb363d56dc32d054ce329134ea8ea8ae066c2f95adb926` |
| `2k_uranus.jpg` | `texture` | 2048x1024 | 77751 | https://www.solarsystemscope.com/textures/download/2k_uranus.jpg | `d15239d46f82d3ea13d2b260b5b29b2a382f42f2916dae0694d0387b1204a09d` |
| `2k_neptune.jpg` | `texture` | 2048x1024 | 241580 | https://www.solarsystemscope.com/textures/download/2k_neptune.jpg | `cb42ea82709741d28b0af44d8b283cbc6dbd0c521a7f0e1e1e010ade00977df6` |
| `fallback-earth.webp` | `fallback` | 1440x900 | 43352 | Captured from SolarStage WebGL scene in headed Chrome | `bee15b1c9f81f4ffa67bd4c88b24505ac99ca7a3f9b5d2c3548f5a6044a9dd25` |
| `fallback-mars.webp` | `fallback` | 1440x900 | 45502 | Captured from SolarStage WebGL scene in headed Chrome | `a5070ee839bfc740629ae08ceaa86a9a1f416b64d4181f2d77739e322ccf97b0` |
| `fallback-jupiter.webp` | `fallback` | 1440x900 | 34970 | Captured from SolarStage WebGL scene in headed Chrome | `bd61b04b3ea1256e49e60d30881f2aaf7eb7c843e519d1e34689f2202956e425` |
| `fallback-venus.webp` | `fallback` | 1440x900 | 25896 | Captured from SolarStage WebGL scene in headed Chrome | `41fc8435188762f5f153dba0884e8fbef19af752c2402617f068a2b5a736112d` |
| `fallback-saturn.webp` | `fallback` | 1440x900 | 36584 | Captured from SolarStage WebGL scene in headed Chrome | `83271b0db509d8f1ed1787c0c1eb5b49b11fa276b2e6c6f6caaf3b9dddf09b24` |
| `fallback-mercury.webp` | `fallback` | 1440x900 | 60410 | Captured from SolarStage WebGL scene in headed Chrome | `fcabff3b98b3d22dbe6aa8b778a5548e345fc77aa7764b61d4189fc4f1edf5ff` |
| `fallback-sun.webp` | `fallback` | 1440x900 | 88302 | Captured from SolarStage WebGL scene in headed Chrome | `7c2e97498bcecf5595b2e95c930cb70b5dc919dda114fd20be5c5818a14324dc` |
| `fallback-overview.webp` | `fallback` | 1440x900 | 27094 | Captured from SolarStage WebGL scene in headed Chrome | `8097fa6f19af99e885119e806d880dbe4e3609a8de835c4f343735e8726a2bad` |
| `fallback-overview-compact.webp` | `fallback` | 1024x600 | 12152 | Captured from SolarStage WebGL scene in headed Chrome | `e79989e985efa10508ae5b8603e272ca7cad56d3a54a4d9652d7d86efbb2a2b0` |

## Earth Texture (Reused Elsewhere)

- **File:** `../earth/earth_atmos_2048.jpg` (remains untouched under `web/public/assets/earth/` for `web/public/js/earth.js`)
- **License:** MIT (three.js) — see `web/public/assets/earth/LICENSE-threejs.txt`

## Fallback Stills

- **Files:** `fallback-overview.webp`, `fallback-overview-compact.webp`, `fallback-earth.webp`, `fallback-mars.webp`, `fallback-jupiter.webp`, `fallback-venus.webp`, `fallback-saturn.webp`, `fallback-mercury.webp`, `fallback-sun.webp`
- **Source & Modifications:** Rendered locally from the `SolarStage` WebGL scene at 1440x900 (`fallback-overview-compact.webp` at 1024x600) with UI chrome hidden and encoded to WebP (`q=86`). Regenerated from the upgraded 4K `SolarStage` WebGL scene (CC BY 4.0 Solar System Scope textures).

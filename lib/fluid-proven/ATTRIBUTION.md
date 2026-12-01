# Fluid engine — attribution

`FluidEngine.jsx` is a vendored, proven real-time GPU fluid simulation. The
Navier–Stokes GPU solver is **not** our own work; it is reused under the MIT
license. We added only presentation hooks (renamed CSS classes and a few
display-pass uniforms for the playground presets). The physics is unchanged.

## Sources

1. **Pavel Dobryakov — WebGL-Fluid-Simulation** (original solver)
   - https://github.com/PavelDoGreat/WebGL-Fluid-Simulation
   - License: MIT — full text in `./LICENSE-WebGL-Fluid-Simulation.txt`
   - Copyright (c) 2017 Pavel Dobryakov

2. **react-bits — "SplashCursor"** (the React/WebGL2 port this file is based on)
   - https://www.reactbits.dev/animations/splash-cursor
   - https://github.com/DavidHDev/react-bits
   - License: MIT (react-bits is MIT-licensed)

3. **OGL — `post-fluid-distortion` example** (studied as a cross-reference for the
   splat → advection → divergence → curl → vorticity → pressure → gradient → display
   pipeline; no code copied from it into this file)
   - https://github.com/oframe/ogl/blob/master/examples/post-fluid-distortion.html

## Local modifications (presentation only)

- CSS hooks renamed `splash-cursor` → `fluid-engine`.
- Display pass gained `uVelocity`, `uGlass`, `uOpacity`, `uRefract` uniforms to
  support the three playground presets (translucent ink / transparent refraction
  / champagne metallic). The simulation passes are byte-for-byte the source.

The MIT license requires the copyright notice be retained; it is kept in
`LICENSE-WebGL-Fluid-Simulation.txt` and this file.

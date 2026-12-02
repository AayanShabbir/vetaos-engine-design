# System implementation reference

The following developer reference was moved from the System screen. Asset licenses remain authoritative in `web/public/assets/harness-logos/SOURCES.md` and `LICENSES/THIRD_PARTY.md`.

Legacy root app removed 2026-12-02 (see PR). Asset paths in the register below now live under `web/public/`.

```html
      <!-- ================================================================
           TAB 6: SYSTEM — Holographic Optics Lab, Token Board, Security & Provenance
           ================================================================ -->
      <section id="panel-system" class="v4-tab-panel v4-scroll-panel" data-v4-panel="system" role="tabpanel" aria-labelledby="tab-btn-system" aria-hidden="true" inert>
        <div class="v4-content-shell v4-system-layout">
          <header class="v4-tab-masthead">
            <div class="v4-tab-masthead-copy">
              <h1 class="v4-tab-masthead-title">System &amp; optics</h1>
              <p class="v4-tab-masthead-subtitle">Optics, tokens, runtime posture and asset provenance</p>
            </div>
            <div class="v4-tab-masthead-meta">
              <span id="system-tier-badge" class="v4-badge is-blue">Crystal · 24% Glass</span>
              <span id="system-health-badge" class="v4-badge is-blue">Local Loopback · Ready</span>
            </div>
          </header>

          <div class="v4-system-grid">
            <!-- Panel 1: Holographic Optics Lab & Accessibility Studio -->
            <section id="system-optics-studio" class="v4-bento-card v4-liquid-glass v4-system-card hv-glass-island hv-wing-left" aria-label="Holographic Optics Lab">
              <div class="v4-system-card-head">
                <h2 class="panel-title">Holographic Optics Lab</h2>
                <span class="v4-badge is-blue">Interactive · Live</span>
              </div>

              <div class="optics-control-group">
                <span class="filter-group-label">Glass clarity</span>
                <div class="v4-segmented-pills" role="group" aria-label="Glass clarity preset">
                  <button class="obs-btn obs-btn-pill is-active" type="button" data-glass-preset="crystal" aria-pressed="true">Crystal</button>
                  <button class="obs-btn obs-btn-pill" type="button" data-glass-preset="frosted" aria-pressed="false">Frosted</button>
                  <button class="obs-btn obs-btn-pill" type="button" data-glass-preset="solid" aria-pressed="false">Solid</button>
                </div>
              </div>

              <div class="optics-control-group">
                <span class="filter-group-label">Chromatic fringe</span>
                <div class="v4-segmented-pills" role="group" aria-label="Chromatic fringe preset">
                  <button class="obs-btn obs-btn-pill" type="button" data-fringe-preset="vivid" aria-pressed="false">Vivid</button>
                  <button class="obs-btn obs-btn-pill is-active" type="button" data-fringe-preset="subtle" aria-pressed="true">Subtle</button>
                  <button class="obs-btn obs-btn-pill" type="button" data-fringe-preset="off" aria-pressed="false">Off</button>
                </div>
              </div>

              <div class="optics-control-group">
                <span class="filter-group-label">Wing tilt</span>
                <div class="v4-segmented-pills" role="group" aria-label="Wing tilt preset">
                  <button class="obs-btn obs-btn-pill" type="button" data-tilt-preset="3d" aria-pressed="false">3D ±2.5°</button>
                  <button class="obs-btn obs-btn-pill is-active" type="button" data-tilt-preset="flat" aria-pressed="true">Flat 0°</button>
                </div>
              </div>

              <div class="optics-control-group">
                <span class="filter-group-label">Backdrop sky</span>
                <div class="v4-segmented-pills" role="group" aria-label="Backdrop sky preset">
                  <button class="obs-btn obs-btn-pill is-active" type="button" data-sky-preset="studio" aria-pressed="true">Studio</button>
                  <button class="obs-btn obs-btn-pill" type="button" data-sky-preset="hubble" aria-pressed="false">Hubble</button>
                  <button class="obs-btn obs-btn-pill" type="button" data-sky-preset="void" aria-pressed="false">Void</button>
                </div>
              </div>

              <div class="optics-control-group">
                <span class="filter-group-label">Appearance theme</span>
                <div class="v4-segmented-pills" role="group" aria-label="Theme choice">
                  <button class="obs-btn obs-btn-pill is-active" type="button" data-theme-choice="dark" aria-pressed="true">Dark</button>
                  <button class="obs-btn obs-btn-pill" type="button" data-theme-choice="light" aria-pressed="false">Light</button>
                </div>
              </div>

              <div class="v4-switch-list">
                <div class="v4-switch-row">
                  <div class="v4-switch-copy">
                    <span class="v4-switch-label">Earth behind tabs</span>
                    <span class="v4-switch-desc">Keep 3D Earth visible behind tabs.</span>
                  </div>
                  <button id="sys-switch-earth-backdrop" class="v4-switch" type="button" role="switch" aria-checked="true" aria-label="Toggle Earth behind tabs">
                    <span class="v4-switch-thumb" aria-hidden="true"></span>
                  </button>
                </div>

                <div class="v4-switch-row">
                  <div class="v4-switch-copy">
                    <span class="v4-switch-label">Reduced motion</span>
                    <span class="v4-switch-desc">Freeze Earth rotation &amp; dock sweep.</span>
                  </div>
                  <button id="sys-switch-motion" class="v4-switch" type="button" role="switch" aria-checked="false" aria-label="Toggle reduced motion">
                    <span class="v4-switch-thumb" aria-hidden="true"></span>
                  </button>
                </div>

                <div class="v4-switch-row">
                  <div class="v4-switch-copy">
                    <span class="v4-switch-label">High contrast</span>
                    <span class="v4-switch-desc">Opaque plates &amp; crisp focus rings.</span>
                  </div>
                  <button id="sys-switch-contrast" class="v4-switch" type="button" role="switch" aria-checked="false" aria-label="Toggle high contrast">
                    <span class="v4-switch-thumb" aria-hidden="true"></span>
                  </button>
                </div>

                <div class="v4-switch-row">
                  <div class="v4-switch-copy">
                    <span class="v4-switch-label">Reduce transparency</span>
                    <span class="v4-switch-desc">Solid --hv-surface plates.</span>
                  </div>
                  <button id="sys-switch-transparency" class="v4-switch" type="button" role="switch" aria-checked="false" aria-label="Toggle reduce transparency">
                    <span class="v4-switch-thumb" aria-hidden="true"></span>
                  </button>
                </div>
              </div>

              <div id="system-contrast-readout" class="inspector-well">
                <h3 class="inspector-section-label">Live contrast &amp; render readout</h3>
                <dl class="inspector-dl system-readout-grid">
                  <div class="inspector-dl-row">
                    <dt class="inspector-dt">Active optical tier</dt>
                    <dd class="inspector-dd" id="system-render-tier-readout">Tier 1 · CSS Frosted + Specular</dd>
                  </div>
                  <div class="inspector-dl-row">
                    <dt class="inspector-dt">Primary contrast</dt>
                    <dd class="inspector-dd" id="system-wcag-primary">9.72:1 Dark Crystal / 6.45:1 secondary</dd>
                  </div>
                  <div class="inspector-dl-row">
                    <dt class="inspector-dt">Glass surface</dt>
                    <dd class="inspector-dd" id="system-glass-surface-readout">Crystal · 16% · Dark</dd>
                  </div>
                </dl>
              </div>
            </section>

            <!-- Panel 2: Live Token & Status-Shape Board -->
            <section id="system-token-board" class="v4-bento-card v4-liquid-glass v4-system-card hv-glass-island hv-wing-right hv-lock-brackets" aria-label="Live design token and status swatch board">
              <div class="v4-system-card-head">
                <h2 class="panel-title">Token &amp; status board</h2>
                <span class="v4-badge is-green">✓ 1:1 Token Sync</span>
              </div>

              <div class="token-swatch-grid">
                <div class="token-swatch-card">
                  <span class="token-swatch-chip is-glass-swatch"></span>
                  <div>
                    <div class="token-swatch-name">--hv-glass-active-bg</div>
                    <div class="token-swatch-val" id="token-val-glass-bg">rgba(18, 24, 34, 0.24)</div>
                  </div>
                </div>
                <div class="token-swatch-card">
                  <span class="token-swatch-chip is-void-swatch"></span>
                  <div>
                    <div class="token-swatch-name">--hv-surface</div>
                    <div class="token-swatch-val" id="token-val-bg-void">#0B0F16</div>
                  </div>
                </div>
                <div class="token-swatch-card">
                  <span class="token-swatch-chip is-blue-swatch"></span>
                  <div>
                    <div class="token-swatch-name">--hv-accent / --hv-edge</div>
                    <div class="token-swatch-val" id="token-val-accents">#C9D6E4 / #E2EAF4</div>
                  </div>
                </div>
              </div>

              <div class="inspector-well">
                <h3 class="inspector-section-label">Harness spectral accents (--hv-harness-*)</h3>
                <div class="harness-token-strip" aria-label="Harness spectral token swatches">
                  <span class="harness-token-chip"><span class="harness-swatch-dot is-harness-antigravity" aria-hidden="true"></span><span>Antigravity</span></span>
                  <span class="harness-token-chip"><span class="harness-swatch-dot is-harness-claude" aria-hidden="true"></span><span>Claude</span></span>
                  <span class="harness-token-chip"><span class="harness-swatch-dot is-harness-codex" aria-hidden="true"></span><span>Codex</span></span>
                  <span class="harness-token-chip"><span class="harness-swatch-dot is-harness-hermes" aria-hidden="true"></span><span>Hermes</span></span>
                  <span class="harness-token-chip"><span class="harness-swatch-dot is-harness-cursor" aria-hidden="true"></span><span>Cursor</span></span>
                  <span class="harness-token-chip"><span class="harness-swatch-dot is-harness-gemini" aria-hidden="true"></span><span>Gemini</span></span>
                  <span class="harness-token-chip"><span class="harness-swatch-dot is-harness-ollama" aria-hidden="true"></span><span>OpenCode</span></span>
                </div>
              </div>

              <div class="inspector-well">
                <h3 class="inspector-section-label">Colorblind-safe status glyphs (Shape + Label)</h3>
                <div class="status-shape-matrix">
                  <span class="status-pill is-working">● Working</span>
                  <span class="status-pill is-idle">○ Idle</span>
                  <span class="status-pill is-attention">▲ Attention</span>
                  <span class="status-pill is-offline">⊘ Offline</span>
                </div>
              </div>

              <div class="inspector-well">
                <h3 class="inspector-section-label">Geometry, fringe &amp; motion contract</h3>
                <div class="system-spec-pills">
                  <span class="harness-token-chip">45° Chamfers: 6 / 8 / 12 / 14px</span>
                  <span class="harness-token-chip">Fringes: Silver + Graphite</span>
                  <span class="harness-token-chip">Boot: 80 / 140 / 180 / 250ms</span>
                  <span class="harness-token-chip">Geist / Geist Mono 24/16/13/11</span>
                </div>
              </div>
            </section>

            <!-- Panel 3: Engine Runtime & Bridge Security Posture -->
            <section id="system-security-posture" class="v4-bento-card v4-liquid-glass v4-system-card hv-glass-island" aria-label="Runtime and security posture">
              <div class="v4-system-card-head">
                <h2 class="panel-title">Security &amp; runtime posture</h2>
                <div class="v4-topology-actions">
                  <span id="health-measured-badge" class="v4-badge is-blue">Runtime Ready</span>
                  <button id="btn-recheck-health" class="obs-btn obs-btn-pill obs-btn-ghost" type="button">Check runtime</button>
                </div>
              </div>

              <div class="system-security-columns">
              <div class="inspector-well">
                <dl class="inspector-dl">
                  <div class="inspector-dl-row">
                    <dt class="inspector-dt">Loopback bind policy</dt>
                    <dd class="inspector-dd" id="health-reachability">127.0.0.1 / localhost / ::1 only</dd>
                  </div>
                  <div class="inspector-dl-row">
                    <dt class="inspector-dt">Allowed HTTP methods</dt>
                    <dd class="inspector-dd" id="health-latency">GET, HEAD (static read-only)</dd>
                  </div>
                  <div class="inspector-dl-row">
                    <dt class="inspector-dt">Host header allowlist</dt>
                    <dd class="inspector-dd">Loopback hosts only (400/403 guard)</dd>
                  </div>
                  <div class="inspector-dl-row">
                    <dt class="inspector-dt">Single-origin CORS policy</dt>
                    <dd class="inspector-dd">Same-origin static assets only</dd>
                  </div>
                  <div class="inspector-dl-row">
                    <dt class="inspector-dt">DOM rendering boundary</dt>
                    <dd class="inspector-dd">Safe textContent &amp; createElementNS</dd>
                  </div>
                  <div class="inspector-dl-row">
                    <dt class="inspector-dt">Savant backend wiring</dt>
                    <dd class="inspector-dd">Unwired — zero backend API calls</dd>
                  </div>
                  <div class="inspector-dl-row">
                    <dt class="inspector-dt">Last checked</dt>
                    <dd class="inspector-dd" id="health-checked-at">Design sample · Local static shell</dd>
                  </div>
                  <div class="inspector-dl-row">
                    <dt class="inspector-dt">Client 3D Earth capability</dt>
                    <dd class="inspector-dd" id="health-webgl-status">Checking…</dd>
                  </div>
                </dl>
              </div>
              <div class="runtime-checks">
                <h3 class="inspector-section-label">Runtime checks</h3>
                <!-- Demo data: these rows are illustrative, not live runtime measurements. -->
                <table aria-label="Demo runtime checks"><thead><tr><th>Check</th><th>Status</th><th>Last run</th><th>Detail</th></tr></thead><tbody>
                  <tr><td>Loopback</td><td><span class="status-pill is-working">Pass</span></td><td>09:41</td><td><span>Local only</span></td></tr>
                  <tr><td>Methods</td><td><span class="status-pill is-working">Pass</span></td><td>09:41</td><td><span>Read only</span></td></tr>
                  <tr><td>Host guard</td><td><span class="status-pill is-working">Pass</span></td><td>09:41</td><td><span>Allowlist</span></td></tr>
                  <tr><td>Origin</td><td><span class="status-pill is-working">Pass</span></td><td>09:41</td><td><span>Same origin</span></td></tr>
                  <tr><td>DOM</td><td><span class="status-pill is-working">Pass</span></td><td>09:41</td><td><span>Safe rendering</span></td></tr>
                  <tr><td>Backend</td><td><span class="status-pill is-idle">Idle</span></td><td>09:41</td><td><span>Unwired</span></td></tr>
                  <tr><td>Assets</td><td><span class="status-pill is-working">Pass</span></td><td>09:41</td><td><span>Local files</span></td></tr>
                  <tr><td>WebGL</td><td><span class="status-pill is-working">Pass</span></td><td>09:41</td><td><span>Available</span></td></tr>
                </tbody></table>
              </div>
              </div>
            </section>

            <!-- Panel 4: Provenance Register -->
            <section id="system-provenance-register" class="v4-bento-card v4-liquid-glass v4-system-card hv-glass-island" aria-label="Asset provenance and rights register">
              <div class="v4-system-card-head">
                <h2 class="panel-title">Provenance register</h2>
                <span class="v4-badge is-neutral">PROVENANCE.md</span>
              </div>

              <div class="provenance-table-wrap">
                <table class="dense-table" aria-label="Asset provenance register">
                  <thead>
                    <tr>
                      <th scope="col">Asset group</th>
                      <th scope="col">License / Status</th>
                      <th scope="col">Boundary</th>
                      <th scope="col">Location</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr class="dense-row">
                      <td>Hubble AM 0644-741 backdrop</td>
                      <td>NASA / STScI Public</td>
                      <td>Local asset</td><td>web/public/assets/hubble-backdrop.jpg</td>
                    </tr>
                    <tr class="dense-row">
                      <td>Earth textures (5 files)</td>
                      <td>Three.js dev match</td>
                      <td>Image rights unverified</td>
                    <td>web/public/assets/earth/</td>
                    </tr>
                    <tr class="dense-row">
                      <td>Three.js r170+ bundle</td>
                      <td>MIT vendor bundle</td>
                      <td>Offline local module</td>
                    <td>web/public/vendor/three.module.min.js</td>
                    </tr>
                    <tr class="dense-row">
                      <td>Geist / Geist Mono fonts</td>
                      <td>SIL OFL 1.1</td>
                      <td>Self-hosted WOFF2</td>
                    <td>web/public/assets/fonts/</td>
                    </tr>
                    <tr class="dense-row">
                      <td>Thinking Orbs sprites</td>
                      <td>MIT (v0.3.2)</td>
                      <td>Local static sprites</td>
                    <td>web/public/assets/sprites/orbs/</td>
                    </tr>
                    <tr class="dense-row">
                      <td>Brand monograms (4 SVGs)</td>
                      <td>CC0 / Trademarks</td>
                      <td>Rights remain with owners</td>
                    <td>web/public/assets/sprites/brands/</td>
                    </tr>
                    <tr class="dense-row">
                      <td>City coordinates</td>
                      <td>Illustrative only</td>
                      <td>Not execution locations</td>
                    <td>—</td>
                    </tr>
                    <tr class="dense-row">
                      <td>Local fixtures</td>
                      <td>Local static data</td>
                      <td>Zero external telemetry</td>
                    <td>—</td>
                    </tr>
                    <tr class="dense-row">
                      <td>Vetaos.pen baseline</td>
                      <td>SHA-256 preserved</td>
                      <td>Read-only design artifact</td>
                    <td>—</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </section>

```

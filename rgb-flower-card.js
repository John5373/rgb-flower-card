// rgb-flower-card.js
// Custom Lovelace card for Home Assistant
// Flower-shaped color picker for RGB/RGBW lights
// https://github.com/YOUR_GITHUB_USERNAME/rgb-flower-card

(function () {
  'use strict';

  // ── Color math ──────────────────────────────────────────────────────────────
  function hslToRgb(h, s, l) {
    s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [Math.round(f(0)*255), Math.round(f(8)*255), Math.round(f(4)*255)];
  }

  // ── Ring definitions ────────────────────────────────────────────────────────
  // Each ring is rotated by a half-step relative to the one inside (flower stagger).
  // Hue is calculated from angular position so colors align across rings like a real color wheel.
  const RING_DEFS = [
    { count: 1,  radius: 0,   size: 22, offset: 0,  s: 0,   l: 100 }, // white center
    { count: 8,  radius: 42,  size: 24, offset: 22, s: 65,  l: 83  }, // pastel inner
    { count: 8,  radius: 80,  size: 38, offset: 45, s: 100, l: 55  }, // vivid mid
    { count: 8,  radius: 122, size: 50, offset: 68, s: 100, l: 40  }, // deep outer
  ];

  const RINGS = RING_DEFS.map(def => {
    const dots = [];
    for (let i = 0; i < def.count; i++) {
      const hue = def.count === 1 ? 0 : ((360 * i / def.count) + def.offset) % 360;
      dots.push(hslToRgb(hue, def.s, def.l));
    }
    return { ...def, dots };
  });

  // ── CSS ─────────────────────────────────────────────────────────────────────
  const CSS = `
    :host { display: block; }

    .card {
      background: var(--ha-card-background, var(--card-background-color, #2e2e32));
      border-radius: var(--ha-card-border-radius, 20px);
      padding: 58px 20px 18px 20px;
      display: grid;
      grid-template-columns: 90px 1fr;
      grid-template-rows: auto auto auto auto;
      column-gap: 16px;
      align-items: center;
      position: relative;
      box-shadow: var(--ha-card-box-shadow, 0 2px 12px rgba(0,0,0,0.3));
    }

    /* ── Mode button (White/Color toggle) — absolute top-left ── */
    .mode-btn {
      position: absolute;
      top: 14px; left: 20px;
      width: 90px; height: 46px;
      border-radius: 11px;
      background: rgba(34,34,42,0.9);
      border: 1px solid rgba(255,255,255,0.12);
      color: var(--secondary-text-color, #7878a0);
      font-size: 12px; font-weight: 700;
      cursor: pointer; font-family: inherit;
      letter-spacing: 0.04em;
      display: flex; align-items: center; justify-content: center;
      transition: background 0.18s, border-color 0.18s, color 0.18s, box-shadow 0.18s;
    }
    .mode-btn:hover {
      background: rgba(46,46,58,0.95);
      color: var(--primary-text-color, #e8e8ee);
      border-color: rgba(255,255,255,0.25);
    }
    .mode-btn.active {
      background: rgba(37,37,64,0.95);
      color: #aaaaff;
      border-color: rgba(130,130,255,0.5);
      box-shadow: 0 0 10px rgba(110,110,255,0.25);
    }

    /* ── Left panel ── */
    .left-panel {
      grid-column: 1; grid-row: 1;
      display: flex; flex-direction: column;
      align-items: center; gap: 9px;
    }
    .light-icon {
      width: 40px; height: 40px; border-radius: 50%;
      background: rgba(58,58,68,0.8);
      display: flex; align-items: center; justify-content: center;
      transition: background 0.4s; cursor: pointer;
    }
    .light-icon:hover { opacity: 0.82; }
    .light-icon svg { width: 20px; height: 20px; fill: #666680; transition: fill 0.4s; }
    .entity-name {
      font-size: 12px; font-weight: 700;
      color: var(--primary-text-color, #e8e8ee);
      text-align: center; line-height: 1.2;
    }
    .entity-area {
      font-size: 10px; color: var(--secondary-text-color, #7878a0);
      text-align: center; min-height: 12px;
    }
    .brightness-badge {
      font-size: 18px; font-weight: 700;
      color: var(--primary-text-color, #e8e8ee);
      background: rgba(34,34,42,0.8);
      border-radius: 10px; padding: 5px 10px;
      min-width: 60px; text-align: center;
    }

    /* ── Vertical slider ── */
    .slider-wrap { position: relative; width: 52px; height: 140px; flex-shrink: 0; }
    .main-slider {
      position: absolute; top: 50%; left: 50%;
      margin: 0; padding: 0;
      -webkit-appearance: none; appearance: none;
      width: 140px; height: 8px;
      transform: translate(-50%, -50%) rotate(-90deg);
      cursor: pointer; border-radius: 4px; outline: none; border: none;
      background: rgba(42,42,58,0.9);
    }
    .main-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 32px; height: 32px; border-radius: 50%;
      cursor: pointer;
      border: 2.5px solid rgba(255,255,255,0.3);
      box-shadow: 0 2px 10px rgba(0,0,0,0.55);
      transition: transform 0.1s;
    }
    .main-slider::-webkit-slider-thumb:active { transform: scale(1.1); }
    .main-slider::-moz-range-thumb {
      width: 32px; height: 32px; border-radius: 50%;
      cursor: pointer;
      border: 2.5px solid rgba(255,255,255,0.3);
      box-shadow: 0 2px 10px rgba(0,0,0,0.55);
    }
    .main-slider[data-mode="rgb"]::-webkit-slider-thumb { background: #6666dd; }
    .main-slider[data-mode="white"]::-webkit-slider-thumb { background: #ccccee; }
    .main-slider[data-mode="rgb"]::-moz-range-thumb { background: #6666dd; }
    .main-slider[data-mode="white"]::-moz-range-thumb { background: #ccccee; }

    /* ── Center panel (flower disc) ── */
    .center-panel {
      grid-column: 2; grid-row: 1;
      display: flex; align-items: center; justify-content: center;
    }
    .disc {
      position: relative; border-radius: 50%;
      background: rgba(30,30,34,0.9); flex-shrink: 0;
    }
    .dot {
      position: absolute; border-radius: 50%; cursor: pointer;
      transform: translate(-50%, -50%);
      transition: transform 0.13s ease, opacity 0.3s;
      border: 2.5px solid transparent;
    }
    .dot:hover { transform: translate(-50%, -50%) scale(1.13); z-index: 5; }
    .dot.selected {
      border-color: rgba(255,255,255,0.92);
      transform: translate(-50%, -50%) scale(1.17); z-index: 6;
    }
    .dot.dimmed { opacity: 0.2; pointer-events: none; }

    /* ── Entity row ── */
    .ent-row {
      grid-column: 1 / -1; grid-row: 2;
      display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px;
    }
    .ent-btn {
      flex: 1; min-width: 0; min-height: 46px;
      display: flex; align-items: center; gap: 7px;
      padding: 9px 12px; border-radius: 11px;
      border: 1.5px solid rgba(255,255,255,0.08);
      background: rgba(34,34,42,0.8);
      color: var(--secondary-text-color, #7878a0);
      font-weight: 600; cursor: pointer; overflow: hidden;
      font-family: inherit;
      transition: background 0.2s, border-color 0.2s, color 0.2s, box-shadow 0.25s;
      text-align: left;
    }
    .ent-dot {
      width: 9px; height: 9px; border-radius: 50%;
      background: #444; flex-shrink: 0; transition: background 0.3s;
    }
    .ent-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }

    /* ── Status row ── */
    .bottom-row {
      grid-column: 1 / -1; grid-row: 3;
      display: flex; align-items: center; gap: 8px;
      margin-top: 12px; padding-top: 12px;
      border-top: 1px solid rgba(255,255,255,0.05);
    }
    .sdot { width: 6px; height: 6px; border-radius: 50%; background: #444; flex-shrink: 0; }
    .sdot.on  { background: #4caf7d; }
    .sdot.off { background: #666; }
    .sdot.err { background: #e05555; }
    .stext {
      font-size: 11px; color: var(--secondary-text-color, #7878a0);
      flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
  `;

  // ── Card class ───────────────────────────────────────────────────────────────
  class RgbFlowerCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._mode         = 'rgb';
      this._brightness   = 25;
      this._whiteVal     = 0;
      this._selectedColor = null;
      this._selDot       = null;
      this._entityStates = {};
      this._activeSet    = new Set();
      this._rendered     = false;
      this._hass         = null;
      this._config       = null;
    }

    // ── Lovelace interface ───────────────────────────────────────────────────

    setConfig(config) {
      if (!config.entities || !config.entities.length) {
        throw new Error('rgb-flower-card: Please define at least one entity under "entities"');
      }
      this._config = {
        entities: config.entities.map(e =>
          typeof e === 'string'
            ? { entity: e, name: e.split('.').pop().replace(/_/g, ' ') }
            : { entity: e.entity, name: e.name || e.entity.split('.').pop().replace(/_/g, ' ') }
        ),
        rgbw: !!config.rgbw,
      };
      this._activeSet = new Set(this._config.entities.map(e => e.entity));
      this._render();
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._rendered) return;
      this._updateFromHass();
    }

    getCardSize() {
      const n = this._config?.entities?.length || 0;
      return n > 4 ? 5 : 4;
    }

    static getStubConfig() {
      return { entities: ['light.your_rgb_light'], rgbw: false };
    }

    // ── DOM helpers ──────────────────────────────────────────────────────────
    _$ (sel) { return this.shadowRoot.querySelector(sel); }
    _$$ (sel) { return this.shadowRoot.querySelectorAll(sel); }

    // ── Render ───────────────────────────────────────────────────────────────
    _render() {
      const firstName = this._config.entities[0]?.name || 'RGB Light';
      const count     = this._config.entities.length;

      this.shadowRoot.innerHTML = `
        <style>${CSS}</style>
        <div class="card">
          <button class="mode-btn" id="modeBtn" style="display:none">White</button>

          <div class="left-panel">
            <div class="light-icon" id="lightIcon">
              <svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 1 7 7c0 2.62-1.44 4.9-3.57 6.12L15 17H9l-.43-1.88A7 7 0 0 1 5 9a7 7 0 0 1 7-7zm-1 18h2v1a1 1 0 0 1-2 0v-1zm-1-1h4v-1H10v1z"/></svg>
            </div>
            <div class="entity-name" id="entityName">${count === 1 ? firstName : 'RGB Lights'}</div>
            <div class="entity-area"  id="entityArea">${count > 1 ? count + ' lights' : ''}</div>
            <div class="brightness-badge" id="bBadge">—%</div>
            <div class="slider-wrap">
              <input type="range" class="main-slider" id="mainSlider"
                     min="1" max="100" value="25" data-mode="rgb">
            </div>
          </div>

          <div class="center-panel">
            <div class="disc" id="disc"></div>
          </div>

          <div class="ent-row" id="entRow"></div>

          <div class="bottom-row">
            <div class="sdot" id="sdot"></div>
            <div class="stext" id="stext">—</div>
          </div>
        </div>
      `.replace(/CSS/, CSS);

      this._rendered = true;
      this._buildFlower();
      this._buildEntBtns();
      this._bindEvents();
      this._applyMode('rgb');
      if (this._config.rgbw) this._$('#modeBtn').style.display = '';
      if (this._hass) this._updateFromHass();
    }

    // ── Flower ───────────────────────────────────────────────────────────────
    _buildFlower() {
      const disc  = this._$('#disc');
      const outer = RINGS[RINGS.length - 1];
      const discR = outer.radius + outer.size / 2 + 16;
      disc.style.width = disc.style.height = (discR * 2) + 'px';
      disc.innerHTML = '';
      const cx = discR, cy = discR;

      RINGS.forEach(ring => {
        ring.dots.forEach(([r, g, b], i) => {
          const offRad = ring.offset * Math.PI / 180;
          const angle  = ring.radius === 0
            ? 0
            : (2 * Math.PI * i / ring.count) - Math.PI / 2 + offRad;
          const x = ring.radius === 0 ? cx : cx + ring.radius * Math.cos(angle);
          const y = ring.radius === 0 ? cy : cy + ring.radius * Math.sin(angle);

          const d = document.createElement('div');
          d.className = 'dot';
          d.style.cssText = `left:${x}px;top:${y}px;width:${ring.size}px;height:${ring.size}px;background:rgb(${r},${g},${b})`;

          if (ring.radius === 0) {
            d.style.boxShadow = '0 0 6px rgba(255,255,255,0.4)';
            d.addEventListener('click', () => this._applyMode(this._mode === 'rgb' ? 'white' : 'rgb'));
          } else {
            d.addEventListener('click', () => this._onDotClick(d, [r, g, b]));
          }
          disc.appendChild(d);
        });
      });
    }

    _onDotClick(d, color) {
      const prev = this._selDot;
      if (prev) prev.classList.remove('selected');
      d.classList.add('selected');
      this._selDot = d;
      this._selectedColor = color;
      this._sendColor(color);
      this._updateEntBtns();
    }

    // ── Entity buttons ───────────────────────────────────────────────────────
    _buildEntBtns() {
      const row = this._$('#entRow');
      row.innerHTML = '';
      if (this._config.entities.length < 2) { row.style.display = 'none'; return; }
      row.style.display = 'flex';

      this._config.entities.forEach(ent => {
        const btn = document.createElement('button');
        btn.className = 'ent-btn' + (this._activeSet.has(ent.entity) ? ' active' : '');
        btn.dataset.entity = ent.entity;
        const dot = document.createElement('span'); dot.className = 'ent-dot';
        const lbl = document.createElement('span'); lbl.className = 'ent-label';
        lbl.textContent = ent.name;
        btn.appendChild(dot); btn.appendChild(lbl);
        btn.addEventListener('click', () => this._toggleEnt(ent.entity));
        row.appendChild(btn);
      });
      this._sizeEntBtns();
    }

    _sizeEntBtns() {
      const n = this._config.entities.length;
      const btns = this._$$('.ent-btn');
      let fs, pad;
      if      (n <= 2) { fs = '13px'; pad = '10px 14px'; }
      else if (n <= 4) { fs = '12px'; pad = '9px 12px'; }
      else if (n <= 6) { fs = '11px'; pad = '8px 9px'; }
      else if (n <= 9) { fs = '10px'; pad = '7px 7px'; }
      else             { fs = '9px';  pad = '6px 5px'; }
      btns.forEach(b => { b.style.fontSize = fs; b.style.padding = pad; });
    }

    _updateEntBtns() {
      this._$$('.ent-btn').forEach(btn => {
        const eid = btn.dataset.entity;
        const st  = this._entityStates[eid];
        const dot = btn.querySelector('.ent-dot');
        const active = this._activeSet.has(eid);

        if (active) {
          const glowSrc = this._selectedColor || (st && st.on ? st.rgb : null);
          if (glowSrc) {
            const [r, g, b] = glowSrc;
            btn.style.background    = `rgba(${r},${g},${b},0.15)`;
            btn.style.borderColor   = `rgba(${r},${g},${b},0.6)`;
            btn.style.color         = 'var(--primary-text-color, #e8e8ee)';
            btn.style.boxShadow     = `0 0 10px rgba(${r},${g},${b},0.65),0 4px 24px rgba(${r},${g},${b},0.5),inset 0 0 0 1px rgba(${r},${g},${b},0.25)`;
            dot.style.background    = `rgb(${r},${g},${b})`;
            dot.style.boxShadow     = `0 0 6px rgba(${r},${g},${b},0.9)`;
          } else {
            btn.style.background    = 'rgba(80,80,100,0.14)';
            btn.style.borderColor   = 'rgba(255,255,255,0.18)';
            btn.style.color         = 'var(--primary-text-color, #e8e8ee)';
            btn.style.boxShadow     = '0 2px 10px rgba(0,0,0,0.35)';
            dot.style.background    = '#555';
            dot.style.boxShadow     = 'none';
          }
        } else {
          btn.style.background  = 'rgba(34,34,42,0.8)';
          btn.style.borderColor = 'rgba(255,255,255,0.08)';
          btn.style.color       = 'var(--secondary-text-color, #7878a0)';
          btn.style.boxShadow   = 'none';
          if (st && st.on) {
            const [r, g, b] = st.rgb;
            dot.style.background = `rgb(${r},${g},${b})`;
          } else {
            dot.style.background = '#444';
          }
          dot.style.boxShadow = 'none';
        }
      });
    }

    _toggleEnt(entityId) {
      if (this._activeSet.has(entityId)) {
        this._activeSet.delete(entityId);
      } else {
        this._activeSet.add(entityId);
      }
      this._updateEntBtns();
      this._updateMainDisplay();
    }

    _activeEnts() {
      return this._config.entities.filter(e => this._activeSet.has(e.entity));
    }

    // ── Slider & mode ────────────────────────────────────────────────────────
    _updateSliderStyle() {
      const s   = this._$('#mainSlider');
      const pct = ((+s.value - +s.min) / (+s.max - +s.min)) * 100;
      s.style.background = this._mode === 'rgb'
        ? `linear-gradient(to right,#5555cc ${pct}%,#252530 ${pct}%)`
        : `linear-gradient(to right,#9999bb ${pct}%,#252530 ${pct}%)`;
      s.dataset.mode = this._mode;
    }

    _updateBadge() {
      const s = this._$('#mainSlider');
      this._$('#bBadge').textContent = s.value + '%';
    }

    _applyMode(m) {
      this._mode = m;
      const s   = this._$('#mainSlider');
      const btn = this._$('#modeBtn');
      const dots = this._$$('.dot');
      if (m === 'white') {
        if (btn) { btn.textContent = 'Color'; btn.classList.add('active'); }
        s.min = 0; s.max = 100; s.value = this._whiteVal;
        dots.forEach(d => d.classList.add('dimmed'));
      } else {
        if (btn) { btn.textContent = 'White'; btn.classList.remove('active'); }
        s.min = 1; s.max = 100; s.value = this._brightness;
        dots.forEach(d => d.classList.remove('dimmed'));
      }
      this._updateSliderStyle();
      this._updateBadge();
    }

    // ── HA state & services ──────────────────────────────────────────────────
    _updateFromHass() {
      let changed = false;
      for (const ent of this._config.entities) {
        const state = this._hass.states[ent.entity];
        if (!state) continue;
        const attrs = state.attributes || {};
        const next = {
          on:         state.state === 'on',
          rgb:        attrs.rgb_color || [255, 220, 100],
          brightness: attrs.brightness != null ? Math.round(attrs.brightness / 255 * 100) : 100,
          white:      attrs.white_value != null ? Math.round(attrs.white_value / 255 * 100) : 0,
          name:       attrs.friendly_name || ent.name,
        };
        const prev = this._entityStates[ent.entity];
        if (!prev || JSON.stringify(prev) !== JSON.stringify(next)) {
          this._entityStates[ent.entity] = next;
          changed = true;
        }
      }
      if (changed) {
        this._updateEntBtns();
        this._updateMainDisplay();
      }
    }

    _updateMainDisplay() {
      const active = this._activeEnts();
      const first  = active[0] || this._config.entities[0];
      const count  = this._config.entities.length;
      const st     = first ? this._entityStates[first.entity] : null;

      this._$('#entityName').textContent =
        active.length > 1 ? 'Multiple lights' : (first?.name || '—');
      this._$('#entityArea').textContent =
        count > 1 ? `${active.length} of ${count} selected` : '';

      const icon = this._$('#lightIcon');
      if (st && st.on) {
        const [r, g, b] = st.rgb;
        icon.style.background = `rgba(${r},${g},${b},0.22)`;
        icon.querySelector('svg').style.fill = `rgb(${r},${g},${b})`;
      } else {
        icon.style.background = 'rgba(58,58,68,0.8)';
        icon.querySelector('svg').style.fill = '#666680';
      }

      if (st) {
        const sldr = this._$('#mainSlider');
        if (this._mode === 'rgb') { this._brightness = st.brightness; sldr.value = this._brightness; }
        else                       { this._whiteVal   = st.white;      sldr.value = this._whiteVal; }
        this._updateSliderStyle();
        this._updateBadge();
      }

      // Status dot: on if any active light is on
      const anyOn = active.some(e => this._entityStates[e.entity]?.on);
      const sdot  = this._$('#sdot');
      const stext = this._$('#stext');
      sdot.className = 'sdot ' + (active.length ? (anyOn ? 'on' : 'off') : '');
      stext.textContent = active.length
        ? active.map(e => e.name).join(', ')
        : 'No entities selected';
    }

    _call(entityId, data) {
      this._hass?.callService('light', 'turn_on', { entity_id: entityId, ...data });
    }

    _sendColor([r, g, b]) {
      const bri = Math.round(this._brightness / 100 * 255);
      this._activeEnts().forEach(e => this._call(e.entity, { rgb_color: [r, g, b], brightness: bri }));
    }

    _sendBrightness(v) {
      this._brightness = v;
      const bri = Math.round(v / 100 * 255);
      this._activeEnts().forEach(e => this._call(e.entity, { brightness: bri }));
    }

    _sendWhite(v) {
      this._whiteVal = v;
      const wv  = Math.round(v / 100 * 255);
      const bri = Math.round(this._brightness / 100 * 255);
      this._activeEnts().forEach(e => this._call(e.entity, { white_value: wv, brightness: bri }));
    }

    _openMoreInfo() {
      const first = this._activeEnts()[0] || this._config.entities[0];
      if (!first) return;
      this.dispatchEvent(new CustomEvent('hass-more-info', {
        detail: { entityId: first.entity },
        bubbles: true, composed: true,
      }));
    }

    // ── Event binding ────────────────────────────────────────────────────────
    _bindEvents() {
      const slider = this._$('#mainSlider');
      slider.addEventListener('input', e => {
        if (this._mode === 'rgb') this._brightness = +e.target.value;
        else                      this._whiteVal   = +e.target.value;
        this._updateSliderStyle();
        this._updateBadge();
      });
      slider.addEventListener('change', e => {
        if (this._mode === 'rgb') this._sendBrightness(+e.target.value);
        else                      this._sendWhite(+e.target.value);
      });

      this._$('#lightIcon').addEventListener('click', () => this._openMoreInfo());

      const modeBtn = this._$('#modeBtn');
      if (modeBtn) {
        modeBtn.addEventListener('click', () =>
          this._applyMode(this._mode === 'rgb' ? 'white' : 'rgb')
        );
      }
    }
  }

  // ── Register ─────────────────────────────────────────────────────────────────
  if (!customElements.get('rgb-flower-card')) {
    customElements.define('rgb-flower-card', RgbFlowerCard);
    window.customCards = window.customCards || [];
    window.customCards.push({
      type:        'rgb-flower-card',
      name:        'RGB Flower Card',
      description: 'Flower-shaped color picker for RGB/RGBW lights',
      preview:     false,
    });
    console.info('%c RGB-FLOWER-CARD %c 1.0.0 ', 'background:#4848b0;color:#fff;padding:2px 4px;border-radius:4px 0 0 4px', 'background:#222;color:#fff;padding:2px 4px;border-radius:0 4px 4px 0');
  }

})();

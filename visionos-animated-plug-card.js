class VisionOSAnimatedPlugCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = {};
  }

  setConfig(config) {
    if (!config || !config.switch_entity || !config.power_entity) {
      throw new Error('Bitte switch_entity und power_entity konfigurieren.');
    }
    this._config = {
      name: 'Kühlschrank Küche',
      switch_entity: config.switch_entity,
      power_entity: config.power_entity,
      size: 'standard',
      ...config,
    };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  static getConfigElement() { return document.createElement('visionos-animated-plug-card-editor'); }

  getCardSize() { return this._config.size === 'compact' ? 2 : this._config.size === 'large' ? 4 : 3; }

  // Native sizing controls for Home Assistant Sections view (Dashboard > Layout).
  getGridOptions() {
    return {
      columns: 6,
      rows: this._config.size === 'compact' ? 2 : this._config.size === 'large' ? 4 : 3,
      min_columns: 2,
      min_rows: 2,
      max_columns: 12,
      max_rows: 12,
    };
  }

  _toggle() {
    if (!this._hass || !this._config.switch_entity) return;
    const state = this._hass.states[this._config.switch_entity];
    if (!state) return;
    this._hass.callService('switch', state.state === 'on' ? 'turn_off' : 'turn_on', {
      entity_id: this._config.switch_entity,
    });
  }

  _render() {
    if (!this._hass || !this._config.switch_entity) return;
    const sw = this._hass.states[this._config.switch_entity];
    const power = this._hass.states[this._config.power_entity];
    const on = sw?.state === 'on';
    const rawPower = power?.state;
    const numericPower = Number(rawPower);
    const powerText = rawPower !== undefined && rawPower !== 'unavailable' && rawPower !== 'unknown' && Number.isFinite(numericPower)
      ? `${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(numericPower)} ${power?.attributes?.unit_of_measurement || 'W'}`
      : '– W';
    const name = this._config.name || sw?.attributes?.friendly_name || 'Steckdose';
    const dimensions = { compact: { height: 148, main: 68, plugW: 112, plugH: 72, padding: 14 }, standard: { height: 184, main: 105, plugW: 150, plugH: 100, padding: 19 }, large: { height: 230, main: 142, plugW: 184, plugH: 132, padding: 23 } };
    const dim = dimensions[this._config.size] || dimensions.standard;
    const cardHeight = dim.height;

    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; width:100%; min-width:0; } 
        * { box-sizing:border-box; }
        .card {
          position:relative; isolation:isolate; overflow:hidden;
          min-height:${cardHeight}px; padding:${dim.padding}px 20px ${Math.max(12, dim.padding - 2)}px;
          border-radius:28px; color:var(--primary-text-color, #f5f7fb);
          background:
            radial-gradient(ellipse at 24% 48%, rgba(37,156,255,.17), transparent 43%),
            linear-gradient(145deg, rgba(255,255,255,.145), rgba(255,255,255,.045));
          border:1px solid rgba(255,255,255,.19);
          box-shadow:0 12px 32px rgba(0,0,0,.24), inset 0 1px 0 rgba(255,255,255,.2);
          -webkit-backdrop-filter:blur(24px) saturate(170%); backdrop-filter:blur(24px) saturate(170%);
          font-family:var(--primary-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
        }
        .card:before { content:""; position:absolute; inset:-45% auto auto -18%; width:72%; height:150%;
          background:radial-gradient(ellipse, rgba(65,174,255,.12), transparent 66%); z-index:-1; pointer-events:none; }
        .top { display:flex; align-items:center; gap:12px; position:relative; z-index:2; }
        .icon { width:43px; height:43px; display:grid; place-items:center; border-radius:15px;
          color:${on ? '#75caff' : '#a6afbd'}; background:rgba(255,255,255,.085);
          border:1px solid rgba(255,255,255,.12); }
        ha-icon { --mdc-icon-size:24px; }
        .titles { min-width:0; flex:1; }
        .name { font-size:15px; font-weight:650; letter-spacing:.1px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .status { margin-top:4px; font-size:11px; letter-spacing:.8px; text-transform:uppercase; color:${on ? '#79d99a' : 'var(--secondary-text-color, #a5adba)'}; }
        .power { font-size:13px; font-weight:650; font-variant-numeric:tabular-nums; color:var(--primary-text-color,#fff); }
        .main { height:${dim.main}px; display:flex; align-items:center; justify-content:center; position:relative; margin-top:2px; }
        .plug-stage { width:${dim.plugW}px; height:${dim.plugH}px; position:relative; display:grid; place-items:center; }
        .plug-halo { position:absolute; width:104px; height:72px; border-radius:50%; background:radial-gradient(ellipse, rgba(61,177,255,.28), rgba(61,177,255,.06) 48%, transparent 72%); filter:blur(7px); opacity:${on ? '1' : '.35'}; transition:opacity .35s ease; }
        .plug-svg { width:${Math.round(dim.plugW * .75)}px; height:${Math.round(dim.plugH * .92)}px; position:relative; z-index:1; overflow:visible; filter:drop-shadow(0 0 8px rgba(63,177,255,.38)); animation:plugFloat 3.8s ease-in-out infinite; }
        .plug-body { fill:url(#bodyShell); stroke:rgba(235,248,255,.88); stroke-width:1.15; }
        .plug-metal { fill:url(#pinMetal); stroke:#f5fbff; stroke-width:.8; filter:url(#pinShadow); }
        .plug-cable { fill:none; stroke:url(#cableRubber); stroke-width:9; stroke-linecap:round; }
        .plug-cable-core { fill:none; stroke:rgba(255,255,255,.42); stroke-width:1.2; stroke-linecap:round; }
        .plug-ridge { fill:none; stroke:rgba(5,35,62,.32); stroke-width:1.2; }
        .plug-detail { fill:none; stroke:rgba(255,255,255,.48); stroke-width:1; stroke-linecap:round; }
        .energy-flow { fill:none; stroke:${on ? '#8de1ff' : '#82909d'}; stroke-width:2.4; stroke-linecap:round; stroke-dasharray:3 10; animation:flow 1.15s linear infinite; opacity:${on ? '.95' : '.2'}; }
        .plug-glint { fill:none; stroke:rgba(255,255,255,.7); stroke-width:2; stroke-linecap:round; opacity:.65; }
        .plug-svg.off { filter:grayscale(.8) drop-shadow(0 0 3px rgba(140,155,170,.15)); animation:none; opacity:.62; }
        .plug-stage:after { content:""; position:absolute; bottom:5px; width:74px; height:9px; border-radius:50%; background:rgba(0,0,0,.32); filter:blur(7px); }
        .bottom { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; position:relative; z-index:2; }
        .caption { color:var(--secondary-text-color,#aab3c0); font-size:11px; letter-spacing:.25px; margin-bottom:4px; }
        .value { font-size:${this._config.size === 'compact' ? 21 : this._config.size === 'large' ? 29 : 24}px; line-height:1; font-weight:680; letter-spacing:-.7px; font-variant-numeric:tabular-nums; }
        button { border:1px solid rgba(255,255,255,.18); color:#fff; cursor:pointer; border-radius:999px; padding:9px 15px;
          min-width:86px; background:${on ? 'linear-gradient(135deg,rgba(52,199,89,.3),rgba(52,199,89,.12))' : 'rgba(255,255,255,.08)'};
          box-shadow:inset 0 1px 0 rgba(255,255,255,.16); font:600 12px inherit; transition:transform .15s ease, background .2s ease; }
        button:active { transform:scale(.96); }
        @keyframes plugFloat { 0%,100% { transform:translateY(1px) rotate(-2deg); } 50% { transform:translateY(-5px) rotate(2deg); } }
        @keyframes flow { to { stroke-dashoffset:-26; } }
        @media (prefers-reduced-motion: reduce) { .plug-svg,.energy-flow { animation:none; } }
      </style>
      <ha-card class="card">
        <div class="top">
          <div class="icon"><ha-icon icon="mdi:fridge"></ha-icon></div>
          <div class="titles"><div class="name">${this._escape(name)}</div><div class="status">${on ? '● Aktiv' : '○ Ausgeschaltet'}</div></div>
          <div class="power">${this._escape(powerText)}</div>
        </div>
        <div class="main" aria-hidden="true"><div class="plug-stage">
          <div class="plug-halo"></div>
          <svg class="plug-svg ${on ? '' : 'off'}" viewBox="0 0 160 140" role="img" aria-label="${on ? 'Stecker aktiv' : 'Stecker ausgeschaltet'}">
            <defs>
              <linearGradient id="bodyShell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".16" stop-color="#d9efff"/><stop offset=".42" stop-color="#82bfe9"/><stop offset=".72" stop-color="#367eae"/><stop offset="1" stop-color="#123957"/></linearGradient>
              <linearGradient id="bodySide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#16466b"/><stop offset=".5" stop-color="#2e719f"/><stop offset="1" stop-color="#0c2d49"/></linearGradient>
              <linearGradient id="pinMetal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#526d80"/><stop offset=".2" stop-color="#f8fdff"/><stop offset=".48" stop-color="#a9c5d8"/><stop offset=".72" stop-color="#ffffff"/><stop offset="1" stop-color="#647f91"/></linearGradient>
              <linearGradient id="cableRubber" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#52677b"/><stop offset=".35" stop-color="#172b3b"/><stop offset=".72" stop-color="#091722"/><stop offset="1" stop-color="#40586b"/></linearGradient>
              <radialGradient id="faceGlow" cx="28%" cy="18%" r="85%"><stop offset="0" stop-color="#ffffff" stop-opacity=".72"/><stop offset=".35" stop-color="#c9edff" stop-opacity=".2"/><stop offset="1" stop-color="#0c3150" stop-opacity=".12"/></radialGradient>
              <filter id="pinShadow" x="-60%" y="-30%" width="220%" height="180%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.8" result="blur"/><feOffset dy="1.5"/><feComponentTransfer><feFuncA type="linear" slope=".55"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
            </defs>
            <!-- Flexible rubber cable and molded strain relief -->
            <path class="plug-cable" d="M79 91 C79 111 91 120 111 120 C130 120 139 111 139 99"/>
            <path class="plug-cable-core" d="M79 91 C79 111 91 120 111 120 C130 120 139 111 139 99"/>
            <path class="energy-flow" d="M79 91 C79 111 91 120 111 120 C130 120 139 111 139 99"/>
            <g transform="translate(0 2)">
              <path d="M69 84 L69 97 Q69 103 75 105 L84 105 Q90 103 90 97 L90 84" fill="url(#bodySide)" stroke="rgba(220,244,255,.45)" stroke-width="1"/>
              <path d="M72 89 V98 M77 90 V100 M82 90 V100 M87 89 V98" class="plug-ridge"/>
            </g>
            <!-- Rounded Schuko-style plug housing, shown in a slight 3D perspective -->
            <path d="M42 47 Q42 27 61 23 L99 18 Q119 16 124 35 L130 66 Q134 87 113 94 L78 103 Q57 108 49 89 Z" fill="#071d30" opacity=".55" filter="url(#softShadow)" transform="translate(2 3)"/>
            <path class="plug-body" d="M38 43 Q38 25 57 21 L96 16 Q116 14 122 33 L129 64 Q133 84 112 92 L77 101 Q56 106 47 87 Z"/>
            <path d="M39 44 Q39 27 58 23 L96 18 Q113 16 119 32 L126 63 Q130 81 111 88 L77 97 Q58 102 50 85 Z" fill="url(#faceGlow)"/>
            <path d="M49 38 Q52 28 64 26 L96 22 Q108 20 113 31" class="plug-detail"/>
            <path d="M53 88 Q65 99 79 94 L111 86" fill="none" stroke="rgba(4,31,52,.35)" stroke-width="2"/>
            <!-- Two rounded metal pins with reflective highlights -->
            <g transform="rotate(-8 70 28)"><rect class="plug-metal" x="56" y="1" width="11" height="34" rx="5.5"/><path d="M59 6 V26" stroke="rgba(255,255,255,.9)" stroke-width="1.5" stroke-linecap="round"/></g>
            <g transform="rotate(-8 105 23)"><rect class="plug-metal" x="92" y="-3" width="11" height="34" rx="5.5"/><path d="M95 2 V22" stroke="rgba(255,255,255,.9)" stroke-width="1.5" stroke-linecap="round"/></g>
            <!-- Subtle molded detail and polished rim -->
            <path d="M47 48 Q48 39 59 36 L99 29 Q112 27 116 40" class="plug-detail"/>
            <path d="M58 77 Q62 86 73 83 L109 74" fill="none" stroke="rgba(255,255,255,.24)" stroke-width="1.2" stroke-linecap="round"/>
            <circle cx="85" cy="60" r="5.5" fill="rgba(7,38,62,.38)" stroke="rgba(255,255,255,.35)" stroke-width="1"/>
            <circle cx="85" cy="60" r="1.8" fill="#e9f8ff" opacity=".8"/>
          </svg>
        </div></div>
        <div class="bottom">
          <div><div class="caption">Aktuelle Leistungsaufnahme</div><div class="value">${this._escape(powerText)}</div></div>
          <button type="button" aria-label="Steckdose ${on ? 'ausschalten' : 'einschalten'}">${on ? 'EIN' : 'AUS'}</button>
        </div>
      </ha-card>`;
    this.shadowRoot.querySelector('button')?.addEventListener('click', () => this._toggle());
  }

  _escape(value) {
    return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
}

if (!customElements.get('visionos-animated-plug-card')) {
  customElements.define('visionos-animated-plug-card', VisionOSAnimatedPlugCard);
}

class VisionOSAnimatedPlugCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = {};
  }

  setConfig(config) {
    this._config = { size: 'standard', ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  _render() {
    if (!this._hass) return;
    this.shadowRoot.innerHTML = `<style>ha-form { display:block; }</style><ha-form></ha-form>`;
    const form = this.shadowRoot.querySelector('ha-form');
    form.hass = this._hass;
    form.data = this._config;
    form.schema = [
      { name: 'name', selector: { text: {} } },
      { name: 'switch_entity', required: true, selector: { entity: { domain: 'switch' } } },
      { name: 'power_entity', required: true, selector: { entity: { domain: 'sensor' } } },
      { name: 'size', selector: { select: { options: [
        { label: 'Kompakt', value: 'compact' },
        { label: 'Standard', value: 'standard' },
        { label: 'Groß', value: 'large' },
      ], mode: 'dropdown' } } },
    ];
    form.computeLabel = (schema) => ({ name: 'Name', switch_entity: 'Schalter-Entität', power_entity: 'Leistungs-Sensor', size: 'Darstellungsgröße' })[schema.name] || schema.name;
    form.addEventListener('value-changed', (ev) => {
      ev.stopPropagation();
      this._config = { ...this._config, ...ev.detail.value };
      this.dispatchEvent(new CustomEvent('config-changed', {
        detail: { config: this._config }, bubbles: true, composed: true,
      }));
    });
  }
}

if (!customElements.get('visionos-animated-plug-card-editor')) {
  customElements.define('visionos-animated-plug-card-editor', VisionOSAnimatedPlugCardEditor);
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'visionos-animated-plug-card',
  name: 'VisionOS Animated Plug Card',
  description: 'Liquid-Glass-Steckdosenkarte mit animiertem Stecker; Größe im Dashboard-Layout anpassbar.',
  preview: true,
  configurable: true,
});

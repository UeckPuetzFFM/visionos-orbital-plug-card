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
      ...config,
    };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() { return 3; }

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

    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; }
        * { box-sizing:border-box; }
        .card {
          position:relative; isolation:isolate; overflow:hidden;
          min-height:184px; padding:19px 20px 17px;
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
        .main { height:105px; display:flex; align-items:center; justify-content:center; position:relative; margin-top:2px; }
        .plug-stage { width:150px; height:100px; position:relative; display:grid; place-items:center; }
        .plug-halo { position:absolute; width:104px; height:72px; border-radius:50%; background:radial-gradient(ellipse, rgba(61,177,255,.28), rgba(61,177,255,.06) 48%, transparent 72%); filter:blur(7px); opacity:${on ? '1' : '.35'}; transition:opacity .35s ease; }
        .plug-svg { width:112px; height:92px; position:relative; z-index:1; overflow:visible; filter:drop-shadow(0 0 8px rgba(63,177,255,.38)); animation:plugFloat 3.8s ease-in-out infinite; }
        .plug-body { fill:url(#plugFill); stroke:rgba(220,244,255,.92); stroke-width:1.6; }
        .plug-metal { fill:#d8f3ff; stroke:#fff; stroke-width:1; filter:drop-shadow(0 0 4px rgba(130,215,255,.7)); }
        .plug-cable { fill:none; stroke:rgba(180,220,246,.72); stroke-width:7; stroke-linecap:round; }
        .plug-cable-core { fill:none; stroke:rgba(255,255,255,.38); stroke-width:1.5; stroke-linecap:round; }
        .energy-flow { fill:none; stroke:${on ? '#8de1ff' : '#82909d'}; stroke-width:2.4; stroke-linecap:round; stroke-dasharray:3 10; animation:flow 1.15s linear infinite; opacity:${on ? '.95' : '.2'}; }
        .plug-glint { fill:none; stroke:rgba(255,255,255,.7); stroke-width:2; stroke-linecap:round; opacity:.65; }
        .plug-svg.off { filter:grayscale(.8) drop-shadow(0 0 3px rgba(140,155,170,.15)); animation:none; opacity:.62; }
        .plug-stage:after { content:""; position:absolute; bottom:5px; width:74px; height:9px; border-radius:50%; background:rgba(0,0,0,.32); filter:blur(7px); }
        .bottom { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; position:relative; z-index:2; }
        .caption { color:var(--secondary-text-color,#aab3c0); font-size:11px; letter-spacing:.25px; margin-bottom:4px; }
        .value { font-size:24px; line-height:1; font-weight:680; letter-spacing:-.7px; font-variant-numeric:tabular-nums; }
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
          <svg class="plug-svg ${on ? '' : 'off'}" viewBox="0 0 140 110" role="img" aria-label="${on ? 'Stecker aktiv' : 'Stecker ausgeschaltet'}">
            <defs><linearGradient id="plugFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7f8ff"/><stop offset=".28" stop-color="#86cfff"/><stop offset=".7" stop-color="#287fc2"/><stop offset="1" stop-color="#123e68"/></linearGradient></defs>
            <path class="plug-cable" d="M72 71 C72 91 88 93 105 93 C116 93 122 88 122 80"/>
            <path class="plug-cable-core" d="M72 71 C72 91 88 93 105 93 C116 93 122 88 122 80"/>
            <path class="energy-flow" d="M72 71 C72 91 88 93 105 93 C116 93 122 88 122 80"/>
            <rect class="plug-metal" x="49" y="7" width="10" height="25" rx="4"/>
            <rect class="plug-metal" x="81" y="7" width="10" height="25" rx="4"/>
            <path class="plug-body" d="M42 29 Q42 22 50 22 H90 Q98 22 98 30 V55 Q98 76 77 79 H63 Q42 76 42 55 Z"/>
            <path class="plug-glint" d="M50 32 Q50 28 56 28 H84"/>
            <circle cx="70" cy="51" r="7" fill="rgba(9,53,91,.55)" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>
            <circle cx="70" cy="51" r="2.5" fill="#dff7ff"/>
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

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'visionos-animated-plug-card',
  name: 'VisionOS Animated Plug Card',
  description: 'Liquid-Glass-Steckdosenkarte mit animiertem Stecker und Energiefluss.',
  preview: true,
});

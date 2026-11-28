class VisionOSOrbitalPlugCard extends HTMLElement {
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
        .orbital { width:104px; height:76px; position:absolute; border:1px solid rgba(112,198,255,.42); border-radius:50%; transform:rotate(-25deg);
          filter:drop-shadow(0 0 5px rgba(59,174,255,.42)); animation:orbit 12s linear infinite; }
        .orbital:after { content:""; position:absolute; width:7px; height:7px; border-radius:50%; background:#9ce1ff;
          box-shadow:0 0 10px 3px rgba(76,190,255,.8); left:13px; top:7px; }
        .orbital.two { width:91px; height:64px; transform:rotate(57deg); border-color:rgba(172,218,255,.28); animation:orbitReverse 16s linear infinite; }
        .orbital.two:after { width:5px; height:5px; left:auto; right:12px; top:8px; background:#d4f1ff; }
        .core { width:59px; height:59px; border-radius:50%; display:grid; place-items:center; position:relative;
          background:radial-gradient(circle at 34% 27%, #d7f4ff 0%, #75caff 13%, #248fe2 43%, #12518f 74%, #092b50 100%);
          box-shadow:0 0 18px rgba(40,158,255,.45), 0 0 42px rgba(40,158,255,.18), inset -5px -7px 13px rgba(0,20,55,.38), inset 3px 3px 8px rgba(255,255,255,.62);
          opacity:${on ? '1' : '.48'}; transition:opacity .35s ease, filter .35s ease; filter:${on ? 'saturate(1)' : 'grayscale(.55)'}; }
        .core:after { content:""; position:absolute; inset:5px 8px auto 9px; height:17px; border-radius:50%; background:linear-gradient(180deg,rgba(255,255,255,.5),transparent); filter:blur(2px); }
        .bottom { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; position:relative; z-index:2; }
        .caption { color:var(--secondary-text-color,#aab3c0); font-size:11px; letter-spacing:.25px; margin-bottom:4px; }
        .value { font-size:24px; line-height:1; font-weight:680; letter-spacing:-.7px; font-variant-numeric:tabular-nums; }
        button { border:1px solid rgba(255,255,255,.18); color:#fff; cursor:pointer; border-radius:999px; padding:9px 15px;
          min-width:86px; background:${on ? 'linear-gradient(135deg,rgba(52,199,89,.3),rgba(52,199,89,.12))' : 'rgba(255,255,255,.08)'};
          box-shadow:inset 0 1px 0 rgba(255,255,255,.16); font:600 12px inherit; transition:transform .15s ease, background .2s ease; }
        button:active { transform:scale(.96); }
        @keyframes orbit { to { transform:rotate(335deg); } }
        @keyframes orbitReverse { to { transform:rotate(-303deg); } }
        @media (prefers-reduced-motion: reduce) { .orbital,.orbital.two { animation:none; } }
      </style>
      <ha-card class="card">
        <div class="top">
          <div class="icon"><ha-icon icon="mdi:fridge"></ha-icon></div>
          <div class="titles"><div class="name">${this._escape(name)}</div><div class="status">${on ? '● Aktiv' : '○ Ausgeschaltet'}</div></div>
          <div class="power">${this._escape(powerText)}</div>
        </div>
        <div class="main" aria-hidden="true"><div class="orbital"></div><div class="orbital two"></div><div class="core"></div></div>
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

if (!customElements.get('visionos-orbital-plug-card')) {
  customElements.define('visionos-orbital-plug-card', VisionOSOrbitalPlugCard);
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'visionos-orbital-plug-card',
  name: 'VisionOS Orbital Plug Card',
  description: 'Liquid-Glass-Steckdosenkarte mit animierter Energie-Kugel.',
  preview: true,
});

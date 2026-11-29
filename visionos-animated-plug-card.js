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
        .plug-stage { width:100%; height:${dim.plugH}px; position:relative; display:grid; place-items:center; overflow:visible; }
        .plug-halo { position:absolute; width:70%; height:80%; border-radius:50%; background:radial-gradient(ellipse, rgba(55,210,125,.30), rgba(55,210,125,.07) 48%, transparent 72%); filter:blur(12px); opacity:${on ? '1' : '.12'}; transition:opacity .45s ease; }
        .plug-art { width:min(100%, ${Math.round(dim.plugW * 1.65)}px); height:100%; object-fit:contain; position:relative; z-index:1; filter:${on ? 'drop-shadow(0 0 12px rgba(69,220,145,.22))' : 'grayscale(.72) brightness(.72) drop-shadow(0 0 4px rgba(140,155,170,.12))'}; transition:filter .45s ease, transform .45s ease; animation:${on ? 'plugFloat 4.8s ease-in-out infinite' : 'none'}; }
        .energy-sheen { position:absolute; z-index:2; width:52%; height:3px; border-radius:50%; left:24%; top:53%; pointer-events:none; opacity:${on ? '.75' : '0'}; background:linear-gradient(90deg, transparent, rgba(126,255,190,.9), transparent); filter:blur(2px); animation:energyPulse 2.2s ease-in-out infinite; transition:opacity .4s ease; }
        .plug-stage:after { content:""; position:absolute; bottom:0; width:45%; height:8px; border-radius:50%; background:rgba(0,0,0,.32); filter:blur(7px); }
        .bottom { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; position:relative; z-index:2; }
        .caption { color:var(--secondary-text-color,#aab3c0); font-size:11px; letter-spacing:.25px; margin-bottom:4px; }
        .value { font-size:${this._config.size === 'compact' ? 21 : this._config.size === 'large' ? 29 : 24}px; line-height:1; font-weight:680; letter-spacing:-.7px; font-variant-numeric:tabular-nums; }
        button { border:1px solid rgba(255,255,255,.18); color:#fff; cursor:pointer; border-radius:999px; padding:9px 15px;
          min-width:86px; background:${on ? 'linear-gradient(135deg,rgba(52,199,89,.3),rgba(52,199,89,.12))' : 'rgba(255,255,255,.08)'};
          box-shadow:inset 0 1px 0 rgba(255,255,255,.16); font:600 12px inherit; transition:transform .15s ease, background .2s ease; }
        button:active { transform:scale(.96); }
        @keyframes plugFloat { 0%,100% { transform:translateY(1px) scale(1); } 50% { transform:translateY(-4px) scale(1.012); } }
        @keyframes energyPulse { 0%,100% { transform:translateX(-12px); opacity:.25; } 50% { transform:translateX(12px); opacity:.9; } }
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
          <img class="plug-art" src="${this._escape(new URL('./sonoff-s60zbtpf-3d.png', import.meta.url).href)}" alt="Sonoff S60ZBTPF Smart Plug" />
          <div class="energy-sheen"></div>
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
  description: 'VisionOS-Steckdosenkarte mit Sonoff S60ZBTPF 3D-Illustration, Leistungsanzeige und Schaltfunktion.',
  preview: true,
  configurable: true,
});

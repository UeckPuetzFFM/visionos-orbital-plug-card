# VisionOS Animated Plug Card

Custom Lovelace card for Home Assistant, styled around the Sonoff S60ZBTPF smart plug. Version 2.0.1 uses the supplied 3D product illustration, a power readout, switch control and subtle state animation.

## Installation with HACS

1. Copy the repository folder to your GitHub repository, keeping both files `visionos-animated-plug-card.js` and `sonoff-s60zbtpf-3d.png` together.
2. Add the repository in HACS as a custom repository (category: Dashboard), then install/update the card.
3. The image URL is resolved relative to the JavaScript module (`new URL('./sonoff-s60zbtpf-3d.png', import.meta.url)`), so it continues to work when the HACS repository slug or frontend resource path differs. Keep the PNG in the same folder as the JavaScript file.
4. Hard-refresh the browser after updating.

## Configuration

```yaml
type: custom:visionos-animated-plug-card
name: Kühlschrank Küche
switch_entity: switch.stecker_kuhlschrank_kuche
power_entity: sensor.stecker_kuhlschrank_kuche_power
size: standard
```

The visual editor configures the name, switch, power sensor and visual size (`compact`, `standard`, `large`). The default entities above match the original project setup.

## Sections layout

The card exposes native Home Assistant Sections sizing through `getGridOptions()`. Adjust width and height in the dashboard's Layout controls. The `size` option changes the internal visual scale, independently of the grid footprint.

## Notes

- ON: green halo, subtle energy shimmer and gentle floating motion. OFF: illustration is dimmed and desaturated.
- The image itself is a static 3D illustration; state effects are applied by the card. The power reading is taken live from the configured sensor.
- The card calls the standard `switch.turn_on` / `switch.turn_off` services.

## License

MIT

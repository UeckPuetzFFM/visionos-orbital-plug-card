# VisionOS Animated Plug Card

Custom Lovelace card for Home Assistant with a floating realistic animated plug, flowing energy effect, power reading and switch control.

## Installation with HACS

1. Add this repository in HACS as a custom repository (category: Dashboard).
2. Install **VisionOS Animated Plug Card**.
3. Add the card to a dashboard.

## Configuration

```yaml
type: custom:visionos-animated-plug-card
name: Kühlschrank Küche
switch_entity: switch.stecker_kuhlschrank_kuche
power_entity: sensor.stecker_kuhlschrank_kuche_power
size: standard
```

The visual editor configures the name, switch, power sensor and visual size (compact, standard, large).

## Adjust card dimensions in the dashboard Layout page

The card no longer uses fixed pixel `width` or `height` settings. It exposes native Home Assistant grid sizing through `getGridOptions()`. In a **Sections** dashboard, open the dashboard in edit mode, select the card, and use the **Layout** controls to adjust its grid columns (width) and rows (height). The card fills the available grid area.

The `size` option controls the internal visual scale of the plug and content; it is separate from the card's grid footprint.

Example YAML for Sections dashboards (grid dimensions are in grid units, not pixels):

```yaml
grid_options:
  columns: 6
  rows: 3
```

The available layout controls depend on the dashboard view type. Native grid sizing is provided by Home Assistant Sections view; other view types may control card width through their own layout.

## Options

| Option | Required | Description |
|---|---:|---|
| `switch_entity` | yes | Switch entity to control |
| `power_entity` | yes | Power sensor entity |
| `name` | no | Display name |
| `size` | no | Internal visual scale: `compact`, `standard`, `large` |

## License

MIT

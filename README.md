# VisionOS Orbital Plug Card

Eigenständige Home-Assistant-Lovelace-Custom-Card für eine schaltbare Steckdose mit Leistungsanzeige.

## Installation

1. Datei `visionos-orbital-plug-card.js` nach `/config/www/` kopieren.
2. In Home Assistant unter **Einstellungen → Dashboards → Ressourcen** eine Ressource hinzufügen:
   - URL: `/local/visionos-orbital-plug-card.js`
   - Typ: `JavaScript-Modul`
3. Dashboard neu laden (Browser-Hard-Reload).
4. Karte mit folgendem YAML einfügen:

```yaml
type: custom:visionos-orbital-plug-card
name: Kühlschrank Küche
switch_entity: switch.stecker_kuhlschrank_kuche
power_entity: sensor.stecker_kuhlschrank_kuche_power
```

Die Karte ruft zum Schalten den Home-Assistant-Dienst `switch.turn_on` bzw. `switch.turn_off` auf. Die Leistungsanzeige übernimmt den Zahlenwert und die Einheit direkt vom Sensor.

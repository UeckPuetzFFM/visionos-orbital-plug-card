# VisionOS Orbital Plug Card

Eine eigenständige Home-Assistant-Lovelace-Karte im VisionOS-Stil mit eingebetteter 3D-Illustration des Sonoff S60ZBTPF.

## Installation über HACS

1. In Home Assistant HACS öffnen.
2. Über **⋮ → Benutzerdefinierte Repositories** dieses Repository hinzufügen:
   `https://github.com/UeckPuetzFFM/visionos-orbital-plug-card`
3. Kategorie **Dashboard** auswählen.
4. **VisionOS Orbital Plug Card** installieren.
5. Falls HACS die Ressource nicht automatisch registriert, unter **Einstellungen → Dashboards → Ressourcen** ergänzen:
   - URL: `/hacsfiles/visionos-orbital-plug-card/visionos-orbital-plug-card.js`
   - Typ: `JavaScript-Modul`
6. Browser-Cache hart neu laden (`Cmd + Shift + R` auf macOS).

## Kartenkonfiguration

```yaml
type: custom:visionos-animated-plug-card
name: Kühlschrank Küche
switch_entity: switch.stecker_kuhlschrank_kuche
power_entity: sensor.stecker_kuhlschrank_kuche_power
size: standard
```

Größen: `compact`, `standard`, `large`.

## Version 2.0.4

- Minimalistische Darstellung mit ausschließlich 3D-Stecker und grünem Orbitalring.
- Name, Status, Watt-Anzeige und Schaltfläche sind ausgeblendet; bestehende Entitätskonfiguration bleibt kompatibel.

## Version 2.0.3

- HACS-Paketstruktur auf das tatsächliche Repository `visionos-orbital-plug-card` abgestimmt.
- Distributable JavaScript-Datei passend zum Repository benannt.
- 3D-Bild bleibt als Data-URL direkt in der JavaScript-Datei eingebettet; keine separate Bilddatei oder `/local/`-Bildressource erforderlich.
- Bestehender Lovelace-Kartentyp und die Konfigurationsoptionen bleiben erhalten.

## Hinweis

Das ZIP enthält den vollständigen Inhalt, der in das Wurzelverzeichnis des bestehenden GitHub-Repositories übernommen werden soll. Vorhandene Dateien können dabei gezielt ersetzt werden.

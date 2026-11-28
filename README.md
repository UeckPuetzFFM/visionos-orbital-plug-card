# VisionOS Animated Plug Card

Eine eigenständige Home Assistant Lovelace-Custom-Card im VisionOS-/Liquid-Glass-Stil. Die Karte zeigt den Status einer schaltbaren Steckdose, die aktuelle Leistungsaufnahme und eine animierten, leuchtenden Netzstecker mit sichtbarem Energiefluss.

## Vorschau

- Dunkle, transparente Glasoberfläche
- Schwebender, animierter Netzstecker mit leuchtendem Energiefluss
- Dezenter Lichtschein, Glasreflexe und Zustandsanimation
- Anzeige des Schaltzustands (EIN/AUS)
- Aktuelle Leistung mit Einheit aus dem Leistungssensor
- Integrierter Schalter über Home Assistant `switch.turn_on` / `switch.turn_off`
- Berücksichtigt `prefers-reduced-motion`

## Voraussetzungen

- Home Assistant mit Lovelace-Dashboards
- Eine `switch`-Entität
- Ein Leistungssensor, z. B. in Watt

## Installation über HACS

1. Öffne **HACS → ⋮ → Benutzerdefinierte Repositories**.
2. Füge die URL dieses GitHub-Repositories hinzu.
3. Wähle als Kategorie **Dashboard**.
4. Installiere **VisionOS Animated Plug Card**.
5. Lade die Home-Assistant-Oberfläche neu.

Falls HACS die Karte nicht automatisch als Ressource registriert, füge unter **Einstellungen → Dashboards → Ressourcen** Folgendes hinzu:

- URL: `/hacsfiles/visionos-animated-plug-card/visionos-animated-plug-card.js`
- Ressourcentyp: **JavaScript-Modul**

## Manuelle Installation

1. Kopiere `visionos-animated-plug-card.js` nach `/config/www/`.
2. Füge unter **Einstellungen → Dashboards → Ressourcen** eine Ressource hinzu:
   - URL: `/local/visionos-animated-plug-card.js`
   - Ressourcentyp: **JavaScript-Modul**
3. Lade das Dashboard neu (gegebenenfalls Browser-Cache mit `Cmd + Shift + R` bzw. `Ctrl + F5` leeren).

## Konfiguration

```yaml
type: custom:visionos-animated-plug-card
name: Kühlschrank Küche
switch_entity: switch.stecker_kuhlschrank_kuche
power_entity: sensor.stecker_kuhlschrank_kuche_power
```

### Optionen

| Option | Erforderlich | Beschreibung |
|---|---:|---|
| `switch_entity` | Ja | Entity-ID der schaltbaren Steckdose (`switch.*`) |
| `power_entity` | Ja | Entity-ID des Leistungssensors |
| `name` | Nein | Angezeigter Name; Standard: `Kühlschrank Küche` |

## Entwicklung

Die Karte ist als einzelne JavaScript-Datei umgesetzt und verwendet die Home-Assistant-Frontend-API. Es ist kein Build-Schritt erforderlich.

## Versionshinweise

### 1.1.0
- Orbital-Kugel durch animierten Netzstecker ersetzt
- Bewegter Energiefluss entlang des Kabels
- Bestehende Entitäten und Schaltfunktion beibehalten

### 1.0.0
- Erste öffentliche Version
- VisionOS-/Liquid-Glass-Oberfläche
- Animierte Orbital-Kugel
- Anzeige von Schaltzustand und Leistung
- Integrierte Ein-/Ausschaltfunktion

## Hinweise

Dies ist ein Community-Projekt und kein offizielles Home-Assistant-Produkt. Vor dem produktiven Einsatz bitte in einem eigenen Dashboard testen.

<div align="center">

# dsh-biz-intel

**Unternehmensregister, Risikoprüfung und mehrstufige Beteiligungsanalyse mit TTL-Cache & Tagesbudget-Guard für DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Controlled Local Cache + Keyseam Ref · Zero-Config

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

`dsh-biz-intel` (Cordis ID: `perrylink-biz-intel`) kombiniert lokalen TTL-Cache, einen harten Tagesbudget-Schutzschalter und zyklenfreie mehrstufige Beteiligungsanalyse für Due-Diligence-Prüfungen, um unkontrollierte API-Kosten zu verhindern.

## Kernfunktionen

- **Lokaler TTL-Cache zuerst**: Vermeidet doppelte API-Kosten bei wiederholten Abfragen.
- **Tagesbudget-Schutzschalter**: Blockiert kostenpflichtige externe Aufrufe bei Erreichen des Limits.
- **Zyklenfreie Beteiligungsketten**: Ermittelt wirtschaftlich Berechtigte und Überkreuzbeteiligungen.
- **Keine Klartext-Zugangsdaten**: Externe API-Keys werden über `dsh-keyseam` verwaltet.

## Werkzeuge

| Werkzeug | Risikostufe | Beschreibung |
| --- | --- | --- |
| `biz_lookup_profile` | R0 Cache-First-Lesen | Fragt Registerdaten, Betriebsstatus, Stammkapital und USCC ab |
| `biz_check_risks` | R0 Cache-First-Lesen | Prüft Rechtsstreitigkeiten, Vollstreckungen, Auffälligkeiten und Sanktionen |
| `biz_equity_trace` | R0 Cache-First-Lesen | Berechnet mehrstufige Beteiligungen und wirtschaftlich Berechtigte |
| `biz_cache_status` | R0 Lokal nur lesen | Zeigt lokale Cache-Treffer, Eintragszahl und TTL-Status |
| `biz_budget_guard` | R1 Lokal schreiben | Liest oder passt Tageslimits an und erzwingt die Abschaltung bei Überschreitung |

## Schnellinstallation

Voraussetzungen: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-biz-intel
```

## Konfiguration

Dieses Plugin benötigt keine Konfiguration. Verwalten Sie externe Datenquellen-Schlüssel über `dsh-keyseam`.

## Sicherheit & Datengrenzen

- **Ausführungsisolation**: `Controlled Local Cache + Keyseam Ref` — priorisiert lokalen Cache; externe Aufrufe laufen über `dsh-keyseam` mit Tagesbudget-Schranke.
- **Ende-zu-Ende-Datengrenze**: `Egress: Unknown (Host-Managed)` — Profile und Risikoberichte gelangen gemäß DSH-Host in den LLM-Kontext.
- **Hinweis**: Nur zur Due-Diligence-Unterstützung; ersetzt keine amtlichen Registerauszüge.

## Dokumentation & Lizenz

- Marktbeschreibung (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Marktbeschreibung (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot-Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: [LICENSE](LICENSE)

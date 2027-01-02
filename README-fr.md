<div align="center">

# dsh-biz-intel

**Registre d'entreprises, analyse de risques et traçage actionnarial multi-niveaux avec cache TTL et coupe-circuit budgétaire pour DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Controlled Local Cache + Keyseam Ref · Zéro Configuration

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-biz-intel` (Cordis ID : `perrylink-biz-intel`) associe un cache TTL local, un coupe-circuit strict de budget quotidien et un traçage actionnarial multi-niveaux protégé contre les cycles pour la due diligence juridique, financière et achats, empêchant toute dérive de consommation API.

## Fonctionnalités Clés

- **Cache TTL local prioritaire** : Réutilise les fiches locales sans refacturation API.
- **Coupe-circuit budgétaire quotidien** : Bloque tout appel externe payant une fois le plafond atteint.
- **Traçage actionnarial sans boucle** : Identifie les bénéficiaires effectifs et participations croisées.
- **Zéro identifiant en clair** : Clés API gérées exclusivement via `dsh-keyseam`.

## Outils

| Outil | Niveau de risque | Description |
| --- | --- | --- |
| `biz_lookup_profile` | R0 Lecture cache d'abord | Consulte la fiche d'entreprise, le statut, le capital et l'USCC |
| `biz_check_risks` | R0 Lecture cache d'abord | Vérifie litiges, exécutions, anomalies d'exploitation et sanctions administratives |
| `biz_equity_trace` | R0 Lecture cache d'abord | Calcule la détention multi-niveaux et les bénéficiaires effectifs |
| `biz_cache_status` | R0 Lecture locale | Affiche les statistiques de cache local, le nombre d'entrées et le TTL |
| `biz_budget_guard` | R1 Écriture locale | Consulte ou ajuste les plafonds quotidiens et déclenche le coupe-circuit |

## Installation Rapide

Prérequis : DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-biz-intel
```

## Configuration

Ce plugin fonctionne sans aucune configuration. Gérez les identifiants des fournisseurs externes via `dsh-keyseam`.

## Sécurité et Limites de Données

- **Isolation d'exécution** : `Controlled Local Cache + Keyseam Ref` — privilégie le cache local ; les appels externes s'authentifient via `dsh-keyseam` sous plafond quotidien.
- **Limite de données de bout en bout** : `Egress: Unknown (Host-Managed)` — les profils et synthèses entrent dans le contexte LLM selon l'hôte DSH.
- **Conformité** : Outil d'aide à la due diligence ne remplaçant pas les certificats officiels de registre.

## Documentation et Licence

- Fiche marché (ZH) : [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Fiche marché (EN) : [docs/MARKET-en.md](docs/MARKET-en.md)
- Storyboard des captures : [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licence : [LICENSE](LICENSE)

<div align="center">

# dsh-biz-intel

**Consultas de registro mercantil, riesgos y trazabilidad accionaria multinivel con caché TTL y cortacircuitos de presupuesto para DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Controlled Local Cache + Keyseam Ref · Cero Configuración

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-biz-intel` (Cordis ID: `perrylink-biz-intel`) combina caché TTL local, cortacircuitos de presupuesto diario y trazabilidad accionaria segura ante ciclos para auditorías legales, de inversión y licitaciones, evitando consumos descontrolados de créditos API.

## Capacidades Principales

- **Caché TTL local prioritaria**: Evita cobros duplicados reutilizando perfiles almacenados localmente.
- **Cortacircuitos de presupuesto diario**: Bloquea llamadas externas facturables al alcanzar el límite configurado.
- **Trazabilidad accionaria sin ciclos**: Calcula beneficiarios finales y participaciones cruzadas.
- **Cero credenciales en texto plano**: Gestiona claves externas exclusivamente vía `dsh-keyseam`.

## Herramientas

| Herramienta | Nivel de riesgo | Descripción |
| --- | --- | --- |
| `biz_lookup_profile` | R0 Lectura caché primero | Consulta perfil mercantil, estado operativo, capital y USCC |
| `biz_check_risks` | R0 Lectura caché primero | Revisa litigios, ejecuciones, anomalías operativas y sanciones administrativas |
| `biz_equity_trace` | R0 Lectura caché primero | Ejecuta trazabilidad accionaria multinivel para identificar beneficiarios finales |
| `biz_cache_status` | R0 Solo lectura local | Muestra estadísticas de aciertos de caché, entradas y estado TTL |
| `biz_budget_guard` | R1 Escritura local | Consulta o ajusta los límites diarios de consultas/créditos y activa el bloqueo |

## Instalación Rápida

Requisitos: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-biz-intel
```

## Configuración

Este plugin funciona sin configuración adicional. Gestione las credenciales de proveedores mercantiles mediante `dsh-keyseam`.

## Seguridad y Límites de Datos

- **Aislamiento de ejecución**: `Controlled Local Cache + Keyseam Ref` — prioriza caché local; las llamadas externas usan `dsh-keyseam` detrás del límite diario.
- **Límite de datos de extremo a extremo**: `Egress: Unknown (Host-Managed)` — perfiles y resúmenes de riesgo pasan al contexto LLM según el host DSH.
- **Aviso de cumplimiento**: Solo para apoyo en debida diligencia; no sustituye certificados mercantiles oficiales.

## Documentación y Licencia

- Ficha de mercado (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Guion de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: [LICENSE](LICENSE)

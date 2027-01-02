<div align="center">

# dsh-biz-intel

**Consultas de registro empresarial, riscos e rastreamento societário multinível com cache TTL e disjuntor de orçamento para DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Controlled Local Cache + Keyseam Ref · Zero Configuração

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-biz-intel` (Cordis ID: `perrylink-biz-intel`) une cache TTL local, disjuntor rígido de orçamento diário e rastreamento societário multinível seguro contra ciclos para due diligence jurídica, financeira e de licitações, evitando consumo excessivo de créditos API.

## Principais Recursos

- **Cache TTL local prioritário**: Reaproveita consultas recentes sem cobrança duplicada.
- **Disjuntor de orçamento diário**: Bloqueia chamadas externas pagas ao atingir o limite configurado.
- **Rastreamento societário sem ciclos**: Identifica beneficiários finais e participações cruzadas.
- **Zero credenciais em texto plano**: Chaves externas gerenciadas via `dsh-keyseam`.

## Ferramentas

| Ferramenta | Nível de risco | Descrição |
| --- | --- | --- |
| `biz_lookup_profile` | R0 Leitura cache-first | Consulta perfil empresarial, situação cadastral, capital e USCC |
| `biz_check_risks` | R0 Leitura cache-first | Verifica ações judiciais, execuções, anomalias e sanções administrativas |
| `biz_equity_trace` | R0 Leitura cache-first | Calcula participação societária multinível e beneficiários finais |
| `biz_cache_status` | R0 Somente leitura local | Exibe estatísticas de cache local, contagem de itens e TTL |
| `biz_budget_guard` | R1 Gravação local | Consulta ou ajusta limites diários de consultas/créditos e aplica bloqueio |

## Instalação Rápida

Requisitos: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-biz-intel
```

## Configuração

Este plugin é de configuração zero. Gerencie credenciais de provedores externos via `dsh-keyseam`.

## Segurança e Limites de Dados

- **Isolamento de execução**: `Controlled Local Cache + Keyseam Ref` — prioriza cache local; chamadas externas autenticam via `dsh-keyseam` com trava diária de orçamento.
- **Limite de dados ponta a ponta**: `Egress: Unknown (Host-Managed)` — perfis e resumos de risco entram no contexto do LLM conforme o host DSH.
- **Aviso de conformidade**: Apoio a due diligence; não substitui certidões oficiais de registro empresarial.

## Documentação e Licença

- Ficha de mercado (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Roteiro de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licença: [LICENSE](LICENSE)

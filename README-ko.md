<div align="center">

# dsh-biz-intel

**DSH 0.4.x용 기업 등기·리스크·다층 지분 추적 플러그인(로컬 TTL 캐시 및 일일 예산 차단기 내장)**

DSH 0.4.x · v0.1.3 · Controlled Local Cache + Keyseam Ref · 제로 설정

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-biz-intel`(Cordis ID: `perrylink-biz-intel`)은 로컬 TTL 캐시, 일일 크레딧 예산 하드 서킷브레이커, 순환 감지 기반 다층 지분 추적을 결합해 기업 실사·입찰 검토 시 과도한 API 과금을 방지합니다.

## 주요 기능

- **로컬 TTL 캐시 우선**: 동일 기업 재조회 시 로컬 캐시를 반환해 중복 과금을 방지합니다.
- **일일 예산 하드 차단기**: 일일 호출/비용 상한 초과 시 외부 유료 호출을 즉시 차단합니다.
- **순환 안전 지분 추적**: 최종 수익자 및 상호 출자 관계를 다층 계산합니다.
- **평문 자격 증명 제로**: 외부 API 키는 `dsh-keyseam` 핸들로 격리 관리합니다.

## 도구 목록

| 도구 이름 | 위험 등급 | 설명 |
| --- | --- | --- |
| `biz_lookup_profile` | R0 캐시 우선 읽기 | 기업 기본 등기 정보, 존속 상태, 자본금 및 신용코드를 조회합니다 |
| `biz_check_risks` | R0 캐시 우선 읽기 | 소송, 강제집행, 경영 이상 및 행정 처분 리스크를 점검합니다 |
| `biz_equity_trace` | R0 캐시 우선 읽기 | 다층 지분 추적을 실행해 최종 수익자와 상호 출자를 식별합니다 |
| `biz_cache_status` | R0 로컬 읽기 전용 | 로컬 캐시 적중률, 항목 수 및 TTL 만료 상태를 확인합니다 |
| `biz_budget_guard` | R1 로컬 쓰기 | 일일 조회/비용 한도를 조회·조정하고 초과 시 차단합니다 |

## 빠른 설치

요구 사항: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-biz-intel
```

## 설정

이 플러그인은 제로 설정으로 바로 사용할 수 있습니다. 외부 데이터 소스 키는 `dsh-keyseam`으로 관리하세요.

## 보안 및 데이터 경계

- **실행 격리**: `Controlled Local Cache + Keyseam Ref` — 로컬 TTL 캐시를 우선하며 외부 호출은 `dsh-keyseam`과 일일 예산 차단기로 보호됩니다.
- **종단 간 데이터 경계**: `Egress: Unknown (Host-Managed)` — 기업 프로필과 리스크 요약은 DSH 호스트 정책에 따라 LLM 컨텍스트에 전달됩니다.
- **준법 안내**: 실사 보조 용도이며 공식 기업 신용 증명서를 대체하지 않습니다.

## 문서 및 라이선스

- 마켓 소개(중국어): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- 마켓 소개(영어): [docs/MARKET-en.md](docs/MARKET-en.md)
- 스크린샷 스토리보드: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: [LICENSE](LICENSE)

# OpenAPI Review Guidelines

[English](../README.md)

OpenAPI 정의(API 표면 / 스키마 설계)의 변경 사항을 리뷰하기 위한, 언어 및 도구에
구애받지 않는 원칙입니다. 이 규칙들은 특정 명명, nullable 여부, 타이핑, 구조 또는
모델링 선택이 *왜* 리뷰에서 지적되어야 하는지를, 특정 프로그래밍 언어, 코드 생성기 또는
YAML 문법에 의존하지 않는 추상화 수준에서 설명합니다.

이것들은 **절대적인 법칙이 아니라 원칙입니다.** 영속화된 데이터나 외부 API와의
호환성, 또는 확립된 비즈니스적 이유로 정당화될 수 있는 경우 일탈은 정당합니다 — 다만
그러한 일탈은 리뷰에서 명시적으로 드러나야 합니다.

## 다루는 주제

- **명명(Naming)** — 간결함보다 명료함, 임시방편적 약어 금지, 구현/이력의
  누출 금지, 이름–값의 의미 일치, 올바른 영어, 불리언 접두사(`is`/`has`/`can`),
  복수형 배열, 개념 기반 스키마 이름.
- **Nullable 여부** — *선택적*(non-`required`)과 *nullable*의 분리, null을 실제
  사용 사례에 근거 두기, null의 의미 문서화, "0(zero)"과 "부재(absent)"의 구분.
- **타입과 포맷** — 문자열보다 숫자/불리언 타입, 정수 카운터, 일관된 ID
  타입, RFC 3339 date-time 대 date, `uri` 포맷, 소수 정밀도.
- **스키마 구조와 재사용** — 반복되는 구조를 컴포넌트(components)로 추출(SSOT),
  `allOf`를 이용한 합성, 계약상 개념마다 하나의 스키마, `oneOf`/`anyOf`/`discriminator`,
  파생 가능한 필드 회피.
- **개념적 모델링과 책임** — 스키마당 단일 책임, enum당 하나의 분류
  축, 도메인 대 UI 표현의 분리, 서버 측 권위 있는 계산, 외부 코드 체계를 누출하지 않기.
- **일관성(Consistency)** — 태그, 경로, 스키마, enum, 프로퍼티 전반에 걸친 균일한
  철자/대소문자/복수형 처리, 설명과 구현의 일치, 일관된 페이지네이션.
- **직관적 이해 가능성** — 매직 넘버를 enum으로 대체, 자기 설명적인 enum
  값, 전방 호환성을 위한 개방형 대 폐쇄형 enum, 자기 완결적인 설명,
  사용되지 않는 필드 제거.
- **보안과 인증** — 공유 헤더를 재사용 가능한 파라미터로 중앙화, 서버 간
  웹훅의 분리, 외부 API 스키마를 실제 동작에 근거 두기.
- **스펙 건전성** — 단일 진실 공급원, 검증된 스펙, 수정 사항의 파일 간 전파.

## 예제

- [`examples/github-actions/openapi-ai-review.yml`](../examples/github-actions/openapi-ai-review.yml) —
  PR의 OpenAPI 변경 사항을 이 규칙들에 대조하여 검토하고 인라인 코멘트를 게시하는,
  언어를 매개변수로 지정할 수 있는 최소한의 GitHub Actions 워크플로. [`examples/README.md`](../examples/README.md)를 참고하세요.

## 관련 문헌

이 규칙 집합은 다음의 권위 있고 널리 참조되는 자료들과 대조 검토를 거쳤으며,
이들과 대체로 부합합니다.

### 공식 / 명세

- **OpenAPI Initiative — Best Practices** — design-first, 단일 진실 공급원, 버전
  관리, 컴포넌트 재사용, 태그. <https://learn.openapis.org/best-practices.html>
- **OpenAPI Specification** — 명세 그 자체(`oneOf`/`anyOf`/`allOf`, `discriminator`,
  `nullable`, 포맷 포함). <https://spec.openapis.org/> · <https://github.com/OAI/OpenAPI-Specification>
- **JSON Schema** — OpenAPI가 기반으로 삼는 스키마 어휘. <https://json-schema.org/>

### 업계 API 설계 가이드라인

- **Zalando RESTful API Guidelines** — 가장 포괄적인 공개 기업 가이드라인.
  명명, null 처리(규칙 122–124), date-time 포맷(169), 확장 가능한 enum
  (`x-extensible-enum`, 112), 상속보다 합성(173), 공통 필드(174),
  페이지네이션(159–161). <http://opensource.zalando.com/restful-api-guidelines/>
- **Google API Improvement Proposals (AIP)** — 리소스 지향 설계, 일관된
  어휘, 리소스 명명. <https://google.aip.dev/> ·
  AIP-121 / AIP-122 / AIP-190 · Cloud API Design Guide <https://cloud.google.com/apis/design>
- **Microsoft REST API Guidelines** (Azure & Graph) — 불리언 명명, required 대 nullable,
  required 필드에 대한 호환성 파괴(breaking-change) 규칙. <https://github.com/microsoft/api-guidelines>

### 실무자 참고 자료

- **Speakeasy — Null in OpenAPI** — optional 대 nullable의 3상태 문제와 그 SDK
  비용. <https://www.speakeasy.com/openapi/schemas/null>
- **Speakeasy — Enums in OpenAPI** — 개방형 대 폐쇄형 enum, 전방 호환성.
  <https://www.speakeasy.com/openapi/schemas/enums>
- **API Stylebook** — 공개 API 설계 가이드라인을 선별하여 모은 모음집.
  <https://apistylebook.com/>

### 이 규칙 집합을 넘어 참고할 가치가 있는 주제

문헌에서는 강조하지만 이 규칙 집합이 현재 가볍게만 다루고 있어, 관련 상황에서
위 자료들을 참고할 가치가 있는 영역들입니다.

- 표준화된 오류 포맷 — **RFC 9457 / RFC 7807 (Problem Details)**.
- 응답 측 페이지네이션 형태(커서 페이지네이션, 링크를 포함한 표준 페이징 객체).
- 멱등성과 낙관적 잠금(`ETag` / `If-Match`).
- 표준 값 포맷 — ISO 4217(통화), ISO 3166(국가), ISO 639(언어).
- API 버전 관리 전략의 세부 사항(URL 경로 대 미디어 타입 대 헤더).
- `additionalProperties` / 맵 및 딕셔너리 처리.

## 라이선스

[MIT](../LICENSE) © 2026 Kotaro Matsumoto

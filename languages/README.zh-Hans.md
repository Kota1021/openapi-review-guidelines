# OpenAPI Review Guidelines

[English](../README.md)

一套语言和工具中立的原则，用于审查 OpenAPI 定义（API 表面 / schema 设计）的变更。这些规则阐述的是*为什么*某个命名、可空性、类型、结构或建模选择应当在审查中被标记出来——其抽象层次不依赖于任何特定的编程语言、代码生成器或 YAML 语法。

这些是**原则，而非绝对法则。** 当变更是出于与持久化数据或外部 API 的兼容性考虑，或出于既定的业务原因时，偏离这些原则是合理的——但此类偏离应在审查中明确说明。

## 涵盖的主题

- **命名** —— 清晰优先于简短，不使用临时缩写，不泄露实现 / 历史细节，名称与值在语义上匹配，使用正确的英语，布尔值前缀（`is`/`has`/`can`），数组使用复数，schema 名称基于概念。
- **可空性** —— 区分*可选*（非 `required`）与可空（nullable）；让 null 基于真实的使用场景；记录 null 的含义；区分“零”与“缺失”。
- **类型与格式** —— 使用数值 / 布尔类型而非字符串，计数器使用整数，ID 类型保持一致，RFC 3339 date-time 与 date 的区分，`uri` 格式，小数精度。
- **Schema 结构与复用** —— 将重复结构提取到 components（SSOT），使用 `allOf` 进行组合，每个契约概念对应一个 schema，`oneOf`/`anyOf`/`discriminator`，避免可推导的字段。
- **概念建模与职责** —— 每个 schema 单一职责，每个 enum 只有一条分类轴，领域与 UI 展示分离，服务端权威计算，不泄露外部代码系统。
- **一致性** —— 在 tags、路径、schemas、enums、属性之间统一拼写 / 大小写 / 复数形式；描述与实现保持一致；分页方式一致。
- **直观可理解性** —— 用 enum 替换魔法数字，enum 值具有自描述性，为向前兼容采用开放式与封闭式 enum，描述自成一体，移除无用字段。
- **安全与认证** —— 将共享请求头集中为可复用的参数，分离服务器到服务器的 webhook，让外部 API 的 schema 基于真实行为。
- **规范健康度** —— 单一事实来源，经过校验的规范，跨文件传播修复。

## 示例

- [`examples/github-actions/openapi-ai-review.yml`](../examples/github-actions/openapi-ai-review.yml) ——
  一个最小化、支持语言参数化的 GitHub Actions 工作流，它会依据这些规则审查 PR 的 OpenAPI 差异，
  并发布行内评论。参见 [`examples/README.md`](../examples/README.md)。

## 相关文献

本规则集已与以下权威且被广泛引用的资料进行交叉核对，并与之大体一致：

### 官方 / 规范

- **OpenAPI Initiative — Best Practices** —— 设计优先、单一事实来源、版本控制、组件复用、tags。<https://learn.openapis.org/best-practices.html>
- **OpenAPI Specification** —— 规范本身（含 `oneOf`/`anyOf`/`allOf`、`discriminator`、`nullable`、格式）。<https://spec.openapis.org/> · <https://github.com/OAI/OpenAPI-Specification>
- **JSON Schema** —— OpenAPI 所基于的 schema 词汇表。<https://json-schema.org/>

### 业界 API 设计指南

- **Zalando RESTful API Guidelines** —— 最全面的公开企业级指南；命名、null 处理（规则 122–124）、date-time 格式（169）、可扩展 enum（`x-extensible-enum`，112）、组合优于继承（173）、通用字段（174）、分页（159–161）。<http://opensource.zalando.com/restful-api-guidelines/>
- **Google API Improvement Proposals (AIP)** —— 面向资源的设计、一致的词汇、资源命名。<https://google.aip.dev/> · AIP-121 / AIP-122 / AIP-190 · Cloud API Design Guide <https://cloud.google.com/apis/design>
- **Microsoft REST API Guidelines**（Azure & Graph）—— 布尔值命名、required 与 nullable、必填字段的破坏性变更规则。<https://github.com/microsoft/api-guidelines>

### 实践者参考

- **Speakeasy — Null in OpenAPI** —— 可选与可空的三态问题及其对 SDK 的代价。<https://www.speakeasy.com/openapi/schemas/null>
- **Speakeasy — Enums in OpenAPI** —— 开放式与封闭式 enum，向前兼容。<https://www.speakeasy.com/openapi/schemas/enums>
- **API Stylebook** —— 一份精选的公开 API 设计指南合集。<https://apistylebook.com/>

### 超出本规则集、值得进一步查阅的主题

以下领域是文献所强调、而本规则集目前涉及较少的内容；在相关场景下，值得查阅上述资料：

- 标准化错误格式 —— **RFC 9457 / RFC 7807 (Problem Details)**。
- 响应侧分页结构（游标分页、带链接的标准分页对象）。
- 幂等性与乐观锁（`ETag` / `If-Match`）。
- 标准值格式 —— ISO 4217（货币）、ISO 3166（国家）、ISO 639（语言）。
- API 版本化策略的具体细节（URL 路径 vs 媒体类型 vs 请求头）。
- `additionalProperties` / 映射与字典的处理。

## 许可证

[MIT](../LICENSE) © 2026 Kotaro Matsumoto

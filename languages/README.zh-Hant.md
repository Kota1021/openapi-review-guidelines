# OpenAPI Review Guidelines

[English](../README.md)

程式語言及工具中立的原則，用於審查 OpenAPI 定義（API 介面／schema 設計）的變更。
這些規則說明在審查時，為何某個命名、可為 null 性、型別、結構或建模的選擇*應該*被提出檢討
——其抽象層級不依賴於任何特定的程式語言、程式碼產生器或 YAML
語法。

這些是**原則，而非絕對的鐵律。** 當有正當理由時，偏離原則是合理的，例如為了與既有持久化資料
或外部 API 維持相容性，或是基於既定的業務理由——但這類偏離應在審查中明確說明。

## 涵蓋主題

- **命名** — 清晰優先於簡短、不使用臨時的縮寫、不洩漏實作／歷史細節、
  名稱與值的語意相符、正確的英文、布林值前綴（`is`／`has`／`can`）、
  陣列使用複數、以概念為基礎的 schema 名稱。
- **可為 null 性** — 區分*選用*（非 `required`）與可為 null（nullable）；讓 null 立基於真實的使用情境；
  記錄 null 的含義；區分「零」與「不存在」。
- **型別與格式** — 以數值／布林型別取代字串、整數計數器、一致的 ID
  型別、RFC 3339 date-time 與 date 的差異、`uri` 格式、小數精度。
- **Schema 結構與重用** — 將重複的結構抽取至 components（SSOT）、
  以 `allOf` 進行組合、每個契約概念對應一個 schema、`oneOf`／`anyOf`／`discriminator`、
  避免可推導的欄位。
- **概念建模與職責** — 每個 schema 單一職責、每個 enum 只有一個分類軸、
  領域與 UI 呈現的分離、伺服器端的權威計算、
  不洩漏外部的編碼系統。
- **一致性** — 在 tags、paths、schema、enum、
  屬性之間維持統一的拼字／大小寫／複數形式；說明與實作相符；分頁一致。
- **直覺的可理解性** — 以 enum 取代魔術數字（magic number）、能自我描述的 enum
  值、為向前相容性而採用的開放式與封閉式 enum、可獨立理解的說明、
  移除無用的欄位。
- **安全性與驗證** — 將共用的 headers 集中為可重用的 parameters、
  分離伺服器對伺服器的 webhook、讓外部 API 的 schema 立基於真實行為。
- **規格健全性** — 唯一真實來源、經過驗證的規格、跨檔案傳遞修正。

## 範例

- [`examples/github-actions/openapi-ai-review.yml`](../examples/github-actions/openapi-ai-review.yml) —
  一個精簡且支援語言參數化的 GitHub Actions 工作流程，會依據這些規則審查 PR 的 OpenAPI 差異，
  並張貼行內留言。請參閱 [`examples/README.md`](../examples/README.md)。

## 相關文獻

本規則集已與以下權威且廣受引用的來源進行交叉比對，並與之大致一致：

### 官方／規格

- **OpenAPI Initiative — Best Practices** — 設計優先、唯一真實來源、版本
  控制、元件重用、tags。<https://learn.openapis.org/best-practices.html>
- **OpenAPI Specification** — 規格本身（包含 `oneOf`／`anyOf`／`allOf`、`discriminator`、
  `nullable`、各種格式）。<https://spec.openapis.org/> · <https://github.com/OAI/OpenAPI-Specification>
- **JSON Schema** — OpenAPI 所依據的 schema 詞彙。<https://json-schema.org/>

### 業界 API 設計指南

- **Zalando RESTful API Guidelines** — 最完整的公開企業級指南；
  命名、null 處理（規則 122–124）、date-time 格式（169）、可擴充的 enum
  （`x-extensible-enum`，112）、組合優於繼承（173）、共用欄位（174）、
  分頁（159–161）。<http://opensource.zalando.com/restful-api-guidelines/>
- **Google API Improvement Proposals (AIP)** — 以資源為導向的設計、一致的
  詞彙、資源命名。<https://google.aip.dev/> ·
  AIP-121 / AIP-122 / AIP-190 · Cloud API Design Guide <https://cloud.google.com/apis/design>
- **Microsoft REST API Guidelines**（Azure 與 Graph）— 布林值命名、required 與 nullable、
  必填欄位的破壞性變更規則。<https://github.com/microsoft/api-guidelines>

### 實務參考

- **Speakeasy — Null in OpenAPI** — optional 與 nullable 的三態問題及其對 SDK
  造成的成本。<https://www.speakeasy.com/openapi/schemas/null>
- **Speakeasy — Enums in OpenAPI** — 開放式與封閉式 enum、向前相容性。
  <https://www.speakeasy.com/openapi/schemas/enums>
- **API Stylebook** — 精選的公開 API 設計指南合集。
  <https://apistylebook.com/>

### 值得在本規則集之外進一步參考的主題

以下是文獻所強調、但本規則集目前僅輕度涵蓋的領域，相關時值得參考上述來源：

- 標準化的錯誤格式 — **RFC 9457 / RFC 7807 (Problem Details)**。
- 回應端的分頁形式（cursor 分頁、含連結的標準分頁物件）。
- 冪等性與樂觀鎖定（`ETag` / `If-Match`）。
- 標準值格式 — ISO 4217（貨幣）、ISO 3166（國家）、ISO 639（語言）。
- API 版本控制策略的具體做法（URL 路徑 vs 媒體型別 vs header）。
- `additionalProperties` ／ map 與 dictionary 的處理。

## 授權條款

[MIT](../LICENSE) © 2026 Kotaro Matsumoto

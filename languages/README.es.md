# OpenAPI Review Guidelines

[English](../README.md)

Principios independientes del lenguaje y de las herramientas para revisar cambios en
definiciones OpenAPI (superficie de la API / diseño de esquemas). Las reglas describen *por qué*
una determinada decisión de nomenclatura, nulabilidad, tipado, estructura o modelado debería
señalarse en una revisión, a un nivel de abstracción que no depende de ningún lenguaje de
programación, generador de código o sintaxis YAML concretos.

Estos son **principios, no leyes absolutas.** Las desviaciones son legítimas cuando se
justifican por compatibilidad con datos persistidos o con APIs externas, o por
una razón de negocio establecida; pero tales desviaciones deberían explicitarse en la revisión.

## Temas tratados

- **Nomenclatura** — claridad sobre brevedad, sin abreviaturas ad hoc, sin filtración de
  implementación/historia, correspondencia semántica entre nombre y valor, inglés correcto,
  prefijos booleanos (`is`/`has`/`can`), arrays en plural, nombres de esquema basados en conceptos.
- **Nulabilidad** — separar lo *opcional* (no `required`) de lo *nullable*; fundamentar el null
  en un caso de uso real; documentar el significado de null; distinguir "cero" de "ausente".
- **Tipos y formatos** — tipos numéricos/booleanos en lugar de cadenas, contadores enteros,
  tipos de ID consistentes, date-time vs date según RFC 3339, formato `uri`, precisión decimal.
- **Estructura y reutilización de esquemas** — extraer estructuras repetidas a componentes (SSOT),
  composición con `allOf`, un esquema por concepto contractual, `oneOf`/`anyOf`/`discriminator`,
  evitar campos derivables.
- **Modelado conceptual y responsabilidad** — responsabilidad única por esquema, un único eje de
  clasificación por enum, separación entre dominio y presentación de UI, cálculo autoritativo en el
  servidor, no filtrar sistemas de códigos externos.
- **Consistencia** — ortografía/mayúsculas/pluralización uniformes en tags, rutas, esquemas, enums
  y propiedades; correspondencia entre descripción e implementación; paginación consistente.
- **Comprensibilidad intuitiva** — reemplazar números mágicos por enums, valores de enum
  autodescriptivos, enums abiertos vs cerrados para compatibilidad futura, descripciones
  autocontenidas, eliminación de campos muertos.
- **Seguridad y autenticación** — centralizar las cabeceras compartidas como parámetros
  reutilizables, separar los webhooks de servidor a servidor, fundamentar los esquemas de APIs
  externas en su comportamiento real.
- **Salud de la especificación** — fuente única de la verdad, especificaciones validadas,
  propagación de correcciones entre archivos.

## Ejemplos

- [`examples/github-actions/openapi-ai-review.yml`](../examples/github-actions/openapi-ai-review.yml) —
  un flujo de trabajo mínimo de GitHub Actions, parametrizado por idioma, que revisa el diff de
  OpenAPI de un PR según estas reglas y publica comentarios en línea. Véase
  [`examples/README.md`](../examples/README.md).

## Bibliografía relacionada

El conjunto de reglas se ha contrastado con las siguientes fuentes autorizadas y ampliamente
referenciadas, con las que está en líneas generales alineado:

### Oficial / especificación

- **OpenAPI Initiative — Best Practices** — design-first, fuente única de la verdad, control de
  versiones, reutilización de componentes, tags. <https://learn.openapis.org/best-practices.html>
- **OpenAPI Specification** — la especificación en sí (incl. `oneOf`/`anyOf`/`allOf`, `discriminator`,
  `nullable`, formatos). <https://spec.openapis.org/> · <https://github.com/OAI/OpenAPI-Specification>
- **JSON Schema** — el vocabulario de esquemas sobre el que se construye OpenAPI. <https://json-schema.org/>

### Guías de diseño de APIs de la industria

- **Zalando RESTful API Guidelines** — la guía corporativa pública más completa; nomenclatura,
  manejo de null (reglas 122–124), formatos date-time (169), enums extensibles
  (`x-extensible-enum`, 112), composición frente a herencia (173), campos comunes (174),
  paginación (159–161). <http://opensource.zalando.com/restful-api-guidelines/>
- **Google API Improvement Proposals (AIP)** — diseño orientado a recursos, vocabulario
  consistente, nomenclatura de recursos. <https://google.aip.dev/> ·
  AIP-121 / AIP-122 / AIP-190 · Cloud API Design Guide <https://cloud.google.com/apis/design>
- **Microsoft REST API Guidelines** (Azure y Graph) — nomenclatura de booleanos, required vs
  nullable, reglas de cambios incompatibles para campos required. <https://github.com/microsoft/api-guidelines>

### Referencias para profesionales

- **Speakeasy — Null in OpenAPI** — el problema de los tres estados de optional-vs-nullable y su
  coste en los SDK. <https://www.speakeasy.com/openapi/schemas/null>
- **Speakeasy — Enums in OpenAPI** — enums abiertos vs cerrados, compatibilidad futura.
  <https://www.speakeasy.com/openapi/schemas/enums>
- **API Stylebook** — una colección curada de guías públicas de diseño de APIs.
  <https://apistylebook.com/>

### Temas que conviene consultar más allá de este conjunto de reglas

Áreas que la bibliografía enfatiza y que este conjunto de reglas cubre actualmente solo de forma
ligera, y que conviene consultar en las fuentes anteriores cuando sea relevante:

- Formato de error estandarizado — **RFC 9457 / RFC 7807 (Problem Details)**.
- Forma de la paginación en el lado de la respuesta (paginación por cursor, objetos de paginación
  estándar con enlaces).
- Idempotencia y bloqueo optimista (`ETag` / `If-Match`).
- Formatos de valor estándar — ISO 4217 (moneda), ISO 3166 (país), ISO 639 (idioma).
- Particularidades de la estrategia de versionado de APIs (ruta URL vs media type vs cabecera).
- Manejo de `additionalProperties` / mapas y diccionarios.

## Licencia

[MIT](../LICENSE) © 2026 Kotaro Matsumoto

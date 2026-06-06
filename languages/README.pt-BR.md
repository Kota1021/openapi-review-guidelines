# OpenAPI Review Guidelines

[English](../README.md)

Princípios independentes de linguagem e ferramentas para revisar alterações em definições
OpenAPI (superfície da API / design de schema). As regras descrevem *por que* uma
determinada escolha de nomenclatura, nulabilidade, tipagem, estrutura ou modelagem deve ser
sinalizada em revisão — em um nível de abstração que não depende de nenhuma linguagem de
programação, gerador de código ou sintaxe YAML específicos.

Estes são **princípios, não leis absolutas.** Desvios são legítimos quando justificados pela
compatibilidade com dados persistidos ou com APIs externas, ou por uma razão de
negócio estabelecida — mas tais desvios devem ser tornados explícitos na revisão.

## Tópicos abordados

- **Nomenclatura** — clareza acima de brevidade, sem abreviações ad-hoc, sem vazamento de
  implementação/histórico, correspondência semântica entre nome e valor, inglês correto,
  prefixos booleanos (`is`/`has`/`can`), arrays no plural, nomes de schema baseados em
  conceitos.
- **Nulabilidade** — separar *opcional* (não `required`) de *anulável* (`nullable`);
  fundamentar o null em um caso de uso real; documentar o significado de null; distinguir
  "zero" de "ausente".
- **Tipos e formatos** — tipos numéricos/booleanos em vez de strings, contadores inteiros,
  tipos de ID consistentes, date-time RFC 3339 vs date, formato `uri`, precisão decimal.
- **Estrutura e reutilização de schema** — extrair estruturas repetidas para componentes
  (SSOT), composição com `allOf`, um schema por conceito contratual,
  `oneOf`/`anyOf`/`discriminator`, evitar campos deriváveis.
- **Modelagem conceitual e responsabilidade** — responsabilidade única por schema, um eixo de
  classificação por enum, separação entre domínio e apresentação de UI, computação
  autoritativa no lado do servidor, não vazar sistemas de código externos.
- **Consistência** — grafia/caixa/pluralização uniformes em tags, paths, schemas, enums,
  propriedades; correspondência entre descrição e implementação; paginação consistente.
- **Compreensão intuitiva** — substituir números mágicos por enums, valores de enum
  autodescritivos, enums abertos vs fechados para compatibilidade futura, descrições
  autocontidas, remover campos mortos.
- **Segurança e autenticação** — centralizar cabeçalhos compartilhados como parâmetros
  reutilizáveis, separar webhooks servidor a servidor, fundamentar schemas de API externa em
  comportamento real.
- **Saúde da especificação** — fonte única da verdade, specs validadas, propagação de
  correções entre arquivos.

## Exemplos

- [`examples/github-actions/openapi-ai-review.yml`](../examples/github-actions/openapi-ai-review.yml) —
  um workflow mínimo e parametrizável por idioma do GitHub Actions que revisa o diff de OpenAPI
  de um PR em relação a estas regras e publica comentários inline. Consulte
  [`examples/README.md`](../examples/README.md).

## Literatura relacionada

O conjunto de regras foi verificado em relação às seguintes fontes autoritativas e
amplamente referenciadas, com as quais está em geral alinhado:

### Oficial / especificação

- **OpenAPI Initiative — Best Practices** — design-first, fonte única da verdade, controle de
  versão, reutilização de componentes, tags. <https://learn.openapis.org/best-practices.html>
- **OpenAPI Specification** — a própria especificação (incl. `oneOf`/`anyOf`/`allOf`,
  `discriminator`, `nullable`, formatos). <https://spec.openapis.org/> · <https://github.com/OAI/OpenAPI-Specification>
- **JSON Schema** — o vocabulário de schema sobre o qual o OpenAPI se baseia. <https://json-schema.org/>

### Diretrizes de design de API da indústria

- **Zalando RESTful API Guidelines** — a diretriz corporativa pública mais abrangente;
  nomenclatura, tratamento de null (regras 122–124), formatos de date-time (169), enums
  extensíveis (`x-extensible-enum`, 112), composição em vez de herança (173), campos comuns
  (174), paginação (159–161). <http://opensource.zalando.com/restful-api-guidelines/>
- **Google API Improvement Proposals (AIP)** — design orientado a recursos, vocabulário
  consistente, nomenclatura de recursos. <https://google.aip.dev/> ·
  AIP-121 / AIP-122 / AIP-190 · Cloud API Design Guide <https://cloud.google.com/apis/design>
- **Microsoft REST API Guidelines** (Azure & Graph) — nomenclatura booleana, required vs
  nullable, regras de breaking-change para campos obrigatórios. <https://github.com/microsoft/api-guidelines>

### Referências de praticantes

- **Speakeasy — Null in OpenAPI** — o problema dos três estados de opcional vs anulável e seu
  custo para SDKs. <https://www.speakeasy.com/openapi/schemas/null>
- **Speakeasy — Enums in OpenAPI** — enums abertos vs fechados, compatibilidade futura.
  <https://www.speakeasy.com/openapi/schemas/enums>
- **API Stylebook** — uma coletânea curada de diretrizes públicas de design de API.
  <https://apistylebook.com/>

### Tópicos que vale consultar além deste conjunto de regras

Áreas que a literatura enfatiza e que este conjunto de regras cobre apenas superficialmente
no momento, e que vale a pena consultar nas fontes acima quando relevante:

- Formato de erro padronizado — **RFC 9457 / RFC 7807 (Problem Details)**.
- Forma da paginação no lado da resposta (paginação por cursor, objetos de paginação padrão
  com links).
- Idempotência e bloqueio otimista (`ETag` / `If-Match`).
- Formatos de valor padrão — ISO 4217 (moeda), ISO 3166 (país), ISO 639 (idioma).
- Especificidades da estratégia de versionamento de API (path de URL vs media type vs
  cabeçalho).
- Tratamento de `additionalProperties` / mapas e dicionários.

## Licença

[MIT](../LICENSE) © 2026 Kotaro Matsumoto

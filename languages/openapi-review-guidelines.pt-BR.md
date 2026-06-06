# Diretrizes de Revisão de OpenAPI (Princípios de design de API / schema independentes de linguagem)

Fundamentação para os apontamentos ao revisar mudanças que alteram a definição OpenAPI. Descritas em um nível de abstração que não depende de uma linguagem de programação específica, de geradores de código ou da sintaxe YAML. A forma de discernir as fronteiras de conceitos e as responsabilidades não deve ser julgada apenas pelo OpenAPI isoladamente; confirme-a tanto pelo lado da implementação do servidor quanto pelo modo real de uso do cliente.

As regras são princípios, não leis absolutas. Pode-se divergir delas quando houver compatibilidade com dados persistidos ou com APIs externas, ou uma razão de negócio já estabelecida. Para mudanças que divergem, exija que o motivo seja explicitado na revisão.

---

## Nomenclatura

- **Priorize a clareza em vez da brevidade.** Em vez de nomes curtos e ambíguos, escolha nomes que, mesmo um pouco mais longos, permitam captar o significado em uma única leitura. O custo cognitivo que um leitor sem conhecimento de contexto gasta para "decodificá-los" supera o ganho de encurtar a digitação.
  - As demais regras de nomenclatura a seguir (abreviações, prefixos, correspondência de significado etc.) são concretizações desse princípio.

- **Não crie abreviações.** Exceto termos de padrões consolidados ou termos padrão do setor (URL, ID, JWT, QR etc.), soletre as palavras sem abreviá-las, ainda que fiquem mais longas. Não use abreviações específicas do projeto ou internas da empresa (nomes de plataformas de nuvem, nomes de sistemas internos, fragmentos como `usr`/`txn`/`cfg`) em identificadores, paths, nomes de headers ou valores de enum.
  - Na era atual, em que o autocompletar funciona, o ganho de encurtar a digitação é praticamente nulo, restando apenas o custo de busca reversa para quem não tem o conhecimento de contexto e o risco de colisão com termos padrão do setor.

- **Não vaze a implementação interna ou o histórico de desenvolvimento na superfície da API.** Não incorpore como termos em paths ou nomes de schema o nome da nuvem adotada, o nome do SDK adotado, o método de comunicação ou o histórico do tipo "versão com melhoria de UI" (ex.: nomear uma versão remodelada de `Article` como `ArticleUiImproved`/`ArticleNew`). Use termos genéricos que expressem o significado e represente as diferenças de geração por meio de uma estratégia explícita de versionamento (`/v2` na URL, media type, header etc.).
  - Nomes baseados em histórico tornam-se mentirosos quando a implementação muda, e seu significado não chega ao leitor que desconhece essa implementação.

- **Faça o nome coincidir com o significado do valor real.** Se o conceito indicado pelo nome divergir do conteúdo, renomeie (não chame de "ID" um valor que representa ordem de exibição; não chame de "classificação" um identificador; não coloque `Until`, que evoca tempo, em um limiar de quantidade de itens).
  - A divergência entre nome e significado é causa direta de o lado consumidor confundir os valores.

- **Escolha o inglês correto.** Não use verbos coloquiais em operações REST (`see`→`view`). Evite traduções literais de termos pseudo-ingleses (`appeal` ("apelo/promoção")→`promotion`). Não coloque adjetivos na posição de substantivo (`Hashed`→`Hash`). Não crie nomes de booleanos agramaticais (`isUse`→`isInUse`).
  - Um inglês não natural torna a intenção ambígua e induz a mal-entendidos.

- **Para booleanos, anteponha um prefixo semanticamente correto e distinga estado, experiência, posse e capacidade.** Escolha por significado entre `is` (estado/atributo atual) / `has` (posse, ou present perfect = experiência de ter feito algo no passado, "já feito") / `can` (capacidade/possibilidade). Mesmo para um mesmo conceito, diferencie quando o eixo for diferente (já concordou pelo menos uma vez com os termos = `hasAccepted`; concordou no momento atual com a versão mais recente dos termos = `isAgreementUpToDate`). O estado ON/OFF de uma configuração não é capacidade nem possibilidade, então use `is` em vez de `can` (`canPush`→`isPushNotificationEnabled`). Não force todo boolean a usar `is`.
  - Pelo prefixo, lê-se no nome tanto que se trata de um booleano quanto se o eixo é estado ou experiência.

- **Não deixe espaço para leitura equivocada ou interpretação invertida em nomes de booleanos e enums.** Concretize nomes como `disableAutoUpdate` (`false` fica difícil de ler por ser dupla negação) e `isMarketingEmail` (é ambíguo se significa "este e-mail é um e-mail promocional" ou "o recebimento de e-mails promocionais está ON") para `isAutoUpdateEnabled` / `isMarketingEmailSubscribed`.

- **Use o plural em nomes de propriedades de array.** Use o plural natural e use `~List`/`~Items` apenas em conceitos com substantivos incontáveis ou cujo plural soe não natural.
  - Faça com que dê para julgar pelo nome se é um elemento ou um conjunto.

- **Baseie os nomes de schema em nomes de recurso/conceito e unifique com um sufixo que expresse a finalidade** (`Article`, `ArticleCreateRequest`, `…Response` etc.). Não grave o próprio nome do método HTTP no nome do tipo. A identificação da operation é tratada do lado do `operationId`.
  - Com nomenclatura baseada em conceito, a mesma representação pode ser reutilizada em várias operations e os detalhes de transport não vazam para o nome do tipo.

---

## Permissão de null (non-required e permissão de null)

- **Distinga "pode ser omitido (non-required)" de "o valor pode ser null".** A possibilidade de omissão (a chave às vezes não é enviada) é expressa não incluindo essa chave no `required` do objeto (para parameter, definir `required` como false). A possibilidade de o valor ser null é um conceito distinto e só é explicitada quando for permitida (no OAS 3.0, `nullable`; no 3.1, incluir `null` no tipo). Não confunda os dois e não adicione permissão de null em pontos onde se quer apenas expressar "pode ser omitido" (query parameter etc.).
  - Confundir os dois faz o lado consumidor gerar tipos opcionais ou duplos unwraps desnecessários. `default` é uma anotação de atribuição de significado e não garante o preenchimento automático do valor.

- **Se permitir null, fundamente-o em "um caso de uso em que null realmente ocorre".** Valores que não podem ser null, como em rotas com autenticação obrigatória, devem ser definidos como não nulos. Não permita null levianamente por "folga de design".

- **Se permitir null, especifique o significado de null na description.** Defina de modo unívoco entre: não configurado / não aplicável / desconhecido / fora do escopo de obtenção / zero itens. Campos enum devem, em princípio, ser não nulos, com o servidor preenchendo um valor padrão.
  - Se o significado de null não estiver definido, o cliente não tem alternativa senão julgar por conta própria (um padrão provisório), e a consistência da exibição não fica garantida pela especificação.

- **Permita distinguir "zero itens" de "ausência".** Arrays em respostas de leitura devem ser required (não podem ser omitidos); quando não houver elementos, retorne um array vazio. Não torne ambíguo, com tags vazias ou valores especiais, o limite entre "não existe" e "valor vazio/0". Quando a ausência tiver significado (resposta parcial, restrição de permissão, field projection etc.), especifique esse significado.
  - Confundir ausência com vazio força o cliente a um fallback uniforme e encobre o que não foi obtido ou está anômalo.

- **Para valores essenciais à exibição, não deixe a ordem de fallback a cargo do cliente.** Determine-o no servidor e retorne como não nulo, ou especifique a ordem definida na especificação.
  - Uma ordem de fallback não especificada diverge da intenção do servidor e desalinha a exibição.

- **Se o corpo for obrigatório em operações de escrita, explicite a obrigatoriedade.** Não deixe um estado que pareça opcional por não ter sido especificado.

---

## Tipos e formato

- **Se o significado for numérico, use tipo numérico; se for verdade/falso, use tipo boolean.** Não represente como string quantidades, coordenadas, valores monetários etc. Não substitua valores de verdade por strings `0/1` ou `'true'/'false'`.
  - Porém, permite-se string quando houver uma razão de negócio legítima para preservar a precisão ou os dígitos exatos (casas decimais fixas para valores monetários, ou preservar valores além da faixa de inteiros seguros etc.). Como uma mudança de tipo leviana pode gerar um apontamento errado, confirme o motivo.

- **Use tipo inteiro para contadores e quantidades.** Não use tipos numéricos que admitam decimais.

- **Unifique IDs do mesmo sistema de valores em um tipo e representação consistentes.** Não crie um estado em que o mesmo ID se divida em integer / string conforme o ponto. A política específica do projeto sobre qual tipo adotar fica no log de decisões, não nesta diretriz.
  - IDs do tipo integer podem virar uma mudança incompatível em futuras extensões do método de numeração, então strings costumam ser mais seguras.

- **Coloque format em strings de data/hora e unifique date-time conforme RFC 3339 (o format date-time do OpenAPI).** Para instantes, date-time; para valores em que basta apenas a data (data de compra, data de lançamento, data de validade), date. Alinhe também a nomenclatura com `~At` (timestamp) / `~Date` (data). Trate como exceção, com a razão anexada, apenas os pontos em que haja necessidade real de usar UNIX timestamp.
  - Uma string sem format é tratada como string arbitrária; o cliente gerado não consegue tratá-la como data/hora com segurança de tipos e fica forçado a fazer o parsing por conta própria. Atribuir um horário a um valor que é apenas data gera bugs dependentes de fuso horário (deslocar para o dia anterior etc.).

- **Se representar horário com inteiro, especifique sempre a unidade (segundos/milissegundos da época) na description.** Quando possível, prefira a string RFC 3339.
  - Se não estiver claro se é segundos/milissegundos ou timestamp/segundos decorridos, vira um incidente de implementação.

- **Datas independentes de fuso horário (uma data escolhida pelo usuário) devem ser enviadas e recebidas sem conversão, e a política de interpretação deve constar na description** ("enviar a data escolhida pelo usuário tal como está, sem considerar o TZ" etc.).

- **Coloque o format `uri` em strings que representam URI/URL.** Rejeite valores inválidos, inclusive em rotas de importação de dados externos (como format é uma dica para interoperabilidade, a validação forçada deve ser garantida no lado da implementação).
  - Sem a especificação de format, não dá para detectar a entrada de URLs inválidas (com prefixos misturados etc.), o que pode acarretar custo de investigação.

- **Defina de modo unívoco o formato do número (inteiro ou decimal).** Se o valor real puder ser decimal, o tipo deve ser decimal, e a política de arredondamento para exibição (truncar/arredondar) deve ser documentada à parte.
  - Sem definir o formato, inteiro/decimal pode oscilar entre a especificação, os exemplos e a resposta real.

---

## Estrutura e reutilização de schema

- **Estruturas idênticas que aparecem repetidamente devem ser extraídas para um schema comum e referenciadas.** Cópias integrais para vários schemas (conjuntos de links por plataforma, conjuntos de flags de configuração de notificação), headers comuns escritos diretamente em todos os paths (`x-client-type` etc.) e paginação comum devem ser colocados em components, tornando-os SSOT.
  - Quando as cópias se espalham, esquece-se de corrigir algum ponto na hora da mudança. No backend, se derivam de uma única entidade, são essencialmente 1 conceito.

- **Schemas semelhantes, em grande parte comuns e com parte diferente, devem ter a parte comum extraída para outro schema e reutilizada por composição (`allOf` etc.).** Se a diferença for apenas o identificador, considere também a unificação em um nome de campo abstrato. `allOf` é composição de restrições (AND), não herança de OO, então projete de modo que as restrições da parte comum e da derivada não se contradigam. Faça a reutilização dentro do limite em que não se prejudique a legibilidade do contrato.

- **Conceitos cujo significado no contrato é idêntico devem ser representados por um único schema.** Se a diferença se limitar à presença ou ausência de alguns campos, não crie outro schema; represente com campos non-required (ex.: favorito = artigo + `favoritedAt`). Porém, se as condições de obrigatoriedade ou o significado diferirem entre uso para criação/atualização/publicação, separe-os mesmo que sejam parecidos. O julgamento sobre serem o mesmo conceito deve se basear principalmente no significado no contrato; se derivam do mesmo modelo de domínio internamente é apenas fundamentação auxiliar.
  - Evita que o cliente tenha dois tipos sinônimos e elimina também a duplicação de conversões.

- **Relações hierárquicas devem ser representadas por estrutura aninhada, não por sufixos no nome (`1st`/`2nd`).** Faça um formato que aguente futuras adições de níveis. Elementos que sejam alvo de referência, atualização ou sincronização de diferenças devem ter um id estável, e não apenas o nome de exibição.
  - Identificar apenas pelo name torna a mudança do nome de exibição uma mudança incompatível.

- **Se houver múltiplos formatos de resposta, explicite-os por estrutura.** Para variantes mutuamente exclusivas, use `oneOf`; use `anyOf` apenas quando várias condições puderem ser satisfeitas ao mesmo tempo; e combine `discriminator` quando o próprio payload tiver uma propriedade que distingue o tipo. Quando o formato retornado muda conforme os parâmetros da requisição, considere também representá-lo com outra operation, outro media type ou outro status code.
  - `discriminator` é um mecanismo que distingue o tipo pelo valor de uma propriedade dentro do payload e não consegue representar, por si só, a ramificação por parâmetros da requisição. Se a ramificação não for estruturada, não dá para distinguir pela especificação qual formato é retornado.

- **Não adicione campos dedicados a valores deriváveis ou a estados que possam ser expressos por campos existentes.** O julgamento de arquivamento calculável a partir da data/hora de término, a flag de exibição expressável pela presença ou ausência de `linkType`, a "suspensão permanente" expressável por um campo de prazo existente etc. não devem ser adicionados; represente-os pelos dados originais.
  - Campos redundantes são fonte de não-MECE e de uso indevido.

---

## Modelagem de conceitos e responsabilidades

- **Não amontoe conceitos diferentes em um único schema.** Informações básicas do produto, garantia, links, destino de transição, notificações etc. devem ser divididos em objetos aninhados por conceito, restringindo a responsabilidade.
  - Um objeto com responsabilidade ampla tem fronteiras pouco claras e dificulta que o lado consumidor extraia a parte de que precisa.

- **Não enfie vários eixos de classificação em um único enum / campo.** Por exemplo, não misture em um único `type` valores de eixos diferentes, como `broadcast` (o eixo de público-alvo) e `urgent` (o eixo de importância). Também não misture valores de granularidades diferentes (termos genéricos e nomes próprios).
  - Um enum com eixos misturados não deixa claro o fundamento da relação de exclusividade, gerando risco de escolher combinações inexistentes e de manuseio incorreto.

- **Faça o conceito que o nome expressa coincidir com os elementos que ele contém ou justapõe.** Se um "summary" contiver toda a lista de detalhes, alinhe o nome à realidade. Não enfileire descuidadamente, no mesmo nível, valores de eixos diferentes como total de itens e quantidade de não lidos.

- **Em uma API de domínio pura, não tenha flags ou textos exclusivos da exibição de UI.** A API retorna dados semânticos (data/hora de publicação, presença ou ausência de URL de destino de transição, presença ou ausência de vínculo) e deixa o julgamento de exibição a cargo do cliente. Nomeie também os nomes de estado por conceito (`NOT_LINKED`/`DELETABLE`), não por representação de UI (`VISIBLE`). Porém, APIs que pretendem julgamento de permissão, possibilidade de ação (`isDeletable` etc.) ou server-driven UI são exceções.
  - Flags exclusivas de exibição como `shouldShowNewBadge` / `shouldShowShareButton` violam a separação de responsabilidades, e o nome se torna obsoleto quando a UI muda.

- **Evite estados em que o mesmo campo pode ser escrito por múltiplas rotas com efeitos colaterais diferentes.** Se um efeito colateral (reconcile de uma assinatura externa etc.) deve sempre acompanhar, concentre a rota de escrita em uma só.
  - Se apenas uma das duas rotas realiza o efeito colateral, o valor da flag e o estado real divergem, impondo conhecimento tácito ao cliente.

- **Não faça um único parâmetro acumular preocupações distintas.** Por exemplo, se um único valor acumular "se deve enviar" e "o intervalo de reenvio", não é possível expressar manter o intervalo enquanto se interrompe apenas o envio. Controles com papéis diferentes devem ser separados em parâmetros distintos.
  - O acúmulo gera uma configuração morta que não tem o efeito pretendido.

- **Coloque no servidor o cálculo definitivo de estados que possam entrar em conflito e retorne apenas o resultado ao cliente.** Um design em que o cliente envia o valor atual e o sobrescreve (last-write-wins) corrompe o valor sob atualizações concorrentes de múltiplos clientes. Incrementos devem ser feitos atomicamente no servidor. Resultados de julgamento que só se obtêm por outra API devem ser retornados como um campo da entidade que detém o material do julgamento (`isDeletable` etc.), reduzindo idas e voltas.

- **Não exponha ao cliente, tal como estão, sistemas de códigos e chaves mecânicas de APIs externas.** O mapeamento entre rótulo de exibição e código etc. devem ser mantidos de forma unificada no servidor, e a resposta deve ser retornada em um formato diretamente utilizável na exibição, como "ID, rótulo e estado de seleção". Para seleção exclusiva, seleção única; para múltipla escolha, outra representação — escolha o tipo pela natureza da seleção.

- **Se for necessário julgar atributos semânticos (classificação de pertencimento etc.) de um elemento isoladamente, inclua esse atributo na representação de cada elemento.** Não crie uma estrutura em que, após obter os dados atravessando as classificações, não dê para associar elemento e classificação (se o design retornar agrupado por classificação, não há problema).

- **Distribua as validações de cliente/servidor pela localização do material de julgamento.** Verificações de formato (tipo de caractere, número de caracteres) devem se completar no cliente, melhorando o UX; verificações de validade que exigem consulta a master devem ser julgadas pelo servidor. A integridade dos dados é, em última instância, garantida pelo servidor.

---

## Consistência

- **Alinhe a grafia e o singular/plural de tags, paths, nomes de schema, valores de enum e nomes de propriedades do mesmo conceito.** Oscilações como `point`/`points`, `myitem`/`myItem`/`myItems`, `iconImageId`/`iconId`, `imgUrl`/`imageUrl`, `updatedAt`/`modifiedAt` devem convergir para um único nome canônico.
  - A oscilação de grafia do mesmo conceito aumenta a carga cognitiva e induz confusões.

- **Para o mesmo conceito, alinhe também o modo de representação (tipo, codificação, formato).** Inconsistências como um lado ser string enum e o outro integer, ou a mistura de formatos de data (`YYYYMMDD` vs `YYYY年MM月DD日`), devem ser unificadas em um schema comum.

- **Operações que tratam do mesmo recurso devem ficar na mesma tag.** As tags devem ser usadas para um agrupamento lógico fácil de entender pelo usuário, evitando que operações do mesmo conceito se espalhem por grupos diferentes.
  - Se apenas uma operação do mesmo recurso ficar em outra tag, o agrupamento diverge do conceito tanto na documentação quanto na geração de código.

- **Unifique em todo o arquivo a convenção de grafia (maiúsculas/minúsculas, separadores) de nomes de headers HTTP, nomes de propriedades e valores de enum.**

- **Faça a description coincidir com a implementação e com os nomes dos parâmetros.** Não deixe descrições antigas de condições ("apenas quando type=all" etc.) e alinhe-as aos nomes atuais da implementação. Se a distinção que a description proclama ("para o público geral/para o indivíduo") não se sustenta como filtro na implementação, ou se implementa a distinção ou se unificam os valores.
  - A divergência entre contrato e implementação faz o cliente implementar provisoriamente casos compostos que não existem.

- **Não deixe resíduos de typos ou de cópia.** Corrija `descripton`, títulos que ainda têm o nome de outro endpoint, descrições que dizem "nome de ~" sendo um ID etc.
  - Resíduos se ligam diretamente aos nomes de chave do código gerado e viram bugs difíceis de rastrear.

- **Unifique o método de paginação e os nomes de parâmetros no conjunto de APIs.** Se for o método offset, alinhe com a mesma nomenclatura, tipo inteiro e restrição de limite inferior, como `limit`/`offset`. Ao adotar o método cursor etc., unifique também esse método e a nomenclatura.

---

## Facilidade de compreensão intuitiva

- **Magic numbers e valores cujo significado é difícil de captar devem virar enumeradores que expressem o significado.** Se o nome oficial ainda não estiver definido, adie a transformação em enum até a confirmação da especificação.
  - Números crus (`accountType = 1/2`) forçam o leitor a uma busca reversa a cada vez.

- **Faça com que cada valor de enum tenha o significado legível pelo nome e adicione explicação (a `description` padrão, ou uma vendor extension se necessário) a valores que não se leiam.** Relações de oposição, ordem ou estado (antônimos como `old`/`new`, ranques como `entry`/`bronze`/`silver`/`gold`) também devem ficar claras pelo nome e pela explicação.
  - Valores de enum que são nomes próprios ou abreviações ficam ininteligíveis sem conhecimento de contexto.

- **Use `enum` apenas quando o conjunto de valores puder ser gerenciado de forma fechada e, ao declará-lo, enumere todos os valores válidos possíveis.** Não se contente com 1 example. Se os valores vão aumentar no futuro ou houver margem de expansão de origem externa, em vez de um `enum` fechado, use `string` + explicação dos valores conhecidos, preservando a compatibilidade para frente.

- **Conceitos cujo significado se perde em dois valores devem virar enum.** Por exemplo, representar o modo de correspondência de uma busca como `isFullMatch: bool` faz o lado false (correspondência por prefixo) não se ler pelo nome. Transforme-o em um enum de estratégia como `queryMatchMode: {exact, prefix}`, expressando a intenção no tipo e preparando-se para extensões futuras.

- **A description deve explicitar o sujeito e o alvo do julgamento de modo a fazer sentido sozinha.** Em vez de "julgamento de notificação PUSH", escreva o que está sendo avaliado e o que significam true/false, como "se a notificação PUSH foi enviada (true: foi enviada / false: não foi enviada)".

- **Domínios complexos não devem ter a complexidade escondida pela nomenclatura; faça-a aflorar no nome para ser compreendida em uma leitura** (aplicação de "clareza em vez de brevidade"). Direções e sujeitos que o nome não consegue expressar devem ser complementados na description ("notificação que o cliente recebeu" etc.).

- **Alinhe a grafia das palavras que se referem ao mesmo conceito** (ex.: não crie inconsistências como `withdrawConfirmation` no path e `withdrawalConfirmation` no schema).
  - Pequenas diferenças de grafia atrapalham o reconhecimento da identidade.

- **Remova campos e parâmetros não usados ou apenas herdados em uma migração.** Não deixe os que só retornam null sempre, os que o cliente recebe mas não usa, os que são informados mas não são usados em lugar algum, ou dependências de tecnologias descontinuadas (valores de enum de serviços já encerrados).
  - Campos mortos são fonte de uso indevido e confusão.

---

## Segurança e autenticação

- **Headers de requisição obrigatórios comuns a todos os endpoints devem ser unificados em uma definição reutilizável de parameter (`in: header`, `components/parameters`) e não repetidos diretamente em cada operation.** Para headers de resposta, use `components/headers`. Represente como security scheme apenas os headers que funcionam como credencial (chaves de API etc.) e não coloque headers de metadados comuns não autenticativos em security scheme (diverge da semântica da especificação).
  - Conjuntos de headers comuns que se resolvem com "se precisa, todos; se não precisa, nenhum" devem referenciar um parameter reutilizável a partir de cada operation.

- **Faça o escopo de uma spec por usuário (audiência) e não misture operations que esse usuário nunca chama.** Por exemplo, incluir na mesma spec um server-to-server webhook que o cliente não chama faz brotar métodos sem sentido no cliente gerado e força casos especiais como `security: []`.

- **Schemas oriundos de APIs externas devem ser escritos com base no fato de coincidirem com o comportamento real da API, e não na definição recebida tal como está.** Verifique se não há divergências em path, formato de resposta, campos de autenticação obrigatórios, método de hash ou nome do campo de ID (a verificação de conectividade é feita no lado da implementação e seu resultado é refletido na spec).
  - Transcrever a definição recebida tal como está pode fazer a definição divergir da realidade.

- **Não exponha ao cliente enumeradores opacos específicos da empresa (códigos de localidade etc.) e represente-os com uma abstração significativa.**

---

## Saúde da spec

- **Garanta a coerência entre a spec e a implementação.** Não deixe um estado em que a spec e a implementação real do servidor divergem (snapshots editados à mão que ficaram para trás etc.). Seja code-first ou design-first, faça a única fonte da verdade coincidir com o artefato distribuído.
  - Se a fonte da verdade e o artefato distribuído divergirem, a spec distribuída pode acabar incluindo permissões de null que não existem na implementação.

- **Mantenha a spec em um estado válido, verificado pelo OpenAPI validator e pelo conjunto de ferramentas adotado.** Não distribua uma especificação sintaticamente quebrada e aplique a validação antes da geração e distribuição.
  - Erros de sintaxe podem derrubar o parsing e a geração de tipos das ferramentas.

---

## Abordagem transversal

- **Um apontamento de tipo/nomenclatura/formato em um ponto deve ser corrigido com desdobramento horizontal por todo o arquivo, partindo da premissa de que "há vários do mesmo tipo em vários lugares".**
  - Apenas a correção pontual deixa a oscilação da convenção remanescente.

- **Não reutilize sem entender a origem da nomenclatura (nome de sistema externo, histórico).** Compreenda a realidade e a fundamentação do nome e renomeie o que não condiz com a realidade.

- **Confirme a garantia de que IDs de mesmo nome retornados por APIs/masters diferentes apontam para o mesmo sistema de valores (origem da numeração, formato) antes de fazer um design que pressuponha a correlação.** Se a origem da numeração for diferente, prepare uma tabela de correspondência ou mude para um design que não pressuponha a correlação.

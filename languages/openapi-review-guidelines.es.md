# Directrices de revisión de OpenAPI (principios de diseño de API / esquemas independientes del lenguaje)

Fundamentos para señalar observaciones al revisar cambios que modifican definiciones openapi. Se redactan en un nivel de abstracción que no depende de un lenguaje de programación, generador de código o sintaxis YAML concretos. El criterio para discernir los límites conceptuales y las responsabilidades no se juzga únicamente a partir del openapi, sino verificando ambas vertientes: la implementación del servidor y el uso real por parte del cliente.

Las reglas son principios, no leyes absolutas. Pueden incumplirse cuando existe compatibilidad con datos persistidos o con API externas, o cuando hay una razón de negocio establecida. En los cambios que se desvíen, exija que la razón se haga explícita en la revisión.

---

## Nomenclatura

- **Priorice la claridad sobre la brevedad.** En lugar de un nombre corto y ambiguo, elija un nombre que, aunque algo más extenso, transmita su significado de una sola lectura. El coste cognitivo que un lector sin conocimiento previo debe invertir para descifrarlo supera el beneficio de acortar la entrada.
  - Las reglas de nomenclatura siguientes (abreviaturas, prefijos, coincidencia de significado, etc.) son concreciones de este principio.

- **No invente abreviaturas.** Salvo los términos de estándares establecidos o términos estándar de la industria (URL, ID, JWT, QR, etc.), escriba las palabras completas sin abreviar aunque resulten largas. No use abreviaturas propias del proyecto o internas de la empresa (nombres de plataformas en la nube, nombres de sistemas internos, fragmentos como `usr`/`txn`/`cfg`) en identificadores, rutas, nombres de cabeceras o valores de enum.
  - En la actualidad, con autocompletado, el beneficio de acortar la entrada es prácticamente nulo; solo quedan el coste de búsqueda inversa para quien no tiene el conocimiento previo y el riesgo de colisión con términos estándar de la industria.

- **No filtre detalles de implementación interna ni del historial de desarrollo a la superficie de la API.** No incruste como vocabulario en rutas o nombres de esquema el nombre de la nube adoptada, el nombre del SDK adoptado, el método de comunicación o el historial del tipo «versión con UI mejorada» (por ejemplo, nombrar una versión renovada de `Article` como `ArticleUiImproved`/`ArticleNew`). Use términos genéricos que expresen el significado, y represente las diferencias entre generaciones mediante una estrategia de versioning explícita (`/v2` en la URL, tipo de medio, cabeceras, etc.).
  - Los nombres basados en el historial se vuelven mentira al cambiar la implementación, y su significado no llega al lector que desconoce esa implementación.

- **Haga que el nombre coincida con el significado del valor real.** Si el concepto que indica el nombre y su contenido divergen, renómbrelo (no llame «ID» a un valor que representa un orden de clasificación, no llame «categoría» a un identificador, no añada un `Until` que evoque tiempo a un umbral de recuento).
  - La divergencia entre nombre y significado es causa directa de que el consumidor confunda los valores.

- **Elija el inglés correcto.** No use verbos coloquiales para operaciones REST (`see`→`view`). Evite la traducción literal del «inglés japonés» (wasei-eigo) (`appeal` (訴求)→`promotion`). No coloque adjetivos en posición de sustantivo (`Hashed`→`Hash`). No cree nombres booleanos no gramaticales (`isUse`→`isInUse`).
  - El inglés poco natural vuelve ambigua la intención e induce a malentendidos.

- **En los booleanos, anteponga el prefijo semánticamente correcto y distinga entre estado, experiencia, posesión y posibilidad.** Elija según el significado entre `is` (estado o atributo actual) / `has` (posesión, o presente perfecto = experiencia/algo ya hecho en el pasado) / `can` (posibilidad). Aunque sea el mismo concepto, distíngalos si el eje cambia (si alguna vez aceptó los términos = `hasAccepted`; si actualmente tiene aceptada la última versión de los términos = `isAgreementUpToDate`). El estado ON/OFF de una configuración no es capacidad ni posibilidad, así que use `is` en lugar de `can` (`canPush`→`isPushNotificationEnabled`). No fuerce todos los booleanos a `is`.
  - El prefijo permite leer en el nombre tanto que se trata de un booleano como el eje (estado o experiencia).

- **No deje margen para lecturas erróneas o interpretaciones invertidas en los nombres de booleanos y enum.** Concrete nombres como `disableAutoUpdate` (`false` es difícil de leer por doble negación) o `isMarketingEmail` (ambiguo entre «si este correo es promocional» y «si la recepción de correos promocionales está activada») hacia formas como `isAutoUpdateEnabled` / `isMarketingEmailSubscribed`.

- **Use plural en los nombres de propiedades de tipo array.** Use el plural natural y reserve `~List`/`~Items` solo para nombres incontables o conceptos cuyo plural resulte poco natural.
  - Que se pueda determinar, a partir del nombre, si es un elemento o un conjunto.

- **Base los nombres de esquema en el nombre del recurso/concepto y unifíquelos con un sufijo que indique su propósito** (`Article`, `ArticleCreateRequest`, `…Response`, etc.). No grabe el propio nombre del método HTTP en el nombre del tipo. La identificación de la operation se trata del lado de `operationId`.
  - Con una nomenclatura basada en conceptos, una misma expresión puede reutilizarse en varias operations y los detalles del transport no se filtran al nombre del tipo.

---

## Aceptación de null (non-required y aceptación de null)

- **Distinga entre «puede omitirse (non-required)» y «el valor puede ser null».** La omisibilidad (que la clave a veces no se envíe) se expresa no incluyendo esa clave en `required` del objeto (en parameters, poniendo `required` en false). Que el valor pueda ser null es un concepto distinto, que se declara explícitamente solo cuando se permite (en OAS 3.0, `nullable`; en 3.1, incluir `null` en el tipo). No los confunda ni añada aceptación de null en lugares donde solo quiere expresar omisibilidad (query parameters, etc.).
  - Confundir ambos hace que el consumidor genere tipos opcionales innecesarios o un doble unwrap. `default` es una anotación de significado y no garantiza el autocompletado del valor.

- **Si acepta null, fundaméntelo en un «caso de uso en el que realmente entra null».** Defina como no-null los valores que no pueden ser null, como las rutas que requieren autenticación. No acepte null a la ligera por «margen de diseño».

- **Si acepta null, especifique en la description el significado de null.** Determine de forma unívoca cuál de los siguientes es: sin configurar / no aplica / desconocido / fuera del alcance de obtención / cero elementos. Defina como no-null, en principio, los campos enum, y complete el valor por defecto en el lado del servidor.
  - Si el significado de null no está definido, al cliente no le queda más que juzgar por su cuenta (valor por defecto provisional), y la consistencia de la presentación no queda garantizada por la especificación.

- **Permita distinguir entre «cero elementos» y «ausencia».** Defina como required (no omisible) los arrays de las respuestas de lectura y devuelva un array vacío cuando no haya elementos. No vuelva ambiguo «no existe» frente a «valor vacío/0» con etiquetas vacías o valores especiales. Cuando la ausencia tenga significado (respuestas parciales, restricciones de permisos, field projection, etc.), especifique ese significado.
  - Confundir ausencia y vacío obliga al cliente a un fallback uniforme y oculta los casos de no obtención o anómalos.

- **No deje al criterio del cliente el orden de fallback de los valores indispensables para la presentación.** Determínelos en el lado del servidor y devuélvalos como no-null, o especifique el orden definido en la especificación.
  - Un orden de fallback no especificado diverge de la intención del servidor y descuadra la presentación.

- **En las operaciones de escritura, si el cuerpo es obligatorio, hágalo explícito.** No deje un estado que parezca opcional por no estar especificado.

---

## Tipos y formato

- **Si el significado es numérico, use tipo numérico; si es booleano, use tipo boolean.** No represente como cadena recuentos, coordenadas, importes, etc. No sustituya un booleano por `0/1` ni por las cadenas `'true'/'false'`.
  - No obstante, se admite la cadena cuando existe una razón de negocio legítima para conservar la precisión o los dígitos exactos (por ejemplo, decimales fijos para importes monetarios, o conservar valores que excedan el rango de enteros seguros). Como un cambio de tipo a la ligera puede ser una observación incorrecta, confirme la razón.

- **Use tipo entero para contadores y recuentos.** No use un tipo numérico que admita decimales.

- **Unifique con un tipo y representación coherentes los ID del mismo sistema de valores.** No genere un estado en el que un mismo ID sea unas veces integer y otras string según el lugar. La política particular del proyecto sobre a qué tipo converger no va en estas directrices, sino en el registro de decisiones.
  - Como los ID integer pueden convertirse en un cambio rompedor al ampliar el método de numeración en el futuro, a menudo la cadena es más segura.

- **Añada format a las cadenas de fecha y hora, y unifique date-time en RFC 3339 (el format date-time de OpenAPI).** Para un instante, date-time; para valores que bastan con la fecha (fecha de compra, fecha de lanzamiento, fecha de vencimiento), date. Unifique también la nomenclatura con `~At` (marca de tiempo) / `~Date` (fecha). Trate como excepción, indicando la razón, solo los lugares donde sea inevitable usar UNIX timestamp.
  - Una string sin format se trata como cadena arbitraria, y el cliente generado no puede tratarla de forma segura como fecha y hora, viéndose obligado a un parseo propio. Dotar de hora a un valor que es solo fecha genera errores dependientes de la zona horaria (que se desplace al día anterior, etc.).

- **Si representa la hora con un entero, especifique siempre en la description la unidad (segundos/milisegundos de época).** Si es posible, dé preferencia a una cadena RFC 3339.
  - Si no se sabe si son segundos/milisegundos o marca de tiempo/segundos transcurridos, se producen incidentes en la implementación.

- **Las fechas independientes de la zona horaria (la fecha que eligió el usuario) se envían y reciben sin conversión, y la política de interpretación se escribe en la description** («se envía tal cual la fecha que seleccionó el usuario, sin considerar la TZ», etc.).

- **Añada el format `uri` a las cadenas que representen un URI/URL.** Rechace los valores inválidos, incluidas las rutas de ingesta de datos externos (como format es una pista de interoperabilidad, la validación estricta debe garantizarse del lado de la implementación).
  - Sin especificar format no es posible detectar la entrada de URL inválidas, como las mezcladas con prefijos, lo que puede traducirse en costes de investigación.

- **Defina de forma unívoca el formato del número (entero o decimal).** Si el valor real puede ser decimal, el tipo será decimal, y documente por separado la política de redondeo para la presentación (truncamiento/redondeo al más cercano).
  - Si no se define el formato, entero/decimal puede oscilar entre la especificación, los ejemplos y las respuestas reales.

---

## Estructura y reutilización de esquemas

- **Extraiga a un esquema común y referencie las estructuras idénticas que aparecen repetidamente.** Convierta en components y hágalos SSOT las copias íntegras a varios esquemas (conjuntos de enlaces por plataforma, conjuntos de flags de configuración de notificaciones), las cabeceras comunes escritas directamente en todas las rutas (`x-client-type`, etc.) y la paginación común.
  - Cuando las copias se dispersan, al cambiar algo se omiten correcciones. Si en el backend provienen de una única entidad, son esencialmente 1 concepto.

- **Para esquemas similares en su mayoría comunes pero con algunas diferencias, extraiga la parte común a otro esquema y reutilícela mediante composición (`allOf`, etc.).** Si la diferencia es solo el identificador, considere también unificarlos en un nombre de campo abstracto. `allOf` es composición de restricciones (AND) y no es herencia OO, así que diseñe de modo que las restricciones de la parte común y las derivadas no se contradigan. Reutilice dentro de un margen que no perjudique la legibilidad del contrato.

- **Represente con un único esquema los conceptos cuyo significado contractual sea idéntico.** Si la diferencia se limita a la presencia o ausencia de algunos campos, no cree otro esquema y represéntelo con campos non-required (ejemplo: favorito = artículo + `favoritedAt`). Sin embargo, si las condiciones de obligatoriedad o el significado difieren entre el uso para creación, actualización o publicación, sepárelos aunque se parezcan. El juicio sobre si es el mismo concepto se basa principalmente en el significado contractual, dejando como fundamento auxiliar si provienen internamente del mismo modelo de dominio.
  - Así el cliente no tiene dos tipos sinónimos y se elimina también la duplicación de conversiones.

- **Represente las relaciones jerárquicas con una estructura anidada, no con sufijos en el nombre (`1st`/`2nd`).** Hágalo de forma que resista la incorporación futura de niveles. Dote de un id estable, no solo del nombre para mostrar, a los elementos que sean objeto de referencia, actualización o sincronización diferencial.
  - Identificar solo por el nombre convierte el cambio del nombre para mostrar en un cambio rompedor.

- **Si hay varias formas de respuesta, hágalas explícitas con la estructura.** Use `oneOf` para variantes mutuamente excluyentes, y `anyOf` solo cuando puedan cumplirse varias condiciones simultáneamente; si el propio payload tiene una propiedad que distingue el tipo, combínelo con `discriminator`. Cuando la forma devuelta cambie según los parámetros de la petición, considere también representarla con otra operation, otro tipo de medio u otro código de estado.
  - `discriminator` es un mecanismo para distinguir el tipo por el valor de una propiedad dentro del payload, y no puede representar por sí mismo la ramificación por parámetros de la petición. Si la ramificación no se estructura, no puede determinarse en la especificación qué forma se devuelve.

- **No añada un campo dedicado para valores derivables o estados que puedan expresarse con campos existentes.** No añada, por ejemplo, la determinación de archivado calculable a partir de la fecha de finalización, el flag de presentación expresable por la presencia o ausencia de `linkType`, o el «cese permanente» expresable con un campo de vencimiento existente; represéntelos con los datos originales.
  - Los campos redundantes son origen de no-MECE y de uso incorrecto.

---

## Modelado conceptual y responsabilidades

- **No aglomere conceptos distintos en un solo esquema.** Divida en objetos anidados por concepto la información básica del producto, la garantía, los enlaces, el destino de transición, las notificaciones, etc., y acote la responsabilidad.
  - Un objeto con una responsabilidad amplia tiene límites poco claros y dificulta que el consumidor extraiga la parte que necesita.

- **No meta varios ejes de clasificación en un solo enum o campo.** Por ejemplo, no mezcle en un solo `type` valores de ejes distintos, como `broadcast` (el eje del destinatario) y `urgent` (el eje de la importancia). Tampoco mezcle valores de granularidad distinta (términos genéricos y nombres propios).
  - Un enum con ejes mezclados no deja claro el fundamento de la relación de exclusividad y genera el riesgo de elegir combinaciones inexistentes o de manejarlo erróneamente.

- **Haga coincidir el concepto que expresa el nombre con los elementos que contiene o yuxtapone.** Si un «resumen» contiene toda la lista detallada, ajuste el nombre a la realidad. No yuxtaponga sin criterio, al mismo nivel, valores de ejes distintos como el total de elementos y el número de no leídos.

- **En una API de dominio pura, no tenga flags ni textos exclusivos de presentación en la UI.** La API devuelve datos semánticos (fecha de publicación, presencia o ausencia de URL de destino, presencia o ausencia de vinculación) y deja el juicio de presentación al cliente. Nombre también los estados con el concepto (`NOT_LINKED`/`DELETABLE`) y no con la expresión de UI (`VISIBLE`). No obstante, son excepción las API que determinan permisos o la posibilidad de una acción (`isDeletable`, etc.) o que pretenden server-driven UI.
  - Flags exclusivos de presentación como `shouldShowNewBadge` / `shouldShowShareButton` infringen la separación de responsabilidades y su nombre queda obsoleto al cambiar la UI.

- **Evite el estado en que un mismo campo puede escribirse desde varias rutas con efectos secundarios distintos.** Si un efecto secundario (reconcile de suscripciones externas, etc.) debe acompañarlo siempre, concentre la ruta de escritura en una sola.
  - Si solo una de las dos rutas ejecuta el efecto secundario, el valor del flag y el estado real divergen, imponiendo conocimiento implícito al cliente.

- **No haga que un solo parámetro compagine intereses distintos.** Por ejemplo, si un solo valor compagina «si se envía» y «el intervalo de reenvío», no se puede expresar mantener el intervalo deteniendo solo el envío. Separe en parámetros distintos los controles de rol diferente.
  - La compaginación genera configuraciones muertas que no surten el efecto previsto.

- **Coloque en el lado del servidor el cálculo definitivo de estados que puedan entrar en conflicto, y devuelva al cliente solo el resultado.** El diseño en que el cliente envía el valor actual y lo sobrescribe (last-write-wins) corrompe el valor bajo actualizaciones concurrentes de varios clientes. Realice los incrementos de forma atómica en el servidor. Devuelva los resultados de determinación que solo se obtendrían con otra API como un campo de la entidad que posee el material de la determinación (`isDeletable`, etc.) y reduzca los viajes de ida y vuelta.

- **No exponga al cliente, tal cual, los sistemas de códigos ni las claves mecánicas de las API externas.** Mantenga de forma centralizada en el servidor el mapeo entre etiquetas para mostrar y códigos, y similares, y devuelva la respuesta en una forma directamente utilizable para la presentación, como «ID, etiqueta y estado de selección». Elija el tipo según la naturaleza de la selección: selección única para la selección excluyente y otra representación para cuando se permite la selección múltiple.

- **Si es necesario determinar un atributo semántico (la clasificación a la que pertenece, etc.) a partir del elemento por sí solo, incluya ese atributo en la representación de cada elemento.** No genere una estructura en la que, tras obtener los datos cruzando clasificaciones, no se pueda asociar el elemento con su clasificación (no es objeción si el diseño los devuelve agrupados por clasificación).

- **Reparta la validación entre cliente y servidor según dónde resida el material de la determinación.** Resuelva en el cliente las comprobaciones de formato (tipo y número de caracteres) para mejorar la UX, y haga que el servidor determine las comprobaciones de validez que requieren consultar un maestro. La integridad de los datos la garantiza, en última instancia, el servidor.

---

## Consistencia

- **Unifique la grafía y el singular/plural de tags, rutas, nombres de esquema, valores de enum y nombres de propiedad de un mismo concepto.** Converja hacia un único nombre canónico las oscilaciones como `point`/`points`, `myitem`/`myItem`/`myItems`, `iconImageId`/`iconId`, `imgUrl`/`imageUrl`, `updatedAt`/`modifiedAt`.
  - La oscilación de grafía de un mismo concepto eleva la carga cognitiva e induce a la confusión.

- **Unifique también el modo de representación (tipo, codificación, formato) de un mismo concepto.** Unifique en un esquema común las incoherencias como que uno sea string enum y el otro integer, o la mezcla de formatos de fecha (`YYYYMMDD` vs `YYYY年MM月DD日`).

- **Agrupe en el mismo tag las operaciones que manejan un mismo recurso.** Use los tags para una agrupación lógica fácil de entender por el usuario, y evite que las operaciones de un mismo concepto se dispersen en grupos distintos.
  - Si solo una operación de un mismo recurso lleva otro tag, la agrupación —tanto en la documentación como en la generación de código— diverge del concepto.

- **Unifique en todo el archivo la convención de grafía (mayúsculas/minúsculas y separadores) de nombres de cabeceras HTTP, nombres de propiedad y valores de enum.**

- **Haga coincidir la description con la implementación y los nombres de parámetros.** No deje descripciones antiguas de condiciones («solo cuando type=all», etc.) y ajústelas al nombre de implementación actual. Si la distinción que proclama la description («para el público general / para el individuo») no se materializa como filtro en la implementación, implemente la distinción o unifique los valores.
  - La divergencia entre contrato e implementación hace que el cliente implemente provisionalmente casos compuestos inexistentes.

- **No deje restos de erratas o de copiar y pegar.** Corrija cosas como `descripton`, un title que quedó con el nombre de otro endpoint, o una description que dice «nombre de ~» cuando es un ID.
  - Los restos se trasladan directamente a los nombres de clave del código generado y se convierten en errores difíciles de diagnosticar.

- **Unifique el método de paginación y los nombres de parámetros en todo el conjunto de API.** Si es por offset, unifique con la misma nomenclatura, tipo entero y restricción de límite inferior, como `limit`/`offset`. Si adopta el método por cursor u otro, unifique igualmente ese método y su nomenclatura.

---

## Facilidad de comprensión intuitiva

- **Convierta los números mágicos y los valores difíciles de interpretar en enumeradores que expresen su significado.** Si el nombre formal aún no está fijado, posponga la conversión a enum hasta confirmar la especificación.
  - Los números crudos (`accountType = 1/2`) obligan al lector a una búsqueda inversa cada vez.

- **Haga que el significado de cada valor de enum se pueda leer en el nombre, y añada una explicación (la `description` estándar y, si es necesario, una vendor extension) a los valores que no se puedan leer.** Aclare también con el nombre y la explicación las relaciones de antónimo, orden o estado (antónimos como `old`/`new`, rangos como `entry`/`bronze`/`silver`/`gold`).
  - Los valores de enum que son nombres propios o abreviaturas resultan ininteligibles sin conocimiento previo.

- **Use `enum` solo cuando el conjunto de valores pueda gestionarse de forma cerrada, y si lo declara, enumere todos los valores válidos posibles.** No se conforme con un solo example. Si el valor va a aumentar en el futuro o tiene margen de ampliación por origen externo, no lo cierre como `enum`, sino que use `string` + explicación de los valores conocidos para mantener la compatibilidad hacia adelante.

- **Convierta en enum los conceptos cuyo significado se pierde con dos valores.** Por ejemplo, representar el modo de coincidencia de una búsqueda como `isFullMatch: bool` hace que el lado false (coincidencia por prefijo) no se pueda leer en el nombre. Conviértalo en un enum de estrategia como `queryMatchMode: {exact, prefix}`, expresando la intención con el tipo y preparándose para ampliaciones futuras.

- **Haga que la description tenga sentido por sí sola, explicitando el sujeto y el objeto de la determinación.** No «determinación de notificación PUSH», sino, por ejemplo, «si se envió la notificación PUSH (true: se envió / false: no se envió)»; escriba qué cosa, y qué significan true/false.

- **En los dominios complejos, no oculte la complejidad con la nomenclatura: hágala aflorar en el nombre para que se entienda de una sola lectura** (aplicación de «claridad sobre brevedad»). Complemente con la description la dirección o el sujeto que no logre expresar el nombre («notificación que recibió el cliente», etc.).

- **Unifique la grafía de las palabras que designan un mismo concepto** (ejemplo: no genere incoherencias como `withdrawConfirmation` en la ruta y `withdrawalConfirmation` en el esquema).
  - Una pequeña diferencia ortográfica impide reconocer la identidad.

- **Elimine los campos y parámetros que no se usan o que solo se heredaron en la migración.** No deje cosas como las que siempre devuelven null, las que el cliente recibe pero no utiliza, las que se introducen pero no se usan en ninguna parte, o las dependencias de tecnologías obsoletas (valores de enum de un servicio ya descontinuado).
  - Los campos muertos son origen de uso incorrecto y de confusión.

---

## Seguridad y autenticación

- **Centralice las cabeceras de petición obligatorias comunes a todos los endpoints en una definición de parameter reutilizable (`in: header`, `components/parameters`) y no las repita escritas directamente en cada operation.** Para las cabeceras de respuesta use `components/headers`. Represente con security scheme solo las cabeceras que funcionan como credencial (claves de API, etc.) y no ponga en security scheme las cabeceras de metadatos comunes no de autenticación (diverge de la semántica de la especificación).
  - Los conjuntos de cabeceras comunes que se resuelven con «todas si hacen falta, ninguna si no» se referencian desde cada operation como un parameter reutilizable.

- **Acote cada spec a un único usuario (audiencia) y no mezcle operations que ese usuario nunca invoca.** Por ejemplo, incluir en el mismo spec un server-to-server webhook que el cliente nunca invoca hace que en el cliente generado proliferen métodos sin sentido y obliga a casos especiales como `security: []`.

- **Redacte los esquemas provenientes de API externas con el fundamento de que coinciden con el comportamiento real de la API, no tal cual la definición recibida.** Verifique que no haya discrepancias en ruta, formato de respuesta, campos de autenticación obligatorios, método de hash o nombre del campo de ID (la verificación de conectividad se hace del lado de la implementación y su resultado se refleja en el spec).
  - Si se transcribe la definición recibida tal cual, la definición y la realidad pueden divergir.

- **No exponga al cliente los enumeradores opacos propios de la empresa (códigos de sede, etc.) y represéntelos con una abstracción con significado.**

---

## Salud del spec

- **Garantice la coherencia entre el spec y la implementación.** No deje un estado en el que el spec y la implementación real del servidor diverjan (un snapshot editado a mano que quedó rezagado, etc.). Tanto en code-first como en design-first, haga coincidir la única fuente de verdad con el artefacto distribuido.
  - Si la fuente de verdad y el artefacto distribuido divergen, puede colarse en el spec distribuido una declaración de aceptación de null que no existe en la implementación.

- **Mantenga el spec en un estado válido, verificado con un OpenAPI validator y el conjunto de herramientas adoptadas.** No distribuya una especificación sintácticamente rota y aplíquele validación antes de generarla o distribuirla.
  - Un error de sintaxis puede hacer fallar el parseo de las herramientas y la generación de tipos.

---

## Forma de proceder transversal

- **Trate cada observación de tipo, nomenclatura o formato de un punto bajo la premisa de que «hay varias del mismo tipo en distintos lugares» y corríjala extendiéndola a todo el archivo.**
  - Solo con correcciones puntuales queda oscilación de la convención.

- **No reutilice un nombre cuyo origen (nombre de un sistema externo, historial) sea desconocido.** Comprenda la realidad y el fundamento de la nomenclatura, y renombre lo que no coincida con la realidad.

- **Confirme que un ID con el mismo nombre devuelto por API/maestros distintos garantiza referirse al mismo sistema de valores (origen de numeración, formato) antes de diseñar suponiendo su cruce.** Si el origen de numeración difiere, prepare una tabla de correspondencia o cambie a un diseño que no presuponga el cruce.

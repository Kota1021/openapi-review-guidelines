# OpenAPI-Review-Richtlinien (sprachunabhängige Prinzipien für API-/Schema-Design)

Begründungsgrundlage für Beanstandungen beim Review von Änderungen, die OpenAPI-Definitionen modifizieren. Auf einer Abstraktionsebene formuliert, die nicht von einer bestimmten Programmiersprache, einem Codegenerator oder einer YAML-Syntax abhängt. Konzeptionelle Grenzen und die Aufteilung von Verantwortlichkeiten werden nicht allein anhand der OpenAPI-Definition beurteilt, sondern sowohl aus Sicht der Serverimplementierung als auch der tatsächlichen Nutzung durch die Clients geprüft.

Die Regeln sind Grundsätze, keine absoluten Gesetze. Bei der Kompatibilität mit persistierten Daten oder externen APIs sowie bei fachlich feststehenden Gründen sind Abweichungen möglich. Bei abweichenden Änderungen ist der Grund im Review ausdrücklich darzulegen.

---

## Benennung

- **Klarheit ist wichtiger als Kürze.** Wähle lieber einen etwas ausführlicheren, aber auf den ersten Blick verständlichen Namen als einen kurzen, mehrdeutigen. Die kognitiven Kosten, die ein Leser ohne Vorwissen zum „Entschlüsseln“ aufbringen muss, überwiegen den Gewinn durch kürzere Eingabe.
  - Die nachfolgenden Benennungsregeln (Abkürzungen, Präfixe, Bedeutungsübereinstimmung usw.) konkretisieren diesen Grundsatz.

- **Erfinde keine Abkürzungen.** Außer etablierten Normbegriffen und Branchenstandards (URL, ID, JWT, QR usw.) sind Wörter auszuschreiben, auch wenn sie dadurch länger werden. Projekteigene oder firmeninterne Abkürzungen (Namen von Cloud-Plattformen, interne Systemnamen, Fragmente wie `usr`/`txn`/`cfg`) dürfen nicht in Bezeichnern, Pfaden, Header-Namen oder enum-Werten verwendet werden.
  - In der heutigen Zeit mit Autovervollständigung ist der Gewinn durch kürzere Eingabe nahezu null; es bleiben nur die Kosten der Rückwärtssuche für Bearbeiter ohne Vorwissen und das Kollisionsrisiko mit Branchenstandardbegriffen.

- **Lasse keine internen Implementierungsdetails oder Entwicklungshistorie an die API-Oberfläche durchsickern.** Bette keine Namen verwendeter Clouds, eingesetzter SDKs, Übertragungsverfahren oder Hintergründe wie „verbesserte UI-Version“ als Wortbestandteile in Pfade oder Schemanamen ein (z. B. eine überarbeitete Version von `Article` als `ArticleUiImproved`/`ArticleNew` benennen). Verwende stattdessen allgemeingültige Begriffe, die die Bedeutung ausdrücken, und stelle Generationsunterschiede über eine explizite Versionierungsstrategie dar (`/v2` im URL, Media-Type, Header usw.).
  - Historiebasierte Namen werden durch Implementierungsänderungen zur Lüge, und ihre Bedeutung erschließt sich Lesern nicht, die die jeweilige Implementierung nicht kennen.

- **Stimme den Namen mit der tatsächlichen Bedeutung des Werts ab.** Wenn das vom Namen suggerierte Konzept vom Inhalt abweicht, ist umzubenennen (nenne einen Wert, der eine Reihenfolge ausdrückt, nicht „ID“; nenne einen Bezeichner nicht „Kategorie“; hänge an einen Anzahl-Schwellenwert kein `Until` an, das an einen Zeitpunkt denken lässt).
  - Eine Diskrepanz zwischen Name und Bedeutung ist die unmittelbare Ursache dafür, dass die Nutzerseite Werte verwechselt.

- **Wähle korrektes Englisch.** Verwende für REST-Operationen keine umgangssprachlichen Verben (`see`→`view`). Vermeide wörtliche Übersetzungen von Pseudoanglizismen (`appeal` (Werbung) → `promotion`). Setze keine Adjektive an Substantivpositionen (`Hashed`→`Hash`). Bilde keine ungrammatischen Wahrheitswertnamen (`isUse`→`isInUse`).
  - Unnatürliches Englisch macht die Absicht unklar und führt zu Missverständnissen.

- **Stelle Wahrheitswerten ein semantisch korrektes Präfix voran und unterscheide damit Zustand, Erfahrung, Besitz und Möglichkeit.** Wähle `is` (aktueller Zustand/Attribut), `has` (Besitz oder Perfekt = in der Vergangenheit getan/erledigt) bzw. `can` (Möglichkeit) nach der Bedeutung. Selbst beim gleichen Konzept ist bei unterschiedlicher Betrachtungsachse zu differenzieren (ob den Nutzungsbedingungen jemals zugestimmt wurde = `hasAccepted`, ob aktuell der neuesten Version der Nutzungsbedingungen zugestimmt wurde = `isAgreementUpToDate`). Der EIN/AUS-Zustand einer Einstellung ist keine Fähigkeit oder Möglichkeit, daher `is` statt `can` (`canPush`→`isPushNotificationEnabled`). Erzwinge nicht für jeden boolean ein `is`.
  - Am Präfix lässt sich ablesen, dass es sich um einen Wahrheitswert handelt, und ob die Achse Zustand oder Erfahrung ist.

- **Lasse bei Wahrheitswert- und enum-Namen keinen Raum für Fehl- oder Umkehrdeutung.** Konkretisiere Namen wie `disableAutoUpdate` (schwer lesbar, weil `false` eine doppelte Verneinung ist) oder `isMarketingEmail` (unklar, ob „ist diese E-Mail eine Werbe-E-Mail“ oder „ist der Empfang von Werbe-E-Mails EIN“) zu `isAutoUpdateEnabled` bzw. `isMarketingEmailSubscribed`.

- **Verwende für Array-Eigenschaften den Plural.** Verwende die natürliche Pluralform; nur bei unzählbaren Substantiven oder Konzepten, deren Plural unnatürlich wäre, sind `~List`/`~Items` zu verwenden.
  - So lässt sich am Namen erkennen, ob es sich um ein Element oder eine Menge handelt.

- **Lege Schemanamen auf Basis des Ressourcen-/Konzeptnamens an und vereinheitliche den Verwendungszweck über ein Suffix** (`Article`, `ArticleCreateRequest`, `…Response` usw.). Brenne den HTTP-Methodennamen selbst nicht in den Typnamen ein. Die Unterscheidung von Operationen erfolgt über die `operationId`.
  - Bei konzeptbasierter Benennung lässt sich dieselbe Darstellung über mehrere Operationen hinweg wiederverwenden, und Transport-Details sickern nicht in den Typnamen.

---

## null-Zulässigkeit (non-required und null-Zulässigkeit)

- **Unterscheide zwischen „kann weggelassen werden (non-required)“ und „der Wert kann null sein“.** „Weglassbar“ (der Schlüssel wird mitunter nicht gesendet) wird dadurch ausgedrückt, dass der Schlüssel nicht in `required` des Objekts aufgenommen wird (bei einem parameter `required` auf false). „Der Wert kann null sein“ ist ein eigenes Konzept und nur dann explizit anzugeben, wenn es zugelassen wird (OAS 3.0: `nullable`; 3.1: `null` im Typ aufnehmen). Vermische beide nicht und versehe Stellen, an denen nur „weglassbar“ ausgedrückt werden soll (z. B. query parameter), nicht mit null-Zulässigkeit.
  - Eine Vermischung beider zwingt die Nutzerseite zu überflüssigen optionalen Typen / doppeltem Unwrap. `default` ist eine bedeutungsgebende Anmerkung und garantiert keine automatische Wertergänzung.

- **Wenn null zugelassen wird, begründe dies mit einem „Anwendungsfall, in dem tatsächlich null auftritt“.** Werte, bei denen null nicht vorkommen kann (z. B. auf authentifizierungspflichtigen Pfaden), sind als nicht-null zu definieren. Mache Werte nicht aus „Designspielraum“ leichtfertig null-zulässig.

- **Wenn null zugelassen wird, halte die Bedeutung von null in der description fest.** Lege eindeutig fest, ob es nicht gesetzt / nicht zutreffend / unbekannt / nicht abrufbar / null Treffer bedeutet. enum-Felder sind grundsätzlich nicht-null; ein Standardwert wird serverseitig ergänzt.
  - Ist die Bedeutung von null undefiniert, bleibt dem Client nur eine eigene Interpretation (provisorischer Standardwert), und eine einheitliche Darstellung ist durch die Spezifikation nicht garantiert.

- **Mache „null Treffer“ und „Fehlen“ unterscheidbar.** Arrays in Lese-Responses sind required (nicht weglassbar); fehlen Elemente, wird ein leeres Array zurückgegeben. Mache „existiert nicht“ und „Wert ist leer/0“ nicht über leere Tags oder Spezialwerte mehrdeutig. Soll dem Fehlen eine Bedeutung gegeben werden (Teilantwort, Berechtigungseinschränkung, field projection usw.), ist diese Bedeutung festzuhalten.
  - Eine Vermischung von Fehlen und Leere zwingt den Client zu einem pauschalen Fallback und verschleiert Nicht-Abrufe/Fehlerfälle.

- **Überlasse die Fallback-Reihenfolge für anzeigepflichtige Werte nicht dem Client.** Bestimme den Wert serverseitig und liefere ihn als nicht-null aus, oder halte die feste Reihenfolge in der Spezifikation fest.
  - Eine nicht spezifizierte Fallback-Reihenfolge weicht von der Serverabsicht ab und führt zu fehlerhafter Anzeige.

- **Wenn bei schreibenden Operationen der Body verpflichtend ist, mache die Verpflichtung explizit.** Lasse keinen Zustand zurück, in dem etwas durch fehlende Angabe optional erscheint.

---

## Typ und Format

- **Verwende einen numerischen Typ, wenn die Bedeutung numerisch ist, und einen boolean-Typ bei Wahrheitswerten.** Stelle Anzahlen, Koordinaten oder Geldbeträge nicht als Zeichenkette dar. Ersetze Wahrheitswerte nicht durch `0/1` oder die Zeichenketten `'true'/'false'`.
  - Gibt es jedoch einen berechtigten fachlichen Grund, exakte Präzision oder Stellen zu erhalten (z. B. feste Dezimalstellen bei Geldbeträgen oder die Erhaltung von Werten jenseits des Bereichs sicherer Ganzzahlen), ist eine Zeichenkette zulässig. Da leichtfertige Typänderungen zu Fehlbeanstandungen führen können, ist der Grund zu prüfen.

- **Verwende für Zähler und Anzahlen einen Ganzzahltyp.** Verwende keinen numerischen Typ, der Dezimalstellen zulässt.

- **Vereinheitliche IDs desselben Wertesystems auf einen konsistenten Typ und eine konsistente Darstellung.** Schaffe keinen Zustand, in dem dieselbe ID je nach Stelle als integer oder string vorliegt. Die projektspezifische Festlegung, auf welchen Typ vereinheitlicht wird, gehört nicht in diese Richtlinie, sondern in das Entscheidungs-Log.
  - Da eine integer-ID bei einer künftigen Erweiterung des Nummernvergabeverfahrens zu einer Breaking Change führen kann, ist eine Zeichenkette oft sicherer.

- **Versieh Datums-/Zeitzeichenketten mit einem format und vereinheitliche date-time auf RFC 3339 (das date-time-Format von OpenAPI).** Verwende für Zeitpunkte date-time und für Werte, bei denen das Datum allein genügt (Kaufdatum, Erscheinungsdatum, Ablaufdatum), date. Vereinheitliche auch die Benennung mit `~At` (Zeitstempel) bzw. `~Date` (Datum). Nur an Stellen, an denen ein UNIX timestamp zwingend nötig ist, ist mit Begründung eine Ausnahme zu machen.
  - Ein string ohne format wird als beliebige Zeichenkette behandelt; ein generierter Client kann ihn nicht typsicher als Datum/Zeit verarbeiten und muss eigenes Parsen vornehmen. Gibt man einem reinen Datumswert eine Uhrzeit, entstehen zeitzonenabhängige Fehler (z. B. Verschiebung auf den Vortag).

- **Wenn eine Zeit als Ganzzahl dargestellt wird, gib die Einheit (Epochensekunden/Millisekunden) zwingend in der description an.** Bevorzuge nach Möglichkeit eine RFC-3339-Zeichenkette.
  - Ist unklar, ob Sekunden/Millisekunden bzw. Zeitstempel/verstrichene Sekunden gemeint sind, kommt es zu Implementierungsfehlern.

- **Sende und empfange zeitzonenunabhängige Daten (vom Nutzer gewählte Daten) ohne Umrechnung und halte die Interpretationsrichtlinie in der description fest** (z. B. „das vom Nutzer gewählte Datum ohne Berücksichtigung der TZ unverändert senden“).

- **Versieh Zeichenketten, die einen URI/URL darstellen, mit dem `uri`-format.** Weise unter Einbeziehung von Pfaden für die Übernahme externer Daten ungültige Werte ab (da format ein Hinweis für die Interoperabilität ist, muss die zwingende Validierung implementierungsseitig sichergestellt werden).
  - Ohne format-Angabe lässt sich das Einschleusen ungültiger URLs (z. B. mit vermischten Präfixen) nicht erkennen, was zu Untersuchungsaufwand führen kann.

- **Lege das Format einer Zahl (ganzzahlig oder dezimal) eindeutig fest.** Kann der tatsächliche Wert dezimal sein, ist der Typ dezimal, und die Rundungsrichtlinie für die Anzeige (Abrunden/Runden) ist gesondert schriftlich festzuhalten.
  - Ohne festgelegtes Format können Spezifikation, Beispiel und tatsächliche Response zwischen ganzzahlig und dezimal schwanken.

---

## Schemastruktur und Wiederverwendung

- **Extrahiere wiederholt auftretende identische Strukturen in ein gemeinsames Schema und referenziere es.** Mache vollständige Kopien über mehrere Schemata (plattformspezifische Link-Gruppen, Gruppen von Benachrichtigungseinstellungs-Flags), in alle Pfade direkt geschriebene gemeinsame Header (`x-client-type` usw.) und gemeinsame Paginierung über components zum SSOT.
  - Verstreute Kopien führen bei Änderungen zu vergessenen Korrekturen. Stammt etwas im Backend aus einer einzigen Entität, ist es im Kern ein Konzept.

- **Lagere bei großteils gemeinsamen, teilweise abweichenden ähnlichen Schemata den gemeinsamen Teil in ein separates Schema aus und verwende ihn per Komposition (`allOf` usw.) wieder.** Besteht der Unterschied nur im Bezeichner, ist auch eine Zusammenführung auf einen abstrakten Feldnamen zu erwägen. `allOf` ist eine Komposition von Constraints (AND) und keine OO-Vererbung; gestalte es daher so, dass die Constraints des gemeinsamen Teils und der Ableitungen einander nicht widersprechen. Die Wiederverwendung erfolgt nur in dem Maße, in dem die Lesbarkeit des Vertrags nicht beeinträchtigt wird.

- **Stelle Konzepte mit vertraglich identischer Bedeutung in einem einzigen Schema dar.** Liegt der Unterschied nur im Vorhandensein einiger Felder, lege kein separates Schema an, sondern drücke ihn über non-required-Felder aus (Beispiel: Favorit = Artikel + `favoritedAt`). Unterscheiden sich jedoch die Pflichtbedingungen oder Bedeutungen je nach Erstellung/Aktualisierung/Veröffentlichung, sind sie trotz Ähnlichkeit zu trennen. Maßgeblich für die Beurteilung der Konzeptgleichheit ist die vertragliche Bedeutung; ob etwas intern aus demselben Domänenmodell stammt, bleibt ein ergänzendes Indiz.
  - So muss der Client nicht zwei bedeutungsgleiche Typen vorhalten, und auch doppelte Umwandlungen entfallen.

- **Stelle Hierarchiebeziehungen nicht über Namens-Suffixe (`1st`/`2nd`), sondern über eine verschachtelte Struktur dar.** Gestalte sie so, dass sie künftige Hierarchieerweiterungen verkraftet. Elemente, die Gegenstand von Referenzierung, Aktualisierung oder Differenzsynchronisation sind, brauchen neben dem Anzeigenamen eine stabile id.
  - Eine Identifikation allein über den name macht eine Änderung des Anzeigenamens zu einer Breaking Change.

- **Wenn es mehrere Response-Formen gibt, mache dies strukturell explizit.** Verwende für sich gegenseitig ausschließende Varianten `oneOf`, nur wenn mehrere Bedingungen gleichzeitig erfüllt sein können `anyOf`, und kombiniere dies mit `discriminator`, wenn die Payload selbst eine Eigenschaft zur Typunterscheidung besitzt. Ändert sich die zurückgegebene Form je nach Request-Parameter, ist auch eine Darstellung über eine separate Operation, einen separaten Media-Type oder einen separaten Statuscode zu erwägen.
  - `discriminator` ist ein Mechanismus zur Typunterscheidung anhand eines Eigenschaftswerts innerhalb der Payload und kann eine Verzweigung nach Request-Parameter selbst nicht abbilden. Ohne strukturierte Verzweigung lässt sich aus der Spezifikation nicht erkennen, welche Form zurückgegeben wird.

- **Füge für ableitbare Werte oder über vorhandene Felder darstellbare Zustände kein dediziertes Feld hinzu.** Eine aus dem Enddatum/-zeitpunkt berechenbare Archivierungsbeurteilung, ein über das Vorhandensein von `linkType` darstellbares Anzeige-Flag oder ein über ein vorhandenes Ablauffeld darstellbares „dauerhaft gesperrt“ werden nicht hinzugefügt, sondern über die Ausgangsdaten ausgedrückt.
  - Redundante Felder sind eine Ursache für Verletzungen des MECE-Prinzips und für Fehlanwendungen.

---

## Konzeptmodellierung und Verantwortlichkeiten

- **Dränge nicht verschiedene Konzepte in ein einziges Schema.** Teile Produktstammdaten, Garantie, Links, Sprungziele, Benachrichtigungen usw. je Konzept in verschachtelte Objekte auf und grenze die Verantwortlichkeit ein.
  - Ein Objekt mit breiter Verantwortlichkeit hat unklare Grenzen, sodass die Nutzerseite den benötigten Teil schwer herauslösen kann.

- **Packe nicht mehrere Klassifizierungsachsen in ein einziges enum oder Feld.** Vermische in einem einzigen `type` keine Werte unterschiedlicher Achsen, etwa `broadcast` (Achse Zielgruppe) und `urgent` (Achse Wichtigkeit). Vermische auch keine Werte unterschiedlicher Granularität (allgemeine Begriffe und Eigennamen).
  - Bei einem enum mit vermischten Achsen ist die Grundlage der Ausschlussbeziehung unklar, was zum Risiko führt, nicht existierende Kombinationen auszuwählen, sowie zu Handhabungsfehlern.

- **Stimme das vom Namen ausgedrückte Konzept mit den enthaltenen/nebengeordneten Elementen ab.** Enthält eine „Zusammenfassung“ die gesamte Detailliste, passe den Namen an die Realität an. Stelle Werte unterschiedlicher Achsen wie Gesamtanzahl und Anzahl ungelesener Elemente nicht achtlos gleichrangig nebeneinander.

- **Eine reine Domänen-API enthält keine ausschließlich der UI-Darstellung dienenden Flags oder Texte.** Die API liefert semantische Daten (Veröffentlichungsdatum/-zeit, Vorhandensein einer Sprungziel-URL, Vorhandensein einer Verknüpfung), und die Anzeigeentscheidung wird dem Client überlassen. Auch Zustandsnamen werden nicht nach der UI-Darstellung (`VISIBLE`), sondern nach dem Konzept (`NOT_LINKED`/`DELETABLE`) benannt. Ausgenommen sind jedoch APIs, die eine Berechtigungsbeurteilung, eine Handlungsmöglichkeit (`isDeletable` usw.) oder server-driven UI bezwecken.
  - Reine Anzeige-Flags wie `shouldShowNewBadge` / `shouldShowShareButton` verletzen die Trennung der Verantwortlichkeiten, und ihr Name veraltet bei UI-Änderungen.

- **Vermeide einen Zustand, in dem dasselbe Feld über mehrere Wege beschrieben werden kann und die Seiteneffekte unterschiedlich sind.** Soll ein Seiteneffekt (z. B. reconcile eines externen Abonnements) stets eintreten, bündle die Schreibwege auf einen.
  - Führt nur einer von zwei Wegen den Seiteneffekt aus, weichen Flag-Wert und realer Zustand voneinander ab, und dem Client wird implizites Wissen aufgezwungen.

- **Lasse einen einzigen Parameter nicht verschiedene Belange zugleich übernehmen.** Übernimmt ein einziger Wert etwa zugleich „ob gesendet wird“ und „das Wiederholungsintervall“, lässt sich nicht ausdrücken, das Intervall beizubehalten und nur das Senden zu stoppen. Trenne Steuerungen mit unterschiedlicher Rolle in getrennte Parameter.
  - Eine Doppelbelegung erzeugt tote Einstellungen, die nicht wie beabsichtigt wirken.

- **Lege die endgültige Berechnung von potenziell konfligierenden Zuständen serverseitig an und liefere dem Client nur das Ergebnis.** Ein Design, bei dem der Client den aktuellen Wert sendet und überschreibt (last-write-wins), beschädigt Werte bei gleichzeitigen Aktualisierungen durch mehrere Clients. Inkremente werden serverseitig atomar durchgeführt. Ein Beurteilungsergebnis, das nur über eine andere API zu erhalten wäre, wird als Feld der Entität geliefert, die die Beurteilungsgrundlage besitzt (`isDeletable` usw.), um Roundtrips zu reduzieren.

- **Lege das Code-System oder die maschinellen Schlüssel einer externen API nicht unverändert gegenüber dem Client offen.** Halte die Zuordnung von Anzeigelabels zu Codes usw. serverseitig zentral vor und liefere die Response in einer direkt für die Anzeige nutzbaren Form wie „ID, Label, Auswahlzustand“. Wähle den Typ nach der Art der Auswahl: exklusive Auswahl als Einzelauswahl, Mehrfachauswahl als separate Darstellung.

- **Wenn ein semantisches Attribut (z. B. Zugehörigkeitsklassifizierung) anhand eines einzelnen Elements beurteilt werden muss, nimm dieses Attribut in die Darstellung jedes Elements auf.** Schaffe keine Struktur, in der nach einem klassifizierungsübergreifenden Abruf Element und Klassifizierung nicht mehr einander zugeordnet werden können (bei einem Design, das je Klassifizierung gruppiert zurückgibt, ist dies unbedenklich).

- **Verteile die Validierung zwischen Client und Server nach dem Ort der Beurteilungsgrundlage.** Lasse Formatprüfungen (Zeichenart, Zeichenanzahl) auf dem Client abschließen, um die UX zu verbessern, und lasse Korrektheitsprüfungen, die einen Stammdatenzugriff erfordern, vom Server beurteilen. Die Datenintegrität stellt letztlich der Server sicher.

---

## Konsistenz

- **Vereinheitliche Schreibweise und Singular/Plural von Tags, Pfaden, Schemanamen, enum-Werten und Eigenschaftsnamen desselben Konzepts.** Führe Schwankungen wie `point`/`points`, `myitem`/`myItem`/`myItems`, `iconImageId`/`iconId`, `imgUrl`/`imageUrl` oder `updatedAt`/`modifiedAt` auf einen einzigen kanonischen Namen zurück.
  - Schwankende Schreibweisen desselben Konzepts erhöhen die kognitive Last und begünstigen Verwechslungen.

- **Vereinheitliche bei demselben Konzept auch die Darstellungsweise (Typ, Kodierung, Format).** Vereinheitliche Unstimmigkeiten wie „einmal string enum, einmal integer“ oder vermischte Datumsformate (`YYYYMMDD` vs. `YYYY年MM月DD日`) über ein gemeinsames Schema.

- **Ordne Operationen, die dieselbe Ressource behandeln, demselben tag zu.** Verwende tags für eine für die Nutzer leicht verständliche logische Gruppierung und sorge dafür, dass Operationen desselben Konzepts nicht auf verschiedene Gruppen verstreut werden.
  - Ist nur eine Operation derselben Ressource einem anderen tag zugeordnet, weicht die Gruppierung sowohl in der Dokumentation als auch in der Codegenerierung vom Konzept ab.

- **Vereinheitliche die Schreibkonventionen (Groß-/Kleinschreibung, Trennzeichen) von HTTP-Header-Namen, Eigenschaftsnamen und enum-Werten über die gesamte Datei.**

- **Stimme description, Implementierung und Parameternamen aufeinander ab.** Lasse keine veralteten Bedingungsbeschreibungen (z. B. „nur im Fall type=all“) stehen, sondern passe sie an die aktuellen Implementierungsnamen an. Ist eine in der description behauptete Unterscheidung („allgemein/individuell“) nicht als Filter in der Implementierung umgesetzt, ist entweder die Unterscheidung zu implementieren oder die Werte zusammenzuführen.
  - Eine Diskrepanz zwischen Vertrag und Implementierung zwingt den Client dazu, nicht existierende synthetische Fälle provisorisch zu implementieren.

- **Lasse keine Überreste von Tippfehlern oder Kopiervorgängen zurück.** Korrigiere `descripton`, einen title, der noch den Namen eines anderen Endpunkts trägt, oder eine description mit „…name“, obwohl es sich um eine ID handelt, usw.
  - Solche Überreste schlagen direkt auf die Schlüsselnamen des generierten Codes durch und werden zu schwer aufzuklärenden Bugs.

- **Vereinheitliche Paginierungsverfahren und Parameternamen über die API-Gruppe hinweg.** Bei einem offset-Verfahren ist mit identischer Benennung, Ganzzahltyp und unterer Schranke zu vereinheitlichen, z. B. `limit`/`offset`. Auch bei einem cursor-Verfahren o. Ä. sind Verfahren und Benennung zu vereinheitlichen.

---

## Intuitive Verständlichkeit

- **Mache magische Zahlen und schwer deutbare Werte zu bedeutungstragenden Enumeratoren.** Steht die offizielle Bezeichnung noch nicht fest, ist die enum-Bildung bis nach der Klärung der Spezifikation zurückzustellen.
  - Rohe Zahlen (`accountType = 1/2`) zwingen den Leser zum wiederholten Nachschlagen.

- **Gestalte jeden enum-Wert so, dass seine Bedeutung am Namen ablesbar ist, und versieh nicht ablesbare Werte mit einer Erläuterung (standardmäßig `description`, bei Bedarf eine vendor extension).** Mache auch Gegensatz-, Ordnungs- und Zustandsbeziehungen (Gegensätze wie `old`/`new`, Ränge wie `entry`/`bronze`/`silver`/`gold`) über Name und Erläuterung klar.
  - enum-Werte aus Eigennamen oder Abkürzungen sind ohne Vorwissen unverständlich.

- **Verwende `enum` nur, wenn die Wertemenge geschlossen verwaltet werden kann, und liste nach der Deklaration alle gültigen möglichen Werte vollständig auf.** Begnüge dich nicht mit einem einzigen example. Wenn künftig Werte hinzukommen oder bei externer Herkunft Erweiterungsspielraum besteht, mache statt eines geschlossenen `enum` ein `string` + Erläuterung der bekannten Werte, um die Vorwärtskompatibilität zu wahren.

- **Mache Konzepte, bei denen ein Wahrheitswert Bedeutung verliert, zu einem enum.** Stellt man etwa das Übereinstimmungsverfahren einer Suche als `isFullMatch: bool` dar, ist die false-Seite (Präfixübereinstimmung) nicht am Namen ablesbar. Wandle es in ein Strategie-enum wie `queryMatchMode: {exact, prefix}` um, drücke die Absicht über den Typ aus und rüste dich für künftige Erweiterungen.

- **Formuliere die description so, dass sie für sich allein Sinn ergibt, indem Subjekt und Beurteilungsgegenstand genannt werden.** Schreibe nicht „PUSH-Benachrichtigungsbeurteilung“, sondern z. B. „ob eine PUSH-Benachrichtigung gesendet wurde (true: gesendet / false: nicht gesendet)“ – also was beurteilt wird und was true/false bedeuten.

- **Verbirg bei komplexen Domänen die Komplexität nicht durch die Benennung, sondern bring sie im Namen zum Ausdruck, sodass sie auf den ersten Blick verständlich ist** (Anwendung von „Klarheit ist wichtiger als Kürze“). Ergänze Richtung und Subjekt, die der Name nicht vollständig erfassen kann, in der description (z. B. „vom Client empfangene Benachrichtigung“).

- **Vereinheitliche die Schreibweise von Wörtern, die dasselbe Konzept bezeichnen** (schaffe z. B. keine Unstimmigkeit wie `withdrawConfirmation` im Pfad und `withdrawalConfirmation` im Schema).
  - Geringfügige Schreibunterschiede behindern das Erkennen der Identität.

- **Entferne nicht genutzte oder bei einer Portierung lediglich übernommene Felder und Parameter.** Lasse nichts zurück, das stets nur null zurückgibt, das der Client empfängt, aber nicht nutzt, das eingegeben wird, aber nirgends verwendet wird, oder das von veralteter Technik abhängt (enum-Werte für bereits eingestellte Dienste).
  - Tote Felder sind eine Ursache für Fehlanwendungen und Verwirrung.

---

## Sicherheit und Authentifizierung

- **Bündle für alle Endpunkte gemeinsame, verpflichtende Request-Header in einer wiederverwendbaren parameter-Definition (`in: header`, `components/parameters`) und wiederhole sie nicht direkt in jeder Operation.** Verwende für Response-Header `components/headers`. Stelle nur Header, die als Anmeldedaten fungieren (z. B. API-Schlüssel), über ein security scheme dar und nimm nicht-authentifizierende gemeinsame Metaheader nicht in ein security scheme auf (das weicht von der Semantik der Spezifikation ab).
  - Gemeinsame Header-Gruppen nach dem Prinzip „wenn nötig, dann alle; wenn nicht nötig, dann keine“ werden als reusable parameter aus jeder Operation referenziert.

- **Fasse den Geltungsbereich einer Spec auf einen einzelnen Nutzerkreis (eine Audience) und vermische keine Operationen, die dieser Nutzerkreis nie aufruft.** Nimmt man etwa einen server-to-server-Webhook, den der Client nie aufruft, in dieselbe Spec auf, entstehen im generierten Client sinnlose Methoden und Sonderfälle wie `security: []` werden nötig.

- **Schreibe von externen APIs stammende Schemata nicht nach der erhaltenen Definition selbst, sondern auf Basis der Übereinstimmung mit dem tatsächlichen Verhalten der realen API.** Prüfe, ob es bei Pfad, Response-Format, verpflichtenden Authentifizierungsfeldern, Hash-Verfahren oder ID-Feldnamen keine Abweichungen gibt (die Konnektivitätsprüfung erfolgt implementierungsseitig, und das Ergebnis wird in die Spec übernommen).
  - Wird die erhaltene Definition unverändert übertragen, können Definition und Realität voneinander abweichen.

- **Lege firmeneigene undurchsichtige Enumeratoren (z. B. Standortcodes) nicht gegenüber dem Client offen, sondern stelle sie durch eine bedeutungstragende Abstraktion dar.**

---

## Integrität der Spec

- **Stelle die Übereinstimmung von Spec und Implementierung sicher.** Lasse keinen Zustand zurück, in dem Spec und reale Serverimplementierung voneinander abweichen (z. B. zurückgebliebene, von Hand bearbeitete Snapshots). Ob code-first oder design-first – sorge dafür, dass die einzige Quelle der Wahrheit und das Auslieferungsartefakt übereinstimmen.
  - Weichen Quelle der Wahrheit und Auslieferungsartefakt voneinander ab, kann in die ausgelieferte Spec eine null-Zulässigkeitsangabe geraten, die es in der Implementierung nicht gibt.

- **Halte die Spec in einem gültigen, mit einem OpenAPI-Validator und der eingesetzten Toolchain geprüften Zustand.** Liefere keine syntaktisch defekte Spezifikation aus und führe vor Generierung/Auslieferung eine Validierung durch.
  - Ein Syntaxfehler kann das Parsen und die Typgenerierung der Tools zum Absturz bringen.

---

## Übergreifende Vorgehensweise

- **Behandle eine Beanstandung zu Typ/Benennung/Format an einer Stelle unter der Annahme, dass „gleichartige Fälle an mehreren Stellen existieren“, und korrigiere sie über die gesamte Datei hinweg horizontal.**
  - Mit Einzelkorrekturen allein bleiben Konventionsabweichungen bestehen.

- **Übernimm keine Benennung weiter, deren Herkunft (Name eines externen Systems, historische Hintergründe) unklar ist.** Erfasse die Realität und die Begründung der Benennung und benenne nicht zur Realität passende Bezeichnungen um.

- **Vergewissere dich, dass gleichnamige IDs aus verschiedenen APIs/Stammdaten auf dasselbe Wertesystem (Vergabequelle, Format) verweisen, bevor du ein auf Abgleich beruhendes Design vornimmst.** Stammen sie aus unterschiedlichen Vergabequellen, lege eine Zuordnungstabelle an oder wechsle zu einem Design, das keinen Abgleich voraussetzt.

# Testsuite für „Der Fluch von Burg Rabenstein"

296 `.iftest`-Storytests in 13 Dateien. Jeder Test läuft auf einer
frischen Engine mit In-Memory-Speicherstand — echte Spieler-Saves
unter `save/` werden nicht berührt.

> **Hinweis zur englischen Ausgabe:** Diese Testdateien sind noch auf den
> deutschen Originaltext und die deutschen Raumnamen/Commands abgestimmt. In
> der deutschen Ausgabe (`../rabenstein-de/`) laufen alle 296 Tests durch; in
> der englischen Ausgabe müssen die Erwartungen zuerst lokalisiert werden.

## Ausführen

Die `if`-Binary im Demo-Ordner wird aus dem Schwesterprojekt
`interactive-fiction/if-lang` (von hier: `../../if-lang`) gebaut und
enthält `--check` sowie `--test` (aktueller Engine-Stand).

```sh
# Binary bei Engine-Änderungen neu bauen:
cd ../../if-lang
go build -o ../if-demos/rabenstein/if ./cmd/if
cd -   # zurück nach rabenstein/

# Alle Tests (test/ neben data/ wird automatisch gefunden):
./if --test -game data

# Einzelne Datei:
./if --test -game data test/02_dorfplatz_und_schenke.iftest
```

Exit-Code `0` = alles bestanden, `1` = mindestens ein Fehler.
Zusätzlich gilt weiterhin `./if --check data` (statischer Linter).

Aktueller Stand: **296 passed, 0 failed** (mehrfach wiederholt;
der Würfeltest ist über `?`/`~`-Zweige zufallsunabhängig gebaut).

## Aufbau der Dateien

| Datei | Tests | Inhalt |
|---|---|---|
| `01_start_meta_und_standards.iftest` | 30 | Startzustand, HILFE/STATUS/TAGEBUCH/KARTE/TIPP, INVENTAR/NEUSTART, Speichern/Laden, Spielzug-Zähler + Glockenphasen (afterInput), globale Rückfall-Verben, Alias-Kollisionen |
| `02_dorfplatz_und_schenke.iftest` | 38 | Brunnen (3 Wege zum Schlüssel), Anschlagbrett, Albrecht (Wein/Silber/Brot/Medaillon), Schenke: Wein kaufen, Passierschein-Ablenkung auf 3 Arten, Würfelspiel, Fackel am Kamin |
| `03_wald_kloster_friedhof.iftest` | 24 | Mondkraut (2 Wege), Rabenschrein, Sarkophag (Brecheisen/Säure), Silberkreuz segnen, Anselm/CORVUS, Grabkerze (4 Feuerquellen), Medaillon, Familiengruft |
| `04_schmiede_muehle_kraeuterhuette.iftest` | 19 | Werkzeug, Schwert schmieden (2 Wege) + mit Feueröl veredeln, Mühlrad (Ölen→Hebeln bzw. Schwert/Säure), Enterhakenseil, Kräuterhütte (Notiz/Tinktur/Flasche/Feuerstein) |
| `05_burgpforte_und_burgweg.iftest` | 14 | Alle Burgwege: Passierschein, Gewürzwein, 2-Beweise-Route für Halvar, Abflussgitter (Öl→Brecheisen oder Säure), Enterhakenseil/Wehrgang, Seitenpforte von innen |
| `06_burghof_und_alchemielabor.iftest` | 20 | Pechfackel (3 Anzünd-Phantasien), Quellwasser, Eisentruhe (5 Schlüssel/Werkzeuge), Geheimbrief, Schwefel/Giftphiole, Destille: Gegengift (Tinktur- und Quellwasser-Weg) + Vitriol-Ätzsäure, Fehlerfälle |
| `07_kerker_berthold_rittersaal.iftest` | 22 | Kerker dunkel/hell, Dietrich, Zelle (4 Öffnungswege), Westwand/Klopfen, Berthold befreien (3 Wege) + Versorgung, Baron heilen, Rabenstatue (Ring/Runenstein/CORVUS) |
| `08_kueche_bibliothek_wehrgang.iftest` | 18 | Burgküche: Beweis 1/3 (Kelch), Martha, Speisekammer; Bibliothek: Geheimfach, Beweis 2/3, Siegelstempel; Wehrgang: Beweis 3/3 (Depesche), Fälschen, Sturmglocke, Seil vom Wehrgang |
| `09_krypta_und_sieg.iftest` | 23 | Blut-Bannkreis auf 7 Wegen brechen (+Fehlschläge), Malachar auf 5 Arten besiegen (Sieg-Art 1–5), alle Sieg-Epiloge + Statistik |
| `10_integration_durchlauf.iftest` | 3 | Komplette Durchspielungen nur mit Spielzügen: A = Schwert-Route (Sieg 1+veredelt), B = Beweis-Route (Sieg 5), C = Kreuz-Route kompakt (Sieg 2) |
| `11_explorer_regressions.iftest` | 11 | Regressionen aus dem Explorer-Durchlauf: Text-Interpolation, strikte Füller, beschriebene Umgebungen, natürliche Befehle |
| `12_scenery_examine.iftest` | 19 | Alle Kulissen-Begutachtungen des globalen UNTERSUCHE-Dispatchers in allen Räumen |
| `13_frage_und_deklination.iftest` | 55 | Deklinierte Anreden (`fremden`, `boten`, `sarkopharg` …), `FRAGE <Person> NACH <Person/Thema>` über alle zwölf Charaktere, neue Dialogoptionen bei Anselm/Wirt sowie natürliche Befehle wie `ÖFFNE SARG MIT BRECHEISEN` |

## Konventionen im Testformat

- `:`-Zeilen **arrangieren** nur Zustand (Ausgabe wird verworfen,
  kein Spielzug, kein `afterInput`). Echte Spielzüge sind `INPUT`.
- `OUTPUT <text>` sucht den Text **in Reihenfolge** in der Ausgabe
  seit dem letzten `INPUT` (Cursor!) — `OUTPUT`s müssen deshalb
  der Textreihenfolge des Spiels entsprechen.
- `EXPECT <bedingung>` wie eine `?`-Zeile. **Boolean-Fallen:**
  `EXPECT = 0 $$flag` schlägt fehl, weil der Wert als String
  `"false"` gespeichert ist. Richtig: `EXPECT $$flag` bzw.
  `EXPECT not $$flag`. Zahlen dagegen: `EXPECT = 5 $$silber`.
- Ein `INPUT`, das ein Auswahlmenü (`>`) öffnet, wird vom
  **nächsten `INPUT`** beantwortet (Nummer, Etikett oder Text —
  wie stdin-Zeilen im CLI, inkl. Retry bei falscher Eingabe und
  geschachtelter Menüs). Zwischen Auslöser und Antwort dürfen
  nur `OUTPUT`/`EXPECT` stehen.
- `?`/`~` im Test steuern bedingte Zweige — genutzt für das
  Zufalls-Würfelspiel (Zweig über `$$silber` nach dem Wurf).
- Direktiven in GROSSBUCHSTABEN; Testnamen `snake_case` auf Deutsch.

## Bekannte Grenzen des Runners (keine Spielfehler)

1. **Auswahlmenüs (`>`-Blöcke) werden vom nächsten `INPUT`
   beantwortet** (Engine-Fix im `.iftest`-Runner: der Runner
   speist `PromptChoice` aus der INPUT-Folge, wie stdin im CLI).
   Einschränkung: Zwischen dem auslösenden und dem antwortenden
   `INPUT` dürfen nur `OUTPUT`/`EXPECT` stehen — ein `?`/`~`,
   eine Arrange-Zeile oder das Testende dazwischen bricht das
   Menü per EOF ab (wie früher bzw. wie EOF im CLI).
   Die Suite nutzt echte Menü-Antworten für Wirt, Anselm
   (inkl. verschachteltem Quiz), Destille, Bibliotheks-Chronik
   und Malachars Schlussmenü; die Direkt-Phrasen bleiben als
   Alternativwege getestet.
2. **Dev-only Basisbefehle der Engine:** `_save`/`_load`/
   `_inventory`/`_reset` (und `_stack`) registriert die
   Go-Engine nur im Dev-Build mit Debug-Modus
   (`if-lang/pkg/engine/dev_on.go`); in den Compiler-Backends
   (Z-code/Glulx/C/JS) gibt es diese Eingabebefehle gar nicht —
   dort existieren nur die *Worte* `save`/`load`/`reset`/
   `player_inventory_print`. Rabenstein definiert alle vier Befehle
   daher als normale Spielbefehle (`! inventar`, `! neustart`,
   `! speichern`/`! laden`) und ist nicht betroffen. Nur
   `_stack` bleibt dev-only (vom Spiel ungenutzt).
3. Der Intro-Raum `#_main` wird beim Engine-Init durchlaufen
   (`goto #dorfplatz` am Ende) und ist danach nicht mehr
   betretbar; seine Ausgabe bleibt aber als geprimtes Delta
   erhalten — `OUTPUT` *vor* dem ersten `INPUT` prüft den
   Intro-Text (Test `intro_haupttext_vor_erster_eingabe`, 01).
   Ein Auswahlmenü im Startraum kann dabei schon per erstem
   `INPUT` beantwortet werden (Answer-Hook ist vor Init
   verdrahtet, Testzeilen vorab bekannt).
4. Einige `benutze X mit Y`-Phrasen können auf zwei gleich
   scorende Objekt-Handler zeigen (z. B. Fackel ↔ Feuerstein);
   die Engine wählt dann nicht-deterministisch. Die betroffenen
   Assertions prüfen nur beide gemeinsame Teilstrings.

## Gefundene Spielfehler (per Test dokumentiert)

1. **`INVENTAR` und `NEUSTART` — BEHOBEN.** Waren in der
   Auslieferungs-Engine „unbekannter Befehl", obwohl `HILFE`
   sie bewirbt: Die gleichnamigen Engine-Eingabebefehle sind
   dev-only (s. o.), und im Spiel fehlten die `!`-Handler
   (Ausnahme: `NEUSTART` nur im Siegraum). Fix: `! inventar`
   (`: player_inventory_print`) und `! neustart` (`: reset`) in
   `data/commands.if` ergänzt — exakt das Muster, das die
   Engine-Demo (`if-lang/data/commands.if`) und die
   Conformance-Fixture 08 (save/load/reset als Worte hinter
   Spielbefehlen) vorgeben. Kompiliert für alle Backends
   (Z-code/Glulx/C/JS verifiziert). Tests:
   `inventar_leer_und_voll`, `neustart_setzt_spiel_zurueck` (01).
2. **Alias-Kollision „schenke" — BEHOBEN.** Das Wort stand
   als Verb-Synonym in der „gib"-Gruppe *und* ist Ortsname:
   `getAlias("schenke") == "gib"`, sodass am Dorfplatz jedes
   `gib <beliebig>` ohne Objekt-Treffer den Raumbefehl
   `! schenke` auslöste (Raumbefehle werden in Datei-
   Reihenfolge vor globalen Befehlen geprüft; Objekt-
   Disambiguierung per Score greift nur zwischen Objekten,
   nicht zwischen Wortsinnen). Fix: `schenke` aus der
   gib-Gruppe in `aliases.if` entfernt (`schenk`/`schenken`
   bleiben Verb-Synonyme) — als Ort matcht es jetzt exakt.
   Tests: `gib_ohne_objekt_am_dorfplatz_kein_teleport`,
   `schenke_als_ort_funktioniert_weiter` (01).
3. **Alias-Kollision „silber" — BEHOBEN.** `silber`
   kanonisierte zur Status-Gruppe, sodass `wirf silber` /
   `gib silber` STATUS öffneten statt der 2-Wort-Befehle.
   Fix: Global-Scoring (s. Nr. 4) — `wirf <word>`/
   `gib <word>` (2 Namen) gewinnen vor `! status` (1 Name),
   sodass `silber` gefahrlos in der Status-Gruppe stehen
   kann (`silber` allein öffnet weiterhin STATUS). `gib silber` erreicht damit den
   Geld-Zweig des `! gib`-Fallbacks („Hier nimmt niemand…",
   Silber unverändert); der Brunnen-Handler bleibt nur mit
   Objekt-Nennung erreichbar (`wirf silber in brunnen`, 02).
   Test: `wirf_silber_scoring_schlaegt_status` (01).
4. **Globale Befehlsreihenfolge — BEHOBEN durch Global-
   Scoring.** Die globalen Befehle (`commands.if` +
   `commands/*.if`) werden jetzt nach Spezifität gewertet:
   meiste Namenstoken gewinnt, Gleichstand → früheste
   Definition. Damit schlagen `! heile <word$ziel>` etc.
   ihre nackten Varianten und `! rufe <text>` das
   1-Token-`! hilfe`, ohne dass `commands.if` umsortiert
   werden muss. Implementiert in der Go-Engine
   (Best-Match-Gathering in `parserAbstraction.go`) und in
   allen Compilern (Z-code/Glulx/C/JS sortieren ihr globales
   Befehlssegment stabil nach Pattern-Länge); abgesichert
   durch Conformance-Fixture `16_global_command_scoring`
   (alle Backends) und `TestRunTestCLI_GlobalScoring…`.
5. **Karte unvollständig — BEHOBEN durch `|`-Zeilen:** In
   `data/words/zeig_karte.if` fehlten die Zeilen zu
   `[Wehrgang]`, `[Burgpforte]`, `[Kräuterhütte]` und allen
   Verbindungslinien, weil ihre Ausrichtung per Leerzeichen
   als Einrückung (Block-Kind einer Textzeile) geparst wurde.
   Die Kartenzeilen sind jetzt `|`-Zeilen
   (wörtlich, Leerzeichen sind Inhalt). Der `karte`-Test
   (01) pinnt jetzt alle Zeilen inkl. `(unten/N)`.

Wenn einer der „bekannt"-Tests fehlschlägt, wurde vermutlich
ein Fehler behoben — dann den Test auf das Soll-Verhalten
umstellen und diese Liste kürzen.

## Neue Tests schreiben

1. Datei nach Themengebiet (s. Tabelle) wählen oder neue `NN_*.iftest`
   anlegen; `TEST <name>` auf Spalte 0.
2. Zustand mit `:`-Arrange aufbauen, Spielzug mit `INPUT` auslösen,
   sichtbare Texte mit `OUTPUT` (Reihenfolge!) und Zustand mit
   `EXPECT` prüfen.
3. Handler-Präzedenz beachten: Raumobjekte → Inventarobjekte →
   Raumbefehle → globale Befehle. Wer einen bestimmten Handler
   meint, muss sein Objekt mitnennen (z. B. `wirf silber in brunnen`).
4. Menü-Flows über das nächste `INPUT` beantworten (Nummer,
   Etikett oder Text) — direkt danach dürfen nur
   `OUTPUT`/`EXPECT` kommen, sonst bricht das Menü ab
   (s. Grenzen Nr. 1).

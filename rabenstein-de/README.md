# Der Fluch von Burg Rabenstein

Ein klassisches mittelalterliches Textadventure, gebaut mit `if-lang` und
angesiedelt im Jahr 1348. Seit drei Tagen liegt Baron Konrad in einem
rätselhaften, todesähnlichen Schlaf, während Großinquisitor Malachar die Burg
abgeriegelt hat und plant, in der Ahnenkrypta das alte Rabensiegel an sich zu
reißen.

Du bist Lukas, einst Lehrling des verjagten Hofalchemisten Meister Berthold.
Mit fünf Silbertalern erreichst du bei Einbruch der Dunkelheit den Dorfplatz
von Rabental. Schleuse dich in die Burg Rabenstein ein, heile den Baron,
befreie den Kastellan, entlarve Malachar und verhindere das Mitternachtsritual.

Dieser Ordner enthält die **deutsche Ausgabe**. Die englische Ausgabe
desselben Spiels liegt in [`../rabenstein/`](../rabenstein/).

## Merkmale

- **20 Räume und ein dichter Parser:** Dorfplatz, Schenke, Schmiede, Mühle,
  Kräuterhütte, Finsterwald, Klosterruine, Friedhof, Burgpforte und Burghof,
  Küche, Bibliothek, Kerker, Rittersaal, Alchemielabor, Wehrgang, Krypta u. a.
- **Tiefe Objekt- und Figureninteraktion:** `UMSCHAUEN`, `UNTERSUCHE`,
  `DURCHSUCHE`, `NIMM`, `BENUTZE ... MIT ...`, `GIB`, `ÖFFNE` / `SCHLIESSE`,
  `ENTZÜNDE` / `LÖSCHE`, `LÄUTE`, `SCHÖPFE`, `HEILE`, `SCHMIEDE`, `BRAUE`,
  `BEFREIE`, `ENTLARVE` sowie gestufte `FRAGE`-Dialoge.
- **Mehrere Lösungswege:** Der Blutbann in der Krypta lässt sich auf
  verschiedenem Wege brechen und Malachar auf mehreren Wegen besiegen
  (Schwert-Schmieden, Beweis-Routen u. a.).
- **Orientierung:** `TAGEBUCH`, `KARTE`, `STATUS`, `TIPP` (gestufte
  Hinweise), `INVENTAR` / `I`, `SPEICHERN`, `LADEN`, `NEUSTART`, `QUIT`.
- **Synonym-, Alias- und Deklinationsunterstützung:** natürliche Varianten wie
  `UNTERSUCHE`, `SCHAUE`, `GUCKE`, `DURCHWÜHLE`, `GREIF`, `NIMM`, `STEMPEL`,
  `TRINK`, `SCHLÜRF` sowie gebeugte Anreden und Begriffe werden über die
  Alias-Tabellen aufgelöst.
- **Umfangreiche Tests:** 296 `.iftest`-Storytests in 13 Testdateien.

## Zielplattformen

Als klassisches Parser-Spiel unterstützt und eignet sich **jedes Engine-Ziel**:

| Ziel | Aufruf / Ausgabe | Hinweise |
| :--- | :--- | :--- |
| Terminal / CLI | `if -game data` | Die primäre Parser-Erfahrung |
| Webserver | `if --server -game data -port 8080` | Browser-Client mit der allgemeinen `if`-Shell |
| Z-Machine | `.z5` / `.z8` | Frotz, dfrotz, Gargoyle und andere Z-Machine-Interpreter |
| Glulx | `.ulx` | Glulx-3.1.2-Interpreter mit vollem Unicode |
| ANSI C89 | `game.c` → natives Binary | Portabler C89-Quelltext |
| ES5 JavaScript | `game.js` + optionale HTML-Datei | Browser, `file://` oder Node.js-UMD-Bundle |
| WASM | `wasm-dist/` | Statisches Browser-Hosting mit verschlüsselten Assets |
| Multiplayer-MUD | `if --mud-server -game data -port 8080` | Engine-Serverziel; einige Einzelspieler-Hilfen sind im MUD-Modus deaktiviert |

Das Terminal ist die Hauptplattform; alle anderen Ziele eignen sich zum Teilen
und Ausprobieren. Ein lokaler Build hinterlässt Artefakte wie `rabenstein.z8`,
`rabenstein.ulx`, `game.c`, `game.js`, `rabenstein.blob`, `wasm-dist/` sowie
lokale `if*`-Binaries in diesem Ordner; sie sind generiert und von Git
ignoriert und können jederzeit neu gebaut werden.

## Prüfen und testen

Aus diesem Demo-Ordner heraus; `../../if-lang/if` ist der aktuelle Engine-Dev-
Build, ein lokaler Build kann zusätzlich eine Kopie namens `./if` enthalten.

```bash
../../if-lang/if --check data
../../if-lang/if --test -game data
# einzelne Datei:
../../if-lang/if --test -game data test/09_krypta_und_sieg.iftest
```

Der Testläufer arbeitet mit frischem In-Memory-Zustand und verändert `save/`
nicht. Format und Abdeckung stehen in [`test/README.md`](test/README.md).

## Builds

Alle Befehle aus diesem Demo-Ordner ausführen; die Beispiele schreiben nach
`out/`, damit die vorgefertigten Dateien im Wurzelverzeichnis unangetastet
bleiben.

```bash
IF=../../if-lang/if
mkdir -p out

# Statische Prüfung
"$IF" --check data

# Terminal / CLI
"$IF" -game data

# Webserver
"$IF" --server -game data -port 8080

# Z-Machine v5 und v8
"$IF" --zcode -game data -version 5 -out out/rabenstein-de.z5
"$IF" --zcode -game data -version 8 -out out/rabenstein-de.z8

# Glulx
"$IF" --glulx -game data -out out/rabenstein-de.ulx

# ANSI C89
"$IF" --c -game data -out out/rabenstein-de.c
cc -std=c89 -pedantic -Wall -Wextra -Werror -O2 \
   out/rabenstein-de.c -lm -o out/rabenstein-de-c

# ES5 JavaScript (getrennte JS/HTML-Dateien und Single-File-Bundle)
"$IF" --js -game data -out out/game.js -html out/index.html
"$IF" --js -game data -out out/game.js -html out/standalone.html -bundle
```

### WASM-Build

Aus dem Wurzelverzeichnis `interactive-fiction/` (der gemeinsame Packager
schreibt nach `if-demos/rabenstein-de/wasm-dist/`):

```bash
./wasm.sh if-demos/rabenstein-de
python3 -m http.server -d if-demos/rabenstein-de/wasm-dist 8080
# http://localhost:8080 öffnen
```

`wasm.sh` verschlüsselt `data/` in das eingebettete Asset-Blob, baut die
WASM-Engine und kopiert `data/server/`-Bilder sowie den HTML-Player nach
`wasm-dist/`. Anschließend wird das Standard-Engine-Blob wiederhergestellt.
`image_prompts.json` ist nur Eingabematerial für die Szenenbild-Generierung,
kein Laufzeit-Asset.

## Dateien

- `data/` — Story-Quelltext:
  - `data/rooms/*.if` — 20 Orte, Objekte, Figuren und lokale Befehle
  - `data/commands*.if`, `data/words/*.if` — globale Parserbefehle, gestufte
    Hinweise, Tagebuch/Karte/Status, `FRAGE`-Handler und Benutzungslogik
  - `data/objects/tpl_*.if` — vererbte Objektvorlagen (Behälter, Dokumente,
    Türen, Gegenstände, Lichtquellen, Personen, Tränke)
  - `data/aliases.if`, `data/aliases/deklination.if` — Synonyme und
    Deklinationsbehandlung
- `test/*.iftest`, `test/README.md` — 296 Storytests und Dokumentation
- `rabenstein.z8`, `rabenstein.ulx`, `game.c`, `game.js` — vorgefertigte
  kompilierte Story-Ausgaben (generiert)
- `wasm-dist/` — gepackter WASM-Browser-Build (generiert)

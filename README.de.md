# 🎲 Rummikub Web-App

<div align="center">

Deutsch | [English](README.md) | [한국어](README.ko.md)

Eine interaktive, responsive HTML5- und TypeScript-Webanwendung für das klassische Brettspiel **Rummikub** mit Einzelspielermodus gegen abgestufte KI-Bots und serverlosem Echtzeit-P2P-Mehrspielermodus.

[![Deploy to GitHub Pages](https://github.com/ringmeister776/Rummikub-Deutsch/actions/workflows/deploy.yml/badge.svg)](https://github.com/ringmeister776/Rummikub-Deutsch/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

</div>

---

## 🌟 Hauptfunktionen

- **🎮 Zwei Spielmodi**:
  - **Einzelspielermodus**: Spiele gegen 1 bis 3 KI-Bots mit anpassbarer Spielstärke.
  - **Online-Mehrspieler**: Serverloser Echtzeit-P2P-Mehrspielermodus auf Basis von PeerJS (WebRTC) für 2–4 Spieler. Erstelle einen Raum, teile einen Einladungscode und spiele ganz ohne zentralen Server oder Anmeldung!
- **🤖 Abgestufte KI-Bots mit Klick-Upgrade**:
  - 4 aufeinander aufbauende Schwierigkeitsgrade: **Anfänger (초급)**, **Fortgeschritten (중급)**, **Experte (고급)** und **Meister (최고급)**.
  - Klicke einfach auf die Spielerkarte eines Bots, um dessen Schwierigkeitsgrad sofort durchzuschalten.
  - **30-Sekunden-Denkzeit-Schutz**: Nicht-blockierende, asynchrone Denkschritte (`requestAnimationFrame`/`setTimeout`) verhindern ein Einfrieren der Benutzeroberfläche und werden durch einen Echtzeit-Countdown unterstützt.
- **🎨 Dynamisches Spielbrett & intuitive Spielstein-Anordnung**:
  - **Stapelung von unten links nach oben**: Ausgelegte Sets auf dem gemeinsamen Spieltisch beginnen in der unteren linken Ecke und werden Reihe für Reihe nach oben gestapelt.
  - **Ausgewogene & einheitliche Spielsteingrößen**: Klare Startmaße von 54×76 px mit einer 1:1-Anpassung an die Spielsteinbank (Rack), wodurch störendes Flackern durch Größenänderungen während des Spiels vermieden wird.
  - **Optimierter Bereich für „Neues Set“**: Direkt in der Steuerungsleiste der Spielsteinbank neben den Sortier- und Aktionsschaltflächen platziert, um den vertikalen Platz auf dem Tisch für ein scrollfreies Spielerlebnis zu maximieren.
- **🌙 Kontrastreicher, farbenfroher Dunkelmodus**:
  - Wechsle zwischen einem klaren hellen Design und einem lebendigen dunklen Design.
  - Im Dunkelmodus verfügen die Spielsteine über kräftige, farbenfrohe Hintergründe (Rot, Zitronengelb, Smaragdgrün, Himmelblau) mit kontrastreichem Text und einem speziellen dunklen Joker-Design.
- **📱 Vollständig responsives Design**:
  - Optimiert für Desktop-Monitore (54×76 px Spielsteine) und Laptops (48×68 px).
  - Optimiert für Quer- und Hochformat auf Mobilgeräten (z. B. iPhone) mit einem nativen **Vollbild**-Umschalter per Klick.
- **🏆 Nicht-modales, dauerhaftes Siegesbanner**:
  - Die Gewinnerankündigung erscheint gut sichtbar in der Bildschirmmitte, ohne das Spielbrett oder die Bedienelemente zu blockieren.
- **🔄 Automatische Bot-Übernahme**:
  - Wenn ein Spieler einen Online-Raum verlässt, übernimmt sofort ein KI-Bot dessen Spielsteine, sodass die Partie nahtlos fortgesetzt werden kann.

---

## 📜 Rummikub-Regeln & Spielmechanik

Das Spiel verwendet ein Standard-Set mit 106 Spielsteinen:
- Zahlen von **1 bis 13** in 4 Farben (**Rot**, **Gelb**, **Blau**, **Schwarz**), jeweils doppelt vorhanden (104 Spielsteine).
- **2 Joker**, die jede beliebige Farbe und Zahl annehmen können.

### 1. Gültige Sets (Kombinationen)
Jedes Set auf dem Spielbrett muss aus mindestens **3 Spielsteinen** bestehen:
- **Gruppe (같은 숫자 세트)**: 3 oder 4 Spielsteine mit **derselben Zahl** in **unterschiedlichen Farben** (z. B. `Rot 7`, `Blau 7`, `Gelb 7`).
- **Reihe (연속 숫자 세트)**: 3 oder mehr **aufeinanderfolgende Zahlen** in **derselben Farbe** (z. B. `Schwarz 4`, `Schwarz 5`, `Schwarz 6`, `Schwarz 7`).

### 2. Erstauslage (최초 등록)
- Bevor du bestehende Sets auf dem Tisch verändern darfst, muss dein erster Zug **ausschließlich aus deinen eigenen Spielsteinen** gebildet werden und einen Gesamtwert von **mindestens 30 Punkten** erreichen.
- Nach der Erstauslage kannst du in den folgenden Zügen Sets auf dem gemeinsamen Tisch frei teilen, erweitern und neu anordnen.

### 3. Spielbrett verändern
- Lege Spielsteine an bestehende Gruppen oder Reihen an.
- Teile Reihen in kleinere, gültige Reihen auf (jeweils mindestens 3 Spielsteine).
- Ersetze einen Joker auf dem Spielbrett durch einen passenden Spielstein aus deiner Hand und verwende diesen Joker sofort weiter.

### 4. Zugende & Strafsteine
- Wenn sich beim Klicken auf **Zug beenden** ungültige Sets auf dem Brett befinden, werden alle Züge zurückgesetzt und du erhältst einen Strafstein aus dem Vorrat.
- Ziehe einen Spielstein aus dem Vorrat, wenn du keinen gültigen Zug machen kannst oder möchtest.

---

## 🤖 Schwierigkeitsgrade der KI-Bots

| Stufe | Name | Bedenkzeit | Strategie & Verhalten |
|:---:|:---|:---:|:---|
| 🟢 | **Anfänger (초급)** | 3 Sek. | Bildet einfache 3er-Reihen oder -Gruppen aus der Hand; nutzt keine Joker; zurückhaltende Erstauslagen. |
| 🟡 | **Fortgeschritten (중급)** | 6 Sek. | Sucht aktiv nach Kombinationen auf der Hand und setzt Joker effektiv ein. |
| 🟠 | **Experte (고급)** | 12 Sek. | Führt einfache Teilungen durch, erweitert bestehende Reihen auf dem Tisch und kombiniert Tisch- mit Handsteinen. |
| 🔴 | **Meister (최고급)** | 20 Sek. | Führt mehrfache Set-Teilungen durch, holt Joker aus Tisch-Sets zurück und optimiert das Ablegen aller Handsteine. |

> **Tipp**: Klicke während des Spiels auf das Abzeichen oder die Spielerkarte eines Bots, um ihn auf die nächste Stufe hochzustufen!

---

## 🛠️ Tech-Stack

- **Sprache**: [TypeScript](https://www.typescriptlang.org/) (Strict Mode)
- **Bundler**: [Vite](https://vitejs.dev/)
- **Netzwerk**: [PeerJS](https://peerjs.com/) (WebRTC P2P DataChannels)
- **Styling**: Vanilla CSS3 mit CSS Custom Properties, Flexbox und Media Queries
- **Bereitstellung (Deployment)**: [GitHub Pages](https://pages.github.com/) über GitHub Actions

---

## 🚀 Erste Schritte

### Voraussetzungen
- [Node.js](https://nodejs.org/) (v18 oder höher empfohlen)
- `npm` (im Lieferumfang von Node.js enthalten)

### Installation & lokale Entwicklung

1. Repository klonen:
   ```bash
   git clone https://github.com/MaroShim/Rummikub.git
   cd Rummikub
   ```

2. Abhängigkeiten installieren:
   ```bash
   npm install
   ```

3. Lokalen Entwicklungsserver starten:
   ```bash
   npm run dev
   ```
   Öffne deinen Browser und rufe `http://localhost:5173` auf.

### Produktions-Build

Um die statischen Produktionsdateien zu erstellen:
```bash
npm run build
```
Die kompilierte Ausgabe wird im Verzeichnis `dist/` erstellt.

Um den Produktions-Build lokal in der Vorschau anzuzeigen:
```bash
npm run preview
```

---

## 📁 Projektstruktur

```text
Rummikub/
├── .github/
│   └── workflows/
│       └── deploy.yml        # GitHub Actions CI/CD für GitHub Pages
├── src/
│   ├── core/
│   │   ├── ai.ts             # 4-stufige Bot-KI mit asynchronen Ticks & Zeitlimits
│   │   ├── deck.ts           # Erstellung & Mischen des 106-Steine-Sets
│   │   ├── game.ts           # Spielzustandsautomat, Zugablauf, Auslage-Prüfung
│   │   ├── types.ts          # Typdefinitionen für Spielsteine, Sets, Spieler & Spielzustand
│   │   └── validator.ts      # Validierungsalgorithmen für Rummikub-Gruppen/-Reihen
│   ├── network/
│   │   └── multiplayer.ts    # WebRTC-P2P-Mesh & Host-Client-Raumprotokoll
│   ├── main.ts               # UI-Controller, Drag & Drop, Event-Handler
│   └── style.css             # Responsives Styling, Dunkelmodus, Animationen
├── index.html                # Einstiegs-HTML der App & Modal-Vorlagen
├── CHANGELOG.md              # Detaillierte Versionshistorie und Updates
├── LICENSE                   # MIT-Lizenz
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 📄 Lizenz

Dieses Projekt ist Open Source und unter der [MIT-Lizenz](LICENSE) verfügbar.

Copyright (c) 2026 Maro Shim.

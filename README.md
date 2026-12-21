# ORACLE X — Digital Intelligence & Investigation Simulator

ORACLE X is an advanced, browser-based JavaScript portfolio project. It provides a simulated investigation workspace for organising case records, evidence metadata, event timelines and printable summaries.

## Run locally
1. Extract the ZIP.
2. Open the folder in VS Code.
3. Start a local server (recommended: VS Code Live Server).
4. Open `index.html` through the local server.

The project uses JavaScript ES modules. Avoid opening the file directly with `file://` because browsers may block module imports.

## Features
- Command-centre dashboard with custom Canvas charts
- Create, edit, close/reopen, search and delete investigations
- Evidence vault with file metadata, SHA-256 calculation and case assignment
- File analyzer using the browser File API and Web Crypto API
- Generated relationship network visualization
- Chronological event timeline with a structured event form
- Printable investigation reports
- Local data persistence with LocalStorage
- JSON backup export and workspace reset
- Responsive layout and dark/light theme
- Keyboard shortcut: `Ctrl/Cmd + K` opens investigation search

## Technology
HTML5, CSS3, Vanilla JavaScript (ES modules), Canvas API, File API, Web Crypto API, LocalStorage.

## Important limitations
This is an educational simulation, not a real digital forensics or cybersecurity product. It does not perform malware scanning, network surveillance, identity attribution, or verify evidence authenticity. Evidence uploads retain metadata and hashes only; file bytes are not persisted. Network links and risk labels are illustrative/user-defined.

## Suggested demo flow
1. Open Command Center.
2. Create a new investigation.
3. Upload two sample files in Evidence Vault.
4. Analyze a file and show its SHA-256.
5. Open Network Map and Timeline.
6. Generate a report and show the print preview.
7. Export a JSON backup.

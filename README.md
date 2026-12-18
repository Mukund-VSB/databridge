# DataBridge
A browser-based CSV reconciliation tool for comparing two dataset exports by a unique shared key.

## Features
- Import two CSV files up to 5 MB each, or use the built-in demo.
- Match records by a shared unique key.
- Classify records as matched, changed, added or removed.
- Inspect source and target values side by side.
- Identify source-only and target-only columns.
- Filter results by status, search record keys and export CSV reports.
- Reject blank or duplicate keys to avoid ambiguous reconciliation.

## Run
Open index.html in a modern browser. No installations, paid APIs or servers are required.

## Tests
Run node test.js (Node.js is required only for tests).

## Files
- index.html: UI layout
- style.css: responsive visual design
- app.js: application state and interactions
- engine.js: CSV parsing, comparison and export
- test.js: automated reconciliation assertions

## Limitations
The engine compares exact text values in common non-key columns, not numeric tolerances or date normalization. Schema-only differences are shown separately. CSV must contain unique nonempty headers and a unique, nonempty selected key. Processing is local, not a database or enterprise-scale ETL service.

## Author
Mukund B



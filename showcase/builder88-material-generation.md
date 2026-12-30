# S/University Material Generation System — Builder88 project

- Live Builder88 project: https://builder88.io/a/s-university-material-generation-kxcv
- Standalone source: [`material-studio/index.html`](./material-studio/index.html)
- Source imported and checked: 30 December 2026
- Canonical University repository: https://github.com/s-os-agency/s-agentic-university

## What is included

The repository now preserves the Material Studio as a standalone browser workspace. It covers the nine-generator workflow: source claims, capability blueprints, decision cases, scholar notes, labs and simulations, assessment, remediation, thesis/viva, and faculty QA. It also includes performance evidence, review records, versioned review packets, and JSON/text exports.

Open `material-studio/index.html` in a browser. No build, framework, credentials, or server is required. Keep `index.html`, `styles.css`, `core.js`, `generators.js`, and `app.js` together.

The Builder88 parent-frame bridge was removed during import. The application uses native browser storage under `su-studio-v1`; its source was separated into page, style, workspace, generator, and interaction files without changing the product workflow. The existing VHS showcase at `showcase/index.html` is unchanged.

The first-run workspace is empty: no course, source claims, linked outcomes, generated artifacts, performance records, or review snapshots are preloaded.

## Current integration boundary

This is deterministic drafting, not a connected AI service. NotebookLM, identity and Passport verification, lab execution, Registrar systems, and external automation are not connected. Workspace data stays in the current browser and does not sync across devices. Use only non-sensitive or synthetic material and export a backup before clearing browser data.

The imported source does not replace the University runtime or website and does not deploy a public service. Local review records are editable attestations, not authenticated faculty approval, certification, or permission activation.

Owned and maintained by S/Agency by Seif Alsoub. Copyright © Seif Alsoub.

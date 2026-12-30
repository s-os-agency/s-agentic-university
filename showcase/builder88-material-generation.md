# S/University Material Generation System — Builder88 project

- Live Builder88 project: https://builder88.io/a/s-university-material-generation-kxcv
- Standalone source: [`material-studio/index.html`](./material-studio/index.html)
- Source imported and checked: 30 December 2026
- Canonical University repository: https://github.com/s-os-agency/s-agentic-university

## What is included

The repository preserves the Material Studio as a standalone browser workspace. It covers the nine-generator workflow: source claims, capability blueprints, decision cases, scholar notes, labs and simulations, assessment, remediation, thesis/viva, and faculty QA. It also includes performance evidence, review records, versioned review packets, and JSON/text exports.

Open `material-studio/index.html` in a browser. No build, framework, credentials, or server is required for local use. Keep `index.html`, `styles.css`, `config.js`, `cloud.js`, `notebooklm.js`, `core.js`, `generators.js`, and `app.js` together.

The Builder88 parent-frame bridge was removed during import. The application uses native browser storage under `su-studio-v1`; its source was separated into page, style, connection, workspace, generator, and interaction files without changing the product workflow. The existing VHS showcase at `showcase/index.html` is unchanged.

The first-run workspace is empty: no course, source claims, linked outcomes, generated artifacts, performance records, or review snapshots are preloaded.

## Cloud workspace

The Studio is local-first. Guests and offline users can keep drafting and exporting without an account. The optional cloud layer adds Supabase email magic-link sign-in, an account-private workspace row, automatic debounced saves, manual sync and restore, sign-out, and cloud-copy deletion. A newer remote revision pauses automatic saving and asks the user which copy to keep; it does not silently overwrite either workspace.

The reviewed migration is [`20261230_create_material_studio_workspaces.sql`](../website/supabase/migrations/20261230_create_material_studio_workspaces.sql). It creates one JSONB workspace per authenticated user, enables row-level security, grants no anonymous table access, and limits select, insert, update, and delete to the row owner.

**Live cloud activation is not complete.** The migration has not been applied. The existing S/Agency Supabase project is paused, and Supabase reports that its free organization has unpaid invoices that must be settled before restoration. After the project is active and the SQL is approved and applied, Supabase email authentication and the Studio URL redirect must also be checked. Until then, the cloud controls are implemented source code, not a verified live synchronization service.

## NotebookLM bridge

The NotebookLM control provides an honest manual handoff for personal accounts:

1. Download a Markdown source pack containing the course contract, source registry, provenance, and current drafts.
2. Open NotebookLM and upload that pack as a source.
3. Paste a generated note or import a local `.md`/`.txt` export back into the Studio.

Imported notes become low-confidence, unreviewed source claims. They cannot automatically satisfy course evidence gates; original citations and reuse authorization still require review. Files are read in the browser and are not uploaded automatically.

Personal NotebookLM is not directly automated. The official API path is limited to Gemini Notebook Enterprise, and no Enterprise license, credentials, or direct API connection is configured here.

## Remaining boundaries

This is deterministic drafting, not a connected AI authoring service. Identity and Passport verification, lab execution, Registrar systems, and external automation remain unconnected. Use only non-sensitive or synthetic material and export a backup before clearing browser data.

The imported source does not replace the University runtime or website and does not deploy a public service. Local review records are editable attestations, not authenticated faculty approval, certification, or permission activation.

Owned and maintained by S/Agency by Seif Alsoub. Copyright © Seif Alsoub.

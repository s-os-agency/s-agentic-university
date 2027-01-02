# Agentic University


[**▶ Open the MotionSites repository showcase**](./showcase.html) · HTML preview with Dubai clock (download/open via a local server).

Education, practical learning, assessment and certification for S/Agency workers.


## One canonical University source

`s-os-agency/s-agentic-university` is the sole source for University code, content and future changes. Kimi owns the University website and live experience. The former `s-os-agency/sagentic-university` repository is superseded and must not receive a parallel launch or deployment. Its unmerged SAG-116 work is preserved in [the historical consolidation record](docs/history/SAG-116-legacy-pr-preservation.md). Current website corrections continue through PR #12 in this repository; source consolidation does not itself publish the Kimi website. Enrollment is a University product workflow using the institution's authorized access and learner records; do not treat the independent identity-project design as an additional requirement. S/Agent_passport is a separate optional integration, not an enrollment or publication prerequisite.

[31 December source consolidation closeout](docs/history/legacy-university-main-20261231/README.md) contains the complete legacy-path manifest and inert workflow preservation. Source-only; no new deployment.

## Website and preserved prototype

- [`website/`](./website/) contains the source of the Agentic University Kimi website [preview](https://hdbmlg6savxqe.kimi.page). It is a front-end prototype; this repository does not deploy that preview automatically. The browser-only admin password supplied in the archive was excluded. The replacement interest form posts to Supabase, but the Kimi preview still serves its earlier browser-only admissions page. Unverified claims on the imported pages must be corrected before publishing the full website.
- [Spring 2027 interest registration](https://s-agentic-university-interest-2027.s-user-002.chatgpt.site) is the separate public intake page, deployed from [`intake/index.html`](./intake/index.html). It accepts expressions of interest only; no enrollment, admission, or confirmed semester date is promised. Anonymous clients may insert into `public.university_interest` in the project's Supabase instance but cannot read rows.
- [`integrations/cloudflare-agent/`](./integrations/cloudflare-agent/) preserves the separate experimental Cloudflare Agent from the former `sagentic-university` repository. It does not verify Passport signatures and is not a production authorization gateway.
- [`showcase/material-studio/`](./showcase/material-studio/) preserves the Builder88 Material Studio as a standalone local-first drafting workspace. It includes optional Supabase cloud-workspace code and a manual NotebookLM source-pack/note-import bridge. It is not connected to AI authoring, Passport, lab execution, Registrar, or external automation and does not replace or deploy the University website or runtime.

### Material Studio integration status

Local drafting and exports remain available to guests and during cloud outages. The cloud client supports email magic links, account-private workspaces, revision conflict choices, sync, restore, sign-out, and cloud-copy deletion. The owner-only row-level-security migration is preserved at [`website/supabase/migrations/20261230_create_material_studio_workspaces.sql`](./website/supabase/migrations/20261230_create_material_studio_workspaces.sql), but it has not been applied. Live cloud activation is blocked because the existing S/Agency Supabase project is paused and its free organization has unpaid invoices; cloud synchronization is not yet verified or operational.

The NotebookLM bridge downloads a course source pack, opens NotebookLM, and imports generated notes as low-confidence, unreviewed claims. It does not directly automate a personal NotebookLM account. No Gemini Notebook Enterprise license, credentials, or API connection is configured.

See the [Material Studio integration record](./showcase/builder88-material-generation.md) for the exact boundary.

## What is implemented

The v2 system generates evidence-bearing learning releases instead of ungrounded topic lists.

1. Approved Source and Claim Registry
2. Capability Blueprint
3. Scholar Note
4. Decision Case
5. Lab and Simulation
6. Assessment and Reliability Rubric
7. Targeted Remediation Pack
8. Thesis and Viva
9. Faculty QA and Evidence Manifest

Learning releases use source-grounded material, observable outcomes, assessment and accurate records. Publish the available course content and continue improvements in parallel; certification is a separate learner outcome.

## API

- `GET /health`
- `POST /api/capability-blueprints/generate`
- `POST /api/course-releases/generate`
- `POST /api/evidence/decide`
- `GET /mcp/sse`
- `POST /mcp/messages?sessionId=...`

The old topic-only `POST /api/courses/generate` path is deliberately blocked because it cannot produce certifiable, source-grounded learning.

## MCP tools

- `generate_capability_blueprint`
- `generate_course_release`
- `decide_evidence`

## Verification

```bash
npm install
npm run ci
```

CI runs strict TypeScript checking, generator tests, and a production build.

## System truth

This repository contains a typed, testable material-generation core. Production persistence, authenticated source ingestion, and deployment infrastructure remain separate integration steps and must not be represented as complete.

See [UNIVERSITY_RUNTIME_CYCLE.md](./UNIVERSITY_RUNTIME_CYCLE.md) for the education and certification process.

## Cursor worker deployment plugin

The existing `agent-worker-deploy` Cursor plugin remains available under:

- `.cursor-plugin/plugin.json`
- `agents/agent-worker-deploy.md`
- `commands/agent-worker-deploy.md`

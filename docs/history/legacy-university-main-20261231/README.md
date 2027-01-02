# University consolidation closeout (source only)

Canonical: [s-agentic-university @ 7bcf6d68](https://github.com/s-os-agency/s-agentic-university/tree/7bcf6d68e59af998ec2a1a2851b1eb0f9f4d4a9b).
Legacy: [sagentic-university @ a1506505](https://github.com/s-os-agency/sagentic-university/tree/a150650550eaa05deabbd06b42f656622b45622f).

Existing Migration Auditor executed via Node on the complete two tree inventories: 186 blobs, 8 path collisions, zero missing source, invalid decision or invalid merge targets. Tree responses were untruncated. Eight path collisions are not eight removable duplicates. The legacy README already redirects future work to this repository.

## Reconciliation
| Legacy path | Disposition | Canonical/archived destination |
|---|---|---|
| `.gitignore` | identical | `.gitignore` |
| `AGENTS.md` | superseded by stronger owner policy | `AGENTS.md` |
| `README.md` | legacy redirect; canonical README is source | `README.md` |
| `docs/AGENT_EXECUTION.md` | legacy non-launch closure record preserved inert | `docs/history/legacy-university-main-20261231/AGENT_EXECUTION.md.txt` |
| `package.json` | byte-identical Cloudflare preservation | `integrations/cloudflare-agent/package.json` |
| `showcase/README.md` | canonical adds Material Studio reference | `showcase/README.md` |
| `showcase/index.html` | canonical showcase title updated; same design | `showcase/index.html` |
| `src/index.ts` | byte-identical Cloudflare preservation | `integrations/cloudflare-agent/src/index.ts` |
| `.github/workflows/deploy-cloudflare.yml` | inert historical snapshot; do not activate | `docs/history/legacy-university-main-20261231/deploy-cloudflare.yml.txt` |
| `.github/workflows/zero-token-heartbeat.yml` | inert historical snapshot; do not activate | `docs/history/legacy-university-main-20261231/zero-token-heartbeat.yml.txt` |
| `wrangler.jsonc` | byte-identical Cloudflare preservation | `integrations/cloudflare-agent/wrangler.jsonc` |

The preserved Cloudflare module is byte-identical to the legacy implementation and remains an experimental module, not the canonical Express learning runtime or an authorization service. The canonical website/showcase and all current learning features remain unchanged. The two old workflows are snapshots only, intentionally outside .github/workflows with .txt suffix. The old deploy workflow could launch duplicate Cloudflare code on main; the heartbeat workflow requests contents/actions/issues write permissions. Neither is migrated as an executable workflow or run.

The original legacy repository remains untouched and accessible. Its existing scheduled heartbeat and deployment workflows are not disabled by this source-only branch; retire those separately only when explicitly authorized, with workflow identity/deployment and current dependencies checked. No production deployment, secret changes, repo deletion, transfer, merge to main, or test suite execution. No claim that a live service was retired. The structured [migration manifest](./migration-manifest.json) records all 11 legacy paths and hashes. The previous SAG-116 historical record remains intact.

## Independent source readback and validation (31 Dec 2026)
- Consolidation commit 401739779d0400be1e28e129115a16385530298a: six written blob hashes checked; five historical records added, README link only changed, 174 original canonical files unchanged, none removed. Both original main branch heads unchanged.
- Original source paths src/contracts.ts, src/generators.ts, src/index.ts: exact unchanged blob hashes; Node TypeScript transformation and JavaScript syntax parsing succeeded. tsconfig.json unchanged and valid JSON.
- Existing package CI commands are type-check and compile only (`npm run check`, `npm run build`); no test suite. Offline executor lacks npm/tsc; full build not executed locally.
- Draft PR [#15](https://github.com/s-os-agency/s-agentic-university/pull/15) uses existing public standard-runner CI and CodeQL, no deployment. This verification receipt does not imply a completed CI run or live application.

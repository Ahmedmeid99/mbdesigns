# Gates: MB Designs Payload CMS

OWNS: package.json, package-lock.json, vite.config.ts, wrangler.jsonc, tsconfig.json, GATES.md, GATES.feedback-round2.md, src/**, scripts/**, tests/**, .env.example, .gitignore, README.md

Scope: integrate Payload CMS 4.0.0-canary.26 into the existing TanStack Start website, migrate the current editable content, and give editors deterministic ordering controls for every repeated page item.

- [ ] G0: this CMS ledger states outcomes that can fail honestly
  CHECK: node "C:\Users\USER\.codex\skills\unlazy\scripts\gate-lint.mjs" GATES.md
  EXPECT: LINT OK
  EVIDENCE: pending

- [ ] G1: Payload and every Payload adapter are pinned to 4.0.0-canary.26 with compatible React RSC versions and local plus Cloudflare runtime configuration
  CHECK: node scripts/verify-cms.mjs foundation
  EXPECT: cms foundation verification passed
  EVIDENCE: pending

- [ ] G2: authenticated Payload admin and REST routes are integrated while public reads expose only published content and private collections remain protected
  CHECK: node scripts/verify-cms.mjs runtime
  EXPECT: cms runtime verification passed
  EVIDENCE: pending

- [ ] G3: projects, categories, team, awards, events, press, careers, services, partners, media, users, and site settings have typed CMS schemas with validation, drafts where appropriate, and deterministic ordering
  CHECK: node scripts/verify-cms.mjs schemas
  EXPECT: cms schema verification passed
  EVIDENCE: pending

- [ ] G4: every repeated item rendered on Home, Projects, Team, Awards, Events and Press, and Careers can be reordered from its owning CMS record or page-level ordered relationship list
  CHECK: node scripts/verify-cms.mjs ordering
  EXPECT: cms ordering verification passed
  EVIDENCE: pending

- [ ] G5: existing site content can be seeded idempotently without changing current public slugs, page URLs, project galleries, or item order
  CHECK: node scripts/verify-cms.mjs seed
  EXPECT: cms seed verification passed
  EVIDENCE: pending

- [ ] G6: public pages load published CMS content in order and retain a safe local fallback when the CMS has not been initialized
  CHECK: node scripts/verify-cms.mjs frontend
  EXPECT: cms frontend verification passed
  EVIDENCE: pending

- [ ] G7: CMS integration tests and the production build complete successfully
  CHECK: npm run verify:cms
  EXPECT: cms integration verification passed
  EVIDENCE: pending

- [ ] G8: browser review confirms the admin ordering workflow and unchanged desktop and mobile public layouts
  EVIDENCE: pending

<!--
Sync Impact Report
Version change: 1.0.0 -> 1.0.1
Modified principles: (none)
Added sections: (none)
Removed sections: (none)
Templates/docs updated:
 - .specify/templates/plan-template.md ✅ (no change needed)
 - .specify/templates/spec-template.md ✅ (no change needed)
 - .specify/templates/tasks-template.md ✅ (no change needed)
 - README.md ✅ (DB stack updated to Drizzle + PostgreSQL)
 - SECURITY.md ✅ (SQLite notes replaced with PostgreSQL guidance)
Deferred TODOs: NONE
-->

# Neill Beauty Project Constitution

## Core Principles

### I. User-Centric Value Delivery

All changes MUST map to a concrete user or business outcome (booking conversion, content
quality, admin efficiency). Every feature spec MUST list at least one independently
testable user story (P1) before lower priorities. Features that do not improve an
identified metric or qualitative outcome are rejected. Rationale: Prevents low-value
complexity and keeps focus on core service (beauty services & training bookings).

### II. Simplicity & Minimal Surface

Prefer the smallest viable implementation (Astro + React components + Drizzle ORM) over
introducing new frameworks, services, queues or micro-frontends. No premature extraction
into libraries or services until: (a) duplication appears in 3+ places OR (b) performance
or ownership boundaries are blocking delivery. Rationale: Reduces maintenance & cognitive
load; current scale does not justify modular fragmentation.

### III. Data Integrity, Security & RBAC (NON-NEGOTIABLE)

All database mutations MUST be validated server-side. No direct client writes. Secrets and
credentials MUST live only in environment variables (.env not committed). Security headers
and rate limiting MUST protect all public forms (contact, reservation). Backup scripts MUST
remain operational; breaking them blocks deployment. Role-Based Access Control (RBAC) is enforced
via better-auth organizations/memberships: admin can perform all mutations; editor can mutate
content-only domains (team, testimonials, gallery); member has read-only admin APIs.
Rationale: Protects sensitive booking and client data; mitigates abuse/spam risk; ensures least privilege.

### IV. Quality Through Incremental Testing

Every P1 user story MUST have at least: (a) one integration exercise path (manual or future
automated script) documented, and (b) component-level validation for critical UI (forms,
booking flow). When automated tests framework is introduced, failing test first rule applies
for new logic. Rationale: Introduces quality discipline without blocking early velocity; sets
foundation for future automated suite.

### V. Accessibility, Performance & Observability Baseline

UI components MUST respect accessible roles/labels (Radix UI + semantic HTML). Lighthouse
scores MUST remain ≥90 for Performance, Accessibility, Best Practices, SEO on main pages.
User-impacting errors (reservation submission, contact send, auth) MUST be logged with
actionable context (operation, input summary, timestamp). Rationale: Maintains professional
experience and diagnosability as feature set grows.

### VI. Explicit Versioned Governance

Constitution changes follow semantic versioning (MAJOR incompatible governance shift,
MINOR new principle/section, PATCH clarifications). Rationale: Transparent evolution and
repeatable review expectations.

## Architecture & Technology Standards

1. Stack: Astro 5 (island architecture), React 18 for interactivity, TypeScript strict mode, Tailwind CSS 4 utility-first styling, Drizzle ORM with PostgreSQL - for all environments (configured via `DATABASE_URL_LOCAL` and `DATABASE_URL_PROD` in .env), and better-auth for authentication.
2. Directory conventions: `src/components/ui` for design system atoms/molecules; feature composites reside in `src/components/` root. Layouts in `src/layouts`. Database schema in `src/lib/database/schema`. Shared helpers in `src/lib`. Scripts for devlopment in `scripts`.
3. Aliases defined in `tsconfig.json` MUST be used instead of deep relative paths.
4. Drizzle migrations: every schema change requires a generated migration committed to VCS and applied via scripts before deploying.
5. No dynamic runtime code generation without review (security + performance justification).
6. Styling: Prefer Tailwind utilities; extract to component variants (CVA) only after ≥3 duplications. Avoid ad-hoc inline styles unless truly dynamic.
7. Accessibility: All interactive elements MUST be keyboard reachable and have discernible text or aria-label.
8. Emails (nodemailer) MUST sanitize user inputs and never echo raw HTML without escaping.
9. Performance budgets: Home page TTI < 2.5s on mid-tier mobile (simulated), Largest Image ≤ 200KB optimized, critical path JS kept minimal (avoid oversized dependencies).
10. Secret management: Never log secrets; mask in debug output.

## Workflow & Quality Gates

1. Specification: Each feature starts with a spec using `spec-template.md` containing at least one P1 independently testable user story with clear acceptance.
2. Plan: Implementation plan MUST include a Constitution Check section referencing which principles are impacted and any justified exceptions.
3. Tasks: Generated tasks file groups tasks by user story; [P] marks safe parallelism. No task may span unrelated user stories.
4. Branch naming: `feat/<slug>`, `fix/<slug>`, `chore/<slug>`, `docs/<slug>`. Release-related governance updates: `governance/vX.Y.Z`.
5. Commit hygiene: Conventional commits enforced (feat, fix, chore, docs, refactor, test, build, perf, ci). Multi-scope commit discouraged; split when crossing principle boundaries.
6. Pull Requests MUST state: (a) user story ID(s), (b) principle touchpoints, (c) risk notes.
7. Blocking Review Criteria: security violations, missing validation for new inputs, breach of performance or accessibility baseline, unreviewed migration, or absent plan/spec references.
8. Manual Test Evidence: For flows without automated tests, PR description MUST include steps executed + observed outcome.
9. Error Handling: User-facing failures provide actionable feedback (no raw stack), log unique error code for correlation.
10. Deployment Gate: All migrations applied, environment variables present, Lighthouse spot check passes, no unresolved TODOs tagged as governance.

## Governance

1. Authority: This constitution supersedes ad-hoc practices and README guidance where conflicting. README may summarize but not redefine principles.
2. Amendment Process: Proposed change via PR referencing affected sections + bump rationale. Require at least one explicit reviewer acknowledgment (self-review allowed in solo dev but MUST document reasoning).
3. Versioning: Semantic as defined in Principle VI. Amending this file always updates the Last Amended date. A MAJOR bump requires migration/communication notes section in PR.
4. Compliance Review: Every feature plan includes a Constitution Check; reviewers verify deltas remain compliant or have recorded justifications (see tasks template complexity table).
5. Exceptions: Temporary deviations MUST include expiry condition/date and tracking issue.
6. Audit: Quarterly (or every 10 merged feature PRs) run a governance audit: verify directory conventions, performance baseline, security checklist items, and principle adherence.
7. De-scoping: If resource constraints conflict with a principle (other than security), document the deferred principle tasks explicitly; deferrals cannot exceed one release cycle.

**Version**: 1.1.0 | **Ratified**: 2025-11-09 | **Last Amended**: 2025-11-09

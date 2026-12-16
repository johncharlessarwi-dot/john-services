# JOSA Enterprise Website Development Standard

**Document ID:** JOSA-STD-001  
**Version:** 1.0  
**Effective date:** 2026-12-16  
**Owner:** JOHN ONLINE SERVICES AND APPLICATIONS  
**Classification:** Internal engineering standard

## 1. Purpose and scope

This standard defines the minimum engineering, design, security, quality, and release requirements for new websites and web applications delivered by JOHN ONLINE SERVICES AND APPLICATIONS (JOSA).

It applies to new projects by default. Existing systems must adopt requirements through documented, risk-based changes; this standard does not authorize unplanned database migrations, provider changes, production deployments, or destructive modifications.

Project-specific requirements may mark a capability **Not Applicable** only when the reason and approver are documented.

## 2. Default technology foundation

- Application framework: Next.js and React.
- Language: TypeScript with strict checking.
- UI: Tailwind CSS and accessible component primitives such as shadcn/ui.
- Data: PostgreSQL with Prisma ORM.
- Validation: Zod or an equivalent schema validator.
- Tests: Vitest or Node test runner for unit/integration tests; Playwright for end-to-end tests.
- Delivery: GitHub Actions CI; Vercel or Railway where suitable.
- Optional capabilities: Redis, queues, WebSockets, object storage, and observability services when justified by requirements.

Technology choices must be recorded in the project architecture decision record (ADR). Do not introduce infrastructure solely to follow a trend.

## 3. Architecture and implementation

Every project must maintain:
- A documented architecture and data-flow diagram.
- Clear separation of UI, application/business logic, and data access.
- Validated server-side inputs and typed outputs.
- Database migrations committed to version control and tested before release.
- Referential integrity, transaction boundaries, and indexes appropriate to measured query patterns.
- Explicit error, loading, empty, and success states.
- An `.env.example` containing variable names and safe placeholders only.

Never commit real credentials, access tokens, private keys, production database URLs, or customer data.

## 4. UI/UX and accessibility

- Mobile-first responsive behavior across supported screen sizes.
- Consistent design tokens, typography, spacing, and reusable components.
- Keyboard-operable controls, visible focus states, semantic HTML, and accessible labels.
- Respect reduced-motion preferences; animation must not block content or interaction.
- Optimize images, fonts, and client-side JavaScript.
- Provide useful loading, empty, validation, and failure states.

## 5. AI integration

When AI is in scope:
- Keep provider credentials on the server and out of browser bundles.
- Validate and constrain inputs and outputs.
- Apply authentication, authorization, rate limits, quotas, and cost monitoring.
- Handle provider timeouts, outages, malformed output, and quota exhaustion.
- Treat retrieved documents and user-supplied content as untrusted data, not system instructions.
- Require human review for consequential decisions and provide a non-AI fallback where practical.
- Record AI data retention and privacy behavior in project documentation.

## 6. Authentication and administration

Where accounts or administrative functions exist:
- Enforce authorization on the server for every protected operation.
- Use least-privilege role-based access control.
- Require MFA for privileged accounts where supported.
- Use secure, HTTP-only, SameSite cookies and safe session lifecycle controls.
- Protect sensitive actions with audit events.
- Never expose password hashes, reset tokens, secrets, or privileged records to unauthorized users.
- Test both permitted and denied access paths.

## 7. PWA and mobile capabilities

When PWA is in scope:
- Provide a valid web app manifest and installable experience.
- Use HTTPS and a maintained service worker.
- Define cache rules by data sensitivity and freshness.
- Do not cache private or authenticated responses in shared caches.
- Provide a clear offline fallback and update behavior.
- Test installability, offline behavior, and supported mobile browsers.

## 8. Security and privacy

- Follow OWASP secure development guidance and use defense in depth.
- Validate all untrusted input; encode output appropriately.
- Prevent injection, XSS, CSRF, broken access control, and insecure direct object references.
- Apply rate limits to authentication, AI, and expensive endpoints.
- Keep dependencies updated and scan for known vulnerabilities.
- Use least-privilege database credentials and encrypted transport.
- Minimize personal data collection and document retention, deletion, and consent requirements.
- Maintain backups and periodically test restoration.
- Triage critical and high vulnerabilities before production release; document any accepted residual risk and compensating controls.

## 9. SEO, performance, and localization

- Provide page-specific metadata, canonical URLs, sitemap, robots rules, and appropriate structured data.
- Use semantic content and meaningful headings.
- Optimize images, fonts, caching, rendering strategy, and bundle size.
- Monitor Core Web Vitals with real-user data where available.
- Target Lighthouse scores of 90+ for Performance and 95+ for Accessibility, Best Practices, and SEO on representative pages; these are targets, not guarantees.
- Support English and Kiswahili when required by the product; ensure navigation, validation, dates, numbers, metadata, and content are localized.
- Avoid duplicate or machine-translated content that harms usability or search quality.

## 10. Analytics and observability

- Define meaningful product and business events before implementation.
- Track errors, uptime, latency, and important business flows.
- Protect analytics data and respect consent and privacy requirements.
- Avoid logging credentials, tokens, payment details, or unnecessary personal data.
- Configure alerts for actionable failures and document incident response ownership.

## 11. Git and CI workflow

- Protect the production branch using repository rules where GitHub plan and permissions allow.
- Use short-lived branches: `feature/*`, `fix/*`, `security/*`, and `docs/*`.
- Open pull requests with scope, risk, test evidence, and rollback notes.
- Require CI checks before merge where branch protection is available.
- Run lint, typecheck, tests, production build, and dependency/security checks appropriate to the repository.
- Do not merge failing checks or bypass required reviews without a documented emergency exception.
- Never deploy automatically from an unreviewed feature branch.

## 12. Release gates

A project may be declared production-ready only when:
1. Requirements and acceptance criteria are approved.
2. Architecture and data migrations are reviewed.
3. Core user journeys work in staging.
4. Unit, integration, and end-to-end tests pass.
5. Type checking, linting, and production build pass.
6. Security review has no unresolved critical/high blocker.
7. Backup and recovery approach is documented and restoration tested where persistent data exists.
8. SEO, accessibility, performance, localization, and analytics have been checked where applicable.
9. Monitoring, rollback, and operational ownership are documented.
10. Production deployment is verified and evidence is attached to the release record.

A checked checklist is a declaration, not proof by itself. Evidence must include CI runs, test reports, scan results, deployment health, and relevant manual QA notes.

## 13. Existing-project adoption

Existing projects must first receive a baseline audit. Preserve working integrations and data. Do not replace a database, authentication provider, payment integration, or deployment target without an approved migration plan, backup, rollback strategy, and compatibility tests.

## 14. Exceptions and governance

Exceptions must record the requirement, reason, risk, compensating control, owner, and review date. The project owner approves exceptions before release.

**Engineering principle:** Build products that work, protect users, perform reliably, remain maintainable, and deliver measurable value.

**JOHN ONLINE SERVICES AND APPLICATIONS**  
*Engineering Excellence. Innovation. Reliable Digital Solutions.*

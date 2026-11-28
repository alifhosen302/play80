# PLAY80 — Future Platform & Infrastructure Roadmap

Status: planning only; no website, PWA, hosting, advertising, paid service or infrastructure deployment is authorized by this document. Follow [owner-approved development guidelines](../AGENTS.md).

## Phase A — Current Android app (active priority)

Complete lawful, nonredeemable demo functionality in the existing repository/framework/project. Keep working screens, data, auth and user flows intact. Test regression, security, recovery and signed Android install/upgrade. Finish a verified stable APK first. No platform rewrite for future readiness.

## Phase B — Shared foundation (design consideration only during Phase A)

When genuinely necessary for an approved Android feature, prefer reusable, platform-neutral API contracts and server-owned validation/business rules; avoid duplicating account, authentication or data logic in future clients. Keep interfaces backward compatible, document API/schema versions and use existing infrastructure. This is not permission for a standalone refactor, new deployment or database change.

## Phase C — Dynamic Website / PWA (deferred until explicit owner approval)

After Android readiness, review the then-current code, API, authentication/session boundaries, responsive UI requirements, browser security, accessibility, offline behavior, service-worker caching and update strategy. Plan shared Database, Authentication, API and Business Logic. Evaluate Cloudflare hosting/CDN and other required services using then-current documentation, costs and compatibility. Do not start implementation, register resources or enable services before approval.

## Phase D — Scaling (deferred)

Target: 50,000+ concurrent users, not a verified present capacity. Define workload assumptions (active sessions vs requests/second, peak traffic and game operations), availability/security targets and load tests. Measure database query performance, API/connection limits, indexing, caching, queues, observability and recovery requirements before selecting infrastructure. Plan capacity and costs from evidence; do not pre-provision unnecessary services. Review free-tier limitations and seek approval before any paid resource or contract.

## Phase E — Advertising (deferred)

Only after separate owner approval, verify current platform eligibility, applicable law, advertising policies, privacy/consent, placement and content suitability. Evaluate AdSense for website and AdMob for Android only if eligible; never assume approval or revenue. No SDKs, ads, tracking or monetization integrations now.

## Controls

Maintain separate milestones for Android release and each future platform phase. Preserve existing production records and signing identity. Establish a backup/recovery plan before significant changes. All future phases require appropriate approvals, tests and rollback procedures; no live or paid implementation is authorized here.

# Business, rights and acquisition

## Product policy
Browse without login. Free assets genuinely usable. Premium cards show representative previews, title, what is included, requirements, limitations, and honest access status. Early CTA: Explore demo / Copy free code / Premium preview — not yet for sale. Later CTA: Unlock implementation / Buy collection, with transparent price, currency, taxes, license and refund terms. No fake countdown, stock scarcity or inactive checkout presented as functional.

Start with individual purchases and curated bundles; membership only after steady production. Indicative hypotheses (not approved pricing): individual ¥500–1,500; advanced motion ¥1,500–4,980; bundle ¥4,980–9,800. Validate willingness to pay; owner decides before production. Global EN/JA checkout and local currency display later. Public-facing legal terms, privacy, refund, seller info and Japan's applicable e-commerce requirements reviewed before charging. Obtain qualified advice where necessary.

## Rights
Track each asset's origin, SPDX where applicable, exact license and attribution. React Bits has been reported as MIT + Commons Clause; verify actual file/package license at implementation time and do not redistribute/sell restricted code. Use it as inspiration or only within confirmed permitted usage; premium assets should be independently authored and rights-cleared. Do not assume a public repo equals commercial redistribution permission. Verify Motion Primitives, shadcn, GSAP, fonts, imagery and transitive deps. Retain notices. Generated art: record provenance, tool terms and review; no copied brand marks, external site screenshots as product assets or imitation of specific existing works. Paid source stored privately; public preview code remains technically inspectable.

## Future payments and entitlements
Stripe Checkout (test first), server sets price/work mapping; verify webhook signature, persist event id for idempotency, reconcile payment status. Never grant access from browser redirect alone. Database entities (Payload collections on Neon; one data model, see `03_ARCHITECTURE.md`): User, Work, WorkVersion, Product, Purchase, Entitlement, WebhookEvent, DownloadAudit (minimal retention). Entitlement binds authenticated user, work/version scope, status and timestamps. Enforce on every private download/registry endpoint. Refund and dispute policy explicitly decides revocation; log events without secrets. Keep production credentials separate. No live charges until explicit owner approval.

## Reference verification
21st.dev public gallery and plans are inspiration, not a template to clone: https://21st.dev/ and https://21st.dev/plans . Official shadcn registry and authentication docs support future distribution: https://ui.shadcn.com/docs/registry and https://ui.shadcn.com/docs/registry/authentication . Recheck current terms and versions at implementation.

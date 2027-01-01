# Deployment

Read existing README, agent rules and workflow definitions. Run project-specific validation locally, record source SHA and artifact hashes, verify hosting target and request owner approval before release. No automatic deployment or workflow dispatch for governance changes.

## Production release controls (2027-01-01)

- Cloudflare Pages `policyforge`: automatic production branch deployments disabled and independently re-read on 2027-01-01 with owner approval. The production branch remains `main`; previews remain enabled. The production deployment was preserved at source commit `87c78fca3e118ab6af530410c584fc1eab087e37`. Do not re-enable automatic production builds without owner approval.
- Vercel `policy-forge`: [Git deployment configuration](dashboards/web-ui/vercel.json) disables automatic `main` builds and governance-branch builds while retaining the existing Dependabot exclusion. This rule takes effect when the configuration reaches the relevant branch; confirm project linkage and deployment records after merge. Other previews remain allowed.
- Source changes use a PR. Do not dispatch Actions or deploy merely to validate governance changes. For Cloudflare preview pushes requiring no build, use the documented commit-message prefix `[CI Skip]`. For explicit owner-approved releases, use the hosting provider's manual deployment path with the verified source SHA and smoke-test/rollback evidence. Preserve hosting, redirects, domains, build settings and existing deployments.
- Rollback of these controls requires explicit owner approval: restore the Vercel Git rule via reviewed PR and re-enable Cloudflare production deployments only if the owner replaces the manual-release policy.

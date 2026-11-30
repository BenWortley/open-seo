# More Clicks self-hosting

The `moreclicks-selfhost` branch carries More Clicks customizations; `main` follows upstream. Fetch `upstream` and merge a release tag (or `upstream/main`) into this branch through a reviewed PR, run the relevant tests and build, then deploy using the upstream [Cloudflare guide](../SELF_HOSTING_CLOUDFLARE.md). Do not automatically deploy upstream changes.

## Scheduled ranking checks

There is no fork rank-check customization. Upstream uses DataForSEO's task queue for every check with extended polling and poisoned-result handling, superseding the earlier `extendedQueuePolling` override.

## Deployment credentials

Use the upstream Cloudflare Access protection and restrict allowed users. Keep runtime credentials outside Git. The DataForSEO recovery reference is the More Clicks vault item “More Clicks — DataForSEO API”; never copy values into this document or CI logs.

Current deployment status and project migration evidence belong in the separate MoreClicksInfra workspace, not this public repository.

## Where deploys run

Deploys run from the maintainer's VM, not from CI. The VM holds an Alchemy Cloudflare login (the default profile) and the `.env.selfhost` file in its main checkout. Copy that file into the worktree you deploy from right before you plan, and never commit it. The deploy sets the Worker's secrets from this file, so a stale copy removes any secret added since. If the file is lost, rebuild it from the selfhost stage's Alchemy state with `pnpm alchemy state get deploy/alchemy/alchemy.run.ts --stack open-seo --stage selfhost --fqn open-seo`, and omit `TEAM_DOMAIN` and `POLICY_AUD` so Alchemy keeps managing Access instead of deleting `SelfHostAccess` and `SelfHostAllowUsers`.

The env file sets no `AUTH_MODE`, so the stack keeps its `cloudflare_access` default. Upstream's example file now sets `AUTH_MODE=password` for new self-hosts. Don't copy that line into the More Clicks file.

Before a deploy, check that no audit or rank check (including manual and retrying runs, which can replay and be billed again if workflow step names change across an upstream upgrade) is running. Then run `pnpm alchemy plan deploy/alchemy/alchemy.run.ts --env-file .env.selfhost --stage selfhost`. The plan should delete nothing, leave `SelfHostAllowUsers` unchanged, keep `SelfHostAccess` in place (with Managed OAuth preserved), and change no secret you didn't mean to change. Then run `pnpm deploy:selfhost --yes`.

## Workers plan

The More Clicks `selfhost` stage requires Workers Paid. `deploy/alchemy/moreclicks-selfhost.ts` skips upstream's throwaway plan-check Worker on `selfhost` so both Workers get upstream's paid limits directly; other preview stages retain upstream behavior.

## Custom hostname

The `selfhost` stage serves only `seo.moreclicks.co.uk`. Its app Worker sets `url: false` in `deploy/alchemy/moreclicks-selfhost.ts`, which disables workers.dev and preview URLs. Upstream now supports custom domains (`CUSTOM_DOMAIN`), a second Access destination, and Managed OAuth natively in Alchemy (preserving dashboard-configured HTTPS redirect URIs and token lifetimes). The unused `workers.dev` Access destination is retained defensively without enabling that endpoint or changing the application audience. `moreclicks-selfhost.ts` keeps `seo.moreclicks.co.uk` as the fallback custom domain for `selfhost` even if `CUSTOM_DOMAIN` is unset in `.env.selfhost`. Preserve `url: false`, the fallback custom domain, and the defensive `workers.dev` destination when merging upstream.

Verify Managed OAuth survives Access reconciliation, alongside the allowed identity, signed-out denial on the custom domain, and disabled workers.dev/preview endpoints. MCP clients use `https://seo.moreclicks.co.uk/mcp` and authenticate through Cloudflare Access. No data migration is needed for a hostname change.

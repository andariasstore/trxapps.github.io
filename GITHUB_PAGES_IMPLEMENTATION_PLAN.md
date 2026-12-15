# GitHub Pages Implementation Plan

Repository: `trxapps/trxapps.github.io`  
Target branch: `main`  
Target URL: `https://trxapps.github.io/`  
Hosting model: GitHub Pages — static Vite build  
Plan status: Ready for implementation review

## 1. Audit baseline

- Repository is public and uses `main` as its default branch.
- The project is a React 19 + TypeScript + Vite application.
- `package.json` provides `bun run build` and `bun run lint` (the latter runs `tsc --noEmit`).
- `bun.lock` is present.
- `vite.config.ts` does not set `base`; the Vite default `/` is correct for the root user site `trxapps.github.io`.
- The application uses React Router `BrowserRouter` and routes including `/shop`, `/profile`, `/product/:groupId`, `/cart`, `/checkout`, and `/order/:orderId`.
- Product data is fetched from the Supabase Edge Function `https://axednjikcambzbkxyqpp.supabase.co/functions/v1/trx-products`.
- Store cart, wishlist, recently viewed products, and demo orders are persisted in browser `localStorage`. Order placement is currently simulated in the frontend; it is not a production order-processing backend.
- GitHub Actions history includes a successful GitHub-managed Pages deployment run. No repository-owned workflow was found under `.github/workflows/` during the audit.

## 2. Required implementation

### 2.1 Vite build configuration

- Keep Vite `base: '/'` for the root user-site domain.
- Keep the existing Vite React and Tailwind plugins.
- Preserve the custom `copy-unbundled-src-assets` build behavior in `vite.config.ts`; its existing comment says this behavior is required.
- Do not introduce a project-site base path such as `/trxapps.github.io/`.

### 2.2 SPA deep-link fallback

GitHub Pages serves static files and does not natively route arbitrary React Router paths to `index.html`.

- Add a build-time step that copies `dist/index.html` to `dist/404.html`.
- Keep `BrowserRouter`; do not switch to `HashRouter` unless the fallback approach proves unsuitable.
- Validate direct navigation and browser refresh for `/shop`, `/profile`, `/product/<groupId>`, `/cart`, `/checkout`, and `/order/<orderId>`.
- Confirm the fallback does not break the root route or static assets.

### 2.3 GitHub Actions deployment workflow

Add a repository-owned workflow at `.github/workflows/deploy-pages.yml` with:

- Triggers: push to `main` and manual `workflow_dispatch`.
- Minimal permissions: `contents: read`, `pages: write`, and `id-token: write`.
- Concurrency for the Pages deployment environment.
- Bun setup and dependency installation using the committed lockfile (`bun install --frozen-lockfile`).
- Validation steps: `bun run lint`, then `bun run build`.
- SPA fallback generation after the Vite build.
- Upload of the `dist/` directory using the official Pages artifact action.
- Deployment using the official GitHub Pages deployment action and the `github-pages` environment.

Pin third-party actions to reviewed stable versions or full commit SHAs before merging.

### 2.4 GitHub repository Pages settings

- Set the Pages build/deployment source to **GitHub Actions**.
- Confirm the repository's Pages environment and deployment permissions allow the workflow.
- Do not configure a custom domain unless one is explicitly requested.
- Expected public URL: `https://trxapps.github.io/`.

## 3. Security and runtime constraints

- Never place `GEMINI_API_KEY`, Supabase service-role keys, or other private credentials in Vite client environment variables or committed files. Anything bundled into a static frontend is publicly readable.
- The `.env.example` describes AI Studio / Cloud Run runtime injection. GitHub Pages does not provide that runtime injection model.
- Before enabling any Gemini feature on Pages, verify whether it is used by the current client bundle. If it requires a private API key, move the call behind a trusted backend such as a Supabase Edge Function; do not expose the key in the browser.
- Verify the Supabase `trx-products` endpoint allows the intended public read request and has appropriate CORS policy.
- Treat checkout and order tracking as demo-only until they are connected to a trusted backend that validates prices, shipping, discounts, payment state, and order persistence.

## 4. Validation and acceptance criteria

Implementation is acceptable only when all of the following pass:

1. `bun install --frozen-lockfile` completes successfully.
2. `bun run lint` completes successfully.
3. `bun run build` completes successfully.
4. `dist/index.html` and `dist/404.html` both exist.
5. The generated `dist/` artifact contains required assets, including assets copied by the existing Vite plugin.
6. GitHub Actions uploads and deploys the Pages artifact successfully.
7. The root URL loads over HTTPS.
8. React Router paths load directly and survive browser refresh.
9. Product catalog requests to `trx-products` succeed from the deployed origin without CORS errors.
10. No private API key or service-role credential is present in generated JavaScript, HTML, source maps, or other published artifacts.

## 5. Rollback

- Revert the deployment workflow and related build changes in a follow-up commit if validation fails.
- Restore the prior Pages source configuration if the Actions deployment cannot be recovered.
- Keep the previous successful Pages deployment available for comparison where GitHub retains it.
- Do not delete Supabase resources or modify database schema as part of this Pages task.

## 6. Scope boundaries

Included:
- Static Vite build configuration for the root Pages domain.
- SPA fallback generation.
- GitHub Actions build, validation, artifact upload, and Pages deployment workflow.
- Pages source configuration and post-deployment route checks.

Excluded:
- Supabase schema, Edge Function, or production data changes.
- Checkout, payment, or order backend implementation.
- Gemini API integration changes unless required to prevent credential exposure.
- Product catalog redesign or application feature changes.

## 7. Execution sequence

1. Review this plan and confirm the runtime/security constraints.
2. Implement the build fallback and repository-owned Pages workflow.
3. Run local build/type validation and inspect the generated artifact.
4. Commit the approved implementation directly to `main` as requested.
5. Verify the Actions run and deployed Pages routes.
6. Report the commit, workflow run, deployment URL, and any remaining limitations.

This document records the implementation plan only. It does not itself change Pages settings, add a workflow, run a deployment, or modify application code.

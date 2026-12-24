# Deploy and verify

This chapter covers what the build produces, how the GitHub Pages workflow publishes the playground, how the base path is computed, and how to verify and troubleshoot a production deployment.

## Build and test commands

The project requires Node.js 22+ and pnpm 12+ (CI uses Node 22 and pnpm 12.30.1).

| Command | What it does |
| --- | --- |
| `pnpm install` | Installs and links the workspace from `pnpm-lock.yaml` |
| `pnpm install --frozen-lockfile` | Reproducible install used by CI |
| `pnpm dev` | Builds libraries and plugins, then starts the Vite dev server for the playground |
| `pnpm build` | Builds libraries and plugins, type-checks the playground, and runs `vite build` into `examples/playground/dist` |
| `pnpm test` | Runs `pnpm exec vitest run` across the repository |
| `pnpm --filter @forma-mf/playground preview` | Serves the production build locally after `pnpm build` |
| `pnpm --filter @forma-mf/playground run build:packages` | Builds only the five workspace libraries with `tsc` |
| `pnpm --filter @forma-example/order-detail build` | Type-checks and bundles one plugin with Webpack |

`pnpm build` is the single command to produce a deployable site: the playground's `prebuild` script rebuilds the library packages and every plugin, then its `build` script runs `tsc -p tsconfig.json` and `vite build`.

## Generated CDN artifacts

Plugin builds write versioned System.register bundles into the repository:

```text
examples/cdn/plugins/<plugin-id>/<version>/index.js
examples/cdn/plugins/order-detail/1.1.0/index.js
examples/cdn/plugins/order-actions/1.1.0/index.js
examples/cdn/plugins/order-actions/1.0.0/index.js
```

- The version directory comes from each plugin's `package.json` version, and the filename is always `index.js` (see `examples/plugins/orders/order-detail/webpack.config.cjs`). Different versions coexist, so a manifest can point to a new version without overwriting the old one.
- Manifests reference these files as `/plugins/<plugin-id>/<version>/index.js`; with a deployment base path such as `/Forma/` the Loader prefixes the base automatically (see [Manifests](./manifests.md)).
- **Development and preview:** the Vite plugin `serveCdnPlugins` in `examples/playground/vite.config.ts` serves `/plugins/*` from `examples/cdn` with `Cache-Control: no-store`.
- **Production:** the Vite plugin `cdnAssets` walks `examples/cdn/plugins` during `generateBundle` and emits every `.js` file into the output at the same relative path. A build therefore contains files such as `examples/playground/dist/plugins/order-detail/1.1.0/index.js` and does not depend on the dev middleware.

## GitHub Pages workflow

The workflow is `.github/workflows/deploy-pages.yml`:

- **Triggers:** push to `main` and manual `workflow_dispatch`.
- **Permissions:** `contents: read`, `pages: write`, `id-token: write`.
- **Concurrency:** group `pages` with `cancel-in-progress: true`.
- **build job:** checkout, `pnpm/action-setup@v4` with version `12.30.1`, `actions/setup-node@v4` with Node 22 and pnpm cache, `pnpm install --frozen-lockfile`, then `pnpm --filter @forma-mf/playground build` with `VITE_BASE_PATH` exported first, and finally `actions/upload-pages-artifact@v3` for the path `examples/playground/dist`.
- **deploy job:** needs the build job, targets the `github-pages` environment, and runs `actions/deploy-pages@v4`.

To enable it: push the repository to GitHub, open **Settings -> Pages**, choose **GitHub Actions** as the source, then push to `main` or run **Deploy playground to GitHub Pages** manually from the Actions tab. The live demo linked from `README.md` is a deployment of this workflow.

## Base path: VITE_BASE_PATH and the repository name

`examples/playground/vite.config.ts` computes Vite's `base` as:

```ts
base: process.env.VITE_BASE_PATH ?? (() => {
    const repository = process.env.GITHUB_REPOSITORY?.split('/').at(-1);
    return repository && !repository.endsWith('.github.io') ? '/' + repository + '/' : '/';
})(),
```

- When `VITE_BASE_PATH` is set, it wins. The workflow always sets it: for a user site (`GITHUB_REPOSITORY` ending in `.github.io`) it exports `/`; otherwise it exports `/<repository>/`.
- Without `VITE_BASE_PATH`, the fallback derives `/<repository>/` from `GITHUB_REPOSITORY` unless the repository is a `.github.io` user site, in which case it uses `/`. Locally `GITHUB_REPOSITORY` is unset, so the base is `/`.
- To reproduce a project-site build locally, set the variable before building, including both slashes: `VITE_BASE_PATH=/Forma/ pnpm build`.

The base path flows through the whole host:

1. `examples/playground/index.html` contains `<base href="%BASE_URL%" />`, so `document.baseURI` includes the repository prefix.
2. `examples/playground/src/host.ts` sets `entryPolicy.baseUrl = new URL('.', document.baseURI).href`; a manifest entry `/plugins/...` then resolves under `/<repository>/plugins/...`.
3. `examples/playground/src/main.tsx` derives the React Router basename from `document.baseURI`; `routerService` in `src/services.ts` strips that basename so plugins always navigate with app paths such as `/order`.
4. The SystemJS script and favicon in `index.html` are relative to the page base.

## 404 fallback

GitHub Pages does not rewrite arbitrary paths to `index.html` by itself. The playground's `cdnAssets` Vite plugin handles this in `writeBundle`: right after Vite writes `index.html`, it copies that file to `404.html` in the same output directory.

The result is two layers of fallback:

- **Server-side:** a deep link such as `https://user.github.io/Forma/order` is answered with the copied `404.html`, which is the full application shell with the correct `<base>`, so the bundle boots.
- **Client-side:** once booted, React Router matches the path; the playground's catch-all `*` route renders the placeholder page, which loads `placeholder.json` (`examples/playground/src/app.tsx`).

If `examples/playground/dist/404.html` is missing from the Pages artifact, deep links will show GitHub's own not-found page instead of the app.

## Production verification checklist

1. Run `pnpm build` from the repository root and confirm it exits successfully.
2. Inspect the output:
   - `examples/playground/dist/index.html` exists and its `<base href>"` matches the intended base;
   - `examples/playground/dist/404.html` exists and matches `index.html`;
   - `examples/playground/dist/plugins/<plugin-id>/<version>/index.js` exists for every entry in the manifests you use.
3. Serve the build locally with `pnpm --filter @forma-mf/playground preview` and open the printed URL.
4. In the browser's Network panel, confirm `system.min.js` loads, each plugin request goes to `<base>plugins/<plugin-id>/<version>/index.js` and returns JavaScript, and no manifest entry returns 404.
5. Exercise the UI: the shell renders from the `app` plugin, navigating between routes swaps the route-scoped plugins, the order detail drawer opens through `ctx.business.orderDetail`, and Slot outlines with component labels are visible (`globalThis.dev = true` is set in `src/main.tsx`, so the outlines are present in production builds too).
6. On the deployed site, open a deep link directly (for example `/order` under the repository path) to confirm the 404 fallback works.
7. After the workflow completes, open the URL reported by the `deploy` job and repeat steps 4 to 6.

## Troubleshooting

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| `pnpm install` fails on `workspace:*` | npm was used instead of pnpm | Use pnpm 12+; the workspace protocol requires pnpm |
| Blank page or 404s for assets on a project site | Base path mismatch | Ensure the build used `VITE_BASE_PATH=/<repo>/` (the workflow does this); inspect `dist/index.html` for the expected `<base>` |
| Deep link shows GitHub's not-found page | `404.html` missing from the artifact | Build with the playground Vite config and upload `examples/playground/dist` |
| Plugin fails with phase `import` | Entry URL 404, wrong origin, or SystemJS not loaded | Compare the manifest entry with the file under `examples/cdn/plugins` (and `dist/plugins`); check `allowedOrigins`; load SystemJS before any plugin import |
| Plugin fails with phase `export` | Module exports are invalid, or the manifest `name` differs from the exported `name` | Export `name`, `inject`, `apply` and make the names match |
| Plugin fails with phase `dependency` | An injected service is missing | Check the spelling of every `inject` entry; ensure the host provides top-level services with `installServices` and that another active plugin provides the business service. `forma.getBusinessServices()` lists provided business names |
| Plugin fails with phase `activate` | `apply` threw, or the plugin rendered invalid output | Read `failure.error`; click retry in the playground alert after fixing the bundle |
| Error that revision N is already bound to another manifest | Same revision sent with different content | Bump the revision whenever manifest content changes. React `Manifest` does this automatically unless you pass an explicit `revision` |
| Error that the same version cannot change entry | A manifest points an existing name/version at a new file | Bump the plugin version, build a new `examples/cdn/plugins/<id>/<version>/` directory, and update the manifest |
| A rebuilt plugin is not picked up | Old bundle cached or an old version directory still referenced | Confirm the build wrote the expected version directory; in production rebuild the playground so `dist/plugins` is refreshed and redeploy; bump the version when content changes |
| New plugin never appears in a slot | Slot name mismatch or the plugin is not in the active manifest | Compare `ctx.slot.register('<name>'` with `<Slot name="<name>">`; check the manifest target name and version |
| A view shows an error boundary instead of content | The registered component threw during render | Check the browser console; each Slot registration is isolated in its own error boundary |

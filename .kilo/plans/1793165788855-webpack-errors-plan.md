# Fix Webpack Errors

## Goal

Make the GitHub Actions build succeed for this Next.js project by replacing the standalone Webpack invocation with the project's actual Next.js build command.

## Context

- `.github/workflows/webpack.yml` runs `npm install` followed by `npx webpack`.
- This repository is a Next.js app; there is no standalone Webpack config. Webpack is invoked internally by Next.js via `next build`.
- Running `npx webpack` directly fails because there is no `webpack.config.js` entry and no webpack CLI dependency configured for standalone use.

## Proposed Change

Update `.github/workflows/webpack.yml` build step to use the project's build script:

```yaml
- name: Build
  run: |
    npm ci
    npm run build
```

Optionally rename the workflow to `Node.js CI` or `Next.js Build` to reflect the actual build system.

## Validation

- Push/PR triggers workflow.
- `npm run build` completes successfully in CI.
- No standalone `npx webpack` invocation remains.

## Risks

- If there are actual Next.js build errors, they will surface during `npm run build`; those should be addressed separately.
- Node matrix versions (18, 20, 22) must support dependencies; if failures occur, adjust matrix to supported versions.
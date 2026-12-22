# MB Designs

TanStack Start website with server-side rendering and deployment support for both the existing Sites/Cloudflare build and Vercel.

## Requirements

- Node.js 22
- npm

## Local development

```bash
npm ci
npm run dev
```

## Build output

Create the local/Sites production build:

```bash
npm run build
```

This creates `dist/client` for browser assets and `dist/server` for the SSR server bundle.

Create and validate the Vercel SSR bundle:

```bash
npm run build:vercel
```

This creates `.vercel/output` in Vercel Build Output API format. It contains the static assets and the Node.js SSR function.

## Deploy from GitHub to Vercel

1. Push this repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Confirm the framework preset is **TanStack Start**.
4. Keep the project root as `/` and do not override the output directory.
5. Deploy. `vercel.json` runs `npm run build:vercel` automatically.

The generated `dist` and `.vercel` directories are intentionally ignored by Git because Vercel builds them from the committed source.

## Test CMS CRUD locally

Prepare the local CMS once:

```bash
npm run cms:setup
npm run cms:seed
```

Run the isolated CRUD test:

```bash
npm run test:cms:crud
```

The test creates a temporary draft service, reads it, publishes and updates it,
temporarily swaps two existing services in the Home page order, then restores
the original order and deletes the temporary record. A safety guard prevents this command from running
against a non-file database or with `NODE_ENV=production`.

Run both the idempotent data checks and CRUD test:

```bash
npm run test:cms
```

Test pagination arrows and page-size values independently:

```bash
npm run test:cms:pagination
```

This verifies page 1/2 navigation metadata, prevents duplicate rows between
adjacent pages, and checks the 10, 25, and 50 rows-per-page sizes.

# Deployment & CI/CD

---

## Environment Variables

### Required (Build Time)

| Variable                | Description                                 | Example                        |
| ----------------------- | ------------------------------------------- | ------------------------------ |
| `VITE_API_BASE_URL`     | Backend API URL                             | `https://api.expensio.com/api` |
| `VITE_API_PROXY_TARGET` | Target of the dev server proxy, with `http` | `http://localhost:3000`        |

The build stops if one of these variables is not set.

### Optional (Sentry)

| Variable            | Description                                                 |
| ------------------- | ----------------------------------------------------------- |
| `VITE_SENTRY_DSN`   | The app sends errors to Sentry only if this is set          |
| `SENTRY_AUTH_TOKEN` | Necessary to upload source maps. Do not add a VITE\_ prefix |
| `SENTRY_ORG`        | Necessary to upload source maps                             |
| `SENTRY_PROJECT`    | Necessary to upload source maps                             |

### For UI Testing

| Variable           | Description           |
| ------------------ | --------------------- |
| `UI_TEST_EMAIL`    | Test account email    |
| `UI_TEST_PASSWORD` | Test account password |

### Local Development

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```bash
VITE_API_BASE_URL=http://localhost:3000/api
VITE_API_PROXY_TARGET=http://localhost:3000
```

---

## Build Commands

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Preview production build locally
npx vite preview

# Type check
npm run typecheck

# Run tests
npm run test

# Format code
npm run format.fix
```

---

## CI/CD Pipeline

### Current Setup

- **Platform and hosting:** Vercel, through its GitHub integration
- **Config:** `vercel.json` and the Vercel project settings
- **Node.js version:** 24.x

### Pipeline Steps (Current)

1. Push a commit to GitHub.
2. Vercel runs `npm install` and `npm run build`.
3. If the Sentry variables are set, the build uploads the source maps.
4. Vercel deploys the `dist` folder. `main` goes to production. Other branches get a preview URL.

`vercel.json` sends all other paths to `index.html`, so that a reload of a client-side route works.

### API Access From Previews

A preview uses the staging backend through a rewrite:

1. In Vercel, `VITE_API_BASE_URL` is `/api` for the Preview environment.
2. The browser sends API requests to the address of the preview.
3. `vercel.json` sends `/api/*` to `https://api-staging.expensio.me/api/*`. This rule applies only to `*.vercel.app` hosts.

Thus, the login cookie belongs to the preview address. The browser needs no CORS, and the cookie stays `SameSite=Lax`.

Rules:

- Keep the `/api` rewrite before the rule for `index.html`. Vercel uses the first rule that matches.
- The `staging` branch has its own `VITE_API_BASE_URL` in Vercel, with the full address of the staging backend. Do not remove it. The rewrite does not apply to `staging.expensio.me`.
- A preview changes data in the staging backend. Use test accounts only.
- The MCP consent page (`/oauth/consent`) does not work on a preview. The backend accepts a decision only from its configured frontend address.

### Pipeline Improvements (Planned)

Future additions to the pipeline:

1. **Pre-deploy checks:**
   - `npm run typecheck` - TypeScript validation
   - `npm run test` - Unit tests
   - `npm run lint` - Code linting

2. **Build validation:**
   - Build must succeed
   - Bundle size check

---

## Pre-Deployment Checklist

Before deploying:

- [ ] `npm run typecheck` passes
- [ ] `npm run test` passes
- [ ] `npm run build` succeeds
- [ ] No console errors in browser
- [ ] Tested on mobile viewport
- [ ] Tested dark mode
- [ ] Environment variables configured

---

## Rollback

If a deployment has a problem:

1. Open the project in Vercel.
2. Select the last good production deployment, and use the rollback function.
3. Revert the commit on `main`.

An installed app gets the old version when it is opened online and its service worker updates.

---

## Monitoring

### Browser Console

Check for:

- JavaScript errors
- Network request failures
- Console warnings

### Vercel Logs

Open the deployment in Vercel to see the build log.

### Sentry

Sentry shows the errors of the deployed app, if `VITE_SENTRY_DSN` is set.

---

## Production Environment Notes

- **HTTPS:** Enforced by Vercel
- **Static assets:** Served by Vercel
- **API proxy:** Not configured - frontend calls API directly
- **PWA:** Service worker enabled for offline support

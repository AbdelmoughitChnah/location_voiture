# Vercel deployment

This repository deploys as two Git-connected Vercel projects on the `master` branch:

| Project | Root directory | Purpose |
| --- | --- | --- |
| `location-voiture` | `location-react` | React website and admin interface |
| `location-voiture-api` | `locationR` | Laravel API using `vercel-php@0.6.2` (PHP 8.2 community runtime) |

Node.js 22 is selected in each project's Vercel settings. The frontend build uses Vercel's Build Output API: `/api/*` proxies to `BACKEND_URL`, existing assets are served directly, and other paths fall back to `index.html` for React Router.

## Persistent data

The `location-voiture-db` Neon resource is connected to the API production environment on the `free_v3` plan. `DATABASE_URL` is managed by the integration. The local SQLite database and local administrator credentials are never uploaded.

Production uses:

- `DB_CONNECTION=pgsql` and managed `DATABASE_URL`.
- `VEHICLE_PHOTO_STORAGE=database`: uploaded photos are kept in a separate database table, not on temporary function storage. Original catalog images remain bundled static files.
- `CACHE_DRIVER=database`: rate limiting uses a shared persistent cache.
- Temporary function storage only for generated framework manifests and compiled views.
- `APP_ENV=production`, `APP_DEBUG=false`, secure cookies and stderr logging.

Photos are limited to 4 MiB to stay below Vercel's function request/response payload limit. Photo replacement and deletion remove their stored database records. A larger image library should move to dedicated object storage as the application grows.

## Deployment variables

Frontend production requires `BACKEND_URL`, the HTTPS origin of the API deployment.

The API requires a separately generated `APP_KEY`, `APP_URL`, `FRONTEND_URL`, and the database settings above. The initial release also uses `DEPLOY_ADMIN_EMAIL` and `DEPLOY_ADMIN_PASSWORD` to create a new administrator only if that email is absent. Existing accounts/passwords are never overwritten by a build. Remove the initial administrator password variable after the first successful deployment.

`composer run vercel` runs the idempotent migrations and catalog seeder as part of the PHP runtime build. It refuses to deploy using SQLite or without the required secrets. Do not point preview builds at the production database; provision separate database credentials before enabling preview API builds.

## Email

Outgoing email is not configured yet. `MAIL_MAILER=log` records reset emails in private runtime logs. Configure SMTP or another supported mail transport and sender address to deliver customer password-reset emails. Contact form messages remain available in the administrator inbox.

## Local verification

```powershell
# locationR
php artisan test

# location-react
npm test -- --watchAll=false --runInBand
$env:BACKEND_URL='https://your-api.vercel.app'
npm run build:vercel
```

Vercel credentials, `.vercel` metadata, generated build output, database files and `.env` files are ignored. Deployment-specific administrator credentials generated on this machine are stored privately under `.runtime/production-admin.txt`.

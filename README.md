# Car Dealer — car rental application

A React customer site and admin dashboard backed by Laravel and SQLite/MySQL. The rework keeps the original logo, car photos, desert hero, mint navigation, green buttons and Bootstrap styling.

## Active applications

- `location-react/`: React 18 frontend. Shared components, pages, API client, authentication context, and admin pages live in separate folders under `src/`.
- `locationR/`: Laravel backend. Controllers handle HTTP, form requests validate input, and `ReservationService` handles pricing, availability and status changes.
- The empty `location-react-reworked` reference is retired. The active frontend source is included directly in this repository; a separate React checkout is no longer needed.

## Run on this Windows machine

From this folder:

```powershell
.\scripts\start.ps1
```

The script starts hidden local servers when needed and opens [the website](http://127.0.0.1:3000). The [admin dashboard](http://127.0.0.1:3000/admin) requires an administrator account. Local admin credentials are in the ignored `locationR/local-admin.txt` file. Server logs from the script live in ignored `.runtime/`.

To run manually in two terminals:

```powershell
cd locationR
php artisan serve --host=127.0.0.1 --port=8001
```

```powershell
cd location-react
$env:HOST='127.0.0.1'
$env:PORT='3000'
npm start
```

The React development proxy forwards `/api` to Laravel on port 8001. The browser uses the React URL, not Laravel's welcome page.

## Fresh installation

Use PHP 8.1+ with PDO SQLite/MySQL, mbstring, fileinfo, XML, curl and zip; Composer; and Node.js 20 or 22+.

1. In `locationR`, run `composer install`, copy `.env.example` to `.env`, then run `php artisan key:generate`.
2. Set `APP_URL=http://127.0.0.1:8001` and `FRONTEND_URL=http://127.0.0.1:3000`.
3. For SQLite, create an empty `database/database.sqlite`, set `DB_CONNECTION=sqlite`, and set `DB_DATABASE` to its quoted absolute path. Alternatively configure MySQL.
4. Run `php artisan migrate` and `php artisan db:seed`. Seeding adds the original 13 cars without replacing existing edits or bookings.
5. Run `php artisan app:create-admin your-email@example.com` and enter a password when prompted. Public registration cannot grant administrator access.
6. In `locationR`, run `npm ci` and `npm run build` for the retained Laravel authentication views.
7. In `location-react`, run `npm ci` and then start both servers as above.

## Implemented flows

- Browse, search, brand/transmission/budget filters, sorting and date availability.
- Vehicle details and image delivery from the backend, including admin uploads.
- Registration, login, persisted bearer sessions, logout and password reset.
- Booking requests linked to a customer and vehicle; customer booking history and cancellation of future bookings.
- Admin dashboard with live counts, confirmed booking value, recent reservations and unread messages.
- Admin vehicle creation, editing, fleet quantity, date-specific remaining stock, photo replacement, activation/deactivation and deletion when no booking history exists. Stock cannot be reduced below existing simultaneous rental commitments.
- Admin reservation confirmation, cancellation and completion after the return date.
- Admin client directory and contact inbox with read/unread state and email reply links.
- Contact submissions saved to the database; responsive layouts, validation, loading, empty/error states and a 404 page.

## Rental rules

Prices are in MAD. Drivers must be 21–100 years old. Every started 24-hour period counts as a day; the backend calculates and stores the daily price and total. Each vehicle model has an editable fleet quantity (existing models start at 1). Pending and confirmed bookings each consume one car only during their rental interval. Availability is fleet quantity minus peak simultaneous rentals over the selected dates, so separate non-overlapping bookings are not double-counted. Sold-out models remain visible with booking disabled. Cancellations release capacity. Back-to-back rentals are allowed. Requests start as pending, and an administrator confirms them. Payment is handled in the agency; there is no payment gateway.

Customers can only access their own bookings. Cancelled/completed bookings cannot be reopened. Vehicle edits preserve prices already saved on bookings. Vehicles with booking history must be deactivated instead of deleted. The previous `orders` table is left untouched; new bookings use `reservations` because the old schema had no customer or vehicle relationship.

## Email and deployment

This machine uses `MAIL_MAILER=log`: reset emails appear in `locationR/storage/logs/laravel.log`. Configure an actual mail transport to deliver emails externally. Contact messages appear in the admin inbox. The reply link opens your email application.

This setup is for local development. The inherited Laravel 9 / Create React App stack still needs a framework/toolchain upgrade and a deployment review before public production use. A deployed frontend needs SPA route fallback, `/api` reverse proxying, HTTPS and the correct `FRONTEND_URL`.

## Verification

```powershell
# locationR
php artisan test

# location-react
npm test -- --watchAll=false --runInBand
npm run build
```

Tests use in-memory SQLite and mocked frontend requests rather than the local customer database. Backend coverage includes permissions, ownership, pricing, overlapping and adjacent bookings, invalid dates/ages, booking transitions, image uploads, deletion rules, contact storage, password resets and token revocation. Frontend coverage includes failed/successful login, expired sessions, admin route protection and retrying failed contact submissions.

## Vercel hosting

See [DEPLOYMENT.md](DEPLOYMENT.md) for the Git-connected Vercel projects, persistent database/photo storage, environment settings and email configuration.

# Laravel backend

The API and persistence layer for the Car Dealer React application. See the parent README for full setup.

- Controllers: authentication, password recovery, vehicles, reservations, contact messages and dashboard.
- Form requests: validated vehicle/booking input.
- `ReservationService`: transactional availability checks, price snapshots and allowed status transitions.
- `RequireAdmin`: server-side role enforcement. Protected API routes also require Sanctum authentication.
- Models: User, Voiteur (legacy table name), Reservation and ContactMessage.
- `public/fleet`: original vehicle photos; uploaded photos use the public storage disk and are served through the image endpoint.

Run `php artisan migrate`, `php artisan db:seed`, and `php artisan serve --host=127.0.0.1 --port=8001`. Create admins with `php artisan app:create-admin EMAIL`. Run `php artisan test` to verify the API using an isolated in-memory SQLite database.

## API groups

| Routes | Access |
| --- | --- |
| `GET /api/vehicles`, `GET /api/vehicles/{id}`, `GET /api/vehicles/{id}/image` | Public |
| `POST /api/register`, `/api/login`, `/api/forgot-password`, `/api/reset-password`, `/api/contact` | Public, rate limited |
| `GET /api/user`, `POST /api/logout` | Signed-in account |
| `GET/POST /api/reservations`, `POST /api/reservations/{id}/cancel` | Signed-in customer; own records only |
| `/api/admin/dashboard`, `/customers`, `/vehicles`, `/reservations`, `/messages` | Administrator only |

Vehicle creation and update use multipart POST requests. Reservation status updates and message read-state changes use PATCH. Vehicle deletion uses DELETE. The legacy `list`, `listorder`, `order` and `addvoiteur` paths are retained as aliases with the same new access rules; new clients should use the documented REST routes and field names.

The old `orders` table and its migrations remain for data preservation. New bookings use `reservations`; no old data is truncated. Local admin credentials and `.env` are ignored by Git.

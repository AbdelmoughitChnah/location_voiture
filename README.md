<div align="center">

<img src="location-react/src/assets/images/automotive-car-showroom-dealer-logo-vector-31695244-removebg-preview.png" alt="Car Dealer logo" width="200" />

# Car Dealer

**Car rental in Marrakech, from choosing a vehicle to managing the entire fleet.**

A React customer website and protected Laravel admin dashboard, with date-based availability and persistent booking data.

![React 18](https://img.shields.io/badge/React-18-149ECA?style=flat-square&logo=react&logoColor=white)
![Laravel 9](https://img.shields.io/badge/Laravel-9-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![PHP 8.2](https://img.shields.io/badge/PHP-8.2-777BB4?style=flat-square&logo=php&logoColor=white)
![Bootstrap 5](https://img.shields.io/badge/Bootstrap-5-7952B3?style=flat-square&logo=bootstrap&logoColor=white)
![Vercel](https://img.shields.io/badge/Hosted_on-Vercel-222222?style=flat-square&logo=vercel&logoColor=white)

[**Explore the live website**](https://location-voiture-lake.vercel.app) · [**Admin dashboard**](https://location-voiture-lake.vercel.app/admin) · [**Deployment guide**](DEPLOYMENT.md)

</div>

---

![Car Dealer homepage with the original desert hero, booking form and mint navigation](docs/images/homepage.png)

## At a glance

Car Dealer brings vehicle browsing, rental requests and agency administration into one application. It keeps the project's original visual identity: the logo, car photography, desert hero, mint navigation and green accents.

| | |
| --- | --- |
| **Customer website** | Browse the fleet, check dates, request a booking and follow its status. |
| **Admin workspace** | Manage models, fleet quantities, photos, reservations, clients and messages. |
| **Rental model** | Prices in MAD, drivers aged 21+, administrator confirmation and payment in the agency. |
| **Live hosting** | React and Laravel on Vercel; persistent Postgres storage through Neon. |
| **Local development** | React on port `3000`, Laravel on `8001`, with SQLite or MySQL. |

**Jump to:** [Features](#features) · [Availability](#how-availability-works) · [Local setup](#local-setup) · [Project structure](#project-structure) · [Testing](#testing) · [Deployment](#deployment)

## Features

| For customers | For administrators |
| --- | --- |
| Search by model, brand, transmission and budget. | Review fleet totals, pending requests and recent reservations. |
| Check remaining vehicles for selected dates. | Set the number of cars available for each model. |
| View vehicle photos, specifications and daily prices. | Add, edit, activate or deactivate vehicles and replace photos. |
| Register, sign in and access a personal booking history. | Confirm or cancel requests and complete returned rentals. |
| Request a rental and cancel a future booking. | Browse the client directory and contact inbox. |
| Send a contact message to the agency. | Mark messages read/unread and open email replies. |

The interface includes responsive layouts, form validation, loading and empty states, error feedback and a custom 404 page. Administrator permissions and booking ownership are enforced by the API.

<details>
<summary><strong>Preview the vehicle catalog</strong></summary>

![Vehicle catalog with brand, transmission, budget and date filters](docs/images/vehicles.png)

</details>

## How availability works

Each model has a **fleet quantity**. Reservations reduce availability only during their rental dates; they do not permanently change that quantity.

| Example: five Renault Clios | Count |
| --- | ---: |
| Cars in the fleet | **5** |
| Simultaneous pending or confirmed rentals for the selected dates | **2** |
| Cars still available for those dates | **3** |

- Availability uses the **peak number of simultaneous rentals** across the requested period. Separate bookings at different times are not counted twice.
- Pending and confirmed bookings reserve one car each. Cancellation releases that capacity.
- Back-to-back rentals are allowed: a return and the next departure can share the same time.
- Sold-out models remain visible as **Indisponible**, with booking disabled.
- The API rechecks stock when saving a booking and rejects overbooking.
- Administrators cannot reduce stock below existing simultaneous rental commitments.

### Booking lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending: Customer sends a request
    Pending --> Confirmed: Admin confirms
    Pending --> Cancelled: Cancellation
    Confirmed --> Cancelled: Cancellation
    Confirmed --> Completed: Admin completes after return
```

**Pricing:** each started 24-hour period counts as one rental day. The backend calculates and saves the daily rate and total, so later price edits do not change an existing booking.

**Booking history:** customers can access only their own reservations. Future bookings can be cancelled; cancelled and completed bookings cannot be reopened. Vehicles with booking history are deactivated instead of deleted.

## Local setup

**Already configured?** From the repository root, run `.\scripts\start.ps1` to start both applications.

### Requirements

| Tool | Recommended setup |
| --- | --- |
| PHP | **8.2**, with PDO SQLite or MySQL, mbstring, fileinfo, XML, curl and zip |
| Composer | **2.x** |
| Node.js | **22.x**, matching the Vercel project settings |
| Database | SQLite for a simple local setup; MySQL is also supported |

### 1. Clone the project and install the backend

Run these commands in PowerShell:

```powershell
git clone https://github.com/AbdelmoughitChnah/location_voiture.git
cd location_voiture/locationR

composer install
Copy-Item .env.example .env
php artisan key:generate

if (!(Test-Path database/database.sqlite)) {
    New-Item database/database.sqlite -ItemType File
}
```

### 2. Configure the local environment

Edit `locationR/.env`:

```dotenv
APP_NAME="Car Dealer"
APP_URL=http://127.0.0.1:8001
FRONTEND_URL=http://127.0.0.1:3000

DB_CONNECTION=sqlite
DB_DATABASE="C:/full/path/to/location_voiture/locationR/database/database.sqlite"

VEHICLE_PHOTO_STORAGE=local
MAIL_MAILER=log
```

Replace `DB_DATABASE` with the **absolute path** to the file you just created. Keep quotes around paths containing spaces. For MySQL, configure the connection settings instead.

### 3. Create the tables, seed the fleet and add an administrator

Continue from `locationR`:

```powershell
php artisan migrate
php artisan db:seed
php artisan app:create-admin your-email@example.com

npm ci
npm run build
```

The admin command prompts for a password. Public registration always creates a customer account. Seeding adds the original **13 vehicle models** without replacing existing edits or bookings.

The backend's asset build supports the retained Laravel authentication views; the customer website uses the separate React app.

### 4. Install the frontend and start both applications

```powershell
cd ../location-react
npm ci

cd ..
.\scripts\start.ps1
```

| Local service | Address |
| --- | --- |
| Website | [http://127.0.0.1:3000](http://127.0.0.1:3000) |
| Admin dashboard | [http://127.0.0.1:3000/admin](http://127.0.0.1:3000/admin) |
| Laravel API | [http://127.0.0.1:8001/api/vehicles](http://127.0.0.1:8001/api/vehicles) |

The Windows launcher starts hidden servers when needed and opens the website. Its logs are written to the ignored `.runtime/` directory. React forwards local `/api` requests to Laravel.

<details>
<summary><strong>Start the servers manually</strong></summary>

Open two terminals from the repository root.

**Terminal 1 — Laravel**

```powershell
cd locationR
php artisan serve --host=127.0.0.1 --port=8001
```

**Terminal 2 — React**

```powershell
cd location-react
$env:HOST='127.0.0.1'
$env:PORT='3000'
npm start
```

</details>

## Project structure

```text
location_voiture/
├── location-react/          React website and admin interface
│   ├── src/
│   │   ├── api/             Shared API client
│   │   ├── components/      Layout, forms, cards and route protection
│   │   ├── context/         Verified account and session state
│   │   ├── hooks/           Resource and availability loading
│   │   ├── pages/           Customer pages and admin workspace
│   │   ├── styles/          Responsive styles and brand colors
│   │   └── __tests__/       Frontend regression tests
│   └── scripts/             Vercel build output and routing
├── locationR/               Laravel API
│   ├── app/
│   │   ├── Http/            Controllers, validation and middleware
│   │   ├── Models/          Users, fleet, reservations and messages
│   │   └── Services/        Availability, pricing and photo storage
│   ├── database/            Migrations, factories and catalog seeder
│   ├── public/fleet/        Original vehicle photos
│   └── tests/              Backend feature and unit tests
├── docs/images/             Website previews for this README
├── scripts/start.ps1        Local Windows launcher
└── DEPLOYMENT.md            Production configuration and hosting guide
```

The previous unlinked React references have been replaced with source files included directly in this repository. The legacy `orders` table is preserved; current rentals use `reservations`, which links each booking to its customer and vehicle.

## Testing

**Backend — from `locationR`:**

```powershell
php artisan test
```

**Frontend — from `location-react`:**

```powershell
npm test -- --watchAll=false --runInBand
npm run build
```

| Backend coverage | Frontend coverage |
| --- | --- |
| Authentication, token revocation and password reset | Successful and failed sign-in |
| Administrator permissions and booking ownership | Expired sessions and protected admin routes |
| Pricing, date validation and rental status transitions | Contact form errors and retry behavior |
| Fleet quantities, simultaneous rentals and cancellation | Available, unavailable and unselected-date states |
| Photo storage, deletion rules, contact messages and shared cache | Disabled booking for sold-out models |

Automated backend tests use **in-memory SQLite**. Frontend tests use **mocked requests**. Live deployment checks additionally exercised Postgres-backed bookings, stock updates, administrator actions, photo uploads and logout; temporary verification records were removed afterward.

## Deployment

| Service | Production |
| --- | --- |
| Website | [location-voiture-lake.vercel.app](https://location-voiture-lake.vercel.app) |
| Admin dashboard | [Open administration](https://location-voiture-lake.vercel.app/admin) |
| API | [location-voiture-api.vercel.app/api/vehicles](https://location-voiture-api.vercel.app/api/vehicles) |
| Persistent storage | Neon Postgres: application data, shared cache and uploaded photos |
| Deployment source | GitHub `master`, with separate frontend and API project roots |

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for environment variables, serverless storage, database migrations and Vercel configuration. The API uses a community PHP runtime; the inherited Laravel 9 / Create React App stack remains a future framework and toolchain upgrade task.

> [!NOTE]
> **Email delivery needs configuration.** Password-reset emails currently go to local/private runtime logs through `MAIL_MAILER=log`. Configure SMTP or another supported mail transport to deliver them. Contact form messages are saved in the admin inbox; reply links open your email application.

Environment files, local databases, administrator credentials and generated deployment metadata are excluded from Git. No public admin credentials are provided in this README.

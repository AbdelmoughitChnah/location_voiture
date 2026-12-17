# Car Rental — Learning Project

An early web-development project exploring a car rental application. The repository contains multiple development artifacts and a Laravel application scaffold in `locationR/`.

## Current structure

| Path | Purpose |
| --- | --- |
| [locationR/](locationR/) | Laravel 9 application with authentication scaffolding |
| location-react | Earlier development artifact |
| location-react-reworked | Earlier development artifact |

The Laravel application currently exposes basic welcome, authentication and home routes. A complete rental booking workflow has not been verified.

## Technology stack

PHP 8.0.2+ · Laravel 9 · Laravel UI · Vite · JavaScript

## Local development

For exploration with a compatible local PHP and Composer environment:

```bash
git clone https://github.com/abdo-ch9/location_voiture.git
cd location_voiture/locationR
composer install
npm install
cp .env.example .env
php artisan key:generate
```

Configure a disposable development database in `.env`, run `php artisan migrate`, then start `php artisan serve` and `npm run dev` in separate terminals.

## Next steps

- Consolidate the project into a single maintained application.
- Upgrade unsupported dependencies before deployment.
- Implement and test vehicle availability, reservations and authorization.

**Status:** Early learning project, not a production-ready rental platform.

# React frontend

The customer website and administrator dashboard for Car Dealer.

- `src/api/`: JSON/FormData requests, bearer authentication, query helpers.
- `src/context/`: current account and session verification.
- `src/hooks/`: cancellable API resource loading.
- `src/components/`: shared layout, cards, fields, feedback and route protection.
- `src/pages/`: customer pages; `src/pages/admin/`: administration.
- `src/styles/`: shared responsive styles and brand colors.
- `src/assets/`: original project imagery.
- `src/__tests__/`: customer/admin session and form regression tests.

Run `npm ci`, then `npm start`. Laravel must be running at `http://127.0.0.1:8001`. Open `http://127.0.0.1:3000`.

Run `npm test -- --watchAll=false --runInBand` and `npm run build` to verify changes. See the parent README for setup, admin access and rental rules.

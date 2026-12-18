# BookNest - Angular E-commerce Bookstore Demo

- `bookstore-app/` - Angular 22 front end (standalone components, signals, lazy routes)
- `bookstore-api/` - Sample Express REST API (in-memory data, JWT auth)

## Run

```powershell
# Terminal 1 - API on http://127.0.0.1:3000
cd bookstore-api
npm install
npm start

# Terminal 2 - UI on http://127.0.0.1:4200 (proxies /api to the API)
cd bookstore-app
npm install
npm start
```

Demo login: `demo@bookstore.com` / `Demo@1234` (or create an account on the login page).

Optional API env vars: `PORT`, `CORS_ORIGIN`, `JWT_SECRET` (a random secret is generated per start if unset, so tokens are invalidated on restart).

## Login page features
Sign in / Create account tabs, reactive-form validation, show/hide password, remember-me (email only), forgot-password notice, demo credential helper, error/info alerts, safe `returnUrl` redirect.

## Pages
Login, Book list (search + category filter), Book detail, Cart, Checkout, My orders; navbar with cart count and sign out. Routes under `/` are protected by an auth guard; the JWT is attached by an HTTP interceptor.

## API
| Method | Path | Auth |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | - |
| GET | `/api/auth/me` | yes |
| GET | `/api/books?q=&category=`, `/api/books/:id`, `/api/categories` | - |
| GET/POST | `/api/cart` | yes |
| PUT/DELETE | `/api/cart/:bookId` | yes |
| GET/POST | `/api/orders` | yes |
| GET | `/api/health` | - |

Notes: sample data is in memory and resets on restart; payment is simulated.

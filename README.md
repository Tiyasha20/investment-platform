# Investment Platform

Full-stack investment platform with JWT authentication, MongoDB persistence, automated daily ROI, three-level referral income, and a dark fintech React dashboard.

## Stack

Backend: Node.js, Express, MongoDB, Mongoose, JWT, node-cron  
Frontend: React 18, Vite, Tailwind CSS, Axios, Recharts, Lucide React, Framer Motion

## Setup

1. Install backend dependencies:

```bash
cd backend
npm install
cp .env.example .env
```

2. Configure `backend/.env`:

| Key | Description |
| --- | --- |
| `PORT` | API port, usually `5000` |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random access-token secret |
| `JWT_REFRESH_SECRET` | Long random refresh-token secret |
| `JWT_EXPIRES_IN` | Access token lifetime, default `15m` |
| `APP_URL` | Frontend origin for CORS |
| `ADMIN_WEBHOOK_URL` | Optional alert webhook for failed ROI jobs |

3. Seed the database:

```bash
npm run seed
```

Seed login:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `Password123!` |
| User | `ava@example.com` | `Password123!` |

4. Start the backend:

```bash
npm run dev
```

5. Install and start the frontend:

```bash
cd ../frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Deployment

### Option 1: Docker Compose

This runs MongoDB, the API, and the built frontend behind Nginx. It is the simplest single-server deployment path.

1. Create a deployment env file:

```bash
cp .env.deploy.example .env
```

2. Set strong production secrets in `.env`:

```env
JWT_SECRET=use-a-long-random-secret
JWT_REFRESH_SECRET=use-a-different-long-random-secret
APP_URL=https://your-domain.com
CORS_ORIGINS=https://your-domain.com
ADMIN_WEBHOOK_URL=
```

3. Build and start:

```bash
docker compose up --build -d
```

The frontend is exposed on port `8080` by default. Put your reverse proxy or cloud load balancer in front of that port and point your domain to it. The frontend container proxies `/api` to the backend container.

Useful commands:

```bash
docker compose logs -f backend
docker compose exec backend npm run seed
docker compose down
```

### Option 2: Render Blueprint

The repo includes `render.yaml` for a split deployment:

| Service | Type | Root |
| --- | --- | --- |
| `investment-platform-api` | Node web service | `backend` |
| `investment-platform-web` | Static site | `frontend` |

Configure these Render environment variables:

Backend:

| Key | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random secret |
| `JWT_REFRESH_SECRET` | Long random secret |
| `JWT_EXPIRES_IN` | `15m` |
| `APP_URL` | Frontend Render URL or custom domain |
| `CORS_ORIGINS` | Same frontend URL, comma-separated if multiple |
| `ADMIN_WEBHOOK_URL` | Optional alert webhook |

Frontend:

| Key | Value |
| --- | --- |
| `VITE_API_URL` | Backend URL plus `/api`, for example `https://investment-platform-api.onrender.com/api` |

### Option 3: Separate Static + API Hosts

Deploy `backend` to a Node host such as Railway, Render, Fly, or a VPS. Deploy `frontend` to Vercel, Netlify, Cloudflare Pages, or S3/CloudFront.

Frontend production build:

```bash
cd frontend
npm ci
npm run build
```

Set `VITE_API_URL` before building:

```env
VITE_API_URL=https://api.your-domain.com/api
```

Backend production start:

```bash
cd backend
npm ci --omit=dev
npm start
```

The backend exposes `/health` for load balancers and uptime checks.

## API Reference

All protected endpoints require:

```http
Authorization: Bearer <accessToken>
```

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create user, apply optional referral code, return token pair |
| `POST` | `/api/auth/login` | Public | Verify credentials and return token pair |
| `POST` | `/api/auth/refresh` | Public | Rotate refresh token and issue a new token pair |
| `GET` | `/api/auth/me` | User | Return current user without password |
| `GET` | `/api/investments/plans` | User | List active investment plans |
| `POST` | `/api/investments` | User | Create investment after plan amount validation |
| `GET` | `/api/investments` | User | Paginated current-user investments |
| `GET` | `/api/investments/:id` | User | Investment detail with ROI history |
| `GET` | `/api/dashboard` | User | Aggregated wallet, ROI, investment, referral, and transaction metrics |
| `GET` | `/api/referrals/tree` | User | Nested referral tree up to three levels |
| `GET` | `/api/referrals/income` | User | Paginated level income history |
| `POST` | `/api/admin/run-roi` | Admin | Manually run ROI job for a date; accepts `{ "date": "2026-06-05", "force": false }` |

## ROI Job

The scheduler runs at `0 0 * * *` in UTC. Each run checks `JobLog` for a completed entry for the same date and skips duplicates. ROI credits are protected by unique history indexes and `upsert` writes, so repeated manual or scheduled executions do not duplicate wallet credits.

Daily ROI is credited to the investor wallet and `totalROIEarned`. Level income is credited to active referrers at 5%, 3%, and 1% of the investor's daily ROI for levels 1, 2, and 3.

## Monetary Values

The app stores monetary values as `Number` with consistent two-decimal rounding through backend money utilities. For high-volume production finance, migrate these fields to smallest-unit integers or Decimal128 before handling real funds.

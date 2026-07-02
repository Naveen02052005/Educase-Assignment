# GitHub Profile Analyzer

A backend service that fetches a public GitHub profile via the GitHub REST API, computes useful insights about it, and stores the results in MySQL.

## Tech Stack

- Node.js + Express.js
- MySQL (via `mysql2`)
- GitHub REST API (via `axios`)

## Features

- `POST /api/profiles/:username` — fetches the profile + all public repos from GitHub, computes insights, and upserts them into MySQL.
- `GET /api/profiles` — paginated list of every profile analyzed so far (`?page`, `?limit`, `?sortBy`).
- `GET /api/profiles/:username` — the stored analysis for one profile, including its top repos.

### Insights computed (beyond the basics)

Along with the obvious counters (public repos, followers, following, public gists), the service also derives:

- **Total stars / forks** across all public repos
- **Average stars per repo**
- **Most used language** and a full language breakdown (repo count per language)
- **Top 5 repos by stars** (name, URL, description, stars, forks, language) — stored in a separate `profile_top_repos` table
- **Account age in days**
- **Recently active flag** — whether any repo was pushed to in the last 90 days

## Project Structure

```
src/
  config/db.js              MySQL pool + auto table creation
  services/githubService.js GitHub API client (profile + paginated repos)
  services/profileService.js Orchestration + DB persistence (upsert/list/get)
  utils/insights.js         Pure functions that compute insights from raw data
  controllers/profileController.js  Request/response handling
  routes/profileRoutes.js   Route definitions
  app.js                    Express app config
  index.js                  Entry point
schema.sql                  DB schema (also auto-applied on first run)
postman_collection.json     Ready-to-import Postman collection
```

## Setup

### 1. Prerequisites
- Node.js 18+
- A running MySQL server (local or hosted, e.g. PlanetScale, Railway, RDS)

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
Copy the example env file and fill in your MySQL credentials:
```bash
cp .env.example .env
```

```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=github_analyzer
GITHUB_TOKEN=            # optional, raises GitHub rate limit from 60/hr to 5000/hr
```

To create a `GITHUB_TOKEN`: GitHub → Settings → Developer settings → Personal access tokens → Generate new token (classic). No scopes are required since this only reads public data.

### 4. Create the database
The app auto-creates the required tables on startup, but you can also apply the schema manually:
```bash
mysql -u root -p < schema.sql
```

### 5. Run the server
```bash
npm start
# or, for auto-reload during development
npm run dev
```

The API will be live at `http://localhost:3000`.

## API Reference

### `POST /api/profiles/:username`
Fetches `username` from GitHub, computes insights, and stores/updates the row in MySQL.

```bash
curl -X POST http://localhost:3000/api/profiles/torvalds
```

### `GET /api/profiles`
Lists all analyzed profiles.

Query params:
| Param | Default | Notes |
|---|---|---|
| `page` | 1 | |
| `limit` | 20 | |
| `sortBy` | `last_analyzed_at` | one of `last_analyzed_at`, `followers`, `public_repos`, `total_stars`, `created_at` |

```bash
curl "http://localhost:3000/api/profiles?page=1&limit=10&sortBy=followers"
```

### `GET /api/profiles/:username`
Returns the stored analysis (including top repos) for one profile. Returns `404` if it hasn't been analyzed yet.

```bash
curl http://localhost:3000/api/profiles/torvalds
```

## Database Schema

See `schema.sql`. Two tables:
- `profiles` — one row per analyzed GitHub user, with raw counters + derived insights (`language_breakdown` stored as JSON).
- `profile_top_repos` — up to 5 top-starred repos per profile, foreign-keyed to `profiles` with `ON DELETE CASCADE`.

## Deployment Notes

This service is stateless aside from MySQL, so it deploys cleanly to Render, Railway, Fly.io, or a plain VPS:
1. Provision a MySQL instance (Railway/PlanetScale/RDS all work).
2. Set the env vars from `.env.example` in your host's dashboard.
3. Set the start command to `npm start`.
4. Once deployed, the tables are created automatically on first boot.

## Postman Collection
Import `postman_collection.json` into Postman. It includes a `baseUrl` variable — point it at `http://localhost:3000` locally or your deployed URL in production.

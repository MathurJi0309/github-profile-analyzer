# GitHub Profile Analyzer API

A backend service built with **Node.js, Express, and MySQL** that fetches public GitHub profile data via the GitHub REST API, computes useful insights, and persists the results in a MySQL database.

## Features

- Fetch any public GitHub user's profile + all public repos
- Computes derived insights beyond raw GitHub data:
  - Total stars and forks across all repos
  - Most starred repository
  - Follower-to-following ratio
  - A weighted **activity score** summarizing overall profile strength

## Tech Stack

- Node.js + Express.js
- MySQL (via `mysql2`)
- Axios (GitHub API calls)
- dotenv for config

## Project Structure

```
github-profile-analyzer/
├── config/
│   └── db.js                  # MySQL connection pool
├── controllers/
│   └── profileController.js   # Request handlers
├── database/
│   └── schema.sql             # Full DB schema (tables, indexes)
├── models/
│   └── profileModel.js        # All SQL queries
├── routes/
│   └── profileRoutes.js       # Express routes
├── services/
│   └── githubService.js       # GitHub API calls + insight computation
├── utils/
│   └── initDb.js              # Script to auto-create DB/tables
├── .env.example
├── package.json
└── server.js                  # App entry point
```

## Setup Instructions

### 1. Prerequisites
- Node.js v18+
- MySQL 8.0+ (or any MySQL-compatible server)

### 2. Clone & Install
```bash
git clone [<your-repo-url>](https://github.com/MathurJi0309/github-profile-analyzer)
cd github-profile-analyzer
npm install
```

### 3. Configure Environment
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=github_analyzer
GITHUB_TOKEN=         # optional, raises GitHub rate limit from 60/hr to 5000/hr
```

To create a `GITHUB_TOKEN`: go to GitHub → Settings → Developer Settings → Personal Access Tokens → generate a token with **no scopes needed** (public data only).

### 4. Set Up the Database
Either run the SQL file directly:
```bash
mysql -u root -p < database/schema.sql
```

Or let the app create it for you:
```bash
npm run init-db
```

### 5. Run the Server
```bash
npm start
```
Or with auto-reload during development:
```bash
npm run dev
```

The API will be available at `http://localhost:5000`.

## API Endpoints

### 1. Analyze a Profile (fetch from GitHub + store in MySQL)
```
POST /api/profiles/analyze
Content-Type: application/json

{
  "username": "octocat"
}
```
**Response 200:**
```json
{
  "success": true,
  "message": "Profile 'octocat' analyzed and saved successfully",
  "data": { "...full stored profile object..." }
}
```

### 2. Get All Analyzed Profiles (from MySQL only)
```
GET /api/profiles?page=1&limit=20&sortBy=followers_count&order=DESC
```
Query params (all optional):
| Param   | Default          | Description                                                                 |
|---------|------------------|-------------------------------------------------------------------------------|
| page    | 1                | Page number                                                                  |
| limit   | 20               | Results per page                                                             |
| sortBy  | last_updated_at  | One of: followers_count, public_repos_count, total_stars, activity_score, username |
| order   | DESC             | ASC or DESC                                                                  |

### 3. Get a Single Profile (from MySQL only)
```
GET /api/profiles/:username
```
Returns the stored profile plus its analysis history (up to last 20 snapshots).

### 4. Delete a Stored Profile
```
DELETE /api/profiles/:username
```

## License
MIT

# GitHub Profile Analyzer

## Overview

GitHub Profile Analyzer is a backend REST API built using **Node.js**, **Express.js**, and **MySQL**. It uses the GitHub Public API to fetch information about a GitHub user, generates useful insights from the profile and repositories, and stores the analyzed data in a MySQL database.

## Tech Stack

* Node.js
* Express.js
* MySQL (`mysql2`)
* GitHub REST API
* Axios

## Features

* Analyze any public GitHub profile using the username.
* Fetch profile details and public repositories from the GitHub API.
* Calculate useful profile insights.
* Store the analyzed data in MySQL.
* Update existing records when the same user is analyzed again.
* Retrieve all analyzed profiles.
* Retrieve analysis for a specific GitHub user.

## Insights Generated

The application stores the following information:

* Name
* Username
* Avatar URL
* Bio
* Company
* Location
* Blog
* Email
* Twitter Username
* GitHub Profile URL
* Public Repository Count
* Public Gists
* Followers
* Following
* Total Stars
* Total Forks
* Average Stars per Repository
* Most Used Programming Language
* Language Breakdown
* Top 5 Repositories
* Account Creation Date
* Account Age (Days)
* Recently Active Status
* Last Analysis Time

## Project Structure

```text
src/
├── config/
│   └── db.js
├── controllers/
│   └── profileController.js
├── routes/
│   └── profileRoutes.js
├── services/
│   ├── githubService.js
│   └── profileService.js
├── utils/
│   └── insights.js
├── app.js
└── index.js

schema.sql
postman_collection.json
README.md
package.json
```

## Installation

### 1. Clone the repository

```bash
git clone <your-github-repository-url>
cd github-profile-analyzer
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create a `.env` file

Create a `.env` file in the project root and add the following values:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=github_analyzer

GITHUB_TOKEN=your_github_personal_access_token
```

## Database Setup

Create a MySQL database.

Example:

```sql
CREATE DATABASE github_analyzer;
```

Import the database schema using the provided `schema.sql` file.

## Run the Project

```bash
npm start
```

The server will start at:

```text
http://localhost:3000
```

## API Endpoints

### 1. Analyze a GitHub Profile

**POST**

```text
/api/profiles/:username
```

Example:

```text
POST http://localhost:3000/api/profiles/octocat
```

This endpoint:

* Fetches the GitHub profile.
* Calculates profile insights.
* Stores or updates the analysis in MySQL.
* Returns the analyzed profile.

---

### 2. Get All Analyzed Profiles

**GET**

```text
/api/profiles
```

Example:

```text
GET http://localhost:3000/api/profiles
```

Supports optional query parameters:

| Parameter | Description       |
| --------- | ----------------- |
| page      | Page number       |
| limit     | Number of records |
| sortBy    | Sorting field     |

Example:

```text
GET http://localhost:3000/api/profiles?page=1&limit=10&sortBy=followers
```

---

### 3. Get a Single Profile

**GET**

```text
/api/profiles/:username
```

Example:

```text
GET http://localhost:3000/api/profiles/octocat
```

Returns the stored analysis for the given GitHub username.

## Database

The project uses two tables.

### profiles

Stores the GitHub profile information along with all calculated insights.

### profile_top_repos

Stores the Top 5 repositories for every analyzed profile.

## Postman Collection

Import the provided `postman_collection.json` file into Postman.

Update the `baseUrl` variable according to your environment.

For Local Development:

```text
http://localhost:3000
```

For Deployment:

```text
[https://your-deployed-api-url](https://educase-assignment-zmj0.onrender.com/)
```

## Sample Response

```json
{
  "success": true,
  "data": {
    "username": "octocat",
    "followers": 23138,
    "public_repos": 8,
    "total_stars": 21644,
    "total_forks": 165273,
    "most_used_language": "HTML"
  }
}
```

## Author

Merugu Naveen

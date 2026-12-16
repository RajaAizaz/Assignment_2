# E-commerce User API

## Requirements

- Node.js 22+
- PostgreSQL

## Run locally

1. Copy `.env.example` to `.env` and set `DATABASE_URL` to a PostgreSQL database.
2. Install dependencies with `npm install`.
3. Start the API with `npm start`.

The server creates the `users` table if it does not exist. Register a user with:

```http
POST /users
Content-Type: application/json

{"name":"Ada Lovelace","email":"ada@example.com","password":"secure-password"}
```

The integration test connects to the PostgreSQL database in `DATABASE_URL`, sends an HTTP request to the running app, checks the persisted row, and removes its test row afterward. Run it with `npm test`.

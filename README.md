# Coupon System Service

## Overview

- Node.js + Express REST API for issuing, assigning, and redeeming coupons
- Prisma ORM with PostgreSQL backing separate coupon types (`CCoupon` for single-use, `TCoupon` for limited multi-use)
- User management endpoints for onboarding and removing coupon recipients
- Business rules enforce coupon status, redemption limits, and per-user eligibility

## Architecture

- `app.js` bootstraps Express, mounts `/coupons` and `/users` routers, and shares a Prisma client on the request context
- `routes/` defines HTTP routes and wires them to controller handlers
- `controllers/` implements validation, persistence, and coupon logic using Prisma
- `prisma/schema.prisma` models users and coupon entities with many-to-many relations

## Data Model

### User

| Field      | Type     | Notes                       |
| ---------- | -------- | --------------------------- |
| `id`       | Int      | Primary key                 |
| `name`     | String?  | Optional display name       |
| `email`    | String   | Unique identifier           |
| `password` | String   | Hashed password storage     |
| `tCoupons` | Relation | Assigned multi-use coupons  |
| `cCoupons` | Relation | Assigned single-use coupons |

### TCoupon (Targeted / multi-use)

| Field              | Type     | Notes                                  |
| ------------------ | -------- | -------------------------------------- |
| `id`               | Int      | Primary key                            |
| `code`             | String   | Unique redemption code                 |
| `discount`         | Float    | Percentage or absolute discount        |
| `couponType`       | String   | Should be `"tCoupon"`                  |
| `expiration`       | DateTime | Cut-off timestamp                      |
| `redemptions`      | Int      | Incremented on use                     |
| `redemptionsLimit` | Int      | Maximum redemptions allowed            |
| `isActive`         | Boolean  | Automatically false once limit reached |
| `users`            | Relation | Eligible users                         |

### CCoupon (Conditional / one-time)

| Field         | Type     | Notes                                |
| ------------- | -------- | ------------------------------------ |
| `id`          | Int      | Primary key                          |
| `code`        | String   | Unique redemption code               |
| `discount`    | Float    | Percentage or absolute discount      |
| `couponType`  | String   | Should be `"cCoupon"`                |
| `expiration`  | DateTime | Cut-off timestamp                    |
| `redemptions` | Int      | Incremented on use                   |
| `isActive`    | Boolean  | Automatically false after redemption |
| `isRedeemed`  | Boolean  | Guards single redemption             |
| `users`       | Relation | Eligible users                       |

## Local Setup

- `cp .env.example .env` (ensure `DATABASE_URL` targets your PostgreSQL instance)
- `npm install`
- `npx prisma migrate deploy` (applies migrations under `prisma/migrations`)
- `node app.js`

## API Endpoints

### Users

| Method   | Path         | Purpose                          |
| -------- | ------------ | -------------------------------- |
| `GET`    | `/users`     | List registered users            |
| `POST`   | `/users`     | Create a new user                |
| `DELETE` | `/users/:id` | Remove a user and detach coupons |

#### `GET /users`

- Returns array of users
- Example response:

```json
[
  {
    "id": 1,
    "name": "Ada Lovelace",
    "email": "ada@example.com",
    "password": "hashed-password"
  }
]
```

#### `POST /users`

- Body fields: `name?`, `email`, `password`
- Example request:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "hashed-password"
}
```

- Response: created user with assigned coupons arrays (`tCoupons`, `cCoupons`)

#### `DELETE /users/:id`

- Path parameter `id` is the numeric user ID
- Response status `204 No Content` when the user is deleted

### Coupons

| Method  | Path                             | Purpose                                                     |
| ------- | -------------------------------- | ----------------------------------------------------------- |
| `GET`   | `/coupons`                       | Fetch all coupon records grouped by type                    |
| `POST`  | `/coupons`                       | Create a `cCoupon` or `tCoupon` and optionally assign users |
| `PATCH` | `/coupons/:couponType/:id/users` | Connect or disconnect users from a coupon                   |
| `POST`  | `/coupons/redeem`                | Validate and redeem a coupon for a user                     |

#### `GET /coupons`

- Returns `{ "coupons": { "cCoupons": [...], "tCoupons": [...] } }`
- Each coupon includes attached `users`

#### `POST /coupons`

- Required body fields:
  - `couponType`: `"cCoupon"` or `"tCoupon"`
  - `code`, `discount`, `expiration` (ISO timestamp)
  - `redemptionsLimit` required for `tCoupon`
- Optional: `userIds` array to pre-connect eligible users
- Example request for `tCoupon`:

```json
{
  "couponType": "tCoupon",
  "code": "BLACKFRIDAY",
  "discount": 25,
  "expiration": "2025-12-01T00:00:00.000Z",
  "redemptionsLimit": 100,
  "userIds": [1, 2]
}
```

- Response: created coupon with `users`

#### `PATCH /coupons/:couponType/:id/users`

- Path parameters: `couponType` (`cCoupon` or `tCoupon`), `id` (numeric)
- Body supports `connectUserIds` and/or `disconnectUserIds`
- Example request:

```json
{
  "connectUserIds": [3],
  "disconnectUserIds": [4]
}
```

- Response: updated coupon with current `users`

#### `POST /coupons/redeem`

- Body fields: `code`, `couponType`, `userId`
- Validates eligibility, expiration, active status, and redemption limits
- Successful response:

```json
{
  "message": "Coupon redeemed successfully"
}
```

- Error responses include `400`, `403`, `404`, or `409` with an `error` message

## Error Handling

- Controllers forward unexpected errors to Express error handlers (configure global handler in `app.js` as needed)
- Validation failures return descriptive `error` messages with appropriate HTTP status codes

## Project Structure

- `app.js` — Express bootstrapper
- `controllers/` — Request handlers for coupons and users
- `routes/` — Route tables for Express
- `prisma/` — Prisma schema and migrations

## Next Steps

- Add authentication and replace `password` plain strings with hashed values
- Implement centralized error middleware in `app.js`
- Add automated tests (unit and integration) covering redemption logic

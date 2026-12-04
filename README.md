# Library Management System

## Database setup

The API uses Prisma with PostgreSQL. Create a PostgreSQL database, then copy `api/.env.example` to `api/.env` and replace the placeholder connection values with your local settings. From the `api` directory, generate the Prisma client and apply the committed migrations:

```sh
npx prisma generate
npx prisma migrate deploy
```

After installing the API dependencies, run `npx tsx prisma/seed.ts` from `api` to insert four genres and sixteen books. The seed uses upserts, so rerunning it does not create duplicates.

The catalog migration refuses to proceed if users already exist, because a required password cannot be safely invented for existing accounts. Securely backfill credentials or reset those accounts before applying the migration.

## Borrowing and space bookings

Run `npx prisma migrate dev` from `api` after configuring PostgreSQL to apply the transactional-core migration. Patrons can submit `POST /borrow-requests` with a `bookId` or a `bookIds` array and `POST /bookings` with `spaceId`, `date` (`YYYY-MM-DD`), `startTime`, and `endTime` (`HH:mm`). Librarians can list requests with `GET /borrow-requests`, update request status with `PATCH /borrow-requests/:id`, and view bookings with `GET /bookings`. Request updates manage inventory transactionally; returned items receive a fine of 1 currency unit per late day.

## Patron catalog

The React/Vite client is in `client`. Start the Nest API from `api` (`npm run start:dev`), then start the client from `client`:

```sh
npm install
npm run dev
```

The client uses `VITE_API_URL` from `client/.env` to reach the API (default: `http://localhost:3000`). Its catalog supports genre filtering, debounced title/author search, title/author sorting, pagination, and individual book detail pages.

## Schema Decisions

`Book` references `Genre` through a `genreId` foreign key instead of embedding genre details in each book. A genre is shared data, so storing its name once avoids duplicate values and inconsistent spellings across books. The relation also lets the database enforce that each book points to an existing genre, while making it straightforward to update a genre name or query all books in a genre. The `User.role` enum limits roles to `PATRON` or `LIBRARIAN`, and `User.password` must store a one-way password hash, never a plaintext password.

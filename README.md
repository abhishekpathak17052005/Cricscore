# Hrushikesh Premier League (HPL)

Production-ready cricket tournament management system for a 6-team league with live scoring, scorecards, statistics, points table, awards, and role-based administration.

## Stack

- Frontend: React.js + Vite + Tailwind CSS + Shadcn-style UI
- Backend: Node.js + Express.js
- Database: SQLite via Prisma
- ORM: Prisma
- Auth: JWT + role-based access control
- Charts: Recharts
- PDF: PDFKit

## Features

- Authentication with Admin, Scorer, and Viewer roles
- Tournament, season, team, player, and match management
- Live ball-by-ball scoring
- Auto-updating scorecards and points table
- Player leaderboards and tournament awards
- PDF exports for reports and scorecards
- Responsive dashboard for desktop, tablet, and mobile

## Demo Logins

- Admin: `admin@hpl.local` / `Password@123`
- Scorer: `scorer@hpl.local` / `Password@123`
- Viewer: `viewer@hpl.local` / `Password@123`

## API Highlights

- `POST /api/auth/register-admin`
- `POST /api/auth/login`
- `GET /api/matches/:id/summary`
- `POST /api/scoring/matches/:id/ball`
- `GET /api/points/tournaments/:tournamentId`
- `GET /api/reports/tournaments/:tournamentId`
- `GET /api/reports/tournaments/:tournamentId/points`
- `GET /api/reports/tournaments/:tournamentId/statistics`

## Local Development

1. Copy `.env.example` to `.env` and update values.
2. Install dependencies in the root, backend, and frontend workspaces.
3. Run Prisma migrations or push schema.
4. Start the app with the root `dev` script.

## Scripts

- `npm run dev` - start backend and frontend concurrently
- `npm run build` - build both apps
- `npm run prisma:generate` - generate Prisma client
- `npm run prisma:seed` - seed demo data

## Docker

Run the backend locally with Prisma and SQLite; no Docker or external database is required.

## Deployment

- Backend: deploy Node.js service or run it locally with the SQLite file database.
- Frontend: deploy the Vite build to any static hosting provider or container.
- Ensure `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGIN` are set in production.

## Notes

- Run `npm run prisma:generate --workspace backend` after changing `backend/prisma/schema.prisma`.
- Run `npm run prisma:seed --workspace backend` to populate the demo league, teams, and sample users.

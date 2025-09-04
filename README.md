# Lucid Growth — Backend (NestJS)

## Quick Start (Local)
1) Copy `.env.example` to `.env` and fill values (MongoDB, IMAP, public hints).
2) Start MongoDB (see the repo root `docker-compose.yml`).
3) Install deps and run:
   ```bash
   npm install
   npm run start:dev
   ```
4) Health check: http://localhost:4000/health

## Endpoints
- `GET /health` — service status
- `GET /config` — public config hints (test address + subject)
- `POST /emails/sync` — pull recent emails via IMAP and process the ones matching subject
- `GET /emails` — list processed logs (most recent first)
- `GET /emails/:id` — get one log

## Notes
- Uses IMAP (via `imapflow`) and parses headers with `mailparser`.
- Stores raw headers + processed fields in MongoDB.
- ESP detection is heuristic using header patterns.

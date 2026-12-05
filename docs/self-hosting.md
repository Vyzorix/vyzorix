# Self-hosting the server

You can run the server and the web console yourself, from this repository, with SQLite
or Turso. This page is the short path; the full setup guide is in the repository.

> **After launch, the server repository becomes private.** Clone or fork
> `vyzorix-server` while it is public if you want to self-host from source.
> Self-hosting the server and console will remain supported, but the source will no
> longer be open.

## Requirements

- Go 1.27 or newer
- Node 22 and pnpm (to build the console)
- SQLite, or a Turso database if you want a managed one
- A reverse proxy with TLS for anything reachable from the internet

## Quick start from source

```bash
git clone https://github.com/Vyzorix/vyzorix-server.git
cd vyzorix-server/apps/api
make all      # install dependencies, build the server and the console
make run      # start the server
```

The server listens on `PORT` (default `3000`).

## Docker Compose

```bash
git clone https://github.com/Vyzorix/vyzorix-server.git
cd vyzorix-server
cp .env.example .env
docker compose up
```

The API listens on `http://localhost:3000`. The console is served at `/app`.

## Configuration

| Variable | Purpose |
|:--|:--|
| `DATABASE_URL` | SQLite path or Turso URL. |
| `JWT_SECRET` | 32+ characters. Signs sessions. |
| `SESSION_SECRET` | 32+ characters. Encrypts session cookies. |
| `SERVER_API_TOKEN` | Protects `/healthz`. |
| `API_KEY_*` | At least one bootstrap API key. |
| `ALLOWED_ORIGINS` | Your console origin. Empty means fail-closed. |
| `VYZORIX_DOCS_BASE_URL` | Base for error `docs_url` links. |

See the repository's `.env.example` and `SETUP-GUIDE.md` for the full list, including
OAuth, email and paging providers.

## First run

1. Start the server with a database and the required secrets.
2. Create the first organization and its owner (the boot seed, or the first sign-in).
3. Sign in to the console, or use the API with a bootstrap key.
4. Install the Android agent and enrol a device — see [The Android service](android.md).

## Before you expose it

- Put it behind a reverse proxy with TLS.
- Set `ALLOWED_ORIGINS` to the console origin, not `*`.
- Keep the secrets out of source control.
- Back up the database.

## A note on production

Vyzorix is a personal tool. The server is small and understandable on purpose, but it
is not a hardened multi-tenant platform for untrusted users. If you need that, use a
platform built for it.

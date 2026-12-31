# simple-todo-app

Next.js 15 (App Router) todo app with email/password accounts, backed by Postgres.

## Environment

Copy `.env.example` to `.env` and set:

- `DATABASE_URL` - Postgres connection string, e.g. `postgres://user:pass@localhost:5432/todos`
- `PORT` - HTTP port, defaults to `3000`

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

## Container image

```bash
docker build -t todo-app .
docker run -p 3000:3000 -e DATABASE_URL=postgres://user:pass@host:5432/todos todo-app
```

## Pages

- `/login` - sign in or register
- `/` - your todo list (redirects to `/login` without a session)

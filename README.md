# remotion-movie-maker

A site for managing vertical short videos made with Remotion. Built with Next.js 16 (App Router), TypeScript, and Tailwind CSS.

## Development

Requires Node.js 20.9 or later and a Postgres database.

```bash
npm install
cp .env.example .env.local # then fill in the values
npm run db:migrate
npm run dev
```

Open http://localhost:3000 to view the site.

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Create a migration after changing `lib/db` schemas |
| `npm run db:migrate` | Apply migrations to the database |

Vercel automatically deploys changes merged into `main`. Production builds apply pending database migrations first.

## Authentication

Sign-in uses Better Auth with Google OAuth only. Only the emails listed in `ALLOWED_EMAILS` can sign in.

Add these redirect URIs to the Google OAuth client:

- `http://localhost:3000/api/auth/callback/google`
- `https://remotion-movie-maker.vercel.app/api/auth/callback/google`

Sign-in does not work on Vercel preview deployments because Google requires exact redirect URIs.

# Marky's Moving

The site is a React/Vite frontend with serverless API routes in `api/`. Deploy it on Vercel to get a free `*.vercel.app` address. A custom `.com` domain is not free.

## Deploy

1. Sign in to [Vercel](https://vercel.com/) with GitHub and import `Rockstar451bb/website`.
2. Name the Vercel project `markys-moving` if that name is available. Vercel will assign its free `vercel.app` address.
3. Add the environment variables below in the Vercel project settings, then redeploy.

Vercel uses `npm run build`, serves the `dist` output, and runs files in `api/` as serverless functions. `vercel.json` sends client-side routes to `index.html`.

## Required backend setup

The source archive does not include the Supabase database schema, database contents, or credentials. The landing page needs the `/api/site` data before it can show the site. Configure a Supabase project and populate the tables used by `api/site.js` and `api/leads.js` before treating the deployment as live.

Set these variables in Vercel:

| Variable | Use |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase URL used by the browser |
| `VITE_SUPABASE_ANON_KEY` | Public Supabase anon key used by the browser |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase URL used by API functions |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase service-role key |

Never put the service-role key in a `VITE_` variable. Optional Google sign-in also needs `VITE_GOOGLE_CLIENT_ID` and `VITE_GOOGLE_AUTH_PROXY`; those values must match the configured Google OAuth and callback service.

Copy `.env.example` to `.env.local` for local development. Do not commit real credentials.

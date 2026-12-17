# Apex Running

App para registrar entrenos de running y sumar puntos de temporada.

Stack: Next.js 16 · Supabase (Postgres + Auth con código por correo) · Vercel.

## Setup local

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor**, pega y ejecuta `supabase/migrations/0001_runs.sql` (crea la tabla `runs` con Row Level Security).
3. En **Authentication → URL Configuration**:
   - Site URL: `http://localhost:3000` (en producción, tu dominio).
   - Redirect URLs: agrega `http://localhost:3000/auth/callback` y `https://TU-DOMINIO/auth/callback`.
4. Copia `.env.example` a `.env.local` y llena los valores de **Project Settings → API** (URL y publishable key).
5. En **Authentication → Emails → Magic Link** pega `supabase/templates/magic-link.html` (para que el correo traiga el código).
6. `npm install` y `npm run dev`. Abre http://localhost:3000 y entra con el código que llega a tu correo.

## Deploy

Ver [DEPLOY.md](DEPLOY.md).

## Estructura

- `proxy.ts`: refresca la sesión y manda a `/login` si no hay usuario.
- `app/api/runs`: API de entrenos (requiere sesión; RLS limita cada usuario a sus datos).
- `app/login`, `app/auth/*`: login con código por correo, callback del link y cerrar sesión.
- `src/data/runs.repo.ts`: acceso a la tabla `runs`.
- `src/domain/run.ts`: tipos, ritmo y fórmula de puntos (DP).

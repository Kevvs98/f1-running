# Deploy de Apex Running

Tiempo estimado: 30–45 min la primera vez.

## 0. Antes de empezar

- [ ] Mergear la rama de trabajo a `main` (Vercel publica producción desde `main`).
- [ ] `npm run check` pasa en local (typecheck + lint + build).

## 1. Supabase (proyecto de producción)

1. Crea el proyecto en supabase.com. Región: la más cercana a tus usuarios (para México: `us-east-1` o `us-west-1`).
2. **SQL Editor** → ejecuta `supabase/migrations/0001_runs.sql`.
3. **Authentication → Emails → Magic Link**: pega `supabase/templates/magic-link.html`
   y pon de asunto `Tu código de Apex Running: {{ .Token }}`.
   *Sin este paso el correo no trae el código y el login no funciona en la app instalada en iPhone.*
4. **Authentication → URL Configuration**:
   - Site URL: `https://TU-DOMINIO`
   - Redirect URLs:
     - `https://TU-DOMINIO/auth/callback`
     - `https://*-TU-EQUIPO.vercel.app/auth/callback` (deploys de preview)
     - `http://localhost:3000/auth/callback`
5. **Authentication → SMTP** (obligatorio antes de invitar gente): el correo integrado de Supabase
   solo manda unos pocos correos por hora. Conecta un proveedor (Resend, Postmark, SES) con un
   remitente de tu dominio, p. ej. `hola@TU-DOMINIO`.

## 2. Vercel

1. vercel.com → **Add New → Project** → importa el repo de GitHub. El framework se detecta solo (Next.js).
2. **Environment Variables** (Production y Preview):
   - `NEXT_PUBLIC_SUPABASE_URL` → Supabase → Project Settings → API → Project URL
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → misma pantalla, publishable key (`sb_publishable_…`)
3. **Deploy**.
   Las variables `NEXT_PUBLIC_*` se graban en el código al compilar: si las cambias después,
   haz **Redeploy** para que tomen efecto.
4. **Settings → Domains** → agrega tu dominio y configura el DNS que indica Vercel.
5. Regresa a Supabase y confirma que Site URL usa el dominio final.

## 3. Prueba de humo en producción

- [ ] Abrir el dominio sin sesión → redirige a `/login`.
- [ ] Pedir código → llega el correo con código y link (revisa spam).
- [ ] Entrar con el código → ves el dashboard vacío.
- [ ] Registrar un entreno → aparece y suma DP. Recargar → sigue ahí.
- [ ] Entrar con otro correo en ventana privada → no ve los entrenos del primero.
- [ ] iPhone: Safari → Compartir → "Agregar a inicio" → abrir la app → entrar con el código.
- [ ] Android: Chrome → menú → "Instalar app" → abrir → entrar.
- [ ] Salir → vuelve a `/login`.

## Notas

- La publishable key es pública por diseño; la seguridad la da Row Level Security en la tabla `runs`.
  Nunca pongas la `service_role`/secret key en variables `NEXT_PUBLIC_*`.
- Cambios de esquema: agrega un archivo nuevo `supabase/migrations/000N_….sql` y ejecútalo en el SQL Editor.

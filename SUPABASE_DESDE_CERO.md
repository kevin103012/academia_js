# Supabase desde cero para Junior's Sparks

Este proyecto incluye dos migraciones que deben ejecutarse en orden en **tu propio proyecto de Supabase**. No uses la URL ni la base de datos de otro integrante.

## 1. Configurar el proyecto

En Supabase abre `Project Settings > API` y copia:

- `Project URL`
- `Publishable key` (la clave pública que empieza por `sb_publishable_`)

Copia `.env.example` como `.env` en la raíz del proyecto y completa:

```env
VITE_API_URL=
VITE_SUPABASE_URL=https://TU_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_TU_CLAVE
VITE_SUPABASE_MANAGED_AUTH=false
```

No publiques `.env` ni compartas la clave secreta `service_role`.

## 2. Ejecutar las migraciones

En el dashboard de Supabase entra a **SQL Editor**, crea una consulta nueva y ejecuta el contenido completo de estos archivos, en este orden:

1. `supabase/migrations/00000000000000_campus_base_schema.sql`
2. `supabase/migrations/20261127090106_managed_campus_access.sql`

La primera migración crea el esquema base desde una base vacía. La segunda agrega el esquema privado, RLS, políticas, funciones y permisos gestionados.

Si la primera consulta se ejecuta correctamente, debe terminar con `Success`. Luego ejecuta la segunda como una consulta separada. No ejecutes la segunda antes de la primera.

## 3. Crear el primer administrador

La aplicación usa Supabase Auth cuando `VITE_SUPABASE_MANAGED_AUTH=true`. Para comenzar las pruebas puedes crear un usuario desde `Authentication > Users > Add user` y después asociarlo a un registro administrador en `public.profiles` usando el SQL Editor:

```sql
insert into public.profiles (
  id, auth_user_id, email, full_name, initials, role, role_label,
  academic_block, institution, is_profile_public
)
select
  'admin-' || u.id::text,
  u.id,
  coalesce(u.email, 'admin@example.com'),
  'Administrador',
  'AD',
  'admin',
  'Administrador',
  'Coordinación',
  'Junior''s Sparks',
  true
from auth.users u
where u.email = 'TU_CORREO_DE_ADMIN';
```

Si ya existe un perfil para ese usuario, no repitas el `insert`; actualiza ese perfil para que tenga `role = 'admin'` y el `auth_user_id` correcto.

Después cambia el `.env` a:

```env
VITE_SUPABASE_MANAGED_AUTH=true
```

Reinicia Vite después de modificar `.env`:

```bash
npm install
npm run dev
```

## 4. Invitaciones por correo

La función `campus-approve` está incluida en `supabase/functions/campus-approve/index.ts`. Es opcional para las primeras pruebas. Despliega la Edge Function solamente si vas a aprobar solicitudes y enviar invitaciones por correo; necesitarás configurar los secretos correspondientes en Supabase.

## Alcance de esta entrega

El ZIP contiene el frontend, las dos migraciones y `.env.example`. No contiene `node_modules`, `dist`, `.git` ni archivos `.env` privados. La base remota no se modifica automáticamente: queda lista para que la apliques en tu proyecto de desarrollo.

# FICCT-JOBS

Bolsa de trabajo y pasantías de la Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones de la UAGRM. El proyecto conecta a estudiantes con empresas y permite a Dirección y Secretaría revisar CV y postulaciones, moderar vacantes y consultar reportes de empleabilidad.

## Desarrollo local

Requiere PHP 8.2 o superior, Composer, Node.js compatible con Vite y PostgreSQL.

```powershell
composer install
npm ci
Copy-Item .env.example .env
php artisan key:generate
```

Crea una base de datos PostgreSQL local vacía. En `.env` configura `DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` y `DB_PASSWORD`. Desde PowerShell importa el esquema en esa base vacía. El script contiene `DROP TABLE`, así que debe ejecutarse únicamente en una base nueva de desarrollo.

```powershell
psql -h 127.0.0.1 -U TU_USUARIO -d TU_BASE_LOCAL -v ON_ERROR_STOP=1 -f database/ficct_jobs_postgresql.sql
php artisan storage:link
npm run build
php artisan serve
```

Abre `http://127.0.0.1:8000`. Para actualizar el frontend automáticamente durante el desarrollo, ejecuta `npm run dev` en otra terminal. Las integraciones con Google y Stripe requieren configuración en el `.env` local.

## Modelo de datos e historial

- `database/ficct_jobs_postgresql.sql` contiene el esquema PostgreSQL y datos básicos de catálogo.
- `database/` incluye los diagramas editables del modelo y de clases.
- Las etiquetas `respaldo-v*` identifican versiones recuperadas de los archivos RAR del proyecto. Su fecha de autor corresponde a la fecha registrada del respaldo.

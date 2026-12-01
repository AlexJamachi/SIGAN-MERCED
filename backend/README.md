# Backend — SIGAN-MERCED (NestJS + TypeORM + PostgreSQL 16)

API RESTful modular en **NestJS (TypeScript)** + **TypeORM** + **PostgreSQL 16** para la **Unidad Educativa "La Merced B"** (`RUE: 80730166`, Turno Tarde, Secundaria Humanística).

## Módulos Implementados (`src/modules/`)

1. **`institucion`**: Datos de la U.E. La Merced B (incluyendo dirección exacta y coordenadas GPS), autoridad dinámica (`Lic. Nelson Boris Monzón`), CRUD paginado con eliminación lógica de las 14 asignaturas Ley 070 y cierres trimestrales (`T1, T2, T3`).
2. **`estudiantes`**: Padrón RUDE en los 18 paralelos (`1A..6C`) con paginación, importación masiva y eliminación lógica (`@DeleteDateColumn`) + restauración.
3. **`docentes`**: Plantel docente con baja lógica y asignación validada de 1 a máximo 2 asesores por paralelo.
4. **`notas`**: Cuaderno pedagógico (`35/35/20/10` con `CHECK constraints`), bloqueo si el trimestre está cerrado, verificación de carga horaria y apreciaciones cualitativas.
5. **`reportes`**: Métricas, Cuadro de Honor, alertas tempranas (`40–50 pts`), sábana transversal de asesoría y `GET /api/v1/estudiante/mi-boletin` (Anti-IDOR exclusivo por JWT).
6. **`auth`**: Registro con evaluación de fortaleza (`Débil/Intermedio/Fuerte`) y hash `bcryptjs`, CAPTCHA, bloqueo temporal al 3er intento fallido, recuperación vía OTP y JWT.
7. **`auditoria`**: Log de accesos (`INGRESO`, `SALIDA`, `INTENTO_FALLIDO`, `BLOQUEO_TEMPORAL` con IP, navegador y fecha/hora) y bitácora de cambios en `JSONB`.
8. **`agente-ia`**: Endpoint `POST /api/v1/agente-ia/consultar` con diagnóstico pedagógico respetando roles y Anti-IDOR.

## Arranque Rápido Full-Stack

### Opción 1: Docker Compose (PostgreSQL 16 + NestJS + Frontend Nginx)
```bash
cd backend
cp .env.example .env
docker compose up -d --build
```
- Frontend: `http://localhost:8080`
- Backend API: `http://localhost:3000/api/v1`
- Swagger OpenAPI 3.0: `http://localhost:3000/api/docs`

### Opción 2: Desarrollo Local (PostgreSQL 16 local + NestJS + Vite)
1. Crear la base de datos `sigan_merced_db` y el usuario `sigan_admin` (clave `sigan_secret_2026`) en PostgreSQL, o ajustar `backend/.env`.
2. Iniciar el backend (ejecuta automáticamente el *seed* inicial si la BD está vacía):
   ```bash
   cd backend
   npm install
   npm run start:dev
   ```
3. Iniciar el frontend en otra terminal:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
4. Pruebas unitarias del backend:
   ```bash
   cd backend
   npm test
   ```

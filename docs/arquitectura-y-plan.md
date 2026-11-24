# Arquitectura y Plan de Implementación — SIGAN-MERCED

Especificación técnica completa del backend (**NestJS + PostgreSQL 16 + TypeORM**) y adaptación del frontend (**React 18 + Vite**) para la **Unidad Educativa "La Merced B"** (RUE: `80730166`, Turno Tarde, Secundaria Humanística).

---

## 1. Módulos Autocontenidos de NestJS (`backend/src/modules/`)

1. **`institucion` (`InstitucionModule`)**
   * **Propósito:** Configuración única de la U.E. La Merced B (`RUE: 80730166`, Turno Tarde), gestión escolar activa, cambio dinámico de la autoridad/director en ejercicio (ej. Lic. Nelson Boris Monzón) y malla de las 14 asignaturas humanísticas de secundaria.
   * **Entidades:** `Institucion`, `GestionAcademica`, `AreaCurricular`, `Materia`.
   * **Endpoints base:** `GET/PUT /api/v1/institucion`, `GET/POST/PUT /api/v1/materias`, `GET/POST /api/v1/gestiones`.

2. **`estudiantes` (`EstudiantesModule`)**
   * **Propósito:** Padrón estudiantil con código único **RUDE** y asignación a los **18 cursos/paralelos** (1° a 6° de Secundaria, paralelos `A`, `B`, `C`). Sin gestión de pagos ni matrículas económicas.
   * **Entidades:** `Estudiante`, `CursoParalelo`, `InscripcionCurso`.
   * **Endpoints base:** `GET/POST/PUT /api/v1/estudiantes`, `GET /api/v1/cursos`, `GET /api/v1/cursos/:id/alumnos`.

3. **`docentes` (`DocentesModule`)**
   * **Propósito:** Gestión del plantel docente, asignación de materias por paralelo, carga horaria y administración flexible de **1 o hasta 2 asesores por paralelo**.
   * **Entidades:** `Docente`, `AsignacionMateria`, `AsesoriaCurso`.
   * **Endpoints base:** `GET/POST/PUT /api/v1/docentes`, `POST /api/v1/asignaciones`, `GET/POST/DELETE /api/v1/asesorias`.

4. **`notas` (`NotasModule`)**
   * **Propósito:** Cuaderno pedagógico digital y registro matricial de calificaciones trimestrales (`T1`, `T2`, `T3`).
   * **Entidades:** `PeriodoTrimestre`, `CalificacionTrimestral`, `CierreTrimestre`.
   * **Reglas críticas:**
     * DTOs con `class-validator`: `saber` (`0..35`), `hacer` (`0..35`), `serDecidir` (`0..20`), `autoevaluacion` (`0..10`).
     * `CHECK constraints` equivalentes a nivel de motor PostgreSQL 16.
     * Cálculo de nota final (`0..100`) y estado (`APROBADO >= 51`, `REPROBADO < 51`).
     * Bloqueo de escritura si `CierreTrimestre.cerrado === true` (solo `DIRECTOR` puede cerrar/reabrir).
   * **Endpoints base:** `GET/POST /api/v1/notas/matriz`, `PUT /api/v1/notas/:id`, `POST /api/v1/notas/cerrar`.

5. **`reportes` (`ReportesModule`)**
   * **Propósito:** Centralizador por curso, cálculo de promedios anuales, alertas tempranas de riesgo (`40..50` pts), Cuadro de Honor (usando Window Functions `DENSE_RANK() OVER (PARTITION BY curso_id ORDER BY promedio DESC)`), Libreta Escolar Oficial y **Portal Estudiantil**.
   * **Entidades / Vistas:** `PromedioConsolidado`, `BoletinTrimestral`.
   * **Endpoints base:**
     * `GET /api/v1/boletines/:rude` (`DIRECTOR`, `SECRETARIA`, `ASESOR` del curso correspondiente).
     * `GET /api/v1/reportes/cuadro-honor` (`DIRECTOR`, `SECRETARIA`, `ASESOR`).
     * `GET /api/v1/reportes/riesgo-academico` (`DIRECTOR`, `ASESOR`).
     * `GET /api/v1/estudiante/mi-boletin` (`ESTUDIANTE` — **solo lectura de trimestres cerrados, ID tomado exclusivamente del JWT**).

6. **`auth` y `auditoria` (`AuthModule`, `AuditoriaModule`)**
   * **Propósito:** Autenticación JWT + Bcrypt, control de acceso con `JwtAuthGuard` y `RolesGuard`, decoradores `@Roles(...)` y `@CurrentUser()`, e interceptor global para registrar cada creación/modificación de calificaciones en `BitacoraAuditoria` (usuario, rol, fecha, IP tipo `INET`, valor anterior y valor nuevo en `JSONB`).
   * **Entidades:** `Usuario`, `BitacoraAuditoria`.
   * **Endpoints base:** `POST /api/v1/auth/login`, `POST /api/v1/auth/login-estudiante` (RUDE + fecha de nacimiento), `POST /api/v1/auth/refresh`, `GET /api/v1/auditoria/logs`.

7. **`database` (`DatabaseModule`)**
   * **Propósito:** Configuración de TypeORM sobre **PostgreSQL 16**, migraciones atómicas transaccionales, seed inicial con los datos reales de la U.E. La Merced B (RUE `80730166`, 18 cursos `1A..6C`, 14 materias humanísticas de la Ley 070 y usuario Director inicial), índices compuestos `(estudiante_id, materia_id, trimestre_id)` y triggers de auditoría.

---

## 2. Malla Curricular Humanística de Secundaria (Ley 070 — 14 Asignaturas Base)

Para el *seed* inicial de la U.E. La Merced B:
1. Comunicación y Lenguajes (Lengua Castellana y Originaria)
2. Lengua Extranjera (Inglés)
3. Ciencias Sociales
4. Educación Física y Deportes
5. Educación Musical
6. Artes Plásticas y Visuales
7. Matemática
8. Técnica Tecnológica General
9. Ciencias Naturales: Biología - Geografía
10. Ciencias Naturales: Física
11. Ciencias Naturales: Química
12. Cosmovisiones, Filosofía y Psicología
13. Valores, Espiritualidad y Religiones
14. Orientación / Taller de Apoyo Humanístico *(o ajustar según plan exacto de 1°–6° de la unidad educativa)*

---

## 3. Hoja de Ruta Recomendada en la Otra PC

### Fase 1: Infraestructura y Esqueleto Backend
1. Levantar PostgreSQL 16 con `cd backend && docker compose up -d`.
2. Inicializar NestJS dentro de `backend/` con `@nestjs/cli` (TypeScript, Node.js 24 LTS).
3. Instalar dependencias: `@nestjs/typeorm typeorm pg @nestjs/config @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt class-validator class-transformer @nestjs/swagger`.
4. Configurar `ValidationPipe` global, Swagger en `/api/docs`, CORS y conexión a PostgreSQL 16.

### Fase 2: Modelo de Datos y Seguridad
1. Crear entidades TypeORM en 3FN con `CHECK constraints` de notas (`35/35/20/10`) e índice único `(estudiante_id, materia_id, trimestre_id)`.
2. Crear migración inicial y script *seed* de la U.E. La Merced B (`80730166`, 18 paralelos `A/B/C`, 14 materias, director inicial Lic. Nelson Boris Monzón).
3. Implementar `AuthModule` con login institucional (CI/correo + clave) y login estudiantil (RUDE + fecha de nacimiento), `JwtAuthGuard`, `RolesGuard` y `@CurrentUser()`.

### Fase 3: Módulos de Negocio y Auditoría
1. Implementar `InstitucionModule`, `EstudiantesModule` y `DocentesModule` (incluyendo validación de máximo 2 asesores por paralelo).
2. Implementar `NotasModule` (cuaderno pedagógico, bloqueo por cierre trimestral e interceptor de `BitacoraAuditoria`).
3. Implementar `ReportesModule` (centralizador, alertas de riesgo `40–50`, Cuadro de Honor con Window Functions y `GET /api/v1/estudiante/mi-boletin` anti-IDOR).

### Fase 4: Adaptación del Frontend (`frontend/`)
1. Renombrar `SIGEN-EDU` a `SIGAN-MERCED` y actualizar paleta/títulos a U.E. La Merced B (`RUE: 80730166`, Turno Tarde).
2. Eliminar referencias a Primaria y a cobro de matrículas; dejar solo 1° a 6° de Secundaria con paralelos A, B y C.
3. Reemplazar `storageService.js` (`localStorage`) por un cliente HTTP (`axios` o `fetch` con interceptor JWT) conectado a `http://localhost:3000/api/v1`.
4. Agregar pantallas de Login por rol, vista de **Asesor de Curso** (todas las materias de su paralelo) y **Portal Estudiantil** (mi boletín).

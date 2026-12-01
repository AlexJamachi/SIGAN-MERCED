# SIGAN-MERCED — Contexto del Proyecto para Antigravity

Este archivo es leído automáticamente por Antigravity al abrir el workspace. Contiene todas las decisiones de arquitectura, reglas de negocio y estado actual acordados previamente. **Respeta estrictamente estas especificaciones salvo que el usuario pida modificarlas.**

---

## 1. Identidad y Contexto Académico

* **Nombre del Proyecto:** **SIGAN-MERCED** (*Sistema Integral de Gestión Académica y Notas*)
* **Materia:** Desarrollo Web Backend — Universidad Mayor de San Andrés (UMSA), Carrera de Informática
* **Docente:** Lic. Jhonny Roberto Felipez Andrade
* **Autor / Estudiante:** Alex Arturo Jamachi Condori
* **Tipo de Proyecto:** Sistema **single-tenant** (para una única unidad educativa real; **NO** multi-colegio).

---

## 2. Datos Reales de la Institución Objetivo

* **Unidad Educativa:** Unidad Educativa **"La Merced B"**
* **Código RUE / SIE:** `80730166` (Código SIE Edificio Escolar: `80730052`)
* **Ubicación Exacta:** **Calle 4, entre Av. Periférica y Av. Costanera, Zona Villa La Merced**, Macrodistrito Periférica, Dirección Distrital La Paz - 3, La Paz - Bolivia (`-16.46632, -68.11900` / `16° 27' 59" S, 68° 07' 08" O`).
* **Turno:** Turno Tarde
* **Nivel y Modalidad:** Secundaria Comunitaria Productiva — **Humanístico regular** (**NO** cuenta con Bachillerato Técnico Humanístico / BTH; maneja las 14 asignaturas humanísticas regulares de la Ley 070).
* **Cursos y Paralelos:** **1° a 6° de Secundaria**, paralelos **A, B y C** por cada grado (**18 paralelos** en total: `1A`..`6C`).
* **Sin Cobro de Matrículas:** Al ser un colegio fiscal del Estado, **NO** se gestiona cobro ni aranceles de matrículas. Solo se administra el padrón estudiantil (código **RUDE**) y la distribución en cursos/paralelos.
* **Dirección:** Director actual **Lic. Nelson Boris Monzón**. El nombre de la autoridad debe ser **dinámico/parametrizable en la base de datos** (no hardcodeado), ya que la permanencia de los directores varía entre gestiones.
* **Asesores de Curso (Tutores):** Cada paralelo cuenta con **1 o hasta 2 docentes asesores** (cantidad variable según curso y gestión).

---

## 3. Reglas de Negocio Académicas (Ministerio de Educación de Bolivia)

* **Régimen:** Trimestral (**T1, T2, T3**) por gestión anual.
* **Escala de Evaluación (100 puntos) con validación estricta en DTOs y `CHECK constraints` en PostgreSQL:**
  * **Saber:** `0` a `35` pts (exámenes y teoría)
  * **Hacer:** `0` a `35` pts (prácticas, laboratorios y trabajos)
  * **Ser-Decidir:** `0` a `20` pts (valores sociocomunitarios y puntualidad)
  * **Autoevaluación:** `0` a `10` pts
* **Condición Académica:**
  * **Aprobado:** `>= 51` pts
  * **Riesgo Académico (alerta temprana):** `40` a `50` pts
  * **Reprobado:** `< 51` pts
* **Cierre Trimestral:** Cuando Dirección cierra un trimestre (`CierreTrimestre`), se bloquea la edición docente y las notas pasan a estado visible/publicado para el portal de estudiantes.

---

## 4. Stack Tecnológico Obligatorio

* **Runtime:** **Node.js 24 LTS** (NO bajar a Node 20 LTS).
* **Framework Backend:** **NestJS** con **TypeScript** y módulos autocontenidos (`@Module`, `@Controller`, `@Injectable`, `Guards`, `Pipes`, `Interceptors`). **NO** usar Express plano.
* **Base de Datos:** **PostgreSQL 16** (elegida por madurez en producción, MVCC sin deadlocks de gap-locking, `CHECK constraints` estrictas, DDL transaccional, `JSONB` con índices GIN, Window Functions para Cuadro de Honor y triggers PL/pgSQL). **NO** cambiar a MySQL ni a PG 18 sin autorización.
* **ORM:** **TypeORM** con entidades tipadas y migraciones atómicas.
* **Validación:** `class-validator` + `class-transformer` mediante `ValidationPipe` global.
* **Seguridad:** JWT + Bcrypt + NestJS Guards (`JwtAuthGuard`, `RolesGuard`).
* **Documentación API:** Swagger / OpenAPI 3.0 (`@nestjs/swagger`).
* **Contenedores:** Docker & Docker Compose (`postgres:16-alpine`).
* **Frontend:** React 18 + Vite (estética *Cyber-Neobrutal Wine Edition* en `frontend/`).

---

## 5. Control de Acceso (RBAC — 5 Roles) y Seguridad Anti-IDOR

1. **`DIRECTOR`:** Cierre/reapertura de trimestres, cambio dinámico de datos de dirección/gestión, métricas globales, cuadro de honor y consulta de auditoría.
2. **`SECRETARIA`:** Gestión del padrón estudiantil (RUDE), asignación a cursos/paralelos (A, B, C) y emisión de libretas/centralizadores.
3. **`DOCENTE`:** Asentamiento y edición de notas en el cuaderno pedagógico **únicamente** de las materias y paralelos asignados a su carga horaria.
4. **`ASESOR`:** Rol para docentes tutores (1 a 2 por paralelo). Además de sus materias como docente, tiene permiso de **lectura transversal sobre TODAS las asignaturas** de los estudiantes del curso que asesora.
5. **`ESTUDIANTE`:** Autenticación mediante código **RUDE** + **Fecha de Nacimiento** (o CI). Consulta individual exclusiva mediante `GET /api/v1/estudiante/mi-boletin`.
   * **Regla Anti-IDOR obligatoria:** El endpoint estudiantil **NUNCA** debe recibir `:estudianteId` por URL o body; el `estudianteId` debe extraerse **exclusivamente** del payload del token JWT firmado (`@CurrentUser()`), y solo debe devolver notas de trimestres `CERRADOS` / `PUBLICADOS`.

---

## 6. Estructura del Workspace y Estado Actual

* `backend/` — Listo para inicializar el proyecto NestJS (`docker-compose.yml` con PostgreSQL 16 y `.env.example` ya configurados). **Pendiente:** ejecutar `nest new` e implementar los 7 módulos.
* `frontend/` — Prototipo funcional en React 18 + Vite (originalmente `SIGEN-EDU` con `localStorage`, Primaria y Secundaria). **Pendiente:** refactorizar a `SIGAN-MERCED` (solo Secundaria 1°–6° A/B/C de la U.E. La Merced B, sin Primaria ni matrículas, añadir vistas de Asesor y Portal Estudiantil) y conectar a la API NestJS.
* `docs/informe_gestor_notas.tex` — Informe técnico oficial en LaTeX. **Restricciones del informe:** mantener estrictamente en **2 páginas (2/2)**, tamaño carta (`letterpaper`), márgenes Normal de Word (`top=2.5cm, bottom=2.5cm, left=3cm, right=3cm`), interlineado `1.25` (`\setstretch{1.25}`) y cabecera oficial UMSA con inicial `J`.
* `docs/arquitectura-y-plan.md` — Especificación detallada de los 7 módulos NestJS, esquema relacional PostgreSQL 16, endpoints REST y roadmap de implementación. Consúltalo antes de empezar a codificar.

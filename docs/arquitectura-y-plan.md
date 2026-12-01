# Arquitectura y Plan de Implementación Completo — SIGAN-MERCED

Especificación integral de **SIGAN-MERCED** (*Sistema Integral de Gestión Académica y Notas*) para la **Unidad Educativa "La Merced B"** (`RUE/SIE: 80730166`, Código Edificio Escolar: `80730052`, Turno Tarde, Secundaria Humanística Regular — 18 paralelos `1A..6C` y 14 asignaturas Ley 070), ubicada en **Calle 4, entre Av. Periférica y Av. Costanera, Zona Villa La Merced** (Macrodistrito Periférica, Dirección Distrital La Paz - 3; coordenadas GPS `-16.46632, -68.11900`).

---

## 1. Objetivo Definido del Sistema

Desarrollar una aplicación web integral y adaptable a dispositivos móviles para administrar el padrón estudiantil RUDE, el cuaderno pedagógico trimestral (`T1, T2, T3`), el seguimiento transversal de asesores de curso, la generación de reportes PDF, gráficos estadísticos y asistencia mediante un agente inteligente en la **Unidad Educativa "La Merced B"**.

---

## 2. Cumplimiento de Requerimientos Técnicos y de Seguridad

1. **Stack Oficial:**
   - **Frontend:** **React (26) + Vite** con diseño responsivo móvil/escritorio (*Cyber-Neobrutal Wine Edition*) y escudo institucional oficial (`/logo-merced.jpg`).
   - **Backend & Persistencia:** **NestJS** (Node.js 24 LTS) + **TypeORM** + **PostgreSQL 16**.
2. **Menú y Adaptabilidad Móvil:**
   - Barra de navegación dinámica según rol RBAC con menú desplegable táctil para smartphones y tablets.
3. **CRUDs con Eliminación Lógica (`Soft Delete`):**
   - Entidades TypeORM con `@DeleteDateColumn()` (`deleted_at`) e interfaz con filtro de **Activos / Bajas Lógicas** y botón de **Restauración** tanto en Padrón Estudiantil RUDE como en Plantel Docente y Usuarios.
4. **Validaciones en Campos de Entrada:**
   - Validación en tiempo real en formularios React (formato RUDE `80730166*`, CI, nombres alfabéticos, teléfonos bolivianos, correos y cotas de notas `35/35/20/10`) + `ValidationPipe` (`class-validator`) en NestJS + `CHECK constraints` en PostgreSQL 16.
5. **Reportes en PDF y Gráficos Estadísticos:**
   - Descarga directa de archivos `.pdf` reales con `jsPDF` + `jspdf-autotable` (Libreta Escolar Oficial con escudo del colegio y Reporte Centralizador Estadístico).
   - Gráficos estadísticos interactivos en SVG: gráfico de barras de promedios por grado (`1° a 6° de Secundaria`), gráfico de anillo proporcional de condición escolar (`Aprobados`, `Riesgo 40–50`, `Reprobados`) y evolución trimestral (`T1 -> T2 -> T3`).
6. **Seguridad Avanzada de Autenticación y Sesiones:**
   - **Fortaleza y Encriptación de Contraseñas:** Evaluación en tiempo real como **Débil**, **Intermedio** o **Fuerte** al registrar usuarios y almacenamiento encriptado con **Bcrypt** (`10 salt rounds`).
   - **CAPTCHA Visual:** Verificación obligatoria en `<canvas>` antes de procesar el inicio de sesión.
   - **Bloqueo al 3er Intento Fallido:** Al fallar 3 veces consecutivas, la cuenta/aplicación se bloquea temporalmente (`locked_until`) mostrando cuenta regresiva antes de permitir un nuevo intento.
   - **Recuperación de Contraseña Olvidada:** Flujo de solicitud por correo/CI que emite un **código OTP temporal de 6 dígitos** (expiración 15 minutos) al correo institucional, valida el OTP y regenera el hash Bcrypt.
   - **Log de Acceso (`LogAcceso`):** Registro automático de cada **ingreso y salida** con `usuario`, `ip`, `evento` (`INGRESO` / `SALIDA` / `INTENTO_FALLIDO` / `BLOQUEO_TEMPORAL`), `browser` (`User-Agent`) y `fechaHora`.
7. **Agente Inteligente (`MERCED-IA`):**
   - Asistente conversacional pedagógico integrado que analiza en vivo las calificaciones, detecta estudiantes en alerta temprana (`40–50 pts`), diagnostica cualquiera de los 18 paralelos y calcula proyecciones de aprobación respetando el aislamiento Anti-IDOR.
8. **Documentación API, Contenedores, Kubernetes y Despliegue:**
   - **API Docs:** **Swagger / Scalar** expuesto en `/api/docs`.
   - **Docker:** `frontend/Dockerfile`, `backend/Dockerfile` y `backend/docker-compose.yml`.
   - **Kubernetes:** Manifiestos declarativos en `k8s/sigan-merced-k8s.yaml` (`Namespace`, `Secret`, `Deployment`, `Service` e `Ingress`).
   - **GitHub y Hosting Gratuito:** Repositorio público en GitHub + despliegue en sitio gratuito (Vercel / Render + Neon PostgreSQL) para envío al Inbox de Telegram.

---

## 3. Módulos Autocontenidos de NestJS (`backend/src/modules/`)

1. **`institucion` (`InstitucionModule`):** Configuración de la U.E. La Merced B (`RUE: 80730166`, Turno Tarde), autoridad dinámica (`Lic. Nelson Boris Monzón`), cierres trimestrales y las 14 asignaturas humanísticas Ley 070.
2. **`estudiantes` (`EstudiantesModule`):** CRUD del padrón RUDE en los 18 paralelos (`1A..6C`) con **eliminación lógica** (`@DeleteDateColumn`) y restauración.
3. **`docentes` (`DocentesModule`):** CRUD docente con baja lógica, carga horaria y asignación de **1 o hasta 2 asesores por paralelo**.
4. **`notas` (`NotasModule`):** Cuaderno pedagógico (`35/35/20/10`), bloqueo por cierre trimestral e interceptor de auditoría.
5. **`reportes` (`ReportesModule`):** Centralizador estadístico, Cuadro de Honor (`DENSE_RANK`), alertas tempranas (`40..50`), generación de PDF y endpoint estudiantil `GET /api/v1/estudiante/mi-boletin` (Anti-IDOR).
6. **`auth` y `seguridad` (`AuthModule`, `SeguridadModule`):** Registro con medidor de contraseña + Bcrypt, validación CAPTCHA, control de 3 intentos con bloqueo temporal, recuperación por OTP, `LogAcceso` (`ingreso`/`salida`, IP, browser, fecha/hora) y `BitacoraAuditoria`.
7. **`agente-ia` (`AgenteIaModule`) y `database` (`DatabaseModule`):** Servicio del agente inteligente `MERCED-IA` y persistencia TypeORM sobre PostgreSQL 16.

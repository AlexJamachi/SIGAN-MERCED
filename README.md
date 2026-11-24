# SIGAN-MERCED — Sistema Integral de Gestión Académica y Notas

**Unidad Educativa "La Merced B"** — Nivel Secundario Humanístico (Turno Tarde)  
**Código RUE:** `80730166` • **Paralelos:** 1° a 6° de Secundaria (`A`, `B`, `C`)  
**Materia:** Desarrollo Web Backend (UMSA) — Docente: Lic. Jhonny Roberto Felipez Andrade  
**Autor:** Alex Arturo Jamachi Condori

---

## Cómo llevar y abrir este proyecto en Antigravity en otra PC

### 1. Requisitos en la PC destino
* **Node.js 24 LTS** (`node -v`)
* **Docker Desktop** (para levantar PostgreSQL 16 con un solo comando) o PostgreSQL 16 instalado localmente
* **Git** y **Google Antigravity IDE**

### 2. Abrir como Workspace en Antigravity
1. Descomprime `sigan-merced-antigravity.zip` (o clona el repositorio) en la carpeta de proyectos de tu otra PC.
2. En **Antigravity**, abre la carpeta raíz **`sigan-merced`** como tu workspace activo.
3. Antigravity detectará y cargará automáticamente el archivo **`AGENTS.md`**, recuperando todo el contexto del colegio, los 5 roles (Director, Secretaría, Docente, Asesor, Estudiante), el stack (NestJS + PostgreSQL 16 + TypeORM) y las reglas de negocio sin que tengas que volver a explicarlo.

### 3. Ejecutar el prototipo Frontend actual
```bash
cd frontend
npm install
npm run dev
```
Se abrirá en `http://localhost:5173`.

### 4. Comenzar el Backend NestJS
Revisa [`backend/README.md`](backend/README.md) y [`docs/arquitectura-y-plan.md`](docs/arquitectura-y-plan.md), o pídele directamente al agente en Antigravity:
> *"Continúa el proyecto SIGAN-MERCED implementando la Fase 1 y Fase 2 del backend en `backend/` según `docs/arquitectura-y-plan.md`."*

---

## Estructura del Proyecto

```text
sigan-merced/
├── AGENTS.md                     # Reglas y memoria del proyecto para Antigravity
├── README.md                     # Esta guía de traslado y arranque
├── .gitignore                    # Exclusiones limpias de Git
├── docs/
│   ├── informe_gestor_notas.tex  # Informe oficial en LaTeX (2 páginas, UMSA)
│   └── arquitectura-y-plan.md    # Diseño de módulos, entidades, endpoints y roadmap
├── backend/
│   ├── docker-compose.yml        # PostgreSQL 16 listo para levantar
│   ├── .env.example              # Variables de entorno preconfiguradas
│   └── README.md                 # Guía de inicialización de NestJS
└── frontend/                     # Prototipo React 18 + Vite (listo para npm install)
```

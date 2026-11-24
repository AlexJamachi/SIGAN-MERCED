# Backend — SIGAN-MERCED (NestJS + PostgreSQL 16)

Esta carpeta está preparada para inicializar el proyecto **NestJS** con **Node.js 24 LTS** y **PostgreSQL 16**.

## Arranque rápido en la nueva PC

1. **Copiar variables de entorno:**
   ```bash
   cp .env.example .env
   ```

2. **Levantar PostgreSQL 16 con Docker:**
   ```bash
   docker compose up -d
   ```

3. **Inicializar NestJS en esta carpeta:**
   ```bash
   npx @nestjs/cli new . --package-manager npm --skip-git
   ```

4. **Instalar dependencias del stack acordado:**
   ```bash
   npm install @nestjs/typeorm typeorm pg @nestjs/config @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt class-validator class-transformer @nestjs/swagger
   npm install -D @types/bcrypt @types/passport-jwt
   ```

> **Tip para Antigravity:** Una vez que abras la carpeta raíz `sigan-merced` en Antigravity en la otra PC, solo dile al agente: *"Lee `docs/arquitectura-y-plan.md` e inicializa el backend en NestJS siguiendo la Fase 1 y 2"*.

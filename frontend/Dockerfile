# Etapa 1: Construcción de la SPA React + Vite (SIGAN-MERCED)
FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Etapa 2: Servidor Nginx ligero con soporte SPA para React Router y proxy /api
FROM nginx:1.27-alpine
ENV API_UPSTREAM=backend:3000
ENV NGINX_ENVSUBST_FILTER=API_UPSTREAM
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
